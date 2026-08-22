import { useState, useEffect, useCallback } from 'react'
import { getMyRecords } from './attendanceApi.js'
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
  return new Date(date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

function formatDuration(minutes) {
  if (minutes == null) return '—'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h}h ${m}m`
}

/**
 * EmployeeAttendanceView
 *
 * Scoped strictly to the authenticated user's own records.
 * Displays a toggleable Daily / Weekly view with color-coded status badges.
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
    </div>
  )
}
