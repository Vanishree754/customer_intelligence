import axios from 'axios'

// =====================================================
// API CONFIGURATION
// =====================================================

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
})


// =====================================================
// AUTHENTICATION
// =====================================================

// Login
export const login = (email, password) =>
  api.post('/auth/login', {
    email,
    password
  })


// Register
export const register = (name, email, password) =>
  api.post('/auth/register', {
    name,
    email,
    password
  })


// Get currently logged-in user
export const getCurrentUser = () =>
  api.get('/auth/me')


// Logout
export const logout = () =>
  api.post('/auth/logout')


// =====================================================
// CUSTOMERS
// =====================================================

// Get all customers / search customers
export const getCustomers = (search = '') =>
  api.get('/customers', {
    params: search
      ? { search }
      : {}
  })


// Create customer
export const createCustomer = (customer) =>
  api.post('/customers', customer)


// Update customer
export const updateCustomer = (id, customer) =>
  api.put(`/customers/${id}`, customer)


// Delete customer
export const deleteCustomer = (id) =>
  api.delete(`/customers/${id}`)


// =====================================================
// DASHBOARD
// =====================================================

// Get dashboard summary
export const getDashboardSummary = () =>
  api.get('/dashboard/summary')


// =====================================================
// ANALYTICS
// =====================================================

// Get analytics
export const getAnalytics = () =>
  api.get('/analytics')


// =====================================================
// FEEDBACK
// =====================================================

// Submit feedback
export const submitFeedback = (feedback) =>
  api.post('/feedback', feedback)


// Get feedback
export const getFeedback = () =>
  api.get('/feedback')


// =====================================================
// DEFAULT EXPORT
// =====================================================

export default api