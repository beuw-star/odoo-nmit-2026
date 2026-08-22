/**
 * Leave Controller — Business Logic (Time Off Module)
 *
 * Handles leave requests, allocations, balance validation, and file uploads.
 */

import {
  createLeave,
  findByUserId,
  findAll,
  findById,
  updateLeaveStatus,
  getAllocationsByUserId,
  getAllAllocations,
  findAllocationById,
  updateAllocationDays,
  deductAllocation,
  checkBalance,
  calculateDuration,
  getPublicHolidays,
  VALID_LEAVE_TYPES,
} from './leaveModel.js'
import { sendSuccess, sendError } from '../../utils/response.js'
import EmployeeProfile from '../employee/employee.model.js'

/**
 * GET /api/leaves/holidays
 * Fetch list of official company/public holidays.
 */
export function fetchPublicHolidays(_req, res) {
  const holidays = getPublicHolidays()
  return sendSuccess(res, holidays, 'Public holidays fetched successfully.')
}

/**
 * POST /api/leaves/
 * Employee applies for time off. Validates against available balance.
 */
export async function applyLeave(req, res) {
  const { leaveType, startDate, endDate, remarks, hasAttachment, targetUserId, targetUserName } = req.body

  const effectiveUserId = (req.user?.role === 'Admin' && targetUserId) ? targetUserId : (req.user?.id || 'emp-001')
  let effectiveUserName = (req.user?.role === 'Admin' && targetUserName) ? targetUserName : (req.user?.name || req.user?.email || 'Employee')

  if (req.user?.id && (!effectiveUserName || effectiveUserName === 'Employee' || effectiveUserName === 'Unknown')) {
    try {
      const profile = await EmployeeProfile.findOne({ userId: req.user.id })
      if (profile && profile.personalDetails) {
        const { firstName, lastName } = profile.personalDetails
        if (firstName || lastName) {
          effectiveUserName = `${firstName || ''} ${lastName || ''}`.trim()
        }
      }
    } catch (err) {
      console.error('Error fetching employee profile:', err)
    }
  }

  // Validation
  if (!leaveType || !startDate || !endDate) {
    return sendError(res, 'leaveType, startDate, and endDate are required.', 400)
  }

  if (!VALID_LEAVE_TYPES.includes(leaveType)) {
    return sendError(res, `Invalid leave type. Must be one of: ${VALID_LEAVE_TYPES.join(', ')}`, 400)
  }

  if (new Date(startDate) > new Date(endDate)) {
    return sendError(res, 'startDate cannot be after endDate.', 400)
  }

  // Calculate duration
  const duration = calculateDuration(startDate, endDate)

  // Check balance (skip for Unpaid)
  const balance = checkBalance(effectiveUserId, leaveType, duration)
  if (!balance.available) {
    return sendError(
      res,
      `Insufficient ${leaveType} leave balance. You have ${balance.remaining} day(s) remaining but requested ${duration} day(s).`,
      400
    )
  }

  let attachmentPath = ''
  if (req.file) {
    attachmentPath = `/uploads/${req.file.filename}`
  }

  const leave = createLeave({
    userId: effectiveUserId,
    userName: effectiveUserName,
    leaveType,
    startDate,
    endDate,
    remarks: remarks || '',
    hasAttachment: hasAttachment === 'true' || hasAttachment === true || !!req.file,
    attachmentPath,
  })

  return sendSuccess(res, leave, 'Time off request submitted successfully.', 201)
}

/**
 * GET /api/leaves/my
 * Employee fetches their own time off history.
 */
export function getMyLeaves(req, res) {
  const leaves = findByUserId(req.user.id)
  return sendSuccess(res, leaves, `Found ${leaves.length} time off record(s).`)
}

/**
 * GET /api/leaves/
 * Admin fetches all time off requests. Optional ?status and ?search filters.
 */
export function getAllLeaves(req, res) {
  const statusFilter = req.query.status || null
  const search = req.query.search || null
  const leaves = findAll(statusFilter, search)
  return sendSuccess(res, leaves, `Found ${leaves.length} time off record(s).`)
}

/**
 * PATCH /api/leaves/:id/review
 * Admin approves or rejects a time off request.
 * On approval: deducts from employee's allocation balance.
 */
export function reviewLeave(req, res) {
  const { id } = req.params
  const { status, adminComments } = req.body

  if (!status || !['Approved', 'Rejected'].includes(status)) {
    return sendError(res, 'status must be either "Approved" or "Rejected".', 400)
  }

  const existing = findById(id)
  if (!existing) {
    return sendError(res, 'Time off request not found.', 404)
  }

  if (existing.status !== 'Pending') {
    return sendError(res, `This request has already been ${existing.status.toLowerCase()}.`, 400)
  }

  // On approval, check and deduct balance
  if (status === 'Approved') {
    const balance = checkBalance(existing.userId, existing.leaveType, existing.duration)
    if (!balance.available) {
      return sendError(
        res,
        `Cannot approve: employee has insufficient ${existing.leaveType} balance (${balance.remaining} day(s) remaining, ${existing.duration} requested).`,
        400
      )
    }
    deductAllocation(existing.userId, existing.leaveType, existing.duration)
  }

  const updated = updateLeaveStatus(id, {
    status,
    adminComments: adminComments || '',
  })

  return sendSuccess(res, updated, `Time off request ${status.toLowerCase()} successfully.`)
}

// ============================================
// ALLOCATION ENDPOINTS
// ============================================

/**
 * GET /api/leaves/allocations/my
 * Employee fetches their leave balance/allocations.
 */
export function getMyAllocations(req, res) {
  const allocs = getAllocationsByUserId(req.user.id)
  const data = allocs.map((a) => ({
    ...a,
    availableDays: a.totalDays - a.usedDays,
  }))
  return sendSuccess(res, data, 'Leave allocations retrieved.')
}

/**
 * GET /api/leaves/allocations
 * Admin fetches all employees' allocations.
 */
export function getAdminAllocations(req, res) {
  const allocs = getAllAllocations()
  const data = allocs.map((a) => ({
    ...a,
    availableDays: a.totalDays - a.usedDays,
  }))
  return sendSuccess(res, data, 'All allocations retrieved.')
}

/**
 * PUT /api/leaves/allocations/:id
 * Admin updates an allocation's total days.
 */
export function updateAdminAllocation(req, res) {
  const { id } = req.params
  const { totalDays } = req.body

  if (totalDays === undefined || totalDays < 0) {
    return sendError(res, 'totalDays must be a non-negative number.', 400)
  }

  const alloc = findAllocationById(id)
  if (!alloc) {
    return sendError(res, 'Allocation not found.', 404)
  }

  const updated = updateAllocationDays(id, Number(totalDays))
  return sendSuccess(res, {
    ...updated,
    availableDays: updated.totalDays - updated.usedDays,
  }, 'Allocation updated successfully.')
}
