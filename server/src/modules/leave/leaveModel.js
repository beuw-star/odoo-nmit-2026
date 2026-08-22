/**
 * Leave Model — In-Memory Store (Time Off Module)
 *
 * TEMPORARY: Will be replaced with Mongoose model once Person 1
 * sets up MongoDB. The interface mirrors Mongoose patterns.
 *
 * Includes:
 * - Leave requests store
 * - Leave allocations/balance store
 * - Balance validation & deduction logic
 */

import crypto from 'node:crypto'

const VALID_LEAVE_TYPES = ['Paid', 'Sick', 'Unpaid']
const VALID_STATUSES = ['Pending', 'Approved', 'Rejected']

// ============================================
// LEAVE REQUESTS STORE
// ============================================
const leaves = []

// Seed leave requests
const today = new Date()
const year = today.getFullYear()
const month = today.getMonth()

leaves.push(
  {
    id: crypto.randomUUID(),
    userId: 'emp-001',
    userName: 'John Doe',
    leaveType: 'Sick',
    startDate: `${year}-${String(month + 1).padStart(2, '0')}-05`,
    endDate: `${year}-${String(month + 1).padStart(2, '0')}-06`,
    duration: 2,
    remarks: 'Feeling unwell, need rest',
    hasAttachment: true,
    attachmentPath: '',
    status: 'Approved',
    adminComments: 'Get well soon!',
    createdAt: `${year}-${String(month + 1).padStart(2, '0')}-04T09:00:00.000Z`,
    updatedAt: `${year}-${String(month + 1).padStart(2, '0')}-04T10:30:00.000Z`,
  },
  {
    id: crypto.randomUUID(),
    userId: 'emp-001',
    userName: 'John Doe',
    leaveType: 'Paid',
    startDate: `${year}-${String(month + 1).padStart(2, '0')}-12`,
    endDate: `${year}-${String(month + 1).padStart(2, '0')}-14`,
    duration: 3,
    remarks: 'Family vacation',
    hasAttachment: false,
    attachmentPath: '',
    status: 'Approved',
    adminComments: 'Enjoy!',
    createdAt: `${year}-${String(month + 1).padStart(2, '0')}-10T14:00:00.000Z`,
    updatedAt: `${year}-${String(month + 1).padStart(2, '0')}-10T15:00:00.000Z`,
  },
  {
    id: crypto.randomUUID(),
    userId: 'emp-001',
    userName: 'John Doe',
    leaveType: 'Paid',
    startDate: `${year}-${String(month + 1).padStart(2, '0')}-25`,
    endDate: `${year}-${String(month + 1).padStart(2, '0')}-27`,
    duration: 3,
    remarks: 'Personal trip',
    hasAttachment: false,
    attachmentPath: '',
    status: 'Pending',
    adminComments: '',
    createdAt: `${year}-${String(month + 1).padStart(2, '0')}-20T08:00:00.000Z`,
    updatedAt: `${year}-${String(month + 1).padStart(2, '0')}-20T08:00:00.000Z`,
  },
  {
    id: crypto.randomUUID(),
    userId: 'emp-002',
    userName: 'Jane Smith',
    leaveType: 'Unpaid',
    startDate: `${year}-${String(month + 1).padStart(2, '0')}-18`,
    endDate: `${year}-${String(month + 1).padStart(2, '0')}-18`,
    duration: 1,
    remarks: 'Personal errands',
    hasAttachment: false,
    attachmentPath: '',
    status: 'Pending',
    adminComments: '',
    createdAt: `${year}-${String(month + 1).padStart(2, '0')}-16T08:00:00.000Z`,
    updatedAt: `${year}-${String(month + 1).padStart(2, '0')}-16T08:00:00.000Z`,
  },
  {
    id: crypto.randomUUID(),
    userId: 'emp-002',
    userName: 'Jane Smith',
    leaveType: 'Sick',
    startDate: `${year}-${String(month + 1).padStart(2, '0')}-08`,
    endDate: `${year}-${String(month + 1).padStart(2, '0')}-09`,
    duration: 2,
    remarks: 'Medical appointment',
    hasAttachment: true,
    attachmentPath: '',
    status: 'Approved',
    adminComments: 'Approved. Take care.',
    createdAt: `${year}-${String(month + 1).padStart(2, '0')}-07T09:00:00.000Z`,
    updatedAt: `${year}-${String(month + 1).padStart(2, '0')}-07T10:00:00.000Z`,
  }
)

// ============================================
// LEAVE ALLOCATIONS STORE
// ============================================
const allocations = []

// Seed allocations for 2026
const EMPLOYEES = [
  { id: 'emp-001', name: 'John Doe' },
  { id: 'emp-002', name: 'Jane Smith' },
  { id: 'emp-003', name: 'Alex Johnson' },
]

for (const emp of EMPLOYEES) {
  allocations.push(
    {
      id: crypto.randomUUID(),
      userId: emp.id,
      userName: emp.name,
      leaveType: 'Paid',
      totalDays: 25,
      usedDays: emp.id === 'emp-001' ? 6 : 0,  // John used 6 paid days (seed leaves)
      year: year,
    },
    {
      id: crypto.randomUUID(),
      userId: emp.id,
      userName: emp.name,
      leaveType: 'Sick',
      totalDays: 9,
      usedDays: emp.id === 'emp-001' ? 2 : (emp.id === 'emp-002' ? 2 : 0),
      year: year,
    }
  )
  // Unpaid: unlimited, no allocation tracking needed
}

// ============================================
// LEAVE FUNCTIONS
// ============================================

/** Calculate inclusive days between two dates */
function calculateDuration(startDate, endDate) {
  if (!startDate || !endDate) return 1
  const [sY, sM, sD] = startDate.split('-').map(Number)
  const [eY, eM, eD] = endDate.split('-').map(Number)
  const start = new Date(sY, sM - 1, sD)
  const end = new Date(eY, eM - 1, eD)
  if (end < start) return 1
  const diffTime = end.getTime() - start.getTime()
  const days = Math.round(diffTime / (1000 * 60 * 60 * 24)) + 1
  return Math.max(1, days)
}

export function createLeave({ userId, userName, leaveType, startDate, endDate, remarks, hasAttachment, attachmentPath }) {
  const duration = calculateDuration(startDate, endDate)
  const leave = {
    id: crypto.randomUUID(),
    userId,
    userName: userName || 'Unknown',
    leaveType,
    startDate,
    endDate,
    duration,
    remarks: remarks || '',
    hasAttachment: hasAttachment || false,
    attachmentPath: attachmentPath || '',
    status: 'Pending',
    adminComments: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  leaves.push(leave)
  return leave
}

export function findByUserId(userId) {
  return leaves
    .filter((l) => l.userId === userId)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export function findAll(statusFilter, search) {
  let result = [...leaves]
  if (statusFilter && VALID_STATUSES.includes(statusFilter)) {
    result = result.filter((l) => l.status === statusFilter)
  }
  if (search) {
    const s = search.toLowerCase()
    result = result.filter((l) =>
      l.userName.toLowerCase().includes(s) || l.userId.toLowerCase().includes(s)
    )
  }
  return result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export function findById(id) {
  return leaves.find((l) => l.id === id) || null
}

export function updateLeaveStatus(id, { status, adminComments }) {
  const leave = findById(id)
  if (!leave) return null

  if (status && VALID_STATUSES.includes(status)) {
    leave.status = status
  }
  if (adminComments !== undefined) {
    leave.adminComments = adminComments
  }
  leave.updatedAt = new Date().toISOString()
  return leave
}

// ============================================
// ALLOCATION FUNCTIONS
// ============================================

export function ensureAllocations(userId, userName = 'Employee') {
  if (!userId) return
  const existing = allocations.filter((a) => a.userId === userId && a.year === year)
  if (existing.length === 0) {
    allocations.push(
      { id: crypto.randomUUID(), userId, userName, leaveType: 'Paid', totalDays: 20, usedDays: 0, year },
      { id: crypto.randomUUID(), userId, userName, leaveType: 'Sick', totalDays: 10, usedDays: 0, year }
    )
  }
}

export function getAllocationsByUserId(userId, yr = year) {
  ensureAllocations(userId)
  return allocations.filter((a) => a.userId === userId && a.year === yr)
}

export function getAllAllocations(yr = year) {
  return allocations.filter((a) => a.year === yr)
}

export function findAllocationById(id) {
  return allocations.find((a) => a.id === id) || null
}

export function updateAllocationDays(id, totalDays) {
  const alloc = findAllocationById(id)
  if (!alloc) return null
  alloc.totalDays = totalDays
  return alloc
}

export function deductAllocation(userId, leaveType, days) {
  if (leaveType === 'Unpaid') return true // Unpaid has no balance limit
  ensureAllocations(userId)
  const alloc = allocations.find(
    (a) => a.userId === userId && a.leaveType === leaveType && a.year === year
  )
  if (!alloc) return false
  alloc.usedDays += days
  return true
}

export function restoreAllocation(userId, leaveType, days) {
  if (leaveType === 'Unpaid') return true
  ensureAllocations(userId)
  const alloc = allocations.find(
    (a) => a.userId === userId && a.leaveType === leaveType && a.year === year
  )
  if (!alloc) return false
  alloc.usedDays = Math.max(0, alloc.usedDays - days)
  return true
}

export function checkBalance(userId, leaveType, days) {
  if (leaveType === 'Unpaid') return { available: true, remaining: Infinity }
  ensureAllocations(userId)
  const alloc = allocations.find(
    (a) => a.userId === userId && a.leaveType === leaveType && a.year === year
  )
  if (!alloc) return { available: false, remaining: 0 }
  const remaining = alloc.totalDays - alloc.usedDays
  return { available: remaining >= days, remaining }
}

const publicHolidays = [
  { date: `${year}-01-01`, name: "New Year's Day" },
  { date: `${year}-01-26`, name: 'Republic Day' },
  { date: `${year}-03-25`, name: 'Holi' },
  { date: `${year}-04-14`, name: 'Ambedkar Jayanti' },
  { date: `${year}-05-01`, name: 'Labour Day' },
  { date: `${year}-08-15`, name: 'Independence Day' },
  { date: `${year}-10-02`, name: 'Gandhi Jayanti' },
  { date: `${year}-11-01`, name: 'Diwali' },
  { date: `${year}-12-25`, name: 'Christmas Day' },
]

export function getPublicHolidays() {
  return publicHolidays
}

export { VALID_LEAVE_TYPES, VALID_STATUSES, calculateDuration }

