/**
 * Payroll Routes
 *
 * Owned by Person 4 per specs/rules.txt.
 * Mounted at /api/payroll in the main server application.
 */

import { Router } from 'express'
import { requireRole } from '../../middlewares/authStub.js'
import {
  getMyPayroll,
  getMyPayslip,
  getAllPayrolls,
  updateEmployeeSalary,
  generateMonthlyBatch,
  updateStatus,
} from './payrollController.js'

const router = Router()

// Employee Endpoints (Read-only)
router.get('/my', getMyPayroll)
router.get('/my/payslips/:payslipId', getMyPayslip)

// Admin Endpoints
router.get('/', requireRole('Admin'), getAllPayrolls)
router.put('/:userId/structure', requireRole('Admin'), updateEmployeeSalary)
router.post('/generate', requireRole('Admin'), generateMonthlyBatch)
router.patch('/payslips/:payslipId/status', requireRole('Admin'), updateStatus)

export default router
