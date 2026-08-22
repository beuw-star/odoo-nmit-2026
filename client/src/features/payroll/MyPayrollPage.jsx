import { useState, useEffect } from 'react'
import { fetchMyPayroll } from './api'
import PayslipModal from './PayslipModal'
import './payroll.css'

export default function MyPayrollPage() {
  const [payroll, setPayroll] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedPayslip, setSelectedPayslip] = useState(null)

  async function loadPayroll() {
    setLoading(true)
    try {
      const res = await fetchMyPayroll()
      if (res.success) {
        setPayroll(res.data)
      }
    } catch (err) {
      console.error('Failed to load payroll data:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPayroll()
  }, [])

  function formatCurrency(amount) {
    return `₹${Number(amount || 0).toLocaleString('en-IN')}`
  }

  if (loading) {
    return (
      <div className="payroll-container">
        <div className="payroll-loading">
          <div className="spinner"></div>
          <p>Loading your salary details & payslips…</p>
        </div>
      </div>
    )
  }

  if (!payroll) {
    return (
      <div className="payroll-container">
        <div className="payroll-empty">
          <p>No payroll record found.</p>
        </div>
      </div>
    )
  }

  const { salaryStructure, deductions, computed, paymentDetails, payslips } = payroll
  const latestPayslip = payslips?.[0] || {}

  // Percentage calculations for gauges
  const gross = computed?.grossSalary || 1
  const basicPct = Math.round((salaryStructure.basic / gross) * 100)
  const hraPct = Math.round((salaryStructure.hra / gross) * 100)
  const allowancePct = 100 - basicPct - hraPct

  return (
    <div className="payroll-container">
      {/* Header */}
      <div className="payroll-header">
        <div>
          <div className="payroll-badge-row">
            <span className="badge badge--readonly">Read-Only Employee View</span>
            <span className="text-muted">• {payroll.userRole}</span>
          </div>
          <h1 className="payroll-title">My Compensation & Payslips</h1>
          <p className="payroll-subtitle">
            Overview of your monthly salary breakdown, deductions, and payment receipts.
          </p>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="payroll-summary-grid">
        <div className="pay-card pay-card--net">
          <div className="pay-card__label">Net Take-Home Salary</div>
          <div className="pay-card__amount text-emerald">
            {formatCurrency(computed?.netSalary)}
          </div>
          <div className="pay-card__footer">
            <span>Direct Monthly Credit</span>
            <span className="badge badge--active">Active</span>
          </div>
        </div>

        <div className="pay-card">
          <div className="pay-card__label">Gross Monthly Earnings</div>
          <div className="pay-card__amount">
            {formatCurrency(computed?.grossSalary)}
          </div>
          <div className="pay-card__footer text-muted">
            Annual: {formatCurrency(computed?.grossSalary * 12)}
          </div>
        </div>

        <div className="pay-card">
          <div className="pay-card__label">Total Monthly Deductions</div>
          <div className="pay-card__amount text-rose">
            -{formatCurrency(computed?.totalDeductions)}
          </div>
          <div className="pay-card__footer text-muted">
            PF, TDS, Taxes & Health
          </div>
        </div>

        <div className="pay-card">
          <div className="pay-card__label">Payable Days (Latest)</div>
          <div className="pay-card__amount text-cyan">
            {latestPayslip.payableDays || 22} / {latestPayslip.totalWorkingDays || 22}
          </div>
          <div className="pay-card__footer text-muted">
            {latestPayslip.lopDays > 0 ? `${latestPayslip.lopDays} LOP Day(s)` : 'Full Attendance'}
          </div>
        </div>
      </div>

      {/* Salary Structure Split Panels */}
      <div className="salary-breakdown-split">
        {/* Earnings Card */}
        <div className="breakdown-card">
          <div className="breakdown-card__header">
            <h3 className="breakdown-card__title">Earnings & Allowances</h3>
            <span className="breakdown-total text-emerald">{formatCurrency(computed?.grossSalary)}</span>
          </div>

          {/* Progress gauge */}
          <div className="salary-bar-stack">
            <div className="bar-segment bar--basic" style={{ width: `${basicPct}%` }} title={`Basic: ${basicPct}%`}></div>
            <div className="bar-segment bar--hra" style={{ width: `${hraPct}%` }} title={`HRA: ${hraPct}%`}></div>
            <div className="bar-segment bar--allowance" style={{ width: `${allowancePct}%` }} title={`Allowances: ${allowancePct}%`}></div>
          </div>
          <div className="bar-legend">
            <span><span className="legend-dot dot--basic"></span> Basic ({basicPct}%)</span>
            <span><span className="legend-dot dot--hra"></span> HRA ({hraPct}%)</span>
            <span><span className="legend-dot dot--allowance"></span> Others ({allowancePct}%)</span>
          </div>

          <div className="salary-items-list">
            <div className="salary-item">
              <span className="salary-item__name">Basic Salary</span>
              <span className="salary-item__val">{formatCurrency(salaryStructure.basic)}</span>
            </div>
            <div className="salary-item">
              <span className="salary-item__name">House Rent Allowance (HRA)</span>
              <span className="salary-item__val">{formatCurrency(salaryStructure.hra)}</span>
            </div>
            <div className="salary-item">
              <span className="salary-item__name">Standard Allowance</span>
              <span className="salary-item__val">{formatCurrency(salaryStructure.standard)}</span>
            </div>
            <div className="salary-item">
              <span className="salary-item__name">Medical Allowance</span>
              <span className="salary-item__val">{formatCurrency(salaryStructure.medical)}</span>
            </div>
            <div className="salary-item">
              <span className="salary-item__name">Special Allowance</span>
              <span className="salary-item__val">{formatCurrency(salaryStructure.special)}</span>
            </div>
          </div>
        </div>

        {/* Deductions Card */}
        <div className="breakdown-card">
          <div className="breakdown-card__header">
            <h3 className="breakdown-card__title">Statutory Deductions</h3>
            <span className="breakdown-total text-rose">-{formatCurrency(computed?.totalDeductions)}</span>
          </div>

          <p className="deductions-note text-muted">
            Mandatory taxes and benefits deducted prior to disbursement.
          </p>

          <div className="salary-items-list">
            <div className="salary-item">
              <div>
                <span className="salary-item__name">Employee Provident Fund (EPF)</span>
                <div className="item-sub">12% contribution</div>
              </div>
              <span className="salary-item__val text-rose">-{formatCurrency(deductions.pf)}</span>
            </div>
            <div className="salary-item">
              <div>
                <span className="salary-item__name">Tax Deducted at Source (TDS)</span>
                <div className="item-sub">Income tax estimate</div>
              </div>
              <span className="salary-item__val text-rose">-{formatCurrency(deductions.tds)}</span>
            </div>
            <div className="salary-item">
              <div>
                <span className="salary-item__name">Professional Tax (PT)</span>
                <div className="item-sub">State statutory tax</div>
              </div>
              <span className="salary-item__val text-rose">-{formatCurrency(deductions.professionalTax)}</span>
            </div>
            <div className="salary-item">
              <div>
                <span className="salary-item__name">Health & Group Insurance</span>
                <div className="item-sub">Corporate coverage</div>
              </div>
              <span className="salary-item__val text-rose">-{formatCurrency(deductions.insurance)}</span>
            </div>
          </div>

          {/* Payment & Bank Info Box */}
          <div className="bank-info-box">
            <div className="bank-info-title">Disbursement Account</div>
            <div className="bank-info-grid">
              <div>
                <span className="bank-label">Bank:</span>
                <span className="bank-val">{paymentDetails?.bankName}</span>
              </div>
              <div>
                <span className="bank-label">Account:</span>
                <span className="bank-val">{paymentDetails?.accountNumber}</span>
              </div>
              <div>
                <span className="bank-label">IFSC:</span>
                <span className="bank-val">{paymentDetails?.ifscCode}</span>
              </div>
              <div>
                <span className="bank-label">PAN:</span>
                <span className="bank-val">{paymentDetails?.panNumber}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Payslips History Table */}
      <div className="payslips-section">
        <h3 className="section-heading">Monthly Payslip Receipts</h3>
        <div className="table-wrapper">
          <table className="payroll-table">
            <thead>
              <tr>
                <th>Month</th>
                <th>Gross Salary</th>
                <th>LOP / Deductions</th>
                <th>Net Paid</th>
                <th>Payable Days</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {payslips && payslips.length > 0 ? (
                payslips.map((ps) => (
                  <tr key={ps.id}>
                    <td>
                      <strong>{ps.monthLabel || ps.month}</strong>
                    </td>
                    <td>{formatCurrency(ps.grossSalary)}</td>
                    <td className="text-rose">
                      -{formatCurrency(ps.totalDeductions + (ps.lopDeduction || 0))}
                    </td>
                    <td className="text-emerald font-bold">
                      {formatCurrency(ps.netPayable)}
                    </td>
                    <td>
                      {ps.payableDays} / {ps.totalWorkingDays} days
                      {ps.lopDays > 0 && <span className="text-danger"> ({ps.lopDays} LOP)</span>}
                    </td>
                    <td>
                      <span className={`status-pill status-pill--${(ps.status || 'Paid').toLowerCase()}`}>
                        {ps.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn--secondary btn--sm"
                        onClick={() => setSelectedPayslip(ps)}
                      >
                        📄 View Payslip
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="text-center text-muted">No payslips generated yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable Payslip Modal */}
      {selectedPayslip && (
        <PayslipModal
          payslip={selectedPayslip}
          employee={{
            userId: payroll.userId,
            userName: payroll.userName,
            userRole: payroll.userRole,
            department: payroll.department,
            paymentDetails: payroll.paymentDetails,
          }}
          salaryStructure={salaryStructure}
          deductions={deductions}
          onClose={() => setSelectedPayslip(null)}
        />
      )}
    </div>
  )
}
