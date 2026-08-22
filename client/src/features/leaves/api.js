/**
 * Leave / Time Off API helpers
 * All functions return the parsed JSON response.
 */

const BASE = '/api/leaves'

/**
 * Apply for time off (Employee or Admin on behalf). Supports file attachment via FormData.
 */
export async function applyLeave({ leaveType, startDate, endDate, remarks, hasAttachment, attachment, targetUserId, targetUserName }, role = 'Employee') {
  const formData = new FormData()
  formData.append('leaveType', leaveType)
  formData.append('startDate', startDate)
  formData.append('endDate', endDate)
  formData.append('remarks', remarks || '')
  formData.append('hasAttachment', hasAttachment ? 'true' : 'false')
  if (targetUserId) formData.append('targetUserId', targetUserId)
  if (targetUserName) formData.append('targetUserName', targetUserName)
  if (attachment) {
    formData.append('attachment', attachment)
  }

  const res = await fetch(`${BASE}/?role=${role}`, {
    method: 'POST',
    body: formData,
  })
  return res.json()
}

/**
 * Fetch company public holidays.
 */
export async function fetchPublicHolidays() {
  const res = await fetch(`${BASE}/holidays`)
  return res.json()
}

/**
 * Fetch the current employee's time off history.
 */
export async function fetchMyLeaves(role = 'Employee') {
  const res = await fetch(`${BASE}/my?role=${role}`)
  return res.json()
}

/**
 * Fetch all time off requests (Admin only). Optional status and search filters.
 */
export async function fetchAllLeaves(statusFilter = '', search = '', role = 'Admin') {
  let query = `?role=${role}`
  if (statusFilter) query += `&status=${statusFilter}`
  if (search) query += `&search=${encodeURIComponent(search)}`
  const res = await fetch(`${BASE}/${query}`)
  return res.json()
}

/**
 * Approve or reject a time off request (Admin only).
 */
export async function reviewLeave(leaveId, { status, adminComments }, role = 'Admin') {
  const res = await fetch(`${BASE}/${leaveId}/review?role=${role}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status, adminComments }),
  })
  return res.json()
}

// ============================================
// ALLOCATION API
// ============================================

/**
 * Fetch employee's leave balance/allocations.
 */
export async function fetchMyAllocations(role = 'Employee') {
  const res = await fetch(`${BASE}/allocations/my?role=${role}`)
  return res.json()
}

/**
 * Fetch all employees' allocations (Admin only).
 */
export async function fetchAllAllocations(role = 'Admin') {
  const res = await fetch(`${BASE}/allocations?role=${role}`)
  return res.json()
}

/**
 * Update an allocation's total days (Admin only).
 */
export async function updateAllocation(allocId, totalDays, role = 'Admin') {
  const res = await fetch(`${BASE}/allocations/${allocId}?role=${role}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ totalDays }),
  })
  return res.json()
}
