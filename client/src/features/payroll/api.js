/**
 * Payroll API Client Helpers
 *
 * Owned by Person 4 per specs/rules.txt.
 */

const BASE = '/api/payroll'

/**
 * Fetch employee's own payroll & salary structure (Read-only).
 */
export async function fetchMyPayroll(role = 'Employee') {
  const res = await fetch(`${BASE}/my?role=${role}`)
  return res.json()
}

/**
 * Fetch detailed payslip for an employee.
 */
export async function fetchMyPayslip(payslipId, role = 'Employee') {
  const res = await fetch(`${BASE}/my/payslips/${payslipId}?role=${role}`)
  return res.json()
}

/**
 * Admin: Fetch all employees' payrolls.
 */
export async function fetchAllPayrolls(search = '', department = 'All', role = 'Admin') {
  let query = `?role=${role}`
  if (search) query += `&search=${encodeURIComponent(search)}`
  if (department && department !== 'All') query += `&department=${encodeURIComponent(department)}`
  const res = await fetch(`${BASE}/${query}`)
  return res.json()
}

/**
 * Admin: Update salary structure and deductions for an employee.
 */
export async function updateSalaryStructure(userId, { salaryStructure, deductions, paymentDetails }, role = 'Admin') {
  const res = await fetch(`${BASE}/${userId}/structure?role=${role}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ salaryStructure, deductions, paymentDetails }),
  })
  return res.json()
}

/**
 * Admin: Trigger batch monthly payslip generation.
 */
export async function generateMonthlyPayroll(month, role = 'Admin') {
  const res = await fetch(`${BASE}/generate?role=${role}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ month }),
  })
  return res.json()
}

/**
 * Admin: Update individual payslip status (e.g. 'Paid' or 'Pending').
 */
export async function updatePayslipStatus(payslipId, status, role = 'Admin') {
  const res = await fetch(`${BASE}/payslips/${payslipId}/status?role=${role}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  return res.json()
}
