import React from 'react'
import './payroll.css'

export default function PayslipModal({ payslip, employee, salaryStructure, deductions, onClose }) {
  if (!payslip) return null

  function formatCurrency(amount) {
    return `₹${Number(amount || 0).toLocaleString('en-IN')}`
  }

  function handlePrint() {
    window.print()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal--payslip" onClick={(e) => e.stopPropagation()}>
        <div className="payslip-modal-actions no-print">
          <button className="btn btn--secondary btn--sm" onClick={handlePrint}>
            🖨️ Print / Save as PDF
          </button>
          <button className="modal__close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        {/* PRINTABLE PAYSLIP CONTAINER */}
        <div className="payslip-document">
          {/* Header */}
          <div className="payslip-doc-header">
            <div>
              <div className="payslip-company-logo">DAYFLOW</div>
              <h2 className="payslip-company-name">Dayflow Technologies Pvt. Ltd.</h2>
              <p className="payslip-company-address">NMIT Tech Park, Bangalore, Karnataka — 560064</p>
            </div>
            <div className="payslip-header-right">
              <div className="payslip-doc-title">PAYSLIP</div>
              <div className="payslip-month-badge">{payslip.monthLabel || payslip.month}</div>
              <div className={`payslip-status-pill payslip-status-pill--${(payslip.status || 'Paid').toLowerCase()}`}>
                Status: {payslip.status || 'Paid'}
              </div>
            </div>
          </div>

          <hr className="payslip-divider" />

          {/* Employee Summary Grid */}
          <div className="payslip-emp-info-grid">
            <div className="info-cell">
              <span className="info-cell__label">Employee Name:</span>
              <span className="info-cell__value font-bold">{employee?.userName || 'John Doe'}</span>
            </div>
            <div className="info-cell">
              <span className="info-cell__label">Employee ID:</span>
              <span className="info-cell__value">{employee?.userId || 'emp-001'}</span>
            </div>
            <div className="info-cell">
              <span className="info-cell__label">Designation:</span>
              <span className="info-cell__value">{employee?.userRole || 'Software Engineer'}</span>
            </div>
            <div className="info-cell">
              <span className="info-cell__label">Department:</span>
              <span className="info-cell__value">{employee?.department || 'Engineering'}</span>
            </div>
            <div className="info-cell">
              <span className="info-cell__label">Bank Name:</span>
              <span className="info-cell__value">{employee?.paymentDetails?.bankName || 'HDFC Bank'}</span>
            </div>
            <div className="info-cell">
              <span className="info-cell__label">Account No:</span>
              <span className="info-cell__value">{employee?.paymentDetails?.accountNumber || '•••• 5821'}</span>
            </div>
            <div className="info-cell">
              <span className="info-cell__label">IFSC Code:</span>
              <span className="info-cell__value">{employee?.paymentDetails?.ifscCode || 'HDFC0001248'}</span>
            </div>
            <div className="info-cell">
              <span className="info-cell__label">PAN Number:</span>
              <span className="info-cell__value">{employee?.paymentDetails?.panNumber || 'ABCDE1234F'}</span>
            </div>
          </div>

          {/* Attendance & Days Summary */}
          <div className="payslip-attendance-bar">
            <div className="att-item">
              <span className="att-label">Total Days:</span>
              <span className="att-val">{payslip.totalWorkingDays || 22}</span>
            </div>
            <div className="att-item">
              <span className="att-label">Present Days:</span>
              <span className="att-val text-success">{payslip.presentDays || 22}</span>
            </div>
            <div className="att-item">
              <span className="att-label">Paid Leaves:</span>
              <span className="att-val text-info">{payslip.paidLeaves || 0}</span>
            </div>
            <div className="att-item">
              <span className="att-label">Unpaid / LOP Days:</span>
              <span className="att-val text-danger">{payslip.lopDays || 0}</span>
            </div>
            <div className="att-item">
              <span className="att-label">Payable Days:</span>
              <span className="att-val font-bold">{payslip.payableDays || 22}</span>
            </div>
          </div>

          {/* Earnings vs Deductions Table */}
          <div className="payslip-tables-split">
            {/* Earnings */}
            <div className="payslip-subtable-wrapper">
              <div className="subtable-header earnings-header">Earnings</div>
              <table className="payslip-subtable">
                <tbody>
                  <tr>
                    <td>Basic Salary</td>
                    <td className="text-right">{formatCurrency(salaryStructure?.basic)}</td>
                  </tr>
                  <tr>
                    <td>House Rent Allowance (HRA)</td>
                    <td className="text-right">{formatCurrency(salaryStructure?.hra)}</td>
                  </tr>
                  <tr>
                    <td>Standard Allowance</td>
                    <td className="text-right">{formatCurrency(salaryStructure?.standard)}</td>
                  </tr>
                  <tr>
                    <td>Medical Allowance</td>
                    <td className="text-right">{formatCurrency(salaryStructure?.medical)}</td>
                  </tr>
                  <tr>
                    <td>Special Allowance</td>
                    <td className="text-right">{formatCurrency(salaryStructure?.special)}</td>
                  </tr>
                  {payslip.lopDeduction > 0 && (
                    <tr className="lop-row">
                      <td className="text-danger">Loss of Pay (LOP Deduction)</td>
                      <td className="text-right text-danger">-{formatCurrency(payslip.lopDeduction)}</td>
                    </tr>
                  )}
                  <tr className="subtable-total-row">
                    <td><strong>Gross Earnings</strong></td>
                    <td className="text-right"><strong>{formatCurrency(payslip.grossEarned || salaryStructure?.grossSalary)}</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Deductions */}
            <div className="payslip-subtable-wrapper">
              <div className="subtable-header deductions-header">Deductions</div>
              <table className="payslip-subtable">
                <tbody>
                  <tr>
                    <td>Provident Fund (PF)</td>
                    <td className="text-right">{formatCurrency(deductions?.pf)}</td>
                  </tr>
                  <tr>
                    <td>Professional Tax (PT)</td>
                    <td className="text-right">{formatCurrency(deductions?.professionalTax)}</td>
                  </tr>
                  <tr>
                    <td>Tax Deducted at Source (TDS)</td>
                    <td className="text-right">{formatCurrency(deductions?.tds)}</td>
                  </tr>
                  <tr>
                    <td>Health & Medical Insurance</td>
                    <td className="text-right">{formatCurrency(deductions?.insurance)}</td>
                  </tr>
                  <tr><td>&nbsp;</td><td>&nbsp;</td></tr>
                  {payslip.lopDeduction > 0 && (<tr><td>&nbsp;</td><td>&nbsp;</td></tr>)}
                  <tr className="subtable-total-row">
                    <td><strong>Total Deductions</strong></td>
                    <td className="text-right"><strong>{formatCurrency(payslip.totalDeductions || deductions?.totalDeductions)}</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Net Salary Highlight Box */}
          <div className="payslip-net-box">
            <div>
              <span className="net-box__label">Net Amount Payable</span>
              <div className="net-box__words">Direct Bank Transfer to {employee?.paymentDetails?.bankName || 'Account'}</div>
            </div>
            <div className="net-box__amount">
              {formatCurrency(payslip.netPayable)}
            </div>
          </div>

          {/* Footer Notes */}
          <div className="payslip-footer-note">
            <p>This is a computer-generated payslip and does not require a physical signature.</p>
            <p className="confidential-tag">CONFIDENTIAL — FOR INTERNAL RECORD ONLY</p>
          </div>
        </div>
      </div>
    </div>
  )
}
