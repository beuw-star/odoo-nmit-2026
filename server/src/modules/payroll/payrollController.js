/**
 * Payroll Controller — Business Logic
 *
 * Adheres to unified response shape: { success, data, message }
 */

import {
  findPayrollByUserId,
  findAllPayrolls,
  updateSalaryStructure,
  batchGeneratePayslips,
  setPayslipStatus,
} from './payrollModel.js'
import { sendSuccess, sendError } from '../../utils/response.js'

/**
 * GET /api/payroll/my
 * Read-only payroll and salary structure breakdown for logged-in employee.
 */
export function getMyPayroll(req, res) {
  const payroll = findPayrollByUserId(req.user.id)
  if (!payroll) {
    return sendError(res, 'Payroll record not found for this user.', 404)
  }
  return sendSuccess(res, payroll, 'Payroll record retrieved successfully.')
}

/**
 * GET /api/payroll/my/payslips/:payslipId
 * Get single payslip breakdown for employee.
 */
export function getMyPayslip(req, res) {
  const payroll = findPayrollByUserId(req.user.id)
  if (!payroll) {
    return sendError(res, 'Payroll record not found.', 404)
  }

  const payslip = payroll.payslips.find((p) => p.id === req.params.payslipId)
  if (!payslip) {
    return sendError(res, 'Payslip not found.', 404)
  }

  return sendSuccess(res, {
    employee: {
      userId: payroll.userId,
      userName: payroll.userName,
      userRole: payroll.userRole,
      department: payroll.department,
      paymentDetails: payroll.paymentDetails,
    },
    salaryStructure: payroll.salaryStructure,
    deductions: payroll.deductions,
    payslip,
  }, 'Payslip retrieved successfully.')
}

/**
 * GET /api/payroll/
 * Admin view: all employee payrolls with optional search & department filter.
 */
export function getAllPayrolls(req, res) {
  const search = req.query.search || null
  const department = req.query.department || null
  const list = findAllPayrolls(search, department)
  return sendSuccess(res, list, `Retrieved ${list.length} payroll record(s).`)
}

/**
 * PUT /api/payroll/:userId/structure
 * Admin endpoint: Update employee salary structure and deductions.
 */
export function updateEmployeeSalary(req, res) {
  const { userId } = req.params
  const { salaryStructure, deductions, paymentDetails } = req.body

  if (!salaryStructure && !deductions && !paymentDetails) {
    return sendError(res, 'At least one of salaryStructure, deductions, or paymentDetails must be provided.', 400)
  }

  const updated = updateSalaryStructure(userId, {
    salaryStructure,
    deductions,
    paymentDetails,
  })

  if (!updated) {
    return sendError(res, `No employee found with ID: ${userId}`, 404)
  }

  return sendSuccess(res, updated, 'Salary structure updated successfully.')
}

/**
 * POST /api/payroll/generate
 * Admin endpoint: Trigger batch payslip generation for a given month.
 */
export function generateMonthlyBatch(req, res) {
  const { month } = req.body // Format: 'YYYY-MM'
  const targetMonth = month || new Date().toISOString().slice(0, 7)

  const generated = batchGeneratePayslips(targetMonth)
  return sendSuccess(res, generated, `Generated payslips for ${targetMonth} successfully.`)
}

/**
 * PATCH /api/payroll/payslips/:payslipId/status
 * Admin endpoint: Update payslip status (e.g. 'Paid' or 'Pending').
 */
export function updateStatus(req, res) {
  const { payslipId } = req.params
  const { status } = req.body

  if (!status || !['Paid', 'Pending'].includes(status)) {
    return sendError(res, 'Status must be "Paid" or "Pending".', 400)
  }

  const updated = setPayslipStatus(payslipId, status)
  if (!updated) {
    return sendError(res, 'Payslip not found.', 404)
  }

  return sendSuccess(res, updated, `Payslip status updated to ${status}.`)
}
