// Real API Client for ZellDaddy NestJS + Fastify Backend (zero fake/mock data)
const STORAGE_KEY_TOKEN = 'zd_admin_access_token';
const STORAGE_KEY_API = 'zd_admin_api_base';
const STORAGE_KEY_USER = 'zd_admin_user';

export function getApiBase() {
  return (localStorage.getItem(STORAGE_KEY_API) || 'https://zelldaddy-backend.vercel.app/api/v1').replace(/\/$/, '');
}

export function setApiBase(url) {
  localStorage.setItem(STORAGE_KEY_API, url.replace(/\/$/, ''));
}

export function getToken() {
  return localStorage.getItem(STORAGE_KEY_TOKEN) || '';
}

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY_USER) || 'null');
  } catch {
    return null;
  }
}

export function saveSession(accessToken, user) {
  localStorage.setItem(STORAGE_KEY_TOKEN, accessToken);
  localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(STORAGE_KEY_TOKEN);
  localStorage.removeItem(STORAGE_KEY_USER);
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  let res;
  try {
    res = await fetch(`${getApiBase()}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch (networkErr) {
    const err = new Error('Network or CORS error: unable to reach backend API');
    err.status = 0;
    err.code = 'NETWORK_ERROR';
    throw err;
  }

  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detailMsg = Array.isArray(payload?.error?.details) && payload.error.details[0]?.message
      ? ` (${payload.error.details[0].message})`
      : '';
    const err = new Error(`${payload?.message || `HTTP ${res.status}`}${detailMsg}`);
    err.status = res.status;
    err.code = payload?.error?.code || payload?.errorCode || 'REQUEST_ERROR';
    err.requestId = payload?.meta?.request_id || payload?.requestId || '';
    throw err;
  }
  return payload?.data !== undefined ? payload.data : payload;
}

export const api = {
  health: () => apiRequest('/health'),
  login: (email, password) =>
    apiRequest('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  me: () => apiRequest('/auth/me'),
  dashboard: () => apiRequest('/admin/dashboard'),
  users: (limit = 50, offset = 0) => apiRequest(`/admin/users?limit=${limit}&offset=${offset}`),
  userDetail: (id) => apiRequest(`/super-admin/users/${encodeURIComponent(id)}`),
  updateUserStatus: (id, status, reason) =>
    apiRequest(`/admin/users/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, reason }),
    }),
  listings: (status = '', limit = 50) =>
    apiRequest(`/admin/listings?limit=${limit}${status ? `&status=${encodeURIComponent(status)}` : ''}`),
  moderateListing: (id, status, reason) =>
    apiRequest(`/admin/listings/${encodeURIComponent(id)}/moderate`, {
      method: 'PATCH',
      body: JSON.stringify({ status, reason }),
    }),
  categories: () => apiRequest('/categories'),
  createCategory: (payload) =>
    apiRequest('/super-admin/categories', { method: 'POST', body: JSON.stringify(payload) }),
  updateCategory: (id, payload) =>
    apiRequest(`/super-admin/categories/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  payments: (limit = 50) => apiRequest(`/admin/payments?limit=${limit}`),
  reports: (status = 'open') => apiRequest(`/admin/reports?status=${encodeURIComponent(status)}`),
  analytics: (days = 30) => apiRequest(`/super-admin/analytics/overview?days=${days}`),
  auditLogs: (limit = 50, offset = 0) => apiRequest(`/super-admin/audit-logs?limit=${limit}&offset=${offset}`),
  settings: () => apiRequest('/super-admin/settings'),
  updateSetting: (key, value) =>
    apiRequest(`/super-admin/settings/${encodeURIComponent(key)}`, {
      method: 'PATCH',
      body: JSON.stringify({ value }),
    }),
  dbOverview: () => apiRequest('/super-admin/database/overview'),
  dbTables: () => apiRequest('/super-admin/database/tables'),
  dbInspectTable: (name, limit = 25) =>
    apiRequest(`/super-admin/database/tables/${encodeURIComponent(name)}?limit=${limit}`),
  storageBuckets: () => apiRequest('/super-admin/storage/buckets'),
  storageFiles: (bucket, limit = 50) =>
    apiRequest(`/super-admin/storage/buckets/${encodeURIComponent(bucket)}/files?limit=${limit}`),
  storageDeleteFile: (bucket, path) =>
    apiRequest(`/super-admin/storage/buckets/${encodeURIComponent(bucket)}/files`, {
      method: 'DELETE',
      body: JSON.stringify({ path }),
    }),
};
