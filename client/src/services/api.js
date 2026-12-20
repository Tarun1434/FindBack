import axios from 'axios';

export const TOKEN_KEY = 'findback_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach JWT Bearer token to every outgoing API request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  getMe: () => api.get('/auth/me'),
};

export const itemAPI = {
  getAll: (params = {}) => api.get('/items', { params }),
  getMyReports: (params = {}) => api.get('/items/my-reports', { params }),
  getById: (id) => api.get(`/items/${id}`),
  create: (formData) =>
    api.post('/items', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, formData) =>
    api.put(`/items/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  remove: (id) => api.delete(`/items/${id}`),
  getMatches: (itemId) => api.get(`/items/matches/${itemId}`),
  checkDuplicates: (payload) => api.post('/items/check-duplicates', payload),
};

export const claimAPI = {
  create: (payload) => api.post('/claims', payload),
  getMyClaims: (params = {}) => api.get('/claims/my-claims', { params }),
  getForItem: (itemId) => api.get(`/claims/item/${itemId}`),
  updateStatus: (claimId, payload) => api.patch(`/claims/${claimId}/status`, payload),
};

export const dashboardAPI = {
  getUser: () => api.get('/dashboard/user'),
  getAdmin: () => api.get('/dashboard/admin'),
};

export const adminAPI = {
  getUsers: () => api.get('/admin/users'),
  getItems: (params = {}) => api.get('/admin/items', { params }),
  getClaims: (params = {}) => api.get('/admin/claims', { params }),
  updateItemStatus: (itemId, status) => api.patch(`/admin/items/${itemId}/status`, { status }),
  deleteItem: (itemId) => api.delete(`/admin/items/${itemId}`),
};

export default api;
