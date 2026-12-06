import axios from 'axios';

/**
 * Token/user storage that works even when localStorage is blocked
 * (e.g. embedded iframes with third-party storage partitioning, private mode).
 * The in-memory copy is the source of truth; localStorage is best-effort persistence.
 */
let memToken = null;
let memUser = null;

const safeGet = (key) => {
  try { return localStorage.getItem(key); } catch { return null; }
};
const safeSet = (key, value) => {
  try { localStorage.setItem(key, value); } catch { /* storage blocked — in-memory only */ }
};
const safeRemove = (key) => {
  try { localStorage.removeItem(key); } catch { /* ignore */ }
};

export const getToken = () => memToken || safeGet('vsmp_token');

export const setSession = (token, user) => {
  memToken = token;
  memUser = user;
  if (token) safeSet('vsmp_token', token); else safeRemove('vsmp_token');
  if (user) safeSet('vsmp_user', JSON.stringify(user)); else safeRemove('vsmp_user');
};

export const getStoredUser = () => {
  if (memUser) return memUser;
  try { return JSON.parse(safeGet('vsmp_user')) || null; } catch { return null; }
};

export const clearSession = () => setSession(null, null);

// In production VITE_API_URL is set to the Railway backend URL.
// Fallback ensures it still works even if the env var was missing at build time.
const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : (import.meta.env.PROD
      ? 'https://vehicle-service-management-portal-production.up.railway.app/api'
      : '/api');

const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    // Authorization can be stripped by auth-aware edge proxies (e.g. preview
    // environments), so we also send the token in a custom header.
    config.headers.Authorization = `Bearer ${token}`;
    config.headers['x-auth-token'] = token;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const url = err.config?.url || '';
    // Only force-redirect if a session actually existed and expired/became invalid
    if (err.response?.status === 401 && !url.includes('/auth/login') && !url.includes('/auth/register') && getToken()) {
      clearSession();
      if (!window.location.pathname.startsWith('/login')) window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const errMsg = (err, fallback = 'Something went wrong. Please try again.') =>
  err?.response?.data?.message || err?.message || fallback;

export default api;
