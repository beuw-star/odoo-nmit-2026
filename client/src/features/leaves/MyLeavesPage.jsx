import { useState, useEffect } from 'react'
import { fetchMyLeaves, fetchMyAllocations, fetchPublicHolidays } from './api'
import LeaveApplicationForm from './LeaveApplicationForm'
import LeaveStatusBadge from './LeaveStatusBadge'
import './leaves.css'

export default function MyLeavesPage({ user }) {
  const [leaves, setLeaves] = useState([])
  const [allocations, setAllocations] = useState([])
  const [holidays, setHolidays] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedDates, setSelectedDates] = useState(null)
  const [viewMode, setViewMode] = useState('year') // 'year' | 'month'
  const [selectedFilter, setSelectedFilter] = useState('ALL') // 'ALL' | 'Paid' | 'Sick' | 'Unpaid'
  const [previewAttachment, setPreviewAttachment] = useState(null)

  // Navigation state (year & month)
  const [currentDate, setCurrentDate] = useState(new Date())

  async function loadData() {
    setLoading(true)
    try {
      const [leavesRes, allocRes, holidaysRes] = await Promise.all([
        fetchMyLeaves(user?.role || 'Employee'),
        fetchMyAllocations(user?.role || 'Employee'),
        fetchPublicHolidays(),
      ])
      if (leavesRes?.success) setLeaves(leavesRes.data)
      if (allocRes?.success) setAllocations(allocRes.data)
      if (holidaysRes?.success) setHolidays(holidaysRes.data)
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

  const paidAlloc = allocations.find((a) => a.leaveType === 'Paid') || { availableDays: 24, totalDays: 24, usedDays: 0 }
  const sickAlloc = allocations.find((a) => a.leaveType === 'Sick') || { availableDays: 7, totalDays: 7, usedDays: 0 }

  const year = currentDate.getFullYear()
  const month = currentDate.getMonth()

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const shortMonthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ]

  function nextPeriod() {
    if (viewMode === 'year') {
      setCurrentDate(new Date(year + 1, month, 1))
    } else {
      setCurrentDate(new Date(year, month + 1, 1))
    }
  }

  function prevPeriod() {
    if (viewMode === 'year') {
      setCurrentDate(new Date(year - 1, month, 1))
    } else {
      setCurrentDate(new Date(year, month - 1, 1))
    }
  }

  function resetToday() {
    setCurrentDate(new Date())
  }

  function handleDayClick(targetDateStr) {
    setSelectedDates({ startDate: targetDateStr, endDate: targetDateStr })
    setShowForm(true)
  }

  // Check if a given date string has leaves or is a holiday
  function getEventsForDate(dateStr) {
    const matchedLeaves = leaves.filter((l) => {
      return dateStr >= l.startDate && dateStr <= l.endDate
    })
    const matchedHoliday = holidays.find((h) => h.date === dateStr)
    return { leaves: matchedLeaves, holiday: matchedHoliday }
  }

  // Filtered leaves for the table
  const filteredLeaves = leaves.filter((l) => {
    if (selectedFilter === 'ALL') return true
    return l.leaveType === selectedFilter
  })

  // Render Mini Month for the 12-Month Year View Matrix
  function renderMiniMonth(mIndex) {
    const mFirstDay = new Date(year, mIndex, 1).getDay()
    const mDaysCount = new Date(year, mIndex + 1, 0).getDate()
    const mPrevDaysCount = new Date(year, mIndex, 0).getDate()

    return (
      <div key={mIndex} className="mini-month-card">
        <div className="mini-month-header">
          <span className="mini-month-title">{monthNames[mIndex]} {year}</span>
        </div>

        <div className="mini-calendar-grid">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((dayChar, i) => (
            <div key={i} className="mini-day-header">{dayChar}</div>
          ))}

          {/* Prev month ghost days */}
          {Array.from({ length: mFirstDay }).map((_, idx) => (
            <div key={`p-${idx}`} className="mini-day-cell mini-day-cell--faded">
              <span>{mPrevDaysCount - mFirstDay + idx + 1}</span>
            </div>
          ))}

          {/* Current month days */}
          {Array.from({ length: mDaysCount }).map((_, idx) => {
            const dayNum = idx + 1
            const dateStr = `${year}-${String(mIndex + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`
            const { leaves: dayLeaves, holiday } = getEventsForDate(dateStr)

            const hasApprovedPaid = dayLeaves.some((l) => l.status === 'Approved' && l.leaveType === 'Paid')
            const hasApprovedSick = dayLeaves.some((l) => l.status === 'Approved' && l.leaveType === 'Sick')
            const hasApprovedUnpaid = dayLeaves.some((l) => l.status === 'Approved' && l.leaveType === 'Unpaid')
            const hasPending = dayLeaves.some((l) => l.status === 'Pending')
            const hasRejected = dayLeaves.some((l) => l.status === 'Rejected')

            let cellClass = 'mini-day-cell'
            let dotClass = ''

            if (holiday) {
              cellClass += ' mini-day-cell--holiday'
              dotClass = 'dot--holiday'
            } else if (hasPending) {
              cellClass += ' mini-day-cell--pending'
              dotClass = 'dot--pending'
            } else if (hasApprovedSick) {
              cellClass += ' mini-day-cell--sick'
              dotClass = 'dot--sick'
            } else if (hasApprovedPaid) {
              cellClass += ' mini-day-cell--paid'
              dotClass = 'dot--paid'
            } else if (hasApprovedUnpaid) {
              cellClass += ' mini-day-cell--unpaid'
              dotClass = 'dot--unpaid'
            } else if (hasRejected) {
              cellClass += ' mini-day-cell--rejected'
              dotClass = 'dot--rejected'
            }

            const today = new Date()
            const isToday = today.getFullYear() === year && today.getMonth() === mIndex && today.getDate() === dayNum
            if (isToday) cellClass += ' mini-day-cell--today'

            const tooltipText = holiday
              ? `🎉 Holiday: ${holiday.name}`
              : dayLeaves.length > 0
              ? `${dayLeaves.map((l) => `${l.leaveType} (${l.status}): ${l.remarks || 'No remarks'}`).join(' | ')}`
              : `Click to apply for ${dateStr}`

            return (
              <div
                key={`d-${dayNum}`}
                className={cellClass}
                title={tooltipText}
                onClick={() => handleDayClick(dateStr)}
              >
                <span className="mini-day-num">{dayNum}</span>
                {dotClass && <span className={`mini-marker-dot ${dotClass}`} />}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // Detailed Month View generator
  function renderDetailedMonth() {
    const firstDayIndex = new Date(year, month, 1).getDay()
    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const daysInPrevMonth = new Date(year, month, 0).getDate()
    const today = new Date()
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month

    return (
      <div className="timeoff-calendar-card">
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
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`
            const { leaves: dayLeaves, holiday } = getEventsForDate(dateStr)
            const isToday = isCurrentMonth && today.getDate() === dayNum

            return (
              <div
                key={`cur-${dayNum}`}
                className={`calendar-day-cell ${isToday ? 'calendar-day-cell--today' : ''} ${dayLeaves.length > 0 ? 'calendar-day-cell--has-leave' : ''} ${holiday ? 'calendar-day-cell--is-holiday' : ''}`}
                onClick={() => handleDayClick(dateStr)}
              >
                <div className="calendar-day-top">
                  <span className={`day-number ${isToday ? 'day-number--today' : ''}`}>{dayNum}</span>
                  {holiday && <span className="holiday-badge" title={holiday.name}>🎉 Holiday</span>}
                </div>

                <div className="day-leave-markers">
                  {holiday && (
                    <div className="leave-marker-chip leave-marker-chip--holiday" title={holiday.name}>
                      <span className="marker-dot dot--holiday" />
                      <span className="marker-text">{holiday.name}</span>
                    </div>
                  )}

                  {dayLeaves.map((l) => (
                    <div
                      key={l.id}
                      className={`leave-marker-chip leave-marker-chip--${l.leaveType.toLowerCase()} ${l.status === 'Pending' ? 'leave-marker-chip--pending' : ''} ${l.status === 'Rejected' ? 'leave-marker-chip--rejected' : ''}`}
                      title={`${l.leaveType} (${l.status}) - ${l.remarks || 'No remarks'}`}
                    >
                      <span className="marker-dot" />
                      <span className="marker-text">{l.leaveType} ({l.status})</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="timeoff-container">
      {/* Top Header / Action Bar */}
      <div className="timeoff-action-bar">
        <div className="action-bar__left">
          <h1 className="timeoff-page-title">Time Off</h1>
          <button
            className="btn-new-purple"
            id="timeoff-new-btn"
            onClick={() => {
              setSelectedDates(null)
              setShowForm(true)
            }}
          >
            NEW
          </button>

          {/* View Mode Toggle: Year Matrix vs Single Month */}
          <div className="view-mode-toggle">
            <button
              className={`view-mode-btn ${viewMode === 'year' ? 'view-mode-btn--active' : ''}`}
              onClick={() => setViewMode('year')}
              title="12-Month Year Matrix"
            >
              📅 Year Matrix
            </button>
            <button
              className={`view-mode-btn ${viewMode === 'month' ? 'view-mode-btn--active' : ''}`}
              onClick={() => setViewMode('month')}
              title="Detailed Month View"
            >
              🗓️ Month View
            </button>
          </div>
        </div>

        <div className="calendar-nav-controls">
          <button className="nav-arrow-btn" onClick={prevPeriod} title="Previous">‹</button>
          <span className="current-month-display">
            {viewMode === 'year' ? `${year}` : `${monthNames[month]} ${year}`}
          </span>
          <button className="nav-arrow-btn" onClick={nextPeriod} title="Next">›</button>
          <button className="btn-today-pill" onClick={resetToday}>Today</button>
        </div>
      </div>

      {/* Two Balance Summary Cards matching wireframe */}
      <div className="balance-cards-grid">
        <div className="balance-card balance-card--paid">
          <div className="balance-card__icon-wrap">🌴</div>
          <div className="balance-card__content">
            <div className="balance-card__title">Paid time Off</div>
            <div className="balance-card__days">
              {String(paidAlloc.availableDays).padStart(2, '0')} Days Available
            </div>
            <div className="balance-card__sub">
              {paidAlloc.totalDays} Days Total Allocated • {paidAlloc.usedDays || 0} Used
            </div>
          </div>
        </div>

        <div className="balance-card balance-card--sick">
          <div className="balance-card__icon-wrap">🩺</div>
          <div className="balance-card__content">
            <div className="balance-card__title">Sick time off</div>
            <div className="balance-card__days">
              {String(sickAlloc.availableDays).padStart(2, '0')} Days Available
            </div>
            <div className="balance-card__sub">
              {sickAlloc.totalDays} Days Total Allocated • {sickAlloc.usedDays || 0} Used
            </div>
          </div>
        </div>
      </div>

      {/* Main Calendar Section with Sidebar Legend */}
      <div className="timeoff-calendar-layout">
        <div className="timeoff-calendar-main">
          {viewMode === 'year' ? (
            <div className="year-matrix-grid">
              {Array.from({ length: 12 }).map((_, mIdx) => renderMiniMonth(mIdx))}
            </div>
          ) : (
            renderDetailedMonth()
          )}
        </div>

        {/* Legend & Public Holidays Sidebar matching wireframe */}
        <div className="timeoff-sidebar-panel">
          <div className="legend-card">
            <h3 className="legend-card__title">Legend</h3>
            <div className="legend-list">
              <div className="legend-row">
                <span className="legend-indicator dot--paid" />
                <span className="legend-label">Paid Leave</span>
              </div>
              <div className="legend-row">
                <span className="legend-indicator dot--sick" />
                <span className="legend-label">Sick Leave</span>
              </div>
              <div className="legend-row">
                <span className="legend-indicator dot--unpaid" />
                <span className="legend-label">Unpaid Leave</span>
              </div>
              <div className="legend-row">
                <span className="legend-indicator dot--pending" />
                <span className="legend-label">Pending Approval</span>
              </div>
              <div className="legend-row">
                <span className="legend-indicator dot--holiday" />
                <span className="legend-label">Public Holidays</span>
              </div>
            </div>
          </div>

          {/* Public Holidays List */}
          <div className="holidays-card">
            <h3 className="holidays-card__title">Public Holidays ({year})</h3>
            <div className="holidays-list">
              {holidays.map((h, i) => (
                <div key={i} className="holiday-item">
                  <span className="holiday-date">
                    {new Date(h.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                  <span className="holiday-name">{h.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="timeoff-history-section">
        <div className="history-header-flex">
          <div>
            <h2 className="section-title">My Leave History</h2>
            <p className="section-subtitle">Track your leave applications, status, and remarks</p>
          </div>

          <div className="filter-pills">
            {['ALL', 'Paid', 'Sick', 'Unpaid'].map((f) => (
              <button
                key={f}
                className={`filter-pill ${selectedFilter === f ? 'filter-pill--active' : ''}`}
                onClick={() => setSelectedFilter(f)}
              >
                {f === 'ALL' ? 'All Types' : f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="leaves-loading"><div className="spinner" /></div>
        ) : filteredLeaves.length === 0 ? (
          <div className="leaves-empty">
            <div className="leaves-empty-icon">🏖️</div>
            <p>No time off records found.</p>
            <button className="btn btn--secondary" onClick={() => setShowForm(true)}>
              Apply for Leave
            </button>
          </div>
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
                {filteredLeaves.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <span className={`leave-type leave-type--${l.leaveType.toLowerCase()}`}>
                        {l.leaveType === 'Paid' ? 'Paid time Off' : l.leaveType === 'Sick' ? 'Sick time off' : 'Unpaid Leaves'}
                      </span>
                    </td>
                    <td>{l.startDate} to {l.endDate}</td>
                    <td>{l.duration || 1} day(s)</td>
                    <td className="remarks-cell">
                      {l.remarks ? (
                        <div className="employee-remarks-box" title={l.remarks}>
                          <span className="remarks-quote">“</span>
                          <span className="remarks-text">{l.remarks}</span>
                          <span className="remarks-quote">”</span>
                        </div>
                      ) : (
                        <span className="text-muted">— No remarks —</span>
                      )}
                    </td>
                    <td>
                      {l.attachmentPath ? (
                        <button
                          type="button"
                          className="attachment-view-btn"
                          onClick={() => setPreviewAttachment(`http://localhost:3001${l.attachmentPath}`)}
                        >
                          📎 View File
                        </button>
                      ) : l.hasAttachment ? (
                        <span className="text-muted">📎 Certificate</span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td><LeaveStatusBadge status={l.status} /></td>
                    <td className="admin-comment-cell">
                      {l.adminComments ? (
                        <div className="admin-feedback-pill" title={l.adminComments}>
                          <span>💬</span>
                          <span className="feedback-text">{l.adminComments}</span>
                        </div>
                      ) : (
                        <span className="text-muted">— Awaiting review —</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Attachment Preview Modal */}
      {previewAttachment && (
        <div className="modal-overlay" onClick={() => setPreviewAttachment(null)}>
          <div className="modal modal--preview" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <h3 className="modal__title">Certificate / Document Preview</h3>
              <button className="modal__close" onClick={() => setPreviewAttachment(null)}>✕</button>
            </div>
            <div className="modal__preview-body">
              {previewAttachment.toLowerCase().endsWith('.pdf') ? (
                <iframe src={previewAttachment} title="Document Preview" className="preview-iframe" />
              ) : (
                <img src={previewAttachment} alt="Attachment" className="preview-img" />
              )}
            </div>
            <div className="modal__footer">
              <a href={previewAttachment} target="_blank" rel="noreferrer" className="btn btn--primary" download>
                Download File
              </a>
              <button className="btn btn--secondary" onClick={() => setPreviewAttachment(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Apply Leave Modal */}
      {showForm && (
        <LeaveApplicationForm
          onClose={() => {
            setShowForm(false)
            setSelectedDates(null)
          }}
          onSuccess={handleSuccess}
          user={user || { name: 'John Doe', role: 'Employee' }}
          initialDates={selectedDates}
        />
      )}
    </div>
  )
}
