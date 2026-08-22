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

<<<<<<< HEAD
  // Client-side password validation to match server rules
  function validatePassword(password: string): string | null {
    if (password.length < 8) return 'Password must be at least 8 characters'
    if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter'
    if (!/[0-9]/.test(password)) return 'Password must contain at least one number'
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) return 'Password must contain at least one special character'
=======
  function validatePassword(password: string): string | null {
    if (password.length < 8) return 'Password must be at least 8 characters'
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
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
<<<<<<< HEAD
      setSuccessMessage(res.message)
      // Redirect to login after a brief delay so they can read the message
      setTimeout(() => navigate('/login'), 4000)
=======
      setSuccessMessage(res.message || 'Account created successfully!')
      setTimeout(() => navigate('/login'), 2500)
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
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
        setGlobalError(resp?.message ?? 'Failed to register account. Please verify your details.')
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (successMessage) {
    return (
      <div className="auth-page">
<<<<<<< HEAD
        <div className="auth-card auth-card--success">
          <div className="auth-success-icon">✨</div>
          <h1 className="auth-title">Check your email</h1>
          <p className="auth-subtitle">{successMessage}</p>
          <Link to="/login" className="btn btn--secondary btn--full" style={{ marginTop: '24px' }}>
            Go to Sign In
=======
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
          <h1 className="auth-title">Account Created!</h1>
          <p className="auth-subtitle" style={{ marginTop: '0.5rem', marginBottom: '1.5rem' }}>
            {successMessage}
          </p>
          <Link to="/login" className="btn btn--primary" style={{ width: '100%' }}>
            Proceed to Sign In →
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
<<<<<<< HEAD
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
=======
        {/* Header */}
        <div className="auth-header">
          <div className="auth-brand-badge">
            <span className="auth-brand-logo">DF</span>
            <span>Dayflow HRMS</span>
          </div>
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Join the organization's workforce platform</p>
        </div>

        {globalError && (
          <div className="auth-alert-error" role="alert" id="signup-global-error">
            <span>⚠️</span>
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
            <span>{globalError}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate id="signup-form">
<<<<<<< HEAD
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
=======
          {/* Employee ID */}
          {formData.role !== 'Admin' && (
            <div className="auth-form-group">
              <label htmlFor="signup-employee-id" className="auth-label">
                Employee ID
              </label>
              <div className="auth-input-wrapper">
                <span className="auth-input-icon">🪪</span>
                <input
                  id="signup-employee-id"
                  type="text"
                  className={`auth-input ${getFieldError('employeeId') ? 'auth-input--error' : ''}`}
                  placeholder="e.g. EMP-009"
                  value={formData.employeeId}
                  onChange={(e) => setFormData((f) => ({ ...f, employeeId: e.target.value }))}
                  required
                />
              </div>
              {getFieldError('employeeId') && (
                <p className="auth-field-error" id="signup-employee-id-error">{getFieldError('employeeId')}</p>
              )}
            </div>
          )}

          {/* Email Address */}
          <div className="auth-form-group">
            <label htmlFor="signup-email" className="auth-label">
              Work Email Address
            </label>
            <div className="auth-input-wrapper">
              <span className="auth-input-icon">✉️</span>
              <input
                id="signup-email"
                type="email"
                className={`auth-input ${getFieldError('email') ? 'auth-input--error' : ''}`}
                placeholder="employee@dayflow.internal"
                value={formData.email}
                onChange={(e) => setFormData((f) => ({ ...f, email: e.target.value }))}
                required
              />
            </div>
            {getFieldError('email') && (
              <p className="auth-field-error" id="signup-email-error">{getFieldError('email')}</p>
            )}
          </div>

          {/* Password */}
          <div className="auth-form-group">
            <label htmlFor="signup-password" className="auth-label">
              Password (min 8 characters)
            </label>
            <div className="auth-input-wrapper">
              <span className="auth-input-icon">🔒</span>
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                className={`auth-input ${getFieldError('password') ? 'auth-input--error' : ''}`}
                placeholder="Create a secure password"
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
                value={formData.password}
                onChange={(e) => setFormData((f) => ({ ...f, password: e.target.value }))}
                required
              />
              <button
                type="button"
                id="signup-toggle-password"
<<<<<<< HEAD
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
=======
                className="auth-toggle-pwd"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {getFieldError('password') && (
              <p className="auth-field-error" id="signup-password-error">{getFieldError('password')}</p>
            )}
          </div>

          {/* Role Selection */}
          <div className="auth-form-group">
            <label className="auth-label">Select System Role</label>
            <div className="role-cards-grid">
              <button
                type="button"
                className={`role-card-option ${formData.role === 'Employee' ? 'role-card-option--active' : ''}`}
                onClick={() => setFormData((f) => ({ ...f, role: 'Employee' }))}
              >
                <div className="role-card-title">
                  <span>👤</span> Employee
                </div>
                <div className="role-card-desc">Attendance, leaves, profile & salary</div>
              </button>

              <button
                type="button"
                className={`role-card-option ${formData.role === 'Admin' ? 'role-card-option--active' : ''}`}
                onClick={() => setFormData((f) => ({ ...f, role: 'Admin' }))}
              >
                <div className="role-card-title">
                  <span>👑</span> Admin / HR
                </div>
                <div className="role-card-desc">Full access & team management</div>
              </button>
            </div>
          </div>

          <button
            type="submit"
            id="signup-submit"
            className="btn btn--primary"
            style={{ width: '100%', padding: '0.85rem 1rem', marginTop: '0.5rem' }}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating Account…' : 'Register Account →'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" id="signup-login-link">
            Sign in
          </Link>
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
        </p>
      </div>
    </div>
  )
}
