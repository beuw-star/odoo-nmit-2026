import { useState, useEffect, useCallback, useRef } from 'react'
import { checkIn as apiCheckIn, checkOut as apiCheckOut, getMyRecords } from './attendanceApi.js'
import './attendance.css'

/**
 * CheckInOutButton
 *
 * Interactive punch-in / punch-out widget for employees with live clock,
 * duration timer, and real-time state feedback.
 *
 * Props:
 *   user       — { id, email, role } — current authenticated user context
 *   onAction   — optional callback fired after a successful check-in or check-out
 *   variant    — 'full' | 'compact' (default: 'full')
 */
export default function CheckInOutButton({ user, onAction, variant = 'full' }) {
  const [status, setStatus] = useState('loading') // 'loading' | 'not-started' | 'checked-in' | 'checked-out'
  const [checkInTime, setCheckInTime] = useState(null)
  const [checkOutTime, setCheckOutTime] = useState(null)
  const [elapsed, setElapsed] = useState(0) // seconds
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [currentTime, setCurrentTime] = useState(new Date())

  const timerRef = useRef(null)

  // Live clock tick
  useEffect(() => {
    const id = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  // Elapsed time ticker when checked in
  useEffect(() => {
    if (status === 'checked-in' && checkInTime) {
      timerRef.current = setInterval(() => {
        setElapsed(Math.max(0, Math.floor((Date.now() - new Date(checkInTime).getTime()) / 1000)))
      }, 1000)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [status, checkInTime])

  // Load today's record on mount
  const loadToday = useCallback(async () => {
    try {
      const res = await getMyRecords(user, { view: 'daily' })
      const today = res.data?.[0]
      if (!today) {
        setStatus('not-started')
      } else if (today.checkIn && today.checkOut) {
        setStatus('checked-out')
        setCheckInTime(today.checkIn)
        setCheckOutTime(today.checkOut)
        setElapsed(today.workDuration ? today.workDuration * 60 : 0)
      } else if (today.checkIn) {
        setStatus('checked-in')
        setCheckInTime(today.checkIn)
        setElapsed(Math.max(0, Math.floor((Date.now() - new Date(today.checkIn).getTime()) / 1000)))
      } else {
        setStatus('not-started')
      }
    } catch {
      setStatus('not-started')
    }
  }, [user])

  useEffect(() => {
    loadToday()
  }, [loadToday])

  const handleAction = async () => {
    setError(null)
    setLoading(true)
    try {
      if (status === 'not-started') {
        const res = await apiCheckIn(user)
        setCheckInTime(res.data?.checkIn)
        setStatus('checked-in')
      } else if (status === 'checked-in') {
        const res = await apiCheckOut(user)
        setCheckOutTime(res.data?.checkOut)
        setElapsed(res.data?.workDuration ? res.data.workDuration * 60 : elapsed)
        setStatus('checked-out')
      }
      onAction?.()
    } catch (err) {
      setError(err.message || 'Action failed')
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (date) => {
    if (!date) return '—'
    return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  }

  const formatElapsed = (secs) => {
    const h = Math.floor(secs / 3600).toString().padStart(2, '0')
    const m = Math.floor((secs % 3600) / 60).toString().padStart(2, '0')
    const s = (secs % 60).toString().padStart(2, '0')
    return `${h}:${m}:${s}`
  }

  const statusConfig = {
    'loading':      { label: 'Checking Status…', color: '#94a3b8', dot: '#94a3b8' },
    'not-started':  { label: 'Not Checked In',   color: '#fbbf24', dot: '#fbbf24' },
    'checked-in':   { label: 'Currently Active', color: '#34d399', dot: '#34d399' },
    'checked-out':  { label: 'Day Completed',    color: '#38bdf8', dot: '#38bdf8' },
  }

  const cfg = statusConfig[status] || statusConfig['not-started']

  const btnLabel = () => {
    if (loading) return 'Updating…'
    if (status === 'not-started') return '⚡ Check In Now'
    if (status === 'checked-in') return '🛑 Check Out'
    return '✓ Completed for Today'
  }

  const btnDisabled = loading || status === 'loading' || status === 'checked-out'

  if (variant === 'compact') {
    return (
      <div className="card att-compact-widget" style={{ padding: '1.25rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(124, 58, 237, 0.15)', border: '1px solid rgba(124, 58, 237, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>
            ⏱️
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <strong style={{ fontSize: '1.05rem', color: '#fff' }}>Today's Attendance</strong>
              <span className="att-badge" style={{ color: cfg.color, borderColor: 'rgba(255,255,255,0.1)' }}>
                <span className="att-dot" style={{ background: cfg.dot }} />
                {cfg.label}
              </span>
            </div>
            <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
              {status === 'checked-in' ? `In at ${formatTime(checkInTime)} · Elapsed: ${formatElapsed(elapsed)}` : status === 'checked-out' ? `Checked out at ${formatTime(checkOutTime)}` : 'Ready to record today\'s work shift'}
            </p>
          </div>
        </div>

        <button
          type="button"
          id="dash-checkinout-btn"
          className={`btn ${status === 'checked-in' ? 'btn--danger' : 'btn--primary'}`}
          onClick={handleAction}
          disabled={btnDisabled}
          style={{ minWidth: '160px' }}
        >
          {loading ? 'Updating…' : btnLabel()}
        </button>
      </div>
    )
  }

  return (
    <div className="att-card att-checkinout">
      {/* Live clock */}
      <div className="att-clock">{formatTime(currentTime)}</div>
      <div className="att-date">
        {currentTime.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </div>

      {/* Status badge */}
      <div className="att-status-badge" style={{ color: cfg.color }}>
        <span className="att-dot" style={{ background: cfg.dot }} />
        {cfg.label}
      </div>

      {/* Time row */}
      <div className="att-times">
        <div className="att-time-cell">
          <span className="att-time-label">Check In</span>
          <span className="att-time-value">{formatTime(checkInTime)}</span>
        </div>
        <div className="att-time-divider">→</div>
        <div className="att-time-cell">
          <span className="att-time-label">Check Out</span>
          <span className="att-time-value">{formatTime(checkOutTime)}</span>
        </div>
      </div>

      {/* Elapsed */}
      <div className="att-elapsed">
        <span className="att-elapsed-label">Elapsed Work Duration</span>
        <span className="att-elapsed-value">{formatElapsed(elapsed)}</span>
      </div>

      {/* Action button */}
      <button
        id="att-punch-btn"
        className={`att-punch-btn att-punch-btn--${status}`}
        onClick={handleAction}
        disabled={btnDisabled}
        aria-label={btnLabel()}
      >
        {loading ? (
          <span className="att-spinner" />
        ) : (
          btnLabel()
        )}
      </button>

      {/* Error message */}
      {error && <p className="att-error" role="alert">{error}</p>}
    </div>
  )
}
