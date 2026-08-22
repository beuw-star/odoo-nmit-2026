import { useState, useEffect } from 'react'
import { applyLeave } from './api'
import './leaves.css'

export default function LeaveApplicationForm({ onClose, onSuccess, user }) {
  const [formData, setFormData] = useState({
    leaveType: 'Paid',
    startDate: '',
    endDate: '',
    remarks: '',
    hasAttachment: false,
  })
  const [file, setFile] = useState(null)
  const [duration, setDuration] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Calculate days
  useEffect(() => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate)
      const end = new Date(formData.endDate)
      if (end >= start) {
        let count = 0
        const cur = new Date(start)
        while (cur <= end) {
          const d = cur.getDay()
          if (d !== 0 && d !== 6) count++
          cur.setDate(cur.getDate() + 1)
        }
        setDuration(count || 1)
      } else {
        setDuration(0)
      }
    } else {
      setDuration(0)
    }
  }, [formData.startDate, formData.endDate])

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  function handleFileChange(e) {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0])
      setFormData((prev) => ({ ...prev, hasAttachment: true }))
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await applyLeave({
        ...formData,
        attachment: file,
      })
      if (result.success) {
        onSuccess?.(result.data)
        onClose?.()
      } else {
        setError(result.message)
      }
    } catch (err) {
      setError('Failed to submit time off request. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal--timeoff" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">Time Off Type Request</h2>
          <button className="modal__close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form className="leave-form" onSubmit={handleSubmit}>
          {error && <div className="leave-form__error">{error}</div>}

          <div className="form-row-spec">
            <span className="spec-label">Employee</span>
            <span className="spec-value spec-value--highlight">[{user?.name || 'John Doe'}]</span>
          </div>

          <div className="form-row-spec">
            <label htmlFor="leaveType" className="spec-label">Time Off Type</label>
            <select
              id="leaveType"
              name="leaveType"
              className="leave-form__select spec-select"
              value={formData.leaveType}
              onChange={handleChange}
              required
            >
              <option value="Paid">Paid Time Off</option>
              <option value="Sick">Sick Leave</option>
              <option value="Unpaid">Unpaid Leaves</option>
            </select>
          </div>

          <div className="form-row-spec">
            <span className="spec-label">Validity Period</span>
            <div className="date-range-inputs">
              <input
                type="date"
                id="startDate"
                name="startDate"
                className="leave-form__input date-pill"
                value={formData.startDate}
                onChange={handleChange}
                required
              />
              <span className="date-separator">To</span>
              <input
                type="date"
                id="endDate"
                name="endDate"
                className="leave-form__input date-pill"
                value={formData.endDate}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-row-spec">
            <span className="spec-label">Allocation</span>
            <span className="spec-value duration-badge">
              {String(duration).padStart(2, '0')}.00 <span className="text-muted">Days</span>
            </span>
          </div>

          <div className="form-row-spec">
            <label htmlFor="attachment" className="spec-label">Attachment</label>
            <div className="attachment-box">
              <label className="attachment-btn" htmlFor="fileInput">
                <span className="upload-icon">⬆️</span> Choose File
              </label>
              <input
                id="fileInput"
                type="file"
                className="file-input-hidden"
                onChange={handleFileChange}
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              />
              <span className="attachment-hint">
                {file ? file.name : '(For sick leave certificate)'}
              </span>
            </div>
          </div>

          <div className="leave-form__group">
            <label htmlFor="remarks" className="leave-form__label">Remarks / Reason</label>
            <textarea
              id="remarks"
              name="remarks"
              className="leave-form__textarea"
              value={formData.remarks}
              onChange={handleChange}
              placeholder="Additional notes (optional)"
              rows={2}
            />
          </div>

          <div className="leave-form__actions modal-spec-actions">
            <button
              type="submit"
              className="btn btn--submit-purple"
              disabled={loading}
            >
              {loading ? 'Submitting…' : 'Submit'}
            </button>
            <button
              type="button"
              className="btn btn--discard"
              onClick={onClose}
              disabled={loading}
            >
              Discard
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
