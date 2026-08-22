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

export default function AdminLeaveApproval({ user }) {
  const [activeTab, setActiveTab] = useState('timeoff') // 'timeoff' | 'allocation'
  const [leaves, setLeaves] = useState([])
  const [allocations, setAllocations] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL') // 'ALL' | 'Pending' | 'Approved' | 'Rejected'
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [actionLoading, setActionLoading] = useState(null) // ID of request being reviewed
  const [previewAttachment, setPreviewAttachment] = useState(null)

  // Review comment modal state
  const [reviewModalData, setReviewModalData] = useState(null) // { leaveId, targetStatus, leave }
  const [reviewComment, setReviewComment] = useState('')

  // Editing allocation state
  const [editingAllocId, setEditingAllocId] = useState(null)
  const [editTotalDays, setEditTotalDays] = useState('')

  async function loadData() {
    setLoading(true)
    try {
      const [leavesRes, allocRes] = await Promise.all([
        fetchAllLeaves(statusFilter === 'ALL' ? '' : statusFilter, search, user?.role || 'Admin'),
        fetchAllAllocations(user?.role || 'Admin'),
      ])
      if (leavesRes?.success) setLeaves(leavesRes.data)
      if (allocRes?.success) setAllocations(allocRes.data)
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
  }, [search, statusFilter])

  // Instant direct review or prompt comment modal
  async function handleDirectReview(leaveId, status, defaultComment = '') {
    setActionLoading(leaveId)
    try {
      const result = await reviewLeave(
        leaveId,
        {
          status,
          adminComments: defaultComment || (status === 'Approved' ? 'Approved by Admin/HR' : 'Declined by Admin/HR'),
        },
        user?.role || 'Admin'
      )
      if (result.success) {
        loadData()
        setReviewModalData(null)
        setReviewComment('')
      } else {
        alert(result.message || 'Error reviewing request.')
      }
    } catch (err) {
      alert('Error updating leave status: ' + err.message)
    } finally {
      setActionLoading(null)
    }
  }

  function openReviewDialog(leave, targetStatus) {
    setReviewModalData({ leave, targetStatus })
    setReviewComment(targetStatus === 'Approved' ? 'Approved. Enjoy your time off!' : 'Request cannot be accommodated at this time.')
  }

  async function handleSaveAllocation(allocId) {
    if (isNaN(editTotalDays) || editTotalDays === '') return
    try {
      const res = await updateAllocation(allocId, Number(editTotalDays), user?.role || 'Admin')
      if (res.success) {
        setEditingAllocId(null)
        loadData()
      } else {
        alert(res.message || 'Error updating allocation.')
      }
    } catch (err) {
      alert('Error updating allocation: ' + err.message)
    }
  }

  // Derive unique employees list for LeaveApplicationForm
  const uniqueEmployees = allocations.reduce((acc, a) => {
    if (!acc.some((e) => e.userId === a.userId)) {
      acc.push({ id: a.userId, userId: a.userId, name: a.userName })
    }
    return acc
  }, [])

  const pendingCount = leaves.filter((l) => l.status === 'Pending').length

  return (
    <div className="timeoff-container">
      {/* Top Navigation Tabs: Time Off | Allocation */}
      <div className="admin-nav-tabs">
        <button
          className={`admin-nav-tab ${activeTab === 'timeoff' ? 'admin-nav-tab--active' : ''}`}
          onClick={() => setActiveTab('timeoff')}
        >
          <span className="tab-icon">📋</span> Time Off
          {pendingCount > 0 && (
            <span className="tab-pending-badge">{pendingCount}</span>
          )}
        </button>
        <button
          className={`admin-nav-tab ${activeTab === 'allocation' ? 'admin-nav-tab--active' : ''}`}
          onClick={() => setActiveTab('allocation')}
        >
          <span className="tab-icon">⚙️</span> Allocation
        </button>
      </div>

      {/* Action Bar with NEW button & Search Bar */}
      <div className="admin-action-bar">
        <button
          className="btn-new-purple"
          id="admin-timeoff-new-btn"
          onClick={() => setShowForm(true)}
        >
          NEW
        </button>

        <div className="admin-search-wrapper">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="admin-searchbar"
            placeholder="Search employee, leave type, reason..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear-btn" onClick={() => setSearch('')}>✕</button>
          )}
        </div>

        {activeTab === 'timeoff' && (
          <div className="admin-filter-pills">
            {['ALL', 'Pending', 'Approved', 'Rejected'].map((st) => (
              <button
                key={st}
                className={`filter-pill ${statusFilter === st ? 'filter-pill--active' : ''}`}
                onClick={() => setStatusFilter(st)}
              >
                {st === 'ALL' ? 'All Requests' : st}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Two Balance Summary Cards matching wireframe */}
      <div className="balance-cards-grid">
        <div className="balance-card balance-card--paid">
          <div className="balance-card__icon-wrap">🌴</div>
          <div className="balance-card__content">
            <div className="balance-card__title">Paid time Off</div>
            <div className="balance-card__days">24 Days Available</div>
            <div className="balance-card__sub">Standard Policy / Year</div>
          </div>
        </div>

        <div className="balance-card balance-card--sick">
          <div className="balance-card__icon-wrap">🩺</div>
          <div className="balance-card__content">
            <div className="balance-card__title">Sick time off</div>
            <div className="balance-card__days">07 Days Available</div>
            <div className="balance-card__sub">Standard Policy / Year</div>
          </div>
        </div>
      </div>

      {/* TAB CONTENT 1: TIME OFF REQUESTS TABLE */}
      {activeTab === 'timeoff' && (
        <div className="admin-table-container">
          {loading ? (
            <div className="leaves-loading"><div className="spinner" /></div>
          ) : leaves.length === 0 ? (
            <div className="leaves-empty">
              <div className="leaves-empty-icon">📭</div>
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
                    <th>Duration</th>
                    <th>Employee Remarks</th>
                    <th>Attachment</th>
                    <th>Status</th>
                    <th>Admin Feedback</th>
                    <th>Actions</th>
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
                            📎 Certificate
                          </button>
                        ) : l.hasAttachment ? (
                          <span className="text-muted">📎 Yes</span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <LeaveStatusBadge status={l.status} />
                      </td>
                      <td className="admin-comment-cell">
                        {l.adminComments ? (
                          <div className="admin-feedback-pill" title={l.adminComments}>
                            <span className="feedback-text">{l.adminComments}</span>
                            <button
                              type="button"
                              className="btn-edit-comment-inline"
                              onClick={() => openReviewDialog(l, l.status)}
                              title="Edit feedback"
                            >
                              ✏️
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn-add-comment-inline"
                            onClick={() => openReviewDialog(l, l.status)}
                          >
                            + Add Comment
                          </button>
                        )}
                      </td>
                      <td>
                        {l.status === 'Pending' ? (
                          <div className="direct-action-buttons">
                            {/* Reject (Red) button matching wireframe */}
                            <button
                              type="button"
                              className="btn-icon-action btn-icon-action--reject"
                              title="Reject Request & Add Comment"
                              disabled={actionLoading === l.id}
                              onClick={() => openReviewDialog(l, 'Rejected')}
                            >
                              ✕
                            </button>
                            {/* Approve (Green) button matching wireframe */}
                            <button
                              type="button"
                              className="btn-icon-action btn-icon-action--approve"
                              title="Approve Request & Add Comment"
                              disabled={actionLoading === l.id}
                              onClick={() => openReviewDialog(l, 'Approved')}
                            >
                              ✓
                            </button>
                          </div>
                        ) : (
                          <div className="reviewed-action-info">
                            <button
                              type="button"
                              className="btn-re-review"
                              onClick={() => openReviewDialog(l, l.status)}
                              title="Change status or comments"
                            >
                              Edit Decision
                            </button>
                          </div>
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
          <div className="allocation-header-card">
            <div>
              <h3 className="section-title">Employee Leave Allocations</h3>
              <p className="section-subtitle">Manage annual leave quotas and view balances for all employees</p>
            </div>
          </div>

          {allocations.length === 0 ? (
            <div className="leaves-empty">
              <p>No allocation records found.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="leaves-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Leave Type</th>
                    <th>Year</th>
                    <th>Allocated Days</th>
                    <th>Used Days</th>
                    <th>Available Days</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {allocations.map((a) => {
                    const isEditing = editingAllocId === a.id
                    const available = Math.max(0, a.totalDays - (a.usedDays || 0))
                    return (
                      <tr key={a.id}>
                        <td className="emp-name-cell">
                          <div className="emp-avatar-circle">{a.userName?.charAt(0) || 'E'}</div>
                          <div>
                            <div className="emp-name-text">[{a.userName}]</div>
                            <div className="emp-id-text">{a.userId}</div>
                          </div>
                        </td>
                        <td>
                          <span className={`leave-type leave-type--${a.leaveType.toLowerCase()}`}>
                            {a.leaveType === 'Paid' ? 'Paid time Off' : 'Sick time off'}
                          </span>
                        </td>
                        <td>{a.year}</td>
                        <td>
                          {isEditing ? (
                            <input
                              type="number"
                              className="allocation-edit-input"
                              value={editTotalDays}
                              onChange={(e) => setEditTotalDays(e.target.value)}
                              min="0"
                              max="365"
                              autoFocus
                            />
                          ) : (
                            <span className="font-semibold">{a.totalDays} days</span>
                          )}
                        </td>
                        <td>{a.usedDays || 0} days</td>
                        <td>
                          <span className="duration-badge">{available} days</span>
                        </td>
                        <td>
                          {isEditing ? (
                            <div className="allocation-action-group">
                              <button
                                className="btn btn--sm btn--primary"
                                onClick={() => handleSaveAllocation(a.id)}
                              >
                                Save
                              </button>
                              <button
                                className="btn btn--sm btn--secondary"
                                onClick={() => setEditingAllocId(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              className="btn-edit-pill"
                              onClick={() => {
                                setEditingAllocId(a.id)
                                setEditTotalDays(a.totalDays)
                              }}
                            >
                              ✏️ Edit
                            </button>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Review / Reject Comment Modal Dialog */}
      {reviewModalData && (
        <div className="modal-overlay" onClick={() => setReviewModalData(null)}>
          <div className="modal modal--review-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <h3 className="modal__title">
                Review Time Off Request
              </h3>
              <button className="modal__close" onClick={() => setReviewModalData(null)}>✕</button>
            </div>
            <div className="review-dialog__body">
              {/* Employee Summary Card */}
              <div className="review-dialog__summary">
                <div className="review-summary-row">
                  <span className="summary-label">Employee:</span>
                  <span className="summary-val">{reviewModalData.leave.userName} ({reviewModalData.leave.userId})</span>
                </div>
                <div className="review-summary-row">
                  <span className="summary-label">Leave Type:</span>
                  <span className="summary-val">{reviewModalData.leave.leaveType} Leave</span>
                </div>
                <div className="review-summary-row">
                  <span className="summary-label">Requested Period:</span>
                  <span className="summary-val">{reviewModalData.leave.startDate} to {reviewModalData.leave.endDate} ({reviewModalData.leave.duration || 1} day(s))</span>
                </div>
                {/* Prominent Employee Remarks */}
                <div className="review-summary-row review-summary-row--remarks">
                  <span className="summary-label">Employee's Remarks:</span>
                  <span className="summary-val employee-remarks-highlight">
                    {reviewModalData.leave.remarks ? `"${reviewModalData.leave.remarks}"` : 'No remarks provided'}
                  </span>
                </div>
              </div>

              {/* Status Selector */}
              <div className="leave-form__group">
                <label className="leave-form__label">Decision Status</label>
                <div className="decision-status-toggle">
                  <button
                    type="button"
                    className={`btn-decision ${reviewModalData.targetStatus === 'Approved' ? 'btn-decision--approved' : ''}`}
                    onClick={() => {
                      setReviewModalData((prev) => ({ ...prev, targetStatus: 'Approved' }))
                      if (!reviewComment || reviewComment.includes('cannot be accommodated')) {
                        setReviewComment('Approved. Enjoy your time off!')
                      }
                    }}
                  >
                    ✓ Approve Request
                  </button>
                  <button
                    type="button"
                    className={`btn-decision ${reviewModalData.targetStatus === 'Rejected' ? 'btn-decision--rejected' : ''}`}
                    onClick={() => {
                      setReviewModalData((prev) => ({ ...prev, targetStatus: 'Rejected' }))
                      if (!reviewComment || reviewComment.includes('Approved')) {
                        setReviewComment('Request cannot be accommodated for the requested dates.')
                      }
                    }}
                  >
                    ✕ Reject Request
                  </button>
                </div>
              </div>

              {/* Admin Comments / Feedback */}
              <div className="leave-form__group">
                <div className="comment-label-row">
                  <label className="leave-form__label" htmlFor="adminCommentInput">Admin / HR Feedback Comments</label>
                  <span className="comment-hint">Visible to employee</span>
                </div>

                {/* Quick Presets */}
                <div className="quick-presets-row">
                  {reviewModalData.targetStatus === 'Approved' ? (
                    <>
                      <button type="button" className="preset-chip" onClick={() => setReviewComment('Approved. Enjoy your time off!')}>
                        "Approved. Enjoy your time off!"
                      </button>
                      <button type="button" className="preset-chip" onClick={() => setReviewComment('Medical certificate verified & approved.')}>
                        "Medical certificate verified."
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" className="preset-chip" onClick={() => setReviewComment('Insufficient team coverage for requested dates.')}>
                        "Insufficient team coverage."
                      </button>
                      <button type="button" className="preset-chip" onClick={() => setReviewComment('Please attach medical certificate before resubmitting.')}>
                        "Please attach medical certificate."
                      </button>
                    </>
                  )}
                </div>

                <textarea
                  id="adminCommentInput"
                  className="leave-form__textarea"
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Type feedback or comments for the employee..."
                />
              </div>
            </div>
            <div className="modal__footer">
              <button
                type="button"
                className={reviewModalData.targetStatus === 'Approved' ? 'btn btn--primary' : 'btn btn--danger'}
                disabled={actionLoading === reviewModalData.leave.id}
                onClick={() => handleDirectReview(reviewModalData.leave.id, reviewModalData.targetStatus, reviewComment)}
              >
                {actionLoading === reviewModalData.leave.id
                  ? 'Saving…'
                  : `Save Decision (${reviewModalData.targetStatus})`}
              </button>
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setReviewModalData(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Attachment Preview Modal */}
      {previewAttachment && (
        <div className="modal-overlay" onClick={() => setPreviewAttachment(null)}>
          <div className="modal modal--preview" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <h3 className="modal__title">Attachment Preview</h3>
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
          onClose={() => setShowForm(false)}
          onSuccess={loadData}
          user={user || { name: 'Admin User', role: 'Admin' }}
          employees={uniqueEmployees}
        />
      )}
    </div>
  )
}
