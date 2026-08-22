import { useState, useEffect, useCallback } from 'react'
import { getMyRecords } from './attendanceApi.js'
<<<<<<< HEAD
=======
import CheckInOutButton from './CheckInOutButton.jsx'
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
import './attendance.css'

const STATUS_BADGE = {
  Present:  { cls: 'badge--present',  label: 'Present' },
  Absent:   { cls: 'badge--absent',   label: 'Absent' },
  'Half-day': { cls: 'badge--halfday', label: 'Half-day' },
  Leave:    { cls: 'badge--leave',    label: 'Leave' },
}

function StatusBadge({ status }) {
  const cfg = STATUS_BADGE[status] ?? { cls: 'badge--absent', label: status ?? '—' }
  return <span className={`att-badge ${cfg.cls}`}>{cfg.label}</span>
}

function formatTime(date) {
  if (!date) return '—'
  return new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

function formatDate(date) {
  if (!date) return '—'
<<<<<<< HEAD
  return new Date(date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

function formatDuration(minutes) {
  if (minutes == null) return '—'
=======
  return new Date(date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
}

function formatDuration(minutes) {
  if (minutes == null || minutes === 0) return '—'
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h}h ${m}m`
}

/**
 * EmployeeAttendanceView
 *
 * Scoped strictly to the authenticated user's own records.
<<<<<<< HEAD
 * Displays a toggleable Daily / Weekly view with color-coded status badges.
=======
 * Features an interactive punch clock (Check In / Check Out) and a toggleable Daily / Weekly log.
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
 *
 * Props:
 *   user — { id, email, role }
 */
export default function EmployeeAttendanceView({ user }) {
  const [view, setView] = useState('weekly') // 'daily' | 'weekly'
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchRecords = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getMyRecords(user, { view })
      setRecords(res.data ?? [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, view])

  useEffect(() => {
    fetchRecords()
  }, [fetchRecords])

  return (
<<<<<<< HEAD
    <div className="att-card att-employee-view">
      {/* Header */}
      <div className="att-section-header">
        <h2 className="att-section-title">My Attendance</h2>
        <div className="att-toggle" role="group" aria-label="View mode">
          <button
            id="att-view-weekly"
            className={`att-toggle-btn${view === 'weekly' ? ' att-toggle-btn--active' : ''}`}
            onClick={() => setView('weekly')}
          >
            Weekly
          </button>
          <button
            id="att-view-daily"
            className={`att-toggle-btn${view === 'daily' ? ' att-toggle-btn--active' : ''}`}
            onClick={() => setView('daily')}
          >
            Daily
          </button>
        </div>
      </div>

      {/* Legend */}
      <div className="att-legend">
        {Object.entries(STATUS_BADGE).map(([key, { cls, label }]) => (
          <span key={key} className={`att-badge ${cls}`}>{label}</span>
        ))}
      </div>

      {/* Content */}
      {loading && (
        <div className="att-loading-row">
          <span className="att-spinner" />
          <span>Loading records…</span>
        </div>
      )}

      {error && <p className="att-error" role="alert">{error}</p>}

      {!loading && !error && records.length === 0 && (
        <div className="att-empty">No records found for this period.</div>
      )}

      {!loading && !error && records.length > 0 && (
        <div className="att-table-wrapper">
          <table className="att-table" aria-label="My attendance records">
            <thead>
              <tr>
                <th>Date</th>
                <th>Status</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Duration</th>
              </tr>
            </thead>
            <tbody>
              {records.map((rec) => (
                <tr key={rec._id} className="att-table-row">
                  <td>{formatDate(rec.date)}</td>
                  <td><StatusBadge status={rec.status} /></td>
                  <td>{formatTime(rec.checkIn)}</td>
                  <td>{formatTime(rec.checkOut)}</td>
                  <td>{formatDuration(rec.workDuration)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <button
        id="att-refresh-my"
        className="att-refresh-btn"
        onClick={fetchRecords}
        disabled={loading}
        aria-label="Refresh attendance records"
      >
        ↻ Refresh
      </button>
=======
    <div className="attendance-view" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
      {/* Header banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span className="page-pill">Attendance Management</span>
          <h1>My Attendance &amp; Time Tracking</h1>
          <p>Record your work shifts and review historical attendance logs.</p>
        </div>
      </div>

      {/* ── Top Grid: Punch In/Out Card + Summary ────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem', alignItems: 'stretch' }}>
        <CheckInOutButton user={user} onAction={fetchRecords} variant="full" />

        <div className="att-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.25rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <strong style={{ fontSize: '1.1rem', color: 'var(--text-h)' }}>Work Policy &amp; Guidelines</strong>
              <span className="att-badge badge--leave">Standard 8h Shift</span>
            </div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <span style={{ color: '#34d399' }}>✓</span> Standard check-in starts at 09:00 AM.
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <span style={{ color: '#fbbf24' }}>⚡</span> Working below 4 hours is automatically categorized as Half-day.
              </li>
              <li style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <span style={{ color: '#38bdf8' }}>ℹ</span> Check out at the end of your shift to log total active work duration.
              </li>
            </ul>
          </div>

          <div style={{ padding: '1rem', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', border: '1px solid var(--color-border)' }}>
            <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: '4px' }}>
              Logged Attendance Statuses
            </div>
            <div className="att-legend" style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {Object.entries(STATUS_BADGE).map(([key, { cls, label }]) => (
                <span key={key} className={`att-badge ${cls}`}>{label}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Attendance Log Table Card ────────────────────────────────────── */}
      <div className="att-card att-employee-view">
        <div className="att-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ margin: 0, color: 'var(--text-h)' }}>Attendance History</h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', margin: 0 }}>Showing your logged records</p>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="att-toggle" role="group" aria-label="View mode">
              <button
                id="att-view-weekly"
                className={`att-toggle-btn${view === 'weekly' ? ' att-toggle-btn--active' : ''}`}
                onClick={() => setView('weekly')}
              >
                Weekly View
              </button>
              <button
                id="att-view-daily"
                className={`att-toggle-btn${view === 'daily' ? ' att-toggle-btn--active' : ''}`}
                onClick={() => setView('daily')}
              >
                Today Only
              </button>
            </div>

            <button
              id="att-refresh-my"
              className="btn btn--secondary btn-sm"
              onClick={fetchRecords}
              disabled={loading}
              aria-label="Refresh attendance records"
            >
              ↻ Refresh
            </button>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="att-loading-row">
            <span className="att-spinner" />
            <span>Loading records…</span>
          </div>
        )}

        {/* Error State */}
        {error && <p className="att-error" role="alert">{error}</p>}

        {/* Empty State */}
        {!loading && !error && records.length === 0 && (
          <div className="att-empty">No attendance records found for this view period. Check in to start today's log!</div>
        )}

        {/* Records Table */}
        {!loading && !error && records.length > 0 && (
          <div className="table-responsive">
            <table className="att-table" aria-label="My attendance records">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Check In</th>
                  <th>Check Out</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {records.map((rec) => (
                  <tr key={rec._id} className="att-table-row">
                    <td><strong>{formatDate(rec.date)}</strong></td>
                    <td><StatusBadge status={rec.status} /></td>
                    <td>{formatTime(rec.checkIn)}</td>
                    <td>{formatTime(rec.checkOut)}</td>
                    <td><span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{formatDuration(rec.workDuration)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
    </div>
  )
}
