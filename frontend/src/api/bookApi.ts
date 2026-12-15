import type { Book, NewBook, NewReview, Review } from '../types';
import { API_ROOT } from './apiConfig';

const API_BASE_URL = `${API_ROOT}/books`;

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  return response.json() as Promise<T>;
}

export async function fetchBooks(signal?: AbortSignal): Promise<Book[]> {
  const response = await fetch(API_BASE_URL, { signal });
  return handleResponse<Book[]>(response);
}

export async function addBook(book: NewBook): Promise<Book> {
  const response = await fetch(API_BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(book),
  });
  return handleResponse<Book>(response);
}

export async function updateBook(id: number, book: NewBook): Promise<Book> {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(book),
  });
  return handleResponse<Book>(response);
}

export async function purchaseBook(id: number, quantity: number): Promise<Book> {
  if (quantity <= 0) {
    throw new Error('Purchase quantity must be at least 1.');
  }

  const response = await fetch(
    `${API_BASE_URL}/${id}/purchase?quantity=${encodeURIComponent(quantity)}`,
    { method: 'PUT' },
  );
  return handleResponse<Book>(response);
}

export async function deleteBook(id: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Failed to delete book (${response.status})`);
  }
}

export async function fetchBookReviews(
  bookId: number,
  signal?: AbortSignal,
): Promise<Review[]> {
  const response = await fetch(`${API_BASE_URL}/${bookId}/reviews`, { signal });
  return handleResponse<Review[]>(response);
}

export async function addBookReview(
  bookId: number,
  review: NewReview,
): Promise<Review> {
  const response = await fetch(`${API_BASE_URL}/${bookId}/reviews`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(review),
  });
  return handleResponse<Review>(response);
}
