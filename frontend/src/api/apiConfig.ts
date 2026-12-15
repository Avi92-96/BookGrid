const rawEnvUrl = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL;

export const API_ROOT = rawEnvUrl
  ? rawEnvUrl.replace(/\/api\/books\/?$/, '/api').replace(/\/+$/, '')
  : 'http://localhost:8082/api';
