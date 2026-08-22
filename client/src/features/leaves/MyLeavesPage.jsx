import { useState, useEffect } from 'react'
import { fetchMyLeaves, fetchMyAllocations } from './api'
import LeaveApplicationForm from './LeaveApplicationForm'
import LeaveStatusBadge from './LeaveStatusBadge'
import './leaves.css'

export default function MyLeavesPage() {
  const [leaves, setLeaves] = useState([])
  const [allocations, setAllocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  
  // Calendar navigation state
  const [currentDate, setCurrentDate] = useState(new Date())

  async function loadData() {
    setLoading(true)
    try {
      const [leavesRes, allocRes] = await Promise.all([
        fetchMyLeaves(),
        fetchMyAllocations(),
      ])
      if (leavesRes.success) setLeaves(leavesRes.data)
      if (allocRes.success) setAllocations(allocRes.data)
    } catch (err) {
      console.error('Failed to load time off data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  function handleSuccess() {
    loadData()
  }

  const paidAlloc = allocations.find((a) => a.leaveType === 'Paid') || { availableDays: 25, totalDays: 25 }
  const sickAlloc = allocations.find((a) => a.leaveType === 'Sick') || { availableDays: 9, totalDays: 9 }

  // Calendar Helpers
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  function nextMonth() {
    setCurrentDate(new Date(year, month + 1, 1))
  }

  function prevMonth() {
    setCurrentDate(new Date(year, month - 1, 1))
  }

  function resetToday() {
    setCurrentDate(new Date())
  }

  // Generate days in month
  const firstDayIndex = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const daysInPrevMonth = new Date(year, month, 0).getDate()

  // Map leaves into day markers
  function getLeaveForDay(dayNumber) {
    const targetStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNumber).padStart(2, '0')}`
    return leaves.filter((l) => {
      if (l.status === 'Rejected') return false
      return targetStr >= l.startDate && targetStr <= l.endDate
    })
  }

  const today = new Date()
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month

  return (
    <div className="timeoff-container">
      {/* Top Header / Action Bar */}
      <div className="timeoff-action-bar">
        <div className="action-bar__left">
          <h1 className="timeoff-page-title">Time Off</h1>
          <button className="btn-new-purple" onClick={() => setShowForm(true)}>
            NEW
          </button>
        </div>

        <div className="calendar-nav-controls">
          <button className="nav-arrow-btn" onClick={prevMonth} title="Previous Month">‹</button>
          <span className="current-month-display">
            {monthNames[month]} {year}
          </span>
          <button className="nav-arrow-btn" onClick={nextMonth} title="Next Month">›</button>
          {!isCurrentMonth && (
            <button className="btn-today-pill" onClick={resetToday}>Today</button>
          )}
        </div>
      </div>

      {/* Two Balance Summary Cards */}
      <div className="balance-cards-grid">
        <div className="balance-card balance-card--paid">
          <div className="balance-card__title">Paid time Off</div>
          <div className="balance-card__days">
            {String(paidAlloc.availableDays).padStart(2, '0')} Days Available
          </div>
          <div className="balance-card__sub">
            {paidAlloc.totalDays} Total Allocated
          </div>
        </div>

        <div className="balance-card balance-card--sick">
          <div className="balance-card__title">Sick time off</div>
          <div className="balance-card__days">
            {String(sickAlloc.availableDays).padStart(2, '0')} Days Available
          </div>
          <div className="balance-card__sub">
            {sickAlloc.totalDays} Total Allocated
          </div>
        </div>
      </div>

      {/* Calendar View Container */}
      <div className="timeoff-calendar-card">
        <div className="calendar-legend">
          <div className="legend-item"><span className="dot dot--paid"></span> Paid Leave</div>
          <div className="legend-item"><span className="dot dot--sick"></span> Sick Leave</div>
          <div className="legend-item"><span className="dot dot--unpaid"></span> Unpaid Leave</div>
          <div className="legend-item"><span className="dot dot--pending"></span> Pending Request</div>
        </div>

        <div className="calendar-grid">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="calendar-header-cell">{d}</div>
          ))}

          {/* Prev month padded days */}
          {Array.from({ length: firstDayIndex }).map((_, idx) => {
            const dayNum = daysInPrevMonth - firstDayIndex + idx + 1
            return (
              <div key={`prev-${idx}`} className="calendar-day-cell calendar-day-cell--faded">
                <span className="day-number">{dayNum}</span>
              </div>
            )
          })}

          {/* Current month days */}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1
            const dayLeaves = getLeaveForDay(dayNum)
            const isToday = isCurrentMonth && today.getDate() === dayNum

            return (
              <div
                key={`cur-${dayNum}`}
                className={`calendar-day-cell ${isToday ? 'calendar-day-cell--today' : ''} ${dayLeaves.length > 0 ? 'calendar-day-cell--has-leave' : ''}`}
              >
                <span className={`day-number ${isToday ? 'day-number--today' : ''}`}>{dayNum}</span>
                <div className="day-leave-markers">
                  {dayLeaves.map((l) => (
                    <div
                      key={l.id}
                      className={`leave-marker-chip leave-marker-chip--${l.leaveType.toLowerCase()} ${l.status === 'Pending' ? 'leave-marker-chip--pending' : ''}`}
                      title={`${l.userName} (${l.leaveType}) - ${l.status}: ${l.remarks || 'No remarks'}`}
                    >
                      <span className="marker-dot"></span>
                      <span className="marker-text">{l.leaveType}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* History Table */}
      <div className="timeoff-history-section">
        <h3 className="section-title">My Recent Requests</h3>
        {loading ? (
          <div className="leaves-loading"><div className="spinner"></div></div>
        ) : leaves.length === 0 ? (
          <div className="leaves-empty"><p>No time off requested yet.</p></div>
        ) : (
          <div className="table-wrapper">
            <table className="leaves-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Period</th>
                  <th>Duration</th>
                  <th>Remarks</th>
                  <th>Attachment</th>
                  <th>Status</th>
                  <th>Admin Comments</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <span className={`leave-type leave-type--${l.leaveType.toLowerCase()}`}>
                        {l.leaveType}
                      </span>
                    </td>
                    <td>{l.startDate} to {l.endDate}</td>
                    <td>{l.duration || 1} day(s)</td>
                    <td className="text-muted">{l.remarks || '—'}</td>
                    <td>
                      {l.attachmentPath ? (
                        <a href={`http://localhost:3001${l.attachmentPath}`} target="_blank" rel="noreferrer" className="attachment-link">
                          📎 View File
                        </a>
                      ) : l.hasAttachment ? (
                        <span className="text-muted">📎 Certificate</span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td><LeaveStatusBadge status={l.status} /></td>
                    <td className="text-muted">{l.adminComments || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <LeaveApplicationForm
          onClose={() => setShowForm(false)}
          onSuccess={handleSuccess}
          user={{ name: 'John Doe' }}
        />
      )}
    </div>
  )
}
