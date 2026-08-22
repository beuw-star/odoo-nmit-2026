import { useState, useEffect } from 'react'
import {
  fetchAllPayrolls,
  updateSalaryStructure,
  generateMonthlyPayroll,
  updatePayslipStatus,
} from './api'
import './payroll.css'

export default function AdminPayrollPage() {
  const [payrolls, setPayrolls] = useState([])
  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('All')
  const [loading, setLoading] = useState(true)
  const [batchLoading, setBatchLoading] = useState(false)

  // Edit Modal State
  const [editingEmployee, setEditingEmployee] = useState(null)
  const [editForm, setEditForm] = useState({
    basic: 0,
    hra: 0,
    standard: 0,
    medical: 0,
    special: 0,
    pf: 0,
    professionalTax: 0,
    tds: 0,
    insurance: 0,
  })
  const [saveLoading, setSaveLoading] = useState(false)

  async function loadData() {
    setLoading(true)
    try {
      const res = await fetchAllPayrolls(search, department)
      if (res.success) {
        setPayrolls(res.data)
      }
    } catch (err) {
      console.error('Failed to load admin payroll:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      loadData()
    }, 200)
    return () => clearTimeout(timer)
  }, [search, department])

  function formatCurrency(amount) {
    return `₹${Number(amount || 0).toLocaleString('en-IN')}`
  }

  // Open Edit Modal
  function handleOpenEdit(p) {
    setEditingEmployee(p)
    setEditForm({
      basic: p.salaryStructure?.basic || 0,
      hra: p.salaryStructure?.hra || 0,
      standard: p.salaryStructure?.standard || 0,
      medical: p.salaryStructure?.medical || 0,
      special: p.salaryStructure?.special || 0,
      pf: p.deductions?.pf || 0,
      professionalTax: p.deductions?.professionalTax || 0,
      tds: p.deductions?.tds || 0,
      insurance: p.deductions?.insurance || 0,
    })
  }

  // Live calculation inside modal
  const modalGross =
    Number(editForm.basic || 0) +
    Number(editForm.hra || 0) +
    Number(editForm.standard || 0) +
    Number(editForm.medical || 0) +
    Number(editForm.special || 0)

  const modalDeductions =
    Number(editForm.pf || 0) +
    Number(editForm.professionalTax || 0) +
    Number(editForm.tds || 0) +
    Number(editForm.insurance || 0)

  const modalNet = Math.max(0, modalGross - modalDeductions)

  async function handleSaveStructure(e) {
    e.preventDefault()
    if (!editingEmployee) return
    setSaveLoading(true)

    try {
      const res = await updateSalaryStructure(editingEmployee.userId, {
        salaryStructure: {
          basic: editForm.basic,
          hra: editForm.hra,
          standard: editForm.standard,
          medical: editForm.medical,
          special: editForm.special,
        },
        deductions: {
          pf: editForm.pf,
          professionalTax: editForm.professionalTax,
          tds: editForm.tds,
          insurance: editForm.insurance,
        },
      })

      if (res.success) {
        setEditingEmployee(null)
        loadData()
      } else {
        alert(res.message)
      }
    } catch (err) {
      alert('Error updating salary structure: ' + err.message)
    } finally {
      setSaveLoading(false)
    }
  }

  // Trigger batch payslip generation
  async function handleRunBatch() {
    const currentMonth = new Date().toISOString().slice(0, 7)
    if (!window.confirm(`Generate and compute payslips for all active employees for ${currentMonth}?`)) {
      return
    }

    setBatchLoading(true)
    try {
      const res = await generateMonthlyPayroll(currentMonth)
      if (res.success) {
        alert(`Successfully generated ${res.data.length} employee payslips with Attendance & LOP calculations!`)
        loadData()
      } else {
        alert(res.message)
      }
    } catch (err) {
      alert('Failed to generate batch payroll: ' + err.message)
    } finally {
      setBatchLoading(false)
    }
  }

  // Toggle status for latest payslip
  async function handleToggleStatus(payslipId, currentStatus) {
    const newStatus = currentStatus === 'Paid' ? 'Pending' : 'Paid'
    try {
      const res = await updatePayslipStatus(payslipId, newStatus)
      if (res.success) {
        loadData()
      }
    } catch (err) {
      console.error('Failed to update payslip status:', err)
    }
  }

  // Summary Metrics
  const totalPayrollCost = payrolls.reduce((acc, p) => acc + (p.computed?.grossSalary || 0), 0)
  const totalNetDisbursement = payrolls.reduce((acc, p) => acc + (p.computed?.netSalary || 0), 0)
  const avgSalary = payrolls.length > 0 ? Math.round(totalPayrollCost / payrolls.length) : 0

  return (
    <div className="payroll-container">
      {/* Header */}
      <div className="payroll-header">
        <div>
          <div className="payroll-badge-row">
            <span className="badge badge--admin">Admin Control Center</span>
            <span className="text-muted">• HR & Finance</span>
          </div>
          <h1 className="payroll-title">Employee Payroll & Salary Management</h1>
          <p className="payroll-subtitle">
            Manage salary structures, update statutory deductions, and process monthly disbursement batches.
          </p>
        </div>

        <button
          className="btn btn--primary btn-batch-generate"
          onClick={handleRunBatch}
          disabled={batchLoading}
        >
          {batchLoading ? 'Generating…' : '⚡ Run Monthly Payroll Batch'}
        </button>
      </div>

      {/* Top Metrics Cards */}
      <div className="payroll-summary-grid">
        <div className="pay-card pay-card--net">
          <div className="pay-card__label">Total Monthly Payroll Budget</div>
          <div className="pay-card__amount text-emerald">
            {formatCurrency(totalPayrollCost)}
          </div>
          <div className="pay-card__footer">
            <span>Gross Monthly Expense</span>
          </div>
        </div>

        <div className="pay-card">
          <div className="pay-card__label">Total Net Disbursement</div>
          <div className="pay-card__amount">
            {formatCurrency(totalNetDisbursement)}
          </div>
          <div className="pay-card__footer text-muted">
            Direct Bank Outflow
          </div>
        </div>

        <div className="pay-card">
          <div className="pay-card__label">Active Employees on Payroll</div>
          <div className="pay-card__amount text-cyan">
            {payrolls.length} Active
          </div>
          <div className="pay-card__footer text-muted">
            Across {new Set(payrolls.map((p) => p.department)).size} Departments
          </div>
        </div>

        <div className="pay-card">
          <div className="pay-card__label">Average Gross Salary</div>
          <div className="pay-card__amount">
            {formatCurrency(avgSalary)}
          </div>
          <div className="pay-card__footer text-muted">
            Per Employee / Month
          </div>
        </div>
      </div>

      {/* Action Bar (Search & Filter) */}
      <div className="admin-payroll-action-bar">
        <div className="search-with-icon">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            className="admin-searchbar"
            placeholder="Search employee, ID, role, department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="department-filter-wrapper">
          <label className="filter-label">Dept:</label>
          <select
            className="filter-select"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            <option value="All">All Departments</option>
            <option value="Engineering">Engineering</option>
            <option value="Design">Design</option>
            <option value="Human Resources">Human Resources</option>
          </select>
        </div>
      </div>

      {/* Employee Payroll Table */}
      <div className="table-wrapper">
        {loading ? (
          <div className="payroll-loading"><div className="spinner"></div></div>
        ) : payrolls.length === 0 ? (
          <div className="payroll-empty"><p>No employee payroll records match your filter.</p></div>
        ) : (
          <table className="payroll-table admin-pay-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Basic</th>
                <th>Allowances</th>
                <th>Gross Salary</th>
                <th>Deductions</th>
                <th>Net Salary</th>
                <th>Latest Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {payrolls.map((p) => {
                const latestPs = p.payslips?.[0]
                const allowancesTotal =
                  (p.computed?.grossSalary || 0) - (p.salaryStructure?.basic || 0)

                return (
                  <tr key={p.userId}>
                    <td>
                      <div className="emp-name-cell">
                        <div className="emp-avatar-circle">
                          {p.userName?.charAt(0) || 'E'}
                        </div>
                        <div>
                          <div className="emp-name-text">[{p.userName}]</div>
                          <div className="emp-sub-text">{p.userRole} • <span className="dept-tag">{p.department}</span></div>
                        </div>
                      </div>
                    </td>
                    <td>{formatCurrency(p.salaryStructure?.basic)}</td>
                    <td>{formatCurrency(allowancesTotal)}</td>
                    <td className="font-bold">{formatCurrency(p.computed?.grossSalary)}</td>
                    <td className="text-rose">-{formatCurrency(p.computed?.totalDeductions)}</td>
                    <td className="text-emerald font-bold">{formatCurrency(p.computed?.netSalary)}</td>
                    <td>
                      {latestPs ? (
                        <button
                          className={`status-toggle-btn status-toggle-btn--${(latestPs.status || 'Paid').toLowerCase()}`}
                          onClick={() => handleToggleStatus(latestPs.id, latestPs.status)}
                          title="Click to toggle Paid/Pending"
                        >
                          {latestPs.status === 'Paid' ? '✓ Paid' : '⏳ Pending'}
                        </button>
                      ) : (
                        <span className="text-muted">Not Run</span>
                      )}
                    </td>
                    <td>
                      <button
                        className="btn btn--primary btn--sm"
                        onClick={() => handleOpenEdit(p)}
                      >
                        ✏️ Edit Structure
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* EDIT SALARY STRUCTURE MODAL */}
      {editingEmployee && (
        <div className="modal-overlay" onClick={() => setEditingEmployee(null)}>
          <div className="modal modal--salary-edit" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <div>
                <h2 className="modal__title">Edit Salary Structure</h2>
                <p className="modal__subtitle">
                  Configuring compensation for <strong>{editingEmployee.userName}</strong> ({editingEmployee.userId})
                </p>
              </div>
              <button className="modal__close" onClick={() => setEditingEmployee(null)}>✕</button>
            </div>

            <form className="salary-edit-form" onSubmit={handleSaveStructure}>
              {/* Earnings Section */}
              <div className="modal-section-title">Monthly Earnings & Allowances (₹)</div>
              <div className="form-grid-3">
                <div className="form-input-group">
                  <label className="form-label">Basic Salary</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editForm.basic}
                    onChange={(e) => setEditForm({ ...editForm, basic: e.target.value })}
                    required
                    min="0"
                  />
                </div>
                <div className="form-input-group">
                  <label className="form-label">HRA</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editForm.hra}
                    onChange={(e) => setEditForm({ ...editForm, hra: e.target.value })}
                    min="0"
                  />
                </div>
                <div className="form-input-group">
                  <label className="form-label">Standard Allowance</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editForm.standard}
                    onChange={(e) => setEditForm({ ...editForm, standard: e.target.value })}
                    min="0"
                  />
                </div>
                <div className="form-input-group">
                  <label className="form-label">Medical Allowance</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editForm.medical}
                    onChange={(e) => setEditForm({ ...editForm, medical: e.target.value })}
                    min="0"
                  />
                </div>
                <div className="form-input-group">
                  <label className="form-label">Special Allowance</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editForm.special}
                    onChange={(e) => setEditForm({ ...editForm, special: e.target.value })}
                    min="0"
                  />
                </div>
              </div>

              {/* Deductions Section */}
              <div className="modal-section-title">Monthly Deductions (₹)</div>
              <div className="form-grid-3">
                <div className="form-input-group">
                  <label className="form-label">Provident Fund (EPF)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editForm.pf}
                    onChange={(e) => setEditForm({ ...editForm, pf: e.target.value })}
                    min="0"
                  />
                </div>
                <div className="form-input-group">
                  <label className="form-label">TDS (Income Tax)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editForm.tds}
                    onChange={(e) => setEditForm({ ...editForm, tds: e.target.value })}
                    min="0"
                  />
                </div>
                <div className="form-input-group">
                  <label className="form-label">Professional Tax</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editForm.professionalTax}
                    onChange={(e) => setEditForm({ ...editForm, professionalTax: e.target.value })}
                    min="0"
                  />
                </div>
                <div className="form-input-group">
                  <label className="form-label">Health Insurance</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editForm.insurance}
                    onChange={(e) => setEditForm({ ...editForm, insurance: e.target.value })}
                    min="0"
                  />
                </div>
              </div>

              {/* Live Preview Card inside Modal */}
              <div className="modal-live-preview">
                <div className="preview-item">
                  <span className="preview-label">Gross Salary:</span>
                  <span className="preview-val">{formatCurrency(modalGross)}</span>
                </div>
                <div className="preview-item">
                  <span className="preview-label">Total Deductions:</span>
                  <span className="preview-val text-rose">-{formatCurrency(modalDeductions)}</span>
                </div>
                <div className="preview-item preview-item--net">
                  <span className="preview-label">Computed Net Take-Home:</span>
                  <span className="preview-val text-emerald font-bold">{formatCurrency(modalNet)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="modal-actions">
                <button
                  type="submit"
                  className="btn btn--primary"
                  disabled={saveLoading}
                >
                  {saveLoading ? 'Saving…' : 'Save Salary Structure'}
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => setEditingEmployee(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
