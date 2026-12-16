import { test, expect } from '@playwright/test';

const FRONTEND_URL = 'https://book-grid.vercel.app';
const BACKEND_URL = 'https://bookgrid-a9za.onrender.com';

test.describe('BookGrid Live Smoke Tests', () => {
  test('Backend /api/books responds 200 with books and CORS header', async ({ request }) => {
    const response = await request.get(`${BACKEND_URL}/api/books`, {
      headers: { Origin: FRONTEND_URL },
      timeout: 90_000,
    });

    expect(response.status()).toBe(200);
    expect(response.headers()['access-control-allow-origin']).toBe(FRONTEND_URL);

    const books = await response.json();
    expect(Array.isArray(books)).toBe(true);
    expect(books.length).toBeGreaterThan(0);
  });

  test('Frontend loads books with zero console or page errors', async ({ page }) => {
    test.setTimeout(90_000);

    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto(FRONTEND_URL, { waitUntil: 'networkidle' });

    await expect(page.getByText('Unable to load books')).toHaveCount(0);
    await expect(page.getByText('BookGrid').first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Orders/i })).toBeVisible();

    expect(errors).toEqual([]);
  });
});
