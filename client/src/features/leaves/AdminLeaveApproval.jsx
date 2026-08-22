import { useState, useEffect } from 'react'
import {
  fetchAllLeaves,
  reviewLeave,
  fetchAllAllocations,
  updateAllocation,
} from './api'
import LeaveApplicationForm from './LeaveApplicationForm'
import LeaveStatusBadge from './LeaveStatusBadge'
import './leaves.css'

export default function AdminLeaveApproval() {
  const [activeTab, setActiveTab] = useState('timeoff') // 'timeoff' | 'allocation'
  const [leaves, setLeaves] = useState([])
  const [allocations, setAllocations] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [actionLoading, setActionLoading] = useState(null) // ID of request being reviewed

  // Editing allocation state
  const [editingAllocId, setEditingAllocId] = useState(null)
  const [editTotalDays, setEditTotalDays] = useState('')

  async function loadData() {
    setLoading(true)
    try {
      const [leavesRes, allocRes] = await Promise.all([
        fetchAllLeaves('', search),
        fetchAllAllocations(),
      ])
      if (leavesRes.success) setLeaves(leavesRes.data)
      if (allocRes.success) setAllocations(allocRes.data)
    } catch (err) {
      console.error('Failed to load admin time off data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData()
    }, 200)
    return () => clearTimeout(timer)
  }, [search])

  async function handleDirectReview(leaveId, status) {
    setActionLoading(leaveId)
    try {
      const result = await reviewLeave(leaveId, {
        status,
        adminComments: status === 'Approved' ? 'Approved by HR' : 'Declined by HR',
      })
      if (result.success) {
        loadData()
      } else {
        alert(result.message)
      }
    } catch (err) {
      alert('Error updating leave status: ' + err.message)
    } finally {
      setActionLoading(null)
    }
  }

  async function handleSaveAllocation(allocId) {
    if (isNaN(editTotalDays) || editTotalDays === '') return
    try {
      const res = await updateAllocation(allocId, Number(editTotalDays))
      if (res.success) {
        setEditingAllocId(null)
        loadData()
      } else {
        alert(res.message)
      }
    } catch (err) {
      alert('Error updating allocation: ' + err.message)
    }
  }

  // Summary counts
  const pendingCount = leaves.filter((l) => l.status === 'Pending').length

  return (
    <div className="timeoff-container">
      {/* Top Tabs: Time Off | Allocation */}
      <div className="admin-nav-tabs">
        <button
          className={`admin-nav-tab ${activeTab === 'timeoff' ? 'admin-nav-tab--active' : ''}`}
          onClick={() => setActiveTab('timeoff')}
        >
          Time Off
          {pendingCount > 0 && (
            <span className="tab-pending-badge">{pendingCount}</span>
          )}
        </button>
        <button
          className={`admin-nav-tab ${activeTab === 'allocation' ? 'admin-nav-tab--active' : ''}`}
          onClick={() => setActiveTab('allocation')}
        >
          Allocation
        </button>
      </div>

      {/* Top Action Bar with NEW button & Search Bar */}
      <div className="admin-action-bar">
        <button className="btn-new-purple" onClick={() => setShowForm(true)}>
          NEW
        </button>

        <div className="admin-search-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="admin-searchbar"
            placeholder="Search employee, reason, or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear-btn" onClick={() => setSearch('')}>✕</button>
          )}
        </div>
      </div>

      {/* Two Balance Summary Cards (Standard Company Policy) */}
      <div className="balance-cards-grid">
        <div className="balance-card balance-card--paid">
          <div className="balance-card__title">Paid time Off</div>
          <div className="balance-card__days">25 Days Available</div>
          <div className="balance-card__sub">Standard Policy / Year</div>
        </div>

        <div className="balance-card balance-card--sick">
          <div className="balance-card__title">Sick time off</div>
          <div className="balance-card__days">09 Days Available</div>
          <div className="balance-card__sub">Standard Policy / Year</div>
        </div>
      </div>

      {/* TAB CONTENT 1: TIME OFF REQUESTS TABLE */}
      {activeTab === 'timeoff' && (
        <div className="admin-table-container">
          {loading ? (
            <div className="leaves-loading"><div className="spinner"></div></div>
          ) : leaves.length === 0 ? (
            <div className="leaves-empty">
              <p>No time off records found.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="leaves-table spec-admin-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Time off Type</th>
                    <th>Attachment</th>
                    <th>Status / Action</th>
                  </tr>
                </thead>
                <tbody>
                  {leaves.map((l) => (
                    <tr key={l.id} className={`leaves-table__row--${l.status.toLowerCase()}`}>
                      <td className="emp-name-cell">
                        <div className="emp-avatar-circle">{l.userName?.charAt(0) || 'E'}</div>
                        <div>
                          <div className="emp-name-text">[{l.userName}]</div>
                          <div className="emp-id-text">{l.userId}</div>
                        </div>
                      </td>
                      <td>{l.startDate}</td>
                      <td>{l.endDate}</td>
                      <td>
                        <span className={`leave-type leave-type--${l.leaveType.toLowerCase()}`}>
                          {l.leaveType === 'Paid' ? 'Paid time Off' : l.leaveType === 'Sick' ? 'Sick time off' : 'Unpaid Leaves'}
                        </span>
                      </td>
                      <td>
                        {l.attachmentPath ? (
                          <a href={`http://localhost:3001${l.attachmentPath}`} target="_blank" rel="noreferrer" className="attachment-link">
                            📎 Certificate
                          </a>
                        ) : l.hasAttachment ? (
                          <span className="text-muted">📎 Yes</span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        {l.status === 'Pending' ? (
                          <div className="direct-action-buttons">
                            <button
                              className="btn-icon-action btn-icon-action--reject"
                              title="Reject"
                              disabled={actionLoading === l.id}
                              onClick={() => handleDirectReview(l.id, 'Rejected')}
                            >
                              ✕
                            </button>
                            <button
                              className="btn-icon-action btn-icon-action--approve"
                              title="Approve"
                              disabled={actionLoading === l.id}
                              onClick={() => handleDirectReview(l.id, 'Approved')}
                            >
                              ✓
                            </button>
                          </div>
                        ) : (
                          <LeaveStatusBadge status={l.status} />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT 2: ALLOCATION MANAGEMENT */}
      {activeTab === 'allocation' && (
        <div className="admin-table-container">
          <div className="table-wrapper">
            <table className="leaves-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Leave Type</th>
                  <th>Total Allocated</th>
                  <th>Used Days</th>
                  <th>Remaining Balance</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {allocations.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>[{a.userName}]</strong> <span className="text-muted">({a.userId})</span>
                    </td>
                    <td>
                      <span className={`leave-type leave-type--${a.leaveType.toLowerCase()}`}>
                        {a.leaveType}
                      </span>
                    </td>
                    <td>
                      {editingAllocId === a.id ? (
                        <input
                          type="number"
                          className="alloc-edit-input"
                          value={editTotalDays}
                          onChange={(e) => setEditTotalDays(e.target.value)}
                          min="0"
                          max="100"
                        />
                      ) : (
                        `${a.totalDays} Days`
                      )}
                    </td>
                    <td>{a.usedDays} Days</td>
                    <td>
                      <strong className="text-success">{a.availableDays} Days</strong>
                    </td>
                    <td>
                      {editingAllocId === a.id ? (
                        <div className="alloc-actions-row">
                          <button
                            className="btn btn--primary btn--sm"
                            onClick={() => handleSaveAllocation(a.id)}
                          >
                            Save
                          </button>
                          <button
                            className="btn btn--secondary btn--sm"
                            onClick={() => setEditingAllocId(null)}
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          className="btn btn--secondary btn--sm"
                          onClick={() => {
                            setEditingAllocId(a.id)
                            setEditTotalDays(a.totalDays)
                          }}
                        >
                          Edit Quota
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showForm && (
        <LeaveApplicationForm
          onClose={() => setShowForm(false)}
          onSuccess={loadData}
          user={{ name: 'Admin (on behalf of employee)' }}
        />
      )}
    </div>
  )
}
