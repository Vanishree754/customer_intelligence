import { useState } from 'react'
import { login } from './services/api'
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react'

function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Please enter your email and password.')
      return
    }

    try {
      setLoading(true)

      const response = await login(email.trim(), password)

      // Send logged-in user information to App.jsx
      onLogin(response.data)

    } catch (error) {
      if (error.response?.status === 401) {
        setError('Invalid email or password.')
      } else if (error.response?.data?.message) {
        setError(error.response.data.message)
      } else {
        setError(
          'Unable to connect to the server. Make sure Spring Boot is running on port 8080.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">

      {/* Left branding section */}
      <div className="login-brand">

        <div className="login-logo">
          A
        </div>

        <h1>AEP</h1>

        <h2>
          Customer Intelligence
          <br />
          Platform
        </h2>

        <p>
          Enterprise customer management,
          intelligence and analytics in one place.
        </p>

        <div className="login-feature">
          <ShieldCheck size={20} />
          <span>Secure customer data</span>
        </div>

        <div className="login-feature">
          <ShieldCheck size={20} />
          <span>Real-time customer analytics</span>
        </div>

        <div className="login-feature">
          <ShieldCheck size={20} />
          <span>Intelligent customer insights</span>
        </div>

      </div>


      {/* Login section */}
      <div className="login-container">

        <div className="login-card">

          <div className="login-card-header">

            <div className="login-icon">
              <LockKeyhole size={25} />
            </div>

            <h1>Welcome back</h1>

            <p>
              Sign in to your AEP Customer Intelligence account
            </p>

          </div>


          {error && (
            <div className="login-error">
              {error}
            </div>
          )}


          <form onSubmit={handleSubmit}>

            {/* Email */}
            <div className="login-field">

              <label>Email Address</label>

              <div className="login-input-wrapper">

                <Mail size={19} />

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />

              </div>

            </div>


            {/* Password */}
            <div className="login-field">

              <label>Password</label>

              <div className="login-input-wrapper">

                <LockKeyhole size={19} />

                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>

            </div>


            {/* Login button */}
            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >

              {loading ? (
                <>
                  <span className="login-spinner"></span>
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}

            </button>

          </form>


          <div className="login-footer">

            <div className="security-status">
              <span></span>
              Secure authentication
            </div>

            <p>
              AEP Customer Intelligence Platform
            </p>

          </div>

        </div>

      </div>

    </div>
  )
}

export default Login