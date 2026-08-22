import React, { useState, type FormEvent } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import type { UserRole } from '../../context/AuthContext'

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

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors([])
    setGlobalError('')
    setIsSubmitting(true)

    try {
      await login(formData)
      // Role-based redirect happens after login — auth context has the user
      // We can't read user from hook here since it updates async; navigate based on role
      // The App router handles role-based redirect via <Navigate> after state update
      navigate(from ?? '/dashboard', { replace: true })
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { message?: string; data?: FieldError[] } }
      }
      const resp = axiosErr.response?.data
      if (resp?.data && Array.isArray(resp.data)) {
        setErrors(resp.data)
      } else {
        setGlobalError(resp?.message ?? 'Something went wrong. Please try again.')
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
            <span>{globalError}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate id="signin-form">
          {/* Email */}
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
            )}
          </div>

          {/* Password */}
          <div className="form-group">
            <label htmlFor="signin-password" className="form-label">
              Password
            </label>
            <div className="form-input-wrapper">
              <input
                id="signin-password"
                type={showPassword ? 'text' : 'password'}
                className={`form-input form-input--with-action ${getFieldError('password') ? 'form-input--error' : ''}`}
                placeholder="Enter your password"
                value={formData.password}
                onChange={(e) => setFormData((f) => ({ ...f, password: e.target.value }))}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                id="signin-toggle-password"
                className="form-input-action"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁'}
              </button>
            </div>
            {getFieldError('password') && (
              <p className="form-error" id="signin-password-error">{getFieldError('password')}</p>
            )}
          </div>

          <button
            type="submit"
            id="signin-submit"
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
          </Link>
        </p>
      </div>
    </div>
  )
}
