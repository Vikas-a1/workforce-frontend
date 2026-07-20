import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || '/api/v1'
console.log('import.meta.env', import.meta.env)
console.log('import.meta.env.VITE_API_URL', import.meta.env.VITE_API_URL)
console.log('API_URL', API_URL)

export const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
})

/** Public routes that must never send Authorization */
const PUBLIC_AUTH_PATHS = [
  '/auth/login',
  '/auth/refresh',
  '/auth/forgot-password',
  '/auth/otp-login',
  '/employees/register',
  '/clients/register',
]

function isPublicAuthRequest(config) {
  const url = config.url || ''
  return PUBLIC_AUTH_PATHS.some((path) => url.includes(path))
}

api.interceptors.request.use((config) => {
  // Login / register / refresh must not carry a stale Bearer token
  if (isPublicAuthRequest(config)) {
    if (config.headers) {
      delete config.headers.Authorization
      delete config.headers.authorization
    }
    return config
  }

  const token = localStorage.getItem('access_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let refreshing = null

api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config
    if (!original || isPublicAuthRequest(original)) {
      return Promise.reject(error)
    }
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true
      const refresh = localStorage.getItem('refresh_token')
      if (!refresh) {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
        return Promise.reject(error)
      }
      try {
        refreshing =
          refreshing ||
          axios.post(`${API_URL}/auth/refresh`, { refresh_token: refresh })
        const { data } = await refreshing
        refreshing = null
        localStorage.setItem('access_token', data.access_token)
        localStorage.setItem('refresh_token', data.refresh_token)
        original.headers.Authorization = `Bearer ${data.access_token}`
        return api(original)
      } catch (e) {
        refreshing = null
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
        window.location.href = '/login'
        return Promise.reject(e)
      }
    }
    return Promise.reject(error)
  }
)

export const authApi = {
  login: (identifier, password) =>
    api.post(
      '/auth/login',
      { identifier, password },
      {
        headers: {
          Authorization: undefined,
        },
      }
    ),
}

export const employeeApi = {
  register: (data) => api.post('/employees/register', data),
  registerUnder: (data) => api.post('/employees/register-under', data),
  publicList: (params) => api.get('/employees/public', { params }),
  publicDetail: (id) => api.get(`/employees/public/${id}`),
  me: () => api.get('/employees/me'),
  updateMe: (data) => api.patch('/employees/me', data),
  team: () => api.get('/employees/team'),
  list: (params) => api.get('/employees', { params }),
  get: (id) => api.get(`/employees/${id}`),
  approve: (id) => api.post(`/employees/${id}/approve`),
  suspend: (id) => api.post(`/employees/${id}/suspend`),
  block: (id) => api.post(`/employees/${id}/block`),
  remove: (id) => api.delete(`/employees/${id}`),
  transfer: (id, new_parent_employee_id) =>
    api.post(`/employees/${id}/transfer`, { new_parent_employee_id }),
  resetPassword: (id, new_password) =>
    api.post(`/employees/${id}/reset-password`, { new_password }),
  addSkill: (id, skill) => api.post(`/employees/${id}/skills`, skill),
  removeSkill: (id, name) => api.delete(`/employees/${id}/skills/${encodeURIComponent(name)}`),
  updateWages: (id, wages) => api.patch(`/employees/${id}/wages`, wages),
}

export const clientApi = {
  register: (data) => api.post('/clients/register', data),
  me: () => api.get('/clients/me'),
  updateMe: (data) => api.patch('/clients/me', data),
  list: (params) => api.get('/clients', { params }),
  block: (id) => api.post(`/clients/${id}/block`),
  unblock: (id) => api.post(`/clients/${id}/unblock`),
  remove: (id) => api.delete(`/clients/${id}`),
}

export const bookingApi = {
  create: (data) => api.post('/bookings', data),
  mine: (params) => api.get('/bookings/me', { params }),
  list: (params) => api.get('/bookings', { params }),
  get: (id) => api.get(`/bookings/${id}`),
  cancel: (id) => api.post(`/bookings/${id}/cancel`),
  extend: (id, data) => api.post(`/bookings/${id}/extend`, data),
  accept: (id) => api.post(`/bookings/${id}/accept`),
  reject: (id) => api.post(`/bookings/${id}/reject`),
  start: (id) => api.post(`/bookings/${id}/start`),
  complete: (id) => api.post(`/bookings/${id}/complete`),
  status: (id, status) => api.post(`/bookings/${id}/status`, { status }),
}

export const reviewApi = {
  create: (data) => api.post('/reviews', data),
  forEmployee: (id) => api.get(`/reviews/employee/${id}`),
}

export const documentApi = {
  upload: (formData) =>
    api.post('/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  list: (employeeId) => api.get(`/documents/${employeeId}`),
  remove: (id) => api.delete(`/documents/${id}`),
}

export const notificationApi = {
  list: () => api.get('/notifications'),
  markRead: (id) => api.post(`/notifications/${id}/read`),
}

export const adminApi = {
  analytics: () => api.get('/admin/analytics'),
}
