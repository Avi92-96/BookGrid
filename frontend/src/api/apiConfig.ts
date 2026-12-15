const rawEnvUrl = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || '')
  .replace(/[\r\n\t]/g, '')
  .trim()
  .replace(/^["']+|["']+$/g, '')
  .trim();

function normalizeApiRoot(url: string): string {
  if (!url) {
    return 'http://localhost:8082/api';
  }
  const cleaned = url.replace(/\/api\/books\/?$/i, '/api').replace(/\/+$/, '');
  return /\/api$/i.test(cleaned) ? cleaned : `${cleaned}/api`;
}

export const API_ROOT = normalizeApiRoot(rawEnvUrl);
