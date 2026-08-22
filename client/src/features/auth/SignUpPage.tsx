import React, { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import type { UserRole } from '../../context/AuthContext'

interface FieldError {
  msg: string
  path: string
}

export default function SignUpPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    employeeId: '',
    email: '',
    password: '',
    role: 'Employee' as UserRole,
  })
  const [errors, setErrors] = useState<FieldError[]>([])
  const [globalError, setGlobalError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  function getFieldError(path: string) {
    return errors.find((e) => e.path === path)?.msg ?? ''
  }

  // Client-side password validation to match server rules
  function validatePassword(password: string): string | null {
    if (password.length < 8) return 'Password must be at least 8 characters'
    if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter'
    if (!/[0-9]/.test(password)) return 'Password must contain at least one number'
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) return 'Password must contain at least one special character'
    return null
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setErrors([])
    setGlobalError('')
    setSuccessMessage('')

    const passwordError = validatePassword(formData.password)
    if (passwordError) {
      setErrors([{ path: 'password', msg: passwordError }])
      return
    }

    setIsSubmitting(true)

    try {
      const res = await register(formData)
      setSuccessMessage(res.message)
      // Redirect to login after a brief delay so they can read the message
      setTimeout(() => navigate('/login'), 4000)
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

  if (successMessage) {
    return (
      <div className="auth-page">
        <div className="auth-card auth-card--success">
          <div className="auth-success-icon">✨</div>
          <h1 className="auth-title">Check your email</h1>
          <p className="auth-subtitle">{successMessage}</p>
          <Link to="/login" className="btn btn--secondary btn--full" style={{ marginTop: '24px' }}>
            Go to Sign In
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">
            <span className="auth-logo-icon">⚡</span>
            <span className="auth-logo-text">Dayflow</span>
          </div>
          <h1 className="auth-title">Create an account</h1>
          <p className="auth-subtitle">Join the HRMS platform</p>
        </div>

        {globalError && (
          <div className="auth-alert auth-alert--error" role="alert" id="signup-global-error">
            <span className="auth-alert-icon">⚠</span>
            <span>{globalError}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate id="signup-form">
          <div className="form-group">
            <label htmlFor="signup-employee-id" className="form-label">Employee ID</label>
            <input
              id="signup-employee-id"
              type="text"
              className={`form-input ${getFieldError('employeeId') ? 'form-input--error' : ''}`}
              placeholder="e.g. EMP123"
              value={formData.employeeId}
              onChange={(e) => setFormData((f) => ({ ...f, employeeId: e.target.value }))}
              required
            />
            {getFieldError('employeeId') && (
              <p className="form-error" id="signup-employee-id-error">{getFieldError('employeeId')}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="signup-email" className="form-label">Email address</label>
            <input
              id="signup-email"
              type="email"
              className={`form-input ${getFieldError('email') ? 'form-input--error' : ''}`}
              placeholder="you@company.com"
              value={formData.email}
              onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))}
              required
            />
            {getFieldError('email') && (
              <p className="form-error" id="signup-email-error">{getFieldError('email')}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="signup-password" className="form-label">Password</label>
            <div className="form-input-wrapper">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                className={`form-input form-input--with-action ${getFieldError('password') ? 'form-input--error' : ''}`}
                placeholder="Create a strong password"
                value={formData.password}
                onChange={(e) => setFormData((f) => ({ ...f, password: e.target.value }))}
                required
              />
              <button
                type="button"
                id="signup-toggle-password"
                className="form-input-action"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁'}
              </button>
            </div>
            {getFieldError('password') && (
              <p className="form-error" id="signup-password-error">{getFieldError('password')}</p>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="signup-role" className="form-label">Role</label>
            <select
              id="signup-role"
              className="form-input form-select"
              value={formData.role}
              onChange={(e) => setFormData((f) => ({ ...f, role: e.target.value as UserRole }))}
            >
              <option value="Employee">Employee</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <button type="submit" id="signup-submit" className="btn btn--primary btn--full" disabled={isSubmitting}>
            {isSubmitting ? (
              <span className="btn-loading"><span className="btn-spinner" /> Creating account…</span>
            ) : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer-text">
          Already have an account?{' '}
          <Link to="/login" id="signup-login-link" className="auth-link">Sign in</Link>
        </p>
      </div>
    </div>
  )
}
