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

  function validatePassword(password: string): string | null {
    if (password.length < 8) return 'Password must be at least 8 characters'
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
      setSuccessMessage(res.message || 'Account created successfully!')
      setTimeout(() => navigate('/login'), 2500)
    } catch (err: unknown) {
      const axiosErr = err as {
        response?: { data?: { message?: string; data?: FieldError[] } }
      }
      const resp = axiosErr.response?.data
      if (resp?.data && Array.isArray(resp.data)) {
        setErrors(resp.data)
      } else {
        setGlobalError(resp?.message ?? 'Failed to register account. Please verify your details.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  if (successMessage) {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🎉</div>
          <h1 className="auth-title">Account Created!</h1>
          <p className="auth-subtitle" style={{ marginTop: '0.5rem', marginBottom: '1.5rem' }}>
            {successMessage}
          </p>
          <Link to="/login" className="btn btn--primary" style={{ width: '100%' }}>
            Proceed to Sign In →
          </Link>
        </div>
      </div>
    )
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
          <h1 className="auth-title">Create Account</h1>
          <p className="auth-subtitle">Join the organization's workforce platform</p>
        </div>

        {globalError && (
          <div className="auth-alert-error" role="alert" id="signup-global-error">
            <span>⚠️</span>
            <span>{globalError}</span>
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit} noValidate id="signup-form">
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
                value={formData.password}
                onChange={(e) => setFormData((f) => ({ ...f, password: e.target.value }))}
                required
              />
              <button
                type="button"
                id="signup-toggle-password"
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
        </p>
      </div>
    </div>
  )
}
