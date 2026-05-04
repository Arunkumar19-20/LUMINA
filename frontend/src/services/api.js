import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor — attach JWT token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pmajay_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — handle 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('pmajay_token');
      localStorage.removeItem('pmajay_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};

// Agencies
export const agencyAPI = {
  getAll: () => api.get('/agencies'),
  getById: (id) => api.get(`/agencies/${id}`),
  create: (data) => api.post('/agencies', data),
  update: (id, data) => api.put(`/agencies/${id}`, data),
  delete: (id) => api.delete(`/agencies/${id}`),
  getByState: (stateId) => api.get(`/agencies/state/${stateId}`),
  getByComponent: (component) => api.get(`/agencies/component/${component}`),
};

// Projects
export const projectAPI = {
  getAll: () => api.get('/projects'),
  getById: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  getByStatus: (status) => api.get(`/projects/status/${status}`),
  getDelayed: () => api.get('/projects/delayed'),
};

// Funds
export const fundAPI = {
  getAll: () => api.get('/funds'),
  getByProject: (projectId) => api.get(`/funds/project/${projectId}`),
  create: (data) => api.post('/funds', data),
  update: (id, data) => api.put(`/funds/${id}`, data),
  getSummary: () => api.get('/funds/summary'),
};

// Dashboard
export const dashboardAPI = {
  getSummary: () => api.get('/dashboard/summary'),
  getFundFlow: () => api.get('/dashboard/fund-flow'),
  getProjectStats: () => api.get('/dashboard/project-stats'),
};

// Audit
export const auditAPI = {
  getAll: () => api.get('/audit'),
  getByUser: (userId) => api.get(`/audit/user/${userId}`),
};

// Notifications
export const notificationAPI = {
  getForUser: (userId) => api.get(`/notifications/user/${userId}`),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
};

// States
export const stateAPI = {
  getAll: () => api.get('/states'),
};

export default api;
