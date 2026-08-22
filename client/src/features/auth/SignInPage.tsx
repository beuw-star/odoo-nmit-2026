import React, { useState, type FormEvent } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
<<<<<<< HEAD
import type { UserRole } from '../../context/AuthContext'
=======
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812

interface FieldError {
  msg: string
  path: string
}

export default function SignInPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname

  const [formData, setFormData] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState<FieldError[]>([])
  const [globalError, setGlobalError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  function getFieldError(path: string) {
    return errors.find((e) => e.path === path)?.msg ?? ''
  }

<<<<<<< HEAD
=======
  const handleFillDemo = (email: string, pass = 'password123') => {
    setFormData({ email, password: pass })
    setErrors([])
    setGlobalError('')
  }

>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors([])
    setGlobalError('')
    setIsSubmitting(true)

    try {
      await login(formData)
<<<<<<< HEAD
      // Role-based redirect happens after login — auth context has the user
      // We can't read user from hook here since it updates async; navigate based on role
      // The App router handles role-based redirect via <Navigate> after state update
=======
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
      navigate(from ?? '/dashboard', { replace: true })
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { message?: string; data?: FieldError[] } }
      }
      const resp = axiosErr.response?.data
      if (resp?.data && Array.isArray(resp.data)) {
        setErrors(resp.data)
      } else {
<<<<<<< HEAD
        setGlobalError(resp?.message ?? 'Something went wrong. Please try again.')
=======
        setGlobalError(resp?.message ?? 'Invalid credentials. Please verify your email and password.')
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Header */}
        <div className="auth-header">
<<<<<<< HEAD
          <div className="auth-logo">
            <span className="auth-logo-icon">⚡</span>
            <span className="auth-logo-text">Dayflow</span>
          </div>
          <h1 className="auth-title">Welcome back</h1>
          <p className="auth-subtitle">Sign in to your HRMS account</p>
        </div>

        {/* Global error banner */}
        {globalError && (
          <div className="auth-alert auth-alert--error" role="alert" id="signin-global-error">
            <span className="auth-alert-icon">⚠</span>
=======
          <div className="auth-brand-badge">
            <span className="auth-brand-logo">DF</span>
            <span>Dayflow HRMS</span>
          </div>
          <h1 className="auth-title">Welcome Back</h1>
          <p className="auth-subtitle">Sign in to your employee or admin portal</p>
        </div>

        {/* Global Error Banner */}
        {globalError && (
          <div className="auth-alert-error" role="alert" id="signin-global-error">
            <span>⚠️</span>
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
            <span>{globalError}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate id="signin-form">
          {/* Email */}
<<<<<<< HEAD
          <div className="form-group">
            <label htmlFor="signin-email" className="form-label">
              Email address
            </label>
            <input
              id="signin-email"
              type="email"
              className={`form-input ${getFieldError('email') ? 'form-input--error' : ''}`}
              placeholder="you@company.com"
              value={formData.email}
              onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))}
              autoComplete="email"
              required
            />
            {getFieldError('email') && (
              <p className="form-error" id="signin-email-error">{getFieldError('email')}</p>
=======
          <div className="auth-form-group">
            <label htmlFor="signin-email" className="auth-label">
              Work Email Address
            </label>
            <div className="auth-input-wrapper">
              <span className="auth-input-icon">✉️</span>
              <input
                id="signin-email"
                type="email"
                className={`auth-input ${getFieldError('email') ? 'auth-input--error' : ''}`}
                placeholder="name@dayflow.internal"
                value={formData.email}
                onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))}
                autoComplete="email"
                required
              />
            </div>
            {getFieldError('email') && (
              <p className="auth-field-error" id="signin-email-error">{getFieldError('email')}</p>
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
            )}
          </div>

          {/* Password */}
<<<<<<< HEAD
          <div className="form-group">
            <label htmlFor="signin-password" className="form-label">
              Password
            </label>
            <div className="form-input-wrapper">
              <input
                id="signin-password"
                type={showPassword ? 'text' : 'password'}
                className={`form-input form-input--with-action ${getFieldError('password') ? 'form-input--error' : ''}`}
=======
          <div className="auth-form-group">
            <label htmlFor="signin-password" className="auth-label">
              Password
            </label>
            <div className="auth-input-wrapper">
              <span className="auth-input-icon">🔒</span>
              <input
                id="signin-password"
                type={showPassword ? 'text' : 'password'}
                className={`auth-input ${getFieldError('password') ? 'auth-input--error' : ''}`}
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData((f) => ({ ...f, password: e.target.value }))}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                id="signin-toggle-password"
<<<<<<< HEAD
                className="form-input-action"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁'}
              </button>
            </div>
            {getFieldError('password') && (
              <p className="form-error" id="signin-password-error">{getFieldError('password')}</p>
=======
                className="auth-toggle-pwd"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {getFieldError('password') && (
              <p className="auth-field-error" id="signin-password-error">{getFieldError('password')}</p>
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
            )}
          </div>

          <button
            type="submit"
            id="signin-submit"
<<<<<<< HEAD
            className="btn btn--primary btn--full"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className="btn-loading">
                <span className="btn-spinner" /> Signing in…
              </span>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        <p className="auth-footer-text">
          Don't have an account?{' '}
          <Link to="/register" id="signin-register-link" className="auth-link">
            Create one
=======
            className="btn btn--primary"
            style={{ width: '100%', padding: '0.85rem 1rem', marginTop: '0.5rem' }}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in…' : 'Sign In to Dayflow →'}
          </button>
        </form>

        {/* Quick Demo Credentials for Fast Testing */}
        <div className="auth-demo-box">
          <div className="auth-demo-label">Quick Demo Access</div>
          <div className="auth-demo-buttons">
            <button
              type="button"
              className="btn-demo-quick"
              onClick={() => handleFillDemo('admin@dayflow.internal')}
            >
              👑 Admin Demo
            </button>
            <button
              type="button"
              className="btn-demo-quick"
              onClick={() => handleFillDemo('alex.rivera@dayflow.internal')}
            >
              👤 Employee Demo
            </button>
          </div>
        </div>

        <p className="auth-footer">
          Don't have an account yet?{' '}
          <Link to="/register" id="signin-register-link">
            Create an account
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
          </Link>
        </p>
      </div>
    </div>
  )
}
