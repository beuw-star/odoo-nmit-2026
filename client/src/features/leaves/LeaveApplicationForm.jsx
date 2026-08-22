import { useState, useEffect, useRef } from 'react'
import { applyLeave } from './api'
import './leaves.css'

export default function LeaveApplicationForm({ onClose, onSuccess, user, initialDates, employees = [] }) {
  const [formData, setFormData] = useState({
    leaveType: 'Paid',
    startDate: initialDates?.startDate || '',
    endDate: initialDates?.endDate || initialDates?.startDate || '',
    remarks: '',
    hasAttachment: false,
    targetUserId: user?.id || 'emp-001',
    targetUserName: user?.name || 'Employee',
  })
  const [file, setFile] = useState(null)
  const [duration, setDuration] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef(null)

  // Calculate inclusive days
  useEffect(() => {
    if (formData.startDate && formData.endDate) {
      const [sY, sM, sD] = formData.startDate.split('-').map(Number)
      const [eY, eM, eD] = formData.endDate.split('-').map(Number)
      const start = new Date(sY, sM - 1, sD)
      const end = new Date(eY, eM - 1, eD)
      if (end >= start) {
        const diffTime = end.getTime() - start.getTime()
        const days = Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1
        setDuration(days)
      } else {
        setDuration(0)
      }
    } else if (formData.startDate) {
      setDuration(1)
    } else {
      setDuration(0)
    }
  }, [formData.startDate, formData.endDate])

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    if (name === 'targetUserId') {
      const selectedEmp = employees.find((emp) => emp.id === value || emp.userId === value)
      const nameVal = selectedEmp?.name || selectedEmp?.userName || value
      setFormData((prev) => ({
        ...prev,
        targetUserId: value,
        targetUserName: nameVal,
      }))
      return
    }

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  function handleFileChange(e) {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      setFile(selectedFile)
      setFormData((prev) => ({ ...prev, hasAttachment: true }))
    }
  }

  function handleDrop(e) {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0]
      setFile(droppedFile)
      setFormData((prev) => ({ ...prev, hasAttachment: true }))
    }
  }

  function removeFile(e) {
    e.stopPropagation()
    setFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
    setFormData((prev) => ({ ...prev, hasAttachment: false }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!formData.startDate || !formData.endDate) {
      setError('Please select both start and end dates.')
      return
    }
    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      setError('Start date cannot be after end date.')
      return
    }

    setLoading(true)

    try {
      const result = await applyLeave(
        {
          ...formData,
          attachment: file,
        },
        user?.role || 'Employee'
      )
      if (result.success) {
        onSuccess?.(result.data)
        onClose?.()
      } else {
        setError(result.message || 'Failed to submit request.')
      }
    } catch (err) {
      setError('Failed to submit time off request. Please check your connection.')
    } finally {
      setLoading(false)
    }
  }

  const isAdmin = user?.role === 'Admin'

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal--timeoff" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <div className="modal__title-group">
            <h2 className="modal__title">Time off Type Request</h2>
            <span className="modal__subtitle">Submit a new leave application</span>
          </div>
          <button className="modal__close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form className="leave-form" onSubmit={handleSubmit}>
          {error && (
            <div className="leave-form__error" role="alert">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* Employee field */}
          <div className="form-row-spec">
            <label className="spec-label" htmlFor="empSelect">Employee</label>
            {isAdmin && employees.length > 0 ? (
              <select
                id="empSelect"
                name="targetUserId"
                className="leave-form__select spec-select"
                value={formData.targetUserId}
                onChange={handleChange}
              >
                <option value={user?.id || 'admin-001'}>[{user?.name || 'Admin'} (Myself)]</option>
                {employees.map((emp) => (
                  <option key={emp.id || emp.userId} value={emp.id || emp.userId}>
                    [{emp.name || emp.userName || emp.email}]
                  </option>
                ))}
              </select>
            ) : (
              <span className="spec-value spec-value--highlight">
                [{user?.name || user?.email || 'Employee'}]
              </span>
            )}
          </div>

          {/* Time Off Type */}
          <div className="form-row-spec">
            <label htmlFor="leaveType" className="spec-label">Time off Type</label>
            <select
              id="leaveType"
              name="leaveType"
              className="leave-form__select spec-select"
              value={formData.leaveType}
              onChange={handleChange}
              required
            >
              <option value="Paid">Paid Time off</option>
              <option value="Sick">Sick Leave</option>
              <option value="Unpaid">Unpaid Leaves</option>
            </select>
          </div>

          {/* Validity Period */}
          <div className="form-row-spec">
            <span className="spec-label">Validity Period</span>
            <div className="date-range-inputs">
              <div className="date-input-group">
                <input
                  type="date"
                  id="startDate"
                  name="startDate"
                  className="leave-form__input date-pill"
                  value={formData.startDate}
                  onChange={handleChange}
                  required
                />
              </div>
              <span className="date-separator">To</span>
              <div className="date-input-group">
                <input
                  type="date"
                  id="endDate"
                  name="endDate"
                  className="leave-form__input date-pill"
                  value={formData.endDate}
                  onChange={handleChange}
                  min={formData.startDate}
                  required
                />
              </div>
            </div>
          </div>

          {/* Allocation / Calculated Duration */}
          <div className="form-row-spec">
            <span className="spec-label">Allocation</span>
            <div className="duration-badge-wrapper">
              <span className="duration-badge">
                {String(duration).padStart(2, '0')}.00 <span className="duration-unit">Days</span>
              </span>
              {duration > 0 && (
                <span className="duration-hint">({duration} working {duration === 1 ? 'day' : 'days'})</span>
              )}
            </div>
          </div>

          {/* Attachment Box with Drag and Drop */}
          <div className="form-row-spec">
            <label className="spec-label">Attachment</label>
            <div
              className={`attachment-box ${isDragging ? 'attachment-box--dragging' : ''} ${file ? 'attachment-box--has-file' : ''}`}
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                id="fileInput"
                type="file"
                className="file-input-hidden"
                onChange={handleFileChange}
                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
              />
              {file ? (
                <div className="attachment-file-pill">
                  <span className="attachment-file-icon">📄</span>
                  <span className="attachment-file-name">{file.name}</span>
                  <button
                    type="button"
                    className="attachment-remove-btn"
                    onClick={removeFile}
                    title="Remove file"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="attachment-placeholder">
                  <div className="attachment-upload-circle">
                    <span className="upload-arrow-icon">⬆️</span>
                  </div>
                  <span className="attachment-hint">
                    Choose file or drag here <span className="attachment-subhint">(For sick leave certificate)</span>
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Remarks / Reason */}
          <div className="leave-form__group">
            <label htmlFor="remarks" className="leave-form__label">
              Remarks / Reason <span className="text-muted font-normal">(Optional)</span>
            </label>
            <textarea
              id="remarks"
              name="remarks"
              className="leave-form__textarea"
              value={formData.remarks}
              onChange={handleChange}
              placeholder="e.g. Medical appointment, family event..."
              rows={2}
              maxLength={250}
            />
          </div>

          {/* Submit & Discard actions */}
          <div className="leave-form__actions modal-spec-actions">
            <button
              type="submit"
              className="btn btn--submit-purple"
              disabled={loading || duration <= 0}
            >
              {loading ? (
                <span className="btn-loading-flex">
                  <span className="spinner-small" /> Submitting…
                </span>
              ) : (
                'Submit'
              )}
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

