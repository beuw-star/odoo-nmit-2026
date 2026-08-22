import { useState, useEffect, useCallback } from 'react'
import { getAllRecords } from './attendanceApi.js'
import './attendance.css'

const STATUS_OPTIONS = ['', 'Present', 'Absent', 'Half-day', 'Leave']

const STATUS_BADGE = {
  Present:    { cls: 'badge--present',  label: 'Present' },
  Absent:     { cls: 'badge--absent',   label: 'Absent' },
  'Half-day': { cls: 'badge--halfday',  label: 'Half-day' },
  Leave:      { cls: 'badge--leave',    label: 'Leave' },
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
  return new Date(date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })
}

function formatDuration(minutes) {
  if (minutes == null) return '—'
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${h}h ${m}m`
}

/**
 * AdminAttendanceView
 *
 * Company-wide attendance monitor for Admin / HR Officer users.
 * Requires user.role === 'Admin' — the backend enforces this as well.
 *
 * Props:
 *   user — { id, email, role: 'Admin' }
 */
export default function AdminAttendanceView({ user }) {
  const [records, setRecords] = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Filter state
  const [employeeId, setEmployeeId] = useState('')
  const [status, setStatus] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [page, setPage] = useState(1)

  // Today's quick metrics (derived from records if date range covers today)
  const [metrics, setMetrics] = useState({ present: 0, absent: 0, leave: 0 })

  const fetchRecords = useCallback(async (pg = 1) => {
    setLoading(true)
    setError(null)
    try {
      const res = await getAllRecords(user, {
        ...(employeeId && { employeeId }),
        ...(status && { status }),
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
        page: pg,
        limit: 20,
      })
      const { records: recs, pagination: pg2 } = res.data
      setRecords(recs)
      setPagination(pg2)

      // Compute today's metrics from current page for the metrics bar
      const todayStr = new Date().toDateString()
      const todayRecs = recs.filter((r) => new Date(r.date).toDateString() === todayStr)
      setMetrics({
        present: todayRecs.filter((r) => r.status === 'Present').length,
        absent: todayRecs.filter((r) => r.status === 'Absent').length,
        leave: todayRecs.filter((r) => r.status === 'Leave').length,
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user, employeeId, status, startDate, endDate])

  useEffect(() => {
    fetchRecords(page)
  }, [page, fetchRecords])

  const handleFilterApply = (e) => {
    e.preventDefault()
    setPage(1)
    fetchRecords(1)
  }

  const handleFilterReset = () => {
    setEmployeeId('')
    setStatus('')
    setStartDate('')
    setEndDate('')
    setPage(1)
  }

  return (
    <div className="att-card att-admin-view">
      {/* Header */}
      <div className="att-section-header">
        <h2 className="att-section-title">Company Attendance Monitor</h2>
        <button
          id="att-admin-refresh"
          className="att-refresh-btn"
          onClick={() => fetchRecords(page)}
          disabled={loading}
          aria-label="Refresh attendance data"
        >
          ↻ Refresh
        </button>
      </div>

      {/* Metrics bar */}
      <div className="att-metrics">
        <div className="att-metric att-metric--present">
          <span className="att-metric-value">{metrics.present}</span>
          <span className="att-metric-label">Present Today</span>
        </div>
        <div className="att-metric att-metric--absent">
          <span className="att-metric-value">{metrics.absent}</span>
          <span className="att-metric-label">Absent Today</span>
        </div>
        <div className="att-metric att-metric--leave">
          <span className="att-metric-value">{metrics.leave}</span>
          <span className="att-metric-label">On Leave</span>
        </div>
      </div>

      {/* Filter bar */}
      <form className="att-filters" onSubmit={handleFilterApply} aria-label="Attendance filters">
        <div className="att-filter-group">
          <label htmlFor="att-filter-employee" className="att-filter-label">Employee ID</label>
          <input
            id="att-filter-employee"
            className="att-filter-input"
            type="text"
            placeholder="MongoDB ObjectId…"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value.trim())}
          />
        </div>

        <div className="att-filter-group">
          <label htmlFor="att-filter-status" className="att-filter-label">Status</label>
          <select
            id="att-filter-status"
            className="att-filter-select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>{s || 'All Statuses'}</option>
            ))}
          </select>
        </div>

        <div className="att-filter-group">
          <label htmlFor="att-filter-start" className="att-filter-label">From</label>
          <input
            id="att-filter-start"
            className="att-filter-input"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </div>

        <div className="att-filter-group">
          <label htmlFor="att-filter-end" className="att-filter-label">To</label>
          <input
            id="att-filter-end"
            className="att-filter-input"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>

        <div className="att-filter-actions">
          <button id="att-filter-apply" type="submit" className="att-btn att-btn--primary" disabled={loading}>
            Apply
          </button>
          <button
            id="att-filter-reset"
            type="button"
            className="att-btn att-btn--ghost"
            onClick={handleFilterReset}
          >
            Reset
          </button>
        </div>
      </form>

      {/* Loading / Error / Empty states */}
      {loading && (
        <div className="att-loading-row">
          <span className="att-spinner" />
          <span>Loading attendance data…</span>
        </div>
      )}

      {error && <p className="att-error" role="alert">{error}</p>}

      {!loading && !error && records.length === 0 && (
        <div className="att-empty">No attendance records found for the selected filters.</div>
      )}

      {/* Table */}
      {!loading && !error && records.length > 0 && (
        <div className="att-table-wrapper">
          <table className="att-table" aria-label="Company attendance records">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Email</th>
                <th>Date</th>
                <th>Status</th>
                <th>Check In</th>
                <th>Check Out</th>
                <th>Duration</th>
              </tr>
            </thead>
            <tbody>
              {records.map((rec) => {
                const emp = rec.userId // populated by backend
                const name = emp?.name ?? emp?._id ?? '—'
                const email = emp?.email ?? '—'
                return (
                  <tr key={rec._id} className="att-table-row">
                    <td className="att-emp-name">{name}</td>
                    <td className="att-emp-email">{email}</td>
                    <td>{formatDate(rec.date)}</td>
                    <td><StatusBadge status={rec.status} /></td>
                    <td>{formatTime(rec.checkIn)}</td>
                    <td>{formatTime(rec.checkOut)}</td>
                    <td>{formatDuration(rec.workDuration)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="att-pagination" aria-label="Pagination">
          <button
            id="att-page-prev"
            className="att-btn att-btn--ghost"
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1 || loading}
          >
            ← Prev
          </button>
          <span className="att-page-info">
            Page {pagination.page} of {pagination.totalPages} &nbsp;·&nbsp; {pagination.total} records
          </span>
          <button
            id="att-page-next"
            className="att-btn att-btn--ghost"
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
            disabled={page === pagination.totalPages || loading}
          >
            Next →
          </button>
        </div>
      )}
    </div>
  )
}
