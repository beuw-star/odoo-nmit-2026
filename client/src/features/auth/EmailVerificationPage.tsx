import React, { useEffect, useState, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import axios from 'axios'

export default function EmailVerificationPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')
  const [message, setMessage] = useState('Verifying your email address...')
  const effectRan = useRef(false)

  useEffect(() => {
    if (!token) {
      setStatus('error')
      setMessage('Invalid verification link. No token provided.')
      return
    }

    // Prevent double-firing in React 18 StrictMode
    if (effectRan.current) return
    effectRan.current = true

    axios
      .post('/api/auth/verify-email', { token })
      .then((res) => {
        setStatus('success')
        setMessage(res.data.message)
      })
      .catch((err) => {
        setStatus('error')
        setMessage(err.response?.data?.message || 'Verification failed. The link may have expired.')
      })
  }, [token])

  return (
    <div className="auth-page">
      <div className="auth-card auth-card--centered">
        {status === 'loading' && (
          <>
            <div className="auth-spinner auth-spinner--large" style={{ margin: '0 auto 24px' }} />
            <h1 className="auth-title">Verifying...</h1>
            <p className="auth-subtitle">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="auth-success-icon">✓</div>
            <h1 className="auth-title">Email Verified!</h1>
            <p className="auth-subtitle">{message}</p>
            <Link to="/login" className="btn btn--primary" style={{ marginTop: '32px' }}>
              Sign In to Continue
            </Link>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="auth-alert-icon" style={{ fontSize: '48px', color: '#ef4444', marginBottom: '24px' }}>
              ⚠
            </div>
            <h1 className="auth-title">Verification Failed</h1>
            <p className="auth-subtitle">{message}</p>
            <Link to="/login" className="btn btn--secondary" style={{ marginTop: '32px' }}>
              Return to Sign In
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
