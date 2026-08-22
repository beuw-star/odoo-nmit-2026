import React, { useState, type FormEvent } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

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

  const handleFillDemo = (email: string, pass = 'password123') => {
    setFormData({ email, password: pass })
    setErrors([])
    setGlobalError('')
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors([])
    setGlobalError('')
    setIsSubmitting(true)

    try {
      await login(formData)
      navigate(from ?? '/dashboard', { replace: true })
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { message?: string; data?: FieldError[] } }
      }
      const resp = axiosErr.response?.data
      if (resp?.data && Array.isArray(resp.data)) {
        setErrors(resp.data)
      } else {
        setGlobalError(resp?.message ?? 'Invalid credentials. Please verify your email and password.')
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
            <span>{globalError}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate id="signin-form">
          {/* Email */}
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
            )}
          </div>

          {/* Password */}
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
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData((f) => ({ ...f, password: e.target.value }))}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                id="signin-toggle-password"
                className="auth-toggle-pwd"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {getFieldError('password') && (
              <p className="auth-field-error" id="signin-password-error">{getFieldError('password')}</p>
            )}
          </div>

          <button
            type="submit"
            id="signin-submit"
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
          </Link>
        </p>
      </div>
    </div>
  )
}
