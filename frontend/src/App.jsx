import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts'

import {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
  getDashboardSummary
} from './services/api'
import {
  LayoutDashboard, Users, BarChart3, AlertTriangle, Star,
  Settings, Activity, UserPlus, Plus, Pencil, Trash2, Eye,
  IndianRupee, ShoppingCart, Headphones, Moon, Sun, Bell,
  ShieldCheck, Database, RefreshCw, Save, Monitor, User,
  Palette, SlidersHorizontal, RotateCcw
} from 'lucide-react'


/* ========================================================= */
/* DEFAULT CUSTOMER */
/* ========================================================= */

const emptyCustomer = {
  name: '',
  email: '',
  phone: '',
  segment: 'Regular',
  totalPurchase: 0,
  orders: 0,
  supportTickets: 0
}


/* ========================================================= */
/* APPLICATION SETTINGS */
/* ========================================================= */

const DEFAULT_SETTINGS = {
  displayName: 'GM',
  role: 'Administrator',
  darkMode: false,
  compactMode: false,
  notifications: true,
  autoRefresh: false,
  refreshInterval: 60,
  defaultCustomerView: 'All'
}


/* ========================================================= */
/* MAIN APP */
/* ========================================================= */

function App() {

  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [authLoading, setAuthLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState(null)
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [loginError, setLoginError] = useState('')

  const [customers, setCustomers] = useState([])
  const [summary, setSummary] = useState({})
  const [search, setSearch] = useState('')
  const [segmentFilter, setSegmentFilter] = useState('All')

  const [form, setForm] = useState(emptyCustomer)

  const [editingId, setEditingId] = useState(null)

  const [selectedCustomer, setSelectedCustomer] =
    useState(null)

  const [activeMenu, setActiveMenu] =
    useState('Dashboard')

  const [message, setMessage] = useState('')

  const [settings, setSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('aep-settings')
      return saved
        ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) }
        : DEFAULT_SETTINGS
    } catch {
      return DEFAULT_SETTINGS
    }
  })


  /* ======================================================= */
  /* SETTINGS */
  /* ======================================================= */

  const load = async () => {

    if (!isAuthenticated) return

    try {

      const [customerRes, summaryRes] =
        await Promise.all([
          getCustomers(search),
          getDashboardSummary()
        ])

      setCustomers(customerRes.data)
      setSummary(summaryRes.data)

    } catch (error) {

      console.error(error)

      if (error.response?.status === 401 || error.response?.status === 403) {
        setIsAuthenticated(false)
        setCurrentUser(null)
        setLoginError('Your session has expired. Please login again.')
      } else {
        setMessage(
          'Unable to load customer data. Make sure Spring Boot is running on port 8080.'
        )
      }

    }

  }


  useEffect(() => {

    const checkSession = async () => {

      try {

        const response = await axios.get(
          'http://localhost:8080/api/auth/me',
          { withCredentials: true }
        )

        setCurrentUser(response.data)
        setIsAuthenticated(true)

      } catch {

        setIsAuthenticated(false)
        setCurrentUser(null)

      } finally {

        setAuthLoading(false)

      }

    }

    checkSession()

  }, [])


  useEffect(() => {

    if (isAuthenticated) {
      load()
    }

  }, [isAuthenticated, search])


  const handleLogin = async (e) => {

    e.preventDefault()
    setLoginError('')

    try {

      const response = await axios.post(
        'http://localhost:8080/api/auth/login',
        loginForm,
        { withCredentials: true }
      )

      setCurrentUser({
        name: response.data.name,
        email: response.data.email,
        role: response.data.role
      })

      setIsAuthenticated(true)
      setLoginForm({ email: '', password: '' })

    } catch (error) {

      console.error(error)

      setLoginError(
        error.response?.data?.message ||
        'Login failed. Please check your email and password.'
      )

    }

  }


  const handleLogout = async () => {

    try {

      await axios.post(
        'http://localhost:8080/api/auth/logout',
        {},
        { withCredentials: true }
      )

    } catch (error) {

      console.error(error)

    } finally {

      setIsAuthenticated(false)
      setCurrentUser(null)
      setCustomers([])
      setSummary({})
      setActiveMenu('Dashboard')
    }

  }


  useEffect(() => {
    localStorage.setItem(
      'aep-settings',
      JSON.stringify(settings)
    )
  }, [settings])


  useEffect(() => {
    if (!settings.autoRefresh) return

    const interval = setInterval(
      () => load(),
      Number(settings.refreshInterval) * 1000
    )

    return () => clearInterval(interval)
  }, [isAuthenticated, settings.autoRefresh, settings.refreshInterval, search])


  const updateSetting = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))
  }


  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS)
    setSegmentFilter('All')
    setMessage('Settings reset to default.')
  }


  const refreshNow = async () => {
    await load()
    setMessage('Customer data refreshed successfully.')
  }


  /* ======================================================= */
  /* FORM CHANGE */
  /* ======================================================= */

  const change = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    })

  }


  /* ======================================================= */
  /* ADD / UPDATE CUSTOMER */
  /* ======================================================= */

  const submit = async (e) => {

    e.preventDefault()

    try {

      const payload = {
        ...form,

        totalPurchase:
          Number(form.totalPurchase) || 0,

        orders:
          Number(form.orders) || 0,

        supportTickets:
          Number(form.supportTickets) || 0
      }


      if (editingId) {

        await updateCustomer(
          editingId,
          payload
        )

        setMessage(
          'Customer updated successfully.'
        )

      } else {

        await createCustomer(payload)

        setMessage(
          'Customer added successfully.'
        )

      }


      setForm(emptyCustomer)

      setEditingId(null)

      await load()

    } catch (error) {

      console.error(error)

      setMessage(
        'Unable to save customer.'
      )

    }

  }


  /* ======================================================= */
  /* EDIT CUSTOMER */
  /* ======================================================= */

  const edit = (customer) => {

    setEditingId(customer.id)

    setForm({

      name:
        customer.name || '',

      email:
        customer.email || '',

      phone:
        customer.phone || '',

      segment:
        customer.segment || 'Regular',

      totalPurchase:
        customer.totalPurchase || 0,

      orders:
        customer.orders || 0,

      supportTickets:
        customer.supportTickets || 0

    })

    setActiveMenu('Customers')

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })

  }


  /* ======================================================= */
  /* DELETE CUSTOMER */
  /* ======================================================= */

  const remove = async (id) => {

    if (
      !window.confirm(
        'Delete this customer?'
      )
    ) {
      return
    }


    try {

      await deleteCustomer(id)

      setMessage(
        'Customer deleted successfully.'
      )

      await load()

    } catch (error) {

      console.error(error)

      setMessage(
        'Unable to delete customer.'
      )

    }

  }


  /* ======================================================= */
  /* FILTER CUSTOMERS */
  /* ======================================================= */

  const filteredCustomers = useMemo(() => {

    if (segmentFilter === 'All') {

      return customers

    }


    return customers.filter(
      customer =>
        customer.segment?.toLowerCase() ===
        segmentFilter.toLowerCase()
    )

  }, [customers, segmentFilter])


  /* ======================================================= */
  /* BUSINESS CALCULATIONS */
  /* ======================================================= */

  const totalRevenue =
    customers.reduce(
      (sum, customer) =>
        sum +
        Number(
          customer.totalPurchase || 0
        ),
      0
    )


  const totalOrders =
    customers.reduce(
      (sum, customer) =>
        sum +
        Number(
          customer.orders || 0
        ),
      0
    )


  const totalTickets =
    customers.reduce(
      (sum, customer) =>
        sum +
        Number(
          customer.supportTickets || 0
        ),
      0
    )


  const highValueCount =
    customers.filter(
      c => c.segment === 'High Value'
    ).length


  const regularCount =
    customers.filter(
      c => c.segment === 'Regular'
    ).length


  const atRiskCount =
    customers.filter(
      c => c.segment === 'At Risk'
    ).length


  const newCustomerCount =
    customers.filter(
      c => c.segment === 'New'
    ).length


  /* ======================================================= */
  /* ANALYTICS DATA */
  /* ======================================================= */

  const segmentData = [

    {
      name: 'High Value',
      value: highValueCount
    },

    {
      name: 'Regular',
      value: regularCount
    },

    {
      name: 'At Risk',
      value: atRiskCount
    },

    {
      name: 'New',
      value: newCustomerCount
    }

  ]


  const segmentRevenueData = [

    {
      segment: 'High Value',

      revenue:
        customers
          .filter(
            c => c.segment === 'High Value'
          )
          .reduce(
            (sum, c) =>
              sum +
              Number(
                c.totalPurchase || 0
              ),
            0
          )
    },

    {
      segment: 'Regular',

      revenue:
        customers
          .filter(
            c => c.segment === 'Regular'
          )
          .reduce(
            (sum, c) =>
              sum +
              Number(
                c.totalPurchase || 0
              ),
            0
          )
    },

    {
      segment: 'At Risk',

      revenue:
        customers
          .filter(
            c => c.segment === 'At Risk'
          )
          .reduce(
            (sum, c) =>
              sum +
              Number(
                c.totalPurchase || 0
              ),
            0
          )
    },

    {
      segment: 'New',

      revenue:
        customers
          .filter(
            c => c.segment === 'New'
          )
          .reduce(
            (sum, c) =>
              sum +
              Number(
                c.totalPurchase || 0
              ),
            0
          )
    }

  ]


  const segmentOrdersData = [

    {
      segment: 'High Value',

      orders:
        customers
          .filter(
            c => c.segment === 'High Value'
          )
          .reduce(
            (sum, c) =>
              sum +
              Number(
                c.orders || 0
              ),
            0
          )
    },

    {
      segment: 'Regular',

      orders:
        customers
          .filter(
            c => c.segment === 'Regular'
          )
          .reduce(
            (sum, c) =>
              sum +
              Number(
                c.orders || 0
              ),
            0
          )
    },

    {
      segment: 'At Risk',

      orders:
        customers
          .filter(
            c => c.segment === 'At Risk'
          )
          .reduce(
            (sum, c) =>
              sum +
              Number(
                c.orders || 0
              ),
            0
          )
    },

    {
      segment: 'New',

      orders:
        customers
          .filter(
            c => c.segment === 'New'
          )
          .reduce(
            (sum, c) =>
              sum +
              Number(
                c.orders || 0
              ),
            0
          )
    }

  ]


  const topCustomerChartData =
    [...customers]
      .sort(
        (a, b) =>
          Number(
            b.totalPurchase || 0
          ) -
          Number(
            a.totalPurchase || 0
          )
      )
      .slice(0, 5)
      .map(customer => ({

        name:
          customer.name,

        purchase:
          Number(
            customer.totalPurchase || 0
          )

      }))


  const SEGMENT_COLORS = [
    '#7c3aed',
    '#16a34a',
    '#ef4444',
    '#2563eb'
  ]


  /* ======================================================= */
  /* AUTHENTICATION SCREENS */
  /* ======================================================= */

  if (authLoading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f4f7fb',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: 56,
            height: 56,
            borderRadius: 16,
            background: '#2563eb',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 28,
            fontWeight: 800,
            margin: '0 auto 16px'
          }}>A</div>
          <h2 style={{ margin: 0, color: '#0f172a' }}>
            AEP Customer Intelligence
          </h2>
          <p style={{ color: '#64748b' }}>Checking session...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        background: 'linear-gradient(135deg, #eef4ff, #f8fafc)'
      }}>
        <div style={{
          width: '100%',
          maxWidth: 430,
          background: '#fff',
          padding: 42,
          borderRadius: 22,
          boxShadow: '0 25px 70px rgba(15,23,42,.15)',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{
            width: 58,
            height: 58,
            borderRadius: 16,
            background: '#2563eb',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 30,
            fontWeight: 800,
            marginBottom: 22
          }}>A</div>

          <h1 style={{ margin: '0 0 8px', color: '#0f172a' }}>
            Welcome Back
          </h1>

          <p style={{ color: '#64748b', marginBottom: 28 }}>
            Sign in to AEP Customer Intelligence
          </p>

          {loginError && (
            <div style={{
              background: '#fef2f2',
              color: '#b91c1c',
              border: '1px solid #fecaca',
              padding: 12,
              borderRadius: 10,
              marginBottom: 18,
              fontSize: 14
            }}>
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin}>

            <label style={{
              display: 'block',
              marginBottom: 7,
              fontWeight: 600,
              color: '#334155'
            }}>
              Email
            </label>

            <input
              type="email"
              placeholder="Enter your email"
              value={loginForm.email}
              onChange={e =>
                setLoginForm({
                  ...loginForm,
                  email: e.target.value
                })
              }
              required
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: 13,
                border: '1px solid #cbd5e1',
                borderRadius: 10,
                marginBottom: 18,
                outline: 'none'
              }}
            />

            <label style={{
              display: 'block',
              marginBottom: 7,
              fontWeight: 600,
              color: '#334155'
            }}>
              Password
            </label>

            <input
              type="password"
              placeholder="Enter your password"
              value={loginForm.password}
              onChange={e =>
                setLoginForm({
                  ...loginForm,
                  password: e.target.value
                })
              }
              required
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: 13,
                border: '1px solid #cbd5e1',
                borderRadius: 10,
                marginBottom: 22,
                outline: 'none'
              }}
            />

            <button
              type="submit"
              style={{
                width: '100%',
                padding: 14,
                border: 0,
                borderRadius: 10,
                background: 'linear-gradient(135deg,#2563eb,#4f46e5)',
                color: '#fff',
                fontWeight: 700,
                fontSize: 15,
                cursor: 'pointer'
              }}
            >
              Sign In
            </button>

          </form>

          <p style={{
            textAlign: 'center',
            marginTop: 20,
            fontSize: 12,
            color: '#64748b'
          }}>
            Secure session-based authentication
          </p>
        </div>
      </div>
    )
  }


  /* ======================================================= */
  /* RENDER */
  /* ======================================================= */

  return (

    <div
      className={`app ${settings.darkMode ? 'theme-dark' : ''} ${settings.compactMode ? 'compact-mode' : ''}`}
    >
      <style>{`
        .app.theme-dark {
          background: #0b1220;
          color: #e5e7eb;
          min-height: 100vh;
        }
        .app.theme-dark .main-shell,
        .app.theme-dark main {
          background: #0b1220;
          color: #e5e7eb;
        }
        .app.theme-dark .top-header,
        .app.theme-dark .panel,
        .app.theme-dark .card,
        .app.theme-dark .metric-card,
        .app.theme-dark .customer-card,
        .app.theme-dark .welcome-section,
        .app.theme-dark .profile-stat,
        .app.theme-dark .profile-intelligence,
        .app.theme-dark .settings-card,
        .app.theme-dark .settings-hero,
        .app.theme-dark .settings-side {
          background: #111827;
          color: #e5e7eb;
          border-color: #263244;
        }
        .app.theme-dark input,
        .app.theme-dark select,
        .app.theme-dark textarea {
          background: #0f172a;
          color: #e5e7eb;
          border-color: #334155;
        }
        .app.theme-dark .top-title p,
        .app.theme-dark .panel p,
        .app.theme-dark .card span,
        .app.theme-dark .metric-card span,
        .app.theme-dark .customer-main-info span,
        .app.theme-dark .settings-description {
          color: #94a3b8;
        }
        .app.compact-mode .panel {
          padding: 16px;
        }
        .app.compact-mode .customer-card {
          padding: 14px;
        }
        .app.compact-mode .cards {
          gap: 12px;
        }
        .app.compact-mode .metrics-grid {
          gap: 12px;
        }
      `}</style>

      <div className="app-shell">

        <aside className="sidebar">
          <div className="sidebar-brand">
            <div className="sidebar-logo">A</div>
            <div>
              <strong>AEP</strong>
              <span>Customer Intelligence</span>
            </div>
          </div>

          <div className="sidebar-section-label">OVERVIEW</div>
          <button className={`side-nav-item ${activeMenu === 'Dashboard' ? 'active' : ''}`}
            onClick={() => setActiveMenu('Dashboard')}>
            <LayoutDashboard size={18} /><span>Dashboard</span>
          </button>

          <div className="sidebar-section-label">CUSTOMERS</div>
          <button className={`side-nav-item ${activeMenu === 'Customers' && segmentFilter === 'All' ? 'active' : ''}`}
            onClick={() => {
              setActiveMenu('Customers')
              setSegmentFilter(settings.defaultCustomerView)
            }}>
            <Users size={18} /><span>All Customers</span><b>{customers.length}</b>
          </button>
          <button className="side-nav-item"
            onClick={() => { setActiveMenu('Customers'); setSegmentFilter('At Risk') }}>
            <AlertTriangle size={18} /><span>At Risk</span><b className="danger-count">{atRiskCount}</b>
          </button>
          <button className="side-nav-item"
            onClick={() => { setActiveMenu('Customers'); setSegmentFilter('High Value') }}>
            <Star size={18} /><span>High Value</span><b>{highValueCount}</b>
          </button>

          <div className="sidebar-section-label">ANALYTICS</div>
          <button className={`side-nav-item ${activeMenu === 'Analytics' ? 'active' : ''}`}
            onClick={() => setActiveMenu('Analytics')}>
            <BarChart3 size={18} /><span>Analytics</span>
          </button>

          <div className="sidebar-spacer" />

          <div className="sidebar-status">
            <span className="status-dot"></span>
            <div><strong>System Online</strong><small>All services operational</small></div>
          </div>
          <button
            className={`side-nav-item ${activeMenu === 'Settings' ? 'active' : ''}`}
            onClick={() => setActiveMenu('Settings')}
          >
            <Settings size={18} /><span>Settings</span>
          </button>
        </aside>

        <div className="main-shell">
          <header className="top-header">
            <div className="top-title">
              <h1>AEP Customer Intelligence</h1>
              <p>Enterprise customer intelligence platform</p>
            </div>
            <div className="header-actions">
              <div className="system-pill"><span className="status-dot"></span> System Online</div>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10
              }}>
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-end'
                }}>
                  <strong style={{ fontSize: 13 }}>
                    {currentUser?.name || 'User'}
                  </strong>
                  <span style={{
                    fontSize: 11,
                    color: '#64748b'
                  }}>
                    {currentUser?.role || 'User'}
                  </span>
                </div>

                <button
                  type="button"
                  className="header-avatar"
                  onClick={handleLogout}
                  title="Logout"
                  style={{
                    border: 0,
                    cursor: 'pointer'
                  }}
                >
                  {(currentUser?.name || 'GM')
                    .trim()
                    .split(' ')
                    .map(word => word[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </button>
              </div>
            </div>
          </header>

      <main>


        {/* ================================================= */}
        {/* MESSAGE */}
        {/* ================================================= */}

        {message && (

          <div className="message">

            <span>✓</span>

            {message}

            <button
              onClick={() =>
                setMessage('')
              }
            >
              ×
            </button>

          </div>

        )}


        {/* ================================================= */}
        {/* DASHBOARD */}
        {/* ================================================= */}

        {activeMenu === 'Dashboard' && (

          <>

            <section className="welcome-section">

              <div>

                <h2>
                  Customer Intelligence Dashboard
                </h2>

                <p>
                  Monitor customer activity,
                  value and risk from one place.
                </p>

              </div>


              <div className="date-box">

                <span>
                  Platform Status
                </span>

                <strong>
                  Live
                </strong>

              </div>

            </section>


            {/* KPI CARDS */}

            <section className="cards">

              <Card
                icon="👥"
                title="Total Customers"
                value={
                  summary.totalCustomers ??
                  customers.length
                }
                color="blue"
              />


              <Card
                icon="⭐"
                title="High Value"
                value={
                  summary.highValueCustomers ??
                  highValueCount
                }
                color="purple"
              />


              <Card
                icon="✓"
                title="Regular"
                value={
                  summary.regularCustomers ??
                  regularCount
                }
                color="green"
              />


              <Card
                icon="⚠"
                title="At Risk"
                value={
                  summary.atRiskCustomers ??
                  atRiskCount
                }
                color="red"
              />

            </section>


            {/* BUSINESS METRICS */}

            <section className="metrics-grid">

              <div className="metric-card">

                <div className="metric-icon revenue"><IndianRupee size={20} /></div>

                <div>

                  <span>
                    Total Customer Revenue
                  </span>

                  <strong>
                    ₹
                    {totalRevenue.toLocaleString(
                      'en-IN'
                    )}
                  </strong>

                </div>

              </div>


              <div className="metric-card">

                <div className="metric-icon orders"><ShoppingCart size={20} /></div>

                <div>

                  <span>
                    Total Orders
                  </span>

                  <strong>
                    {totalOrders.toLocaleString(
                      'en-IN'
                    )}
                  </strong>

                </div>

              </div>


              <div className="metric-card">

                <div className="metric-icon tickets"><Headphones size={20} /></div>

                <div>

                  <span>
                    Support Tickets
                  </span>

                  <strong>
                    {totalTickets}
                  </strong>

                </div>

              </div>

            </section>


            {/* DASHBOARD ANALYTICS */}

            <section className="analytics-grid">


              {/* CUSTOMER SEGMENTS */}

              <div className="panel">

                <div className="panel-title">

                  <div>

                    <h2>
                      Customer Segments
                    </h2>

                    <p>
                      Customer distribution
                    </p>

                  </div>

                  <span className="analytics-icon">
                    📊
                  </span>

                </div>


                <SegmentBar
                  label="High Value"
                  count={highValueCount}
                  total={customers.length}
                  color="purple"
                />


                <SegmentBar
                  label="Regular"
                  count={regularCount}
                  total={customers.length}
                  color="green"
                />


                <SegmentBar
                  label="At Risk"
                  count={atRiskCount}
                  total={customers.length}
                  color="red"
                />


                <SegmentBar
                  label="New"
                  count={newCustomerCount}
                  total={customers.length}
                  color="blue"
                />

              </div>


              {/* BUSINESS OVERVIEW */}

              <div className="panel">

                <div className="panel-title">

                  <div>

                    <h2>
                      Business Overview
                    </h2>

                    <p>
                      Current customer performance
                    </p>

                  </div>

                  <span className="analytics-icon">
                    📈
                  </span>

                </div>


                <div className="overview-list">

                  <OverviewRow
                    label="Average Purchase"
                    value={
                      customers.length
                        ? `₹${Math.round(
                            totalRevenue /
                            customers.length
                          ).toLocaleString(
                            'en-IN'
                          )}`
                        : '₹0'
                    }
                  />


                  <OverviewRow
                    label="Average Orders"
                    value={
                      customers.length
                        ? (
                            totalOrders /
                            customers.length
                          ).toFixed(1)
                        : '0'
                    }
                  />


                  <OverviewRow
                    label="At Risk Percentage"
                    value={
                      customers.length
                        ? `${Math.round(
                            (atRiskCount /
                              customers.length) *
                              100
                          )}%`
                        : '0%'
                    }
                  />


                  <OverviewRow
                    label="High Value Percentage"
                    value={
                      customers.length
                        ? `${Math.round(
                            (highValueCount /
                              customers.length) *
                              100
                          )}%`
                        : '0%'
                    }
                  />

                </div>

              </div>

            </section>

          </>

        )}


        {/* ================================================= */}
        {/* CUSTOMERS */}
        {/* ================================================= */}

        {activeMenu === 'Customers' && (

          <>


            {/* ADD CUSTOMER */}

            <section className="panel customer-form-panel">

              <div className="panel-heading">

                <div>

                  <h2>

                    {editingId
                      ? 'Edit Customer'
                      : 'Add New Customer'}

                  </h2>

                  <p>
                    Enter customer information
                    and business activity.
                  </p>

                </div>

                <div className="form-icon">
                  👤
                </div>

              </div>


              <form
                onSubmit={submit}
                className="customer-form"
              >


                <div className="form-group">

                  <label>
                    Customer Name *
                  </label>

                  <input
                    name="name"
                    placeholder="Enter customer name"
                    value={form.name}
                    onChange={change}
                    required
                  />

                </div>


                <div className="form-group">

                  <label>
                    Email Address *
                  </label>

                  <input
                    name="email"
                    type="email"
                    placeholder="Enter email address"
                    value={form.email}
                    onChange={change}
                    required
                  />

                </div>


                <div className="form-group">

                  <label>
                    Phone Number
                  </label>

                  <input
                    name="phone"
                    placeholder="Enter phone number"
                    value={form.phone}
                    onChange={change}
                  />

                </div>


                <div className="form-group">

                  <label>
                    Customer Segment
                  </label>

                  <select
                    name="segment"
                    value={form.segment}
                    onChange={change}
                  >

                    <option value="Regular">
                      Regular
                    </option>

                    <option value="High Value">
                      High Value
                    </option>

                    <option value="New">
                      New
                    </option>

                    <option value="At Risk">
                      At Risk
                    </option>

                  </select>

                </div>


                <div className="form-group">

                  <label>
                    Number of Orders
                  </label>

                  <input
                    name="orders"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={form.orders}
                    onChange={change}
                  />

                </div>


                <div className="form-group">

                  <label>
                    Support Tickets
                  </label>

                  <input
                    name="supportTickets"
                    type="number"
                    min="0"
                    placeholder="0"
                    value={form.supportTickets}
                    onChange={change}
                  />

                </div>


                <div className="form-group full-width">

                  <label>
                    Total Purchase Amount (₹)
                  </label>

                  <input
                    name="totalPurchase"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Enter total purchase amount"
                    value={form.totalPurchase}
                    onChange={change}
                  />

                </div>


                <div className="form-actions">

                  <button type="submit" className="primary-button">
                    <Plus size={17} />
                    {editingId ? 'Update Customer' : 'Add Customer'}
                  </button>


                  {editingId && (

                    <button
                      type="button"
                      className="secondary"
                      onClick={() => {

                        setEditingId(null)

                        setForm(
                          emptyCustomer
                        )

                      }}
                    >
                      Cancel
                    </button>

                  )}

                </div>

              </form>

            </section>


            {/* CUSTOMER LIST */}

            <section className="panel">

              <div className="toolbar">

                <div>

                  <h2>
                    Customer Profiles
                  </h2>

                  <p>
                    Manage and analyze your customers
                  </p>

                </div>


                <div className="filters">

                  <input
                    placeholder="🔎 Search name or email..."
                    value={search}
                    onChange={(e) =>
                      setSearch(
                        e.target.value
                      )
                    }
                  />


                  <select
                    value={segmentFilter}
                    onChange={(e) =>
                      setSegmentFilter(
                        e.target.value
                      )
                    }
                  >

                    <option value="All">
                      All Segments
                    </option>

                    <option value="High Value">
                      High Value
                    </option>

                    <option value="Regular">
                      Regular
                    </option>

                    <option value="New">
                      New
                    </option>

                    <option value="At Risk">
                      At Risk
                    </option>

                  </select>

                </div>

              </div>


              <div className="customer-grid">

                {filteredCustomers.length === 0 ? (

                  <div className="empty-state">

                    <div>
                      👥
                    </div>

                    <h3>
                      No customers found
                    </h3>

                    <p>
                      Add a customer or
                      change your search.
                    </p>

                  </div>

                ) : (

                  filteredCustomers.map(
                    customer => (

                      <CustomerCard
                        key={customer.id}
                        customer={customer}
                        onView={() =>
                          setSelectedCustomer(
                            customer
                          )
                        }
                        onEdit={() =>
                          edit(customer)
                        }
                        onDelete={() =>
                          remove(customer.id)
                        }
                      />

                    )
                  )

                )}

              </div>

            </section>

          </>

        )}


        {/* ================================================= */}
        {/* ANALYTICS PAGE */}
        {/* ================================================= */}

        {activeMenu === 'Analytics' && (

          <section className="analytics-page">


            {/* PAGE HEADER */}

            <section className="welcome-section">

              <div>

                <h2>
                  Customer Analytics
                </h2>

                <p>
                  Understand customer behavior,
                  revenue, engagement and
                  business performance.
                </p>

              </div>


              <div className="date-box">

                <span>
                  Analytics
                </span>

                <strong>
                  Live
                </strong>

              </div>

            </section>


            {/* ANALYTICS KPI */}

            <section className="cards">

              <Card
                icon="👥"
                title="Total Customers"
                value={customers.length}
                color="blue"
              />


              <Card
                icon="💰"
                title="Total Revenue"
                value={`₹${totalRevenue.toLocaleString(
                  'en-IN'
                )}`}
                color="green"
              />


              <Card
                icon="🛒"
                title="Total Orders"
                value={totalOrders.toLocaleString(
                  'en-IN'
                )}
                color="purple"
              />


              <Card
                icon="⚠"
                title="At Risk"
                value={atRiskCount}
                color="red"
              />

            </section>


            {/* CHART ROW 1 */}

            <section className="analytics-chart-grid">


              {/* CUSTOMER DISTRIBUTION */}

              <div className="panel chart-panel">

                <div className="panel-title">

                  <div>

                    <h2>
                      Customer Distribution
                    </h2>

                    <p>
                      Customers by segment
                    </p>

                  </div>

                  <span className="analytics-icon">
                    📊
                  </span>

                </div>


                <div className="chart-container">

                  <ResponsiveContainer
                    width="100%"
                    height={320}
                  >

                    <PieChart>

                      <Pie
                        data={segmentData}
                        cx="50%"
                        cy="45%"
                        innerRadius={70}
                        outerRadius={110}
                        paddingAngle={4}
                        dataKey="value"
                      >

                        {segmentData.map(
                          (entry, index) => (

                            <Cell
                              key={`cell-${index}`}
                              fill={
                                SEGMENT_COLORS[
                                  index
                                ]
                              }
                            />

                          )
                        )}

                      </Pie>


                      <Tooltip />


                      <Legend />

                    </PieChart>

                  </ResponsiveContainer>

                </div>

              </div>


              {/* REVENUE BY SEGMENT */}

              <div className="panel chart-panel">

                <div className="panel-title">

                  <div>

                    <h2>
                      Revenue by Segment
                    </h2>

                    <p>
                      Customer purchase contribution
                    </p>

                  </div>

                  <span className="analytics-icon">
                    💰
                  </span>

                </div>


                <div className="chart-container">

                  <ResponsiveContainer
                    width="100%"
                    height={320}
                  >

                    <BarChart
                      data={
                        segmentRevenueData
                      }
                      margin={{
                        top: 10,
                        right: 20,
                        left: 10,
                        bottom: 10
                      }}
                    >

                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#e5e7eb"
                      />


                      <XAxis
                        dataKey="segment"
                        tick={{
                          fontSize: 12
                        }}
                      />


                      <YAxis
                        tick={{
                          fontSize: 12
                        }}
                      />


                      <Tooltip
                        formatter={(value) =>
                          `₹${Number(
                            value
                          ).toLocaleString(
                            'en-IN'
                          )}`
                        }
                      />


                      <Bar
                        dataKey="revenue"
                        fill="#2563eb"
                        radius={[
                          6,
                          6,
                          0,
                          0
                        ]}
                      />

                    </BarChart>

                  </ResponsiveContainer>

                </div>

              </div>

            </section>


            {/* CHART ROW 2 */}

            <section className="analytics-chart-grid">


              {/* ORDERS BY SEGMENT */}

              <div className="panel chart-panel">

                <div className="panel-title">

                  <div>

                    <h2>
                      Orders by Segment
                    </h2>

                    <p>
                      Customer order activity
                    </p>

                  </div>

                  <span className="analytics-icon">
                    🛒
                  </span>

                </div>


                <div className="chart-container">

                  <ResponsiveContainer
                    width="100%"
                    height={320}
                  >

                    <BarChart
                      data={
                        segmentOrdersData
                      }
                      margin={{
                        top: 10,
                        right: 20,
                        left: 10,
                        bottom: 10
                      }}
                    >

                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#e5e7eb"
                      />


                      <XAxis
                        dataKey="segment"
                        tick={{
                          fontSize: 12
                        }}
                      />


                      <YAxis
                        tick={{
                          fontSize: 12
                        }}
                      />


                      <Tooltip />


                      <Bar
                        dataKey="orders"
                        fill="#7c3aed"
                        radius={[
                          6,
                          6,
                          0,
                          0
                        ]}
                      />

                    </BarChart>

                  </ResponsiveContainer>

                </div>

              </div>


              {/* TOP CUSTOMERS */}

              <div className="panel chart-panel">

                <div className="panel-title">

                  <div>

                    <h2>
                      Top Customers
                    </h2>

                    <p>
                      Highest purchase value
                    </p>

                  </div>

                  <span className="analytics-icon">
                    🏆
                  </span>

                </div>


                <div className="chart-container">

                  <ResponsiveContainer
                    width="100%"
                    height={320}
                  >

                    <BarChart
                      layout="vertical"
                      data={
                        topCustomerChartData
                      }
                      margin={{
                        top: 10,
                        right: 20,
                        left: 30,
                        bottom: 10
                      }}
                    >

                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#e5e7eb"
                      />


                      <XAxis
                        type="number"
                      />


                      <YAxis
                        type="category"
                        dataKey="name"
                        width={100}
                      />


                      <Tooltip
                        formatter={(value) =>
                          `₹${Number(
                            value
                          ).toLocaleString(
                            'en-IN'
                          )}`
                        }
                      />


                      <Bar
                        dataKey="purchase"
                        fill="#16a34a"
                        radius={[
                          0,
                          6,
                          6,
                          0
                        ]}
                      />

                    </BarChart>

                  </ResponsiveContainer>

                </div>

              </div>

            </section>


            {/* BUSINESS INSIGHTS */}

            <section className="panel insights-panel">

              <div className="panel-title">

                <div>

                  <h2>
                    Business Insights
                  </h2>

                  <p>
                    Automatically generated
                    from current customer data.
                  </p>

                </div>

                <span className="analytics-icon">
                  💡
                </span>

              </div>


              <div className="insights-grid">


                <div className="insight-card blue">

                  <span>
                    👥
                  </span>

                  <div>

                    <strong>
                      {customers.length}
                      {' '}
                      Customers
                    </strong>

                    <p>
                      Total customers currently
                      registered on the platform.
                    </p>

                  </div>

                </div>


                <div className="insight-card green">

                  <span>
                    💰
                  </span>

                  <div>

                    <strong>
                      ₹
                      {totalRevenue.toLocaleString(
                        'en-IN'
                      )}
                    </strong>

                    <p>
                      Total customer purchase
                      value.
                    </p>

                  </div>

                </div>


                <div className="insight-card red">

                  <span>
                    ⚠
                  </span>

                  <div>

                    <strong>
                      {atRiskCount}
                      {' '}
                      At-Risk Customers
                    </strong>

                    <p>
                      Customers that may require
                      retention attention.
                    </p>

                  </div>

                </div>


                <div className="insight-card purple">

                  <span>
                    ⭐
                  </span>

                  <div>

                    <strong>
                      {highValueCount}
                      {' '}
                      High-Value Customers
                    </strong>

                    <p>
                      Customers generating
                      significant purchase value.
                    </p>

                  </div>

                </div>

              </div>

            </section>

          </section>

        )}


        {/* ================================================= */}
        {/* SETTINGS PAGE */}
        {/* ================================================= */}

        {activeMenu === 'Settings' && (

          <section className="settings-page">

            <div className="settings-hero">
              <div>
                <div className="settings-eyebrow">
                  <Settings size={16} />
                  SYSTEM CONFIGURATION
                </div>

                <h2>Settings</h2>

                <p>
                  Personalize the customer intelligence platform,
                  dashboard behavior and notification preferences.
                </p>
              </div>

              <div className="settings-hero-icon">
                <SlidersHorizontal size={28} />
              </div>
            </div>


            <div className="settings-form-grid">

              <div className="settings-side">

                <div className="settings-side-title">
                  <Settings size={18} />
                  <span>Configuration</span>
                </div>

                <button className="settings-side-item active">
                  <User size={17} />
                  Profile
                </button>

                <button
                  type="button"
                  className="settings-side-item"
                  onClick={() => updateSetting(
                    'darkMode',
                    !settings.darkMode
                  )}
                >
                  {settings.darkMode
                    ? <Moon size={17} />
                    : <Sun size={17} />}
                  Appearance
                </button>

                <button
                  type="button"
                  className="settings-side-item"
                  onClick={() => updateSetting(
                    'notifications',
                    !settings.notifications
                  )}
                >
                  <Bell size={17} />
                  Notifications
                </button>

                <button
                  type="button"
                  className="settings-side-item"
                  onClick={() => updateSetting(
                    'autoRefresh',
                    !settings.autoRefresh
                  )}
                >
                  <RefreshCw size={17} />
                  Data Refresh
                </button>

              </div>


              <div className="settings-content">

                <div className="settings-card">

                  <div className="settings-card-header">
                    <div>
                      <h3>Profile</h3>
                      <p className="settings-description">
                        Information shown in the application header.
                      </p>
                    </div>
                    <div className="settings-card-icon">
                      <User size={19} />
                    </div>
                  </div>


                  <div className="settings-input-grid">

                    <div className="form-group">
                      <label>Display Name</label>
                      <input
                        value={settings.displayName}
                        onChange={e =>
                          updateSetting(
                            'displayName',
                            e.target.value
                          )
                        }
                        placeholder="Your display name"
                      />
                    </div>

                    <div className="form-group">
                      <label>Role</label>
                      <input
                        value={settings.role}
                        onChange={e =>
                          updateSetting(
                            'role',
                            e.target.value
                          )
                        }
                        placeholder="Administrator"
                      />
                    </div>

                  </div>

                </div>


                <div className="settings-card">

                  <div className="settings-card-header">
                    <div>
                      <h3>Appearance</h3>
                      <p className="settings-description">
                        Change how the platform looks on your screen.
                      </p>
                    </div>
                    <div className="settings-card-icon">
                      <Palette size={19} />
                    </div>
                  </div>


                  <ToggleRow
                    title="Dark Mode"
                    description="Use a darker interface for low-light environments."
                    checked={settings.darkMode}
                    onChange={() =>
                      updateSetting(
                        'darkMode',
                        !settings.darkMode
                      )
                    }
                  />


                  <ToggleRow
                    title="Compact Layout"
                    description="Reduce spacing to display more customer information at once."
                    checked={settings.compactMode}
                    onChange={() =>
                      updateSetting(
                        'compactMode',
                        !settings.compactMode
                      )
                    }
                  />

                </div>


                <div className="settings-card">

                  <div className="settings-card-header">
                    <div>
                      <h3>Dashboard & Data</h3>
                      <p className="settings-description">
                        Control customer list defaults and automatic data refresh.
                      </p>
                    </div>
                    <div className="settings-card-icon">
                      <Database size={19} />
                    </div>
                  </div>


                  <div className="settings-input-grid">

                    <div className="form-group">
                      <label>Default Customer View</label>

                      <select
                        value={settings.defaultCustomerView}
                        onChange={e =>
                          updateSetting(
                            'defaultCustomerView',
                            e.target.value
                          )
                        }
                      >
                        <option value="All">All Customers</option>
                        <option value="High Value">High Value</option>
                        <option value="Regular">Regular</option>
                        <option value="New">New</option>
                        <option value="At Risk">At Risk</option>
                      </select>
                    </div>


                    <div className="form-group">
                      <label>Refresh Interval</label>

                      <select
                        value={settings.refreshInterval}
                        disabled={!settings.autoRefresh}
                        onChange={e =>
                          updateSetting(
                            'refreshInterval',
                            Number(e.target.value)
                          )
                        }
                      >
                        <option value={30}>Every 30 seconds</option>
                        <option value={60}>Every 1 minute</option>
                        <option value={300}>Every 5 minutes</option>
                      </select>
                    </div>

                  </div>


                  <ToggleRow
                    title="Automatic Data Refresh"
                    description="Automatically reload customer and dashboard data at the selected interval."
                    checked={settings.autoRefresh}
                    onChange={() =>
                      updateSetting(
                        'autoRefresh',
                        !settings.autoRefresh
                      )
                    }
                  />

                </div>


                <div className="settings-card">

                  <div className="settings-card-header">
                    <div>
                      <h3>Notifications</h3>
                      <p className="settings-description">
                        Control platform notification preferences.
                      </p>
                    </div>
                    <div className="settings-card-icon">
                      <Bell size={19} />
                    </div>
                  </div>


                  <ToggleRow
                    title="Customer Alerts"
                    description="Show alerts and status messages for customer operations."
                    checked={settings.notifications}
                    onChange={() =>
                      updateSetting(
                        'notifications',
                        !settings.notifications
                      )
                    }
                  />


                  <div className="settings-rule-preview">
                    <ShieldCheck size={18} />

                    <div>
                      <strong>
                        Current notification status
                      </strong>

                      <p>
                        {settings.notifications
                          ? 'Notifications are enabled.'
                          : 'Notifications are currently disabled.'}
                      </p>
                    </div>
                  </div>

                </div>


                <div className="settings-card">

                  <div className="settings-card-header">
                    <div>
                      <h3>System Actions</h3>
                      <p className="settings-description">
                        Useful actions for maintaining the dashboard.
                      </p>
                    </div>
                    <div className="settings-card-icon">
                      <Activity size={19} />
                    </div>
                  </div>


                  <div className="settings-actions">

                    <button
                      type="button"
                      className="primary-button"
                      onClick={refreshNow}
                    >
                      <RefreshCw size={16} />
                      Refresh Data Now
                    </button>


                    <button
                      type="button"
                      className="secondary"
                      onClick={resetSettings}
                    >
                      <RotateCcw size={16} />
                      Reset Preferences
                    </button>

                  </div>


                  <div className="settings-saved">
                    <Save size={15} />
                    Settings are saved automatically on this device.
                  </div>

                </div>

              </div>

            </div>

          </section>

        )}

          </main>
        </div>
      </div>

      {/* ================================================= */}
      {/* CUSTOMER PROFILE MODAL */}
      {/* ================================================= */}

      {selectedCustomer && (

        <CustomerProfile

          customer={
            selectedCustomer
          }

          onClose={() =>
            setSelectedCustomer(null)
          }

          onEdit={() => {

            edit(
              selectedCustomer
            )

            setSelectedCustomer(null)

          }}

        />

      )}

    </div>

  )

}


/* ========================================================= */
/* CARD COMPONENT */
/* ========================================================= */

function Card({
  icon,
  title,
  value,
  color
}) {

  return (

    <div
      className={`card ${color}`}
    >

      <div className="card-icon">
        {icon}
      </div>

      <div>

        <span>
          {title}
        </span>

        <strong>
          {value}
        </strong>

      </div>

    </div>

  )

}


/* ========================================================= */
/* AVATAR */
/* ========================================================= */

function Avatar({ name }) {

  const initials =
    (name || 'Customer')
      .split(' ')
      .map(
        word => word[0]
      )
      .join('')
      .substring(0, 2)
      .toUpperCase()


  return (

    <div className="avatar">

      {initials}

    </div>

  )

}


/* ========================================================= */
/* CUSTOMER CARD */
/* ========================================================= */

function CustomerCard({
  customer,
  onView,
  onEdit,
  onDelete
}) {

  const score =
    calculateScore(customer)


  return (

    <div className="customer-card">


      <div className="customer-card-header">

        <Avatar
          name={customer.name}
        />


        <div className="customer-main-info">

          <h3>
            {customer.name}
          </h3>

          <span>
            {customer.email}
          </span>

        </div>


        <span
          className={`badge ${getBadgeClass(
            customer.segment
          )}`}
        >
          {customer.segment}
        </span>

      </div>


      <div className="customer-contact">

        <span>
          📞 {customer.phone || 'No phone'}
        </span>

      </div>


      <div className="customer-stats">


        <div>

          <span>
            Purchase
          </span>

          <strong>
            ₹
            {Number(
              customer.totalPurchase || 0
            ).toLocaleString(
              'en-IN'
            )}
          </strong>

        </div>


        <div>

          <span>
            Orders
          </span>

          <strong>
            {customer.orders || 0}
          </strong>

        </div>


        <div>

          <span>
            Tickets
          </span>

          <strong>
            {customer.supportTickets || 0}
          </strong>

        </div>


      </div>


      <div className="score-section">

        <div className="score-header">

          <span>
            Intelligence Score
          </span>

          <strong>
            {score}/100
          </strong>

        </div>


        <div className="score-bar">

          <div
            style={{
              width: `${score}%`
            }}
          ></div>

        </div>

      </div>


      <div className="customer-actions">

        <button
          className="view-button"
          onClick={onView}
        >
          <Eye size={15} />
          View Profile
        </button>


        <button
          className="small"
          onClick={onEdit}
        >
          <Pencil size={14} />
          Edit
        </button>


        <button
          className="small danger"
          onClick={onDelete}
        >
          <Trash2 size={14} />
          Delete
        </button>

      </div>

    </div>

  )

}


/* ========================================================= */
/* CUSTOMER PROFILE */
/* ========================================================= */

function CustomerProfile({
  customer,
  onClose,
  onEdit
}) {

  const score =
    calculateScore(customer)


  return (

    <div className="modal-overlay">


      <div className="profile-modal">


        <button
          className="modal-close"
          onClick={onClose}
        >
          ×
        </button>


        <div className="profile-header">

          <Avatar
            name={customer.name}
          />


          <div>

            <h2>
              {customer.name}
            </h2>


            <span
              className={`badge ${getBadgeClass(
                customer.segment
              )}`}
            >
              {customer.segment}
            </span>

          </div>

        </div>


        <div className="profile-contact">

          <p>
            📧 {customer.email}
          </p>

          <p>
            📞
            {' '}
            {customer.phone ||
              'No phone number'}
          </p>

        </div>


        <div className="profile-stat-grid">


          <ProfileStat
            title="Total Purchase"
            value={
              `₹${Number(
                customer.totalPurchase || 0
              ).toLocaleString(
                'en-IN'
              )}`
            }
          />


          <ProfileStat
            title="Orders"
            value={
              customer.orders || 0
            }
          />


          <ProfileStat
            title="Support Tickets"
            value={
              customer.supportTickets || 0
            }
          />


        </div>


        <div className="profile-intelligence">

          <h3>
            Customer Intelligence
          </h3>


          <div className="profile-score">

            <div className="score-circle">
              {score}
            </div>


            <div>

              <strong>
                Customer Intelligence Score
              </strong>


              <p>

                {score >= 80

                  ? 'Strong customer relationship'

                  : score >= 50

                    ? 'Moderate customer engagement'

                    : 'Customer needs attention'

                }

              </p>

            </div>

          </div>


          <div className="intelligence-row">

            <span>
              Engagement
            </span>


            <strong>

              {customer.orders >= 10

                ? 'High'

                : customer.orders >= 5

                  ? 'Medium'

                  : 'Low'

              }

            </strong>

          </div>


          <div className="intelligence-row">

            <span>
              Risk Level
            </span>


            <strong
              className={
                customer.segment === 'At Risk'
                  ? 'risk-high'
                  : 'risk-low'
              }
            >

              {customer.segment === 'At Risk'
                ? 'High'
                : 'Low'}

            </strong>

          </div>

        </div>


        <button
          className="primary-button full-button"
          onClick={onEdit}
        >
          ✏ Edit Customer
        </button>

      </div>

    </div>

  )

}


/* ========================================================= */
/* PROFILE STAT */
/* ========================================================= */

function ProfileStat({
  title,
  value
}) {

  return (

    <div className="profile-stat">

      <span>
        {title}
      </span>

      <strong>
        {value}
      </strong>

    </div>

  )

}


/* ========================================================= */
/* SEGMENT BAR */
/* ========================================================= */

function SegmentBar({
  label,
  count,
  total,
  color
}) {

  const percentage =
    total
      ? Math.round(
          (count / total) * 100
        )
      : 0


  return (

    <div className="segment-row">


      <div className="segment-header">

        <span>
          {label}
        </span>


        <strong>
          {count}
          {' '}
          ({percentage}%)
        </strong>

      </div>


      <div className="segment-bar">

        <div
          className={color}
          style={{
            width: `${percentage}%`
          }}
        ></div>

      </div>

    </div>

  )

}


/* ========================================================= */
/* OVERVIEW ROW */
/* ========================================================= */

function OverviewRow({
  label,
  value
}) {

  return (

    <div className="overview-row">

      <span>
        {label}
      </span>

      <strong>
        {value}
      </strong>

    </div>

  )

}


/* ========================================================= */
/* CUSTOMER INTELLIGENCE SCORE */
/* ========================================================= */

function calculateScore(
  customer
) {

  let score = 30


  const purchase =
    Number(
      customer.totalPurchase || 0
    )


  const orders =
    Number(
      customer.orders || 0
    )


  const tickets =
    Number(
      customer.supportTickets || 0
    )


  /* PURCHASE SCORE */

  if (purchase >= 100000) {

    score += 30

  } else if (purchase >= 50000) {

    score += 20

  } else if (purchase >= 10000) {

    score += 10

  }


  /* ORDER SCORE */

  if (orders >= 20) {

    score += 25

  } else if (orders >= 10) {

    score += 20

  } else if (orders >= 5) {

    score += 10

  }


  /* SUPPORT SCORE */

  if (tickets === 0) {

    score += 15

  } else if (tickets <= 2) {

    score += 10

  } else if (tickets >= 5) {

    score -= 10

  }


  return Math.max(
    0,
    Math.min(
      100,
      score
    )
  )

}


/* ========================================================= */
/* BADGE CLASS */
/* ========================================================= */

function getBadgeClass(
  segment
) {

  return (
    segment ||
    'Regular'
  )
    .replace(
      ' ',
      '-'
    )
    .toLowerCase()

}


function ToggleRow({
  title,
  description,
  checked,
  onChange
}) {
  return (
    <div className="toggle-row">
      <div>
        <strong>{title}</strong>
        <p>{description}</p>
      </div>

      <button
        type="button"
        className={`toggle ${checked ? 'on' : ''}`}
        onClick={onChange}
        aria-label={`${title} ${checked ? 'on' : 'off'}`}
      >
        <span></span>
      </button>
    </div>
  )
}


/* ========================================================= */
/* EXPORT */
/* ========================================================= */

export default App