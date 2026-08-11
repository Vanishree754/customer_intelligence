import axios from 'axios'

// =====================================================
// API CONFIGURATION
// =====================================================

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
})

// =====================================================
// AUTHENTICATION
// =====================================================

export const login = (email, password) =>
  api.post('/auth/login', {
    email,
    password
  })

export const register = (name, email, password) =>
  api.post('/auth/register', {
    name,
    email,
    password
  })

export const getCurrentUser = () =>
  api.get('/auth/me')

export const logout = () =>
  api.post('/auth/logout')

// =====================================================
// CUSTOMERS
// =====================================================

export const getCustomers = (search = '') =>
  api.get('/customers', {
    params: search ? { search } : {}
  })

export const createCustomer = (customer) =>
  api.post('/customers', customer)

export const updateCustomer = (id, customer) =>
  api.put(`/customers/${id}`, customer)

export const deleteCustomer = (id) =>
  api.delete(`/customers/${id}`)

// =====================================================
// DASHBOARD
// =====================================================

export const getDashboardSummary = () =>
  api.get('/dashboard/summary')

// =====================================================
// ANALYTICS
// =====================================================

export const getAnalytics = () =>
  api.get('/analytics')

// =====================================================
// FEEDBACK
// =====================================================

export const submitFeedback = (feedback) =>
  api.post('/feedback', feedback)

export const getFeedback = () =>
  api.get('/feedback')

// =====================================================
// DEFAULT EXPORT
// =====================================================

export default api