const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || '/api').trim().replace(/\/+$/, '');
const BASE_URL = rawBaseUrl.endsWith('/api') ? rawBaseUrl : `${rawBaseUrl}/api`;

/**
 * Token Storage Utilities
 */
export function getStoredToken() {
  return localStorage.getItem('agriassist_token');
}

export function setStoredToken(token) {
  if (token) {
    localStorage.setItem('agriassist_token', token);
  } else {
    localStorage.removeItem('agriassist_token');
  }
}

export function removeStoredToken() {
  localStorage.removeItem('agriassist_token');
  localStorage.removeItem('agriassist_user');
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem('agriassist_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user) {
  if (user) {
    localStorage.setItem('agriassist_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('agriassist_user');
  }
}

/**
 * Universal Request Wrapper
 */
async function request(endpoint, options = {}) {
  const token = getStoredToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    headers
  };

  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, config);
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      if (res.status === 401) {
        removeStoredToken();
        // Optional trigger for auth logout event if needed
      }
      const err = new Error(data.message || `Request failed with status ${res.status}`);
      err.status = res.status;
      err.errors = data.errors;
      throw err;
    }

    return data;
  } catch (err) {
    throw err;
  }
}

// API Resource Endpoints
export const api = {
  auth: {
    login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    getProfile: () => request('/user/profile', { method: 'GET' })
  },
  farms: {
    list: () => request('/farms', { method: 'GET' }),
    create: (farmData) => request('/farms', { method: 'POST', body: JSON.stringify(farmData) })
  },
  advisories: {
    analyze: (payload) => request('/advisory/analyze', { method: 'POST', body: JSON.stringify(payload) }),
    list: (params = {}) => {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          searchParams.append(k, v);
        }
      });
      const queryStr = searchParams.toString();
      return request(`/advisories${queryStr ? `?${queryStr}` : ''}`, { method: 'GET' });
    },
    get: (id) => request(`/advisories/${id}`, { method: 'GET' }),
    delete: (id) => request(`/advisories/${id}`, { method: 'DELETE' }),
    getStats: () => request('/advisories/stats/summary', { method: 'GET' })
  },
  system: {
    checkHealth: () => request('/health', { method: 'GET' })
  }
};

export default api;

