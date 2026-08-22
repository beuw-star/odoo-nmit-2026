/**
 * attendanceApi.js
 *
 * Fetch-based API client for the Attendance module.
 *
<<<<<<< HEAD
 * In production, replace the header-based auth with real token injection:
 *   const token = localStorage.getItem('authToken')
 *   headers: { Authorization: `Bearer ${token}` }
 *
 * The BASE_URL is empty so requests go through Vite's proxy (vite.config.js)
 * which should forward /api/** → http://localhost:3001.
=======
 * Automatically includes JWT Authorization header and httpOnly credentials.
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
 */

const BASE_URL = '/api/attendance'

/**
 * Builds the standard request headers.
<<<<<<< HEAD
 * During development, identity is passed via stub headers.
 * Replace with Authorization: Bearer <token> in production.
 *
 * @param {{ id: string, email: string, role: string }} user
 */
function makeHeaders(user = {}) {
  return {
    'Content-Type': 'application/json',
    'x-user-id': user.id ?? '',
    'x-user-email': user.email ?? '',
    'x-user-role': user.role ?? 'Employee',
=======
 * Attaches Authorization Bearer token if present in localStorage or passed in user context.
 *
 * @param {{ id?: string, email?: string, role?: string }} user
 */
function makeHeaders(user = {}) {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('token') || sessionStorage.getItem('token')
      : null

  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(user?.id ? { 'x-user-id': user.id } : {}),
    ...(user?.email ? { 'x-user-email': user.email } : {}),
    ...(user?.role ? { 'x-user-role': user.role } : {}),
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
  }
}

/**
 * Generic fetch wrapper — throws on non-ok responses with parsed error messages.
 */
async function apiFetch(url, options = {}) {
<<<<<<< HEAD
  const res = await fetch(url, options)
  const json = await res.json()

  if (!res.ok || !json.success) {
=======
  const res = await fetch(url, {
    credentials: 'include',
    ...options,
  })
  const json = await res.json().catch(() => ({}))

  if (!res.ok || json?.success === false) {
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
    const message = json?.message ?? `HTTP ${res.status}`
    throw new Error(message)
  }

  return json
}

// ─── Attendance API ──────────────────────────────────────────────────────────

/**
 * POST /api/attendance/check-in
<<<<<<< HEAD
 * @param {{ id: string, email: string, role: string }} user - current user context
=======
 * @param {{ id?: string, email?: string, role?: string }} user - current user context
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
 */
export async function checkIn(user) {
  return apiFetch(`${BASE_URL}/check-in`, {
    method: 'POST',
    headers: makeHeaders(user),
  })
}

/**
 * POST /api/attendance/check-out
<<<<<<< HEAD
 * @param {{ id: string, email: string, role: string }} user - current user context
=======
 * @param {{ id?: string, email?: string, role?: string }} user - current user context
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
 */
export async function checkOut(user) {
  return apiFetch(`${BASE_URL}/check-out`, {
    method: 'POST',
    headers: makeHeaders(user),
  })
}

/**
 * GET /api/attendance/my-records
<<<<<<< HEAD
 * @param {{ id: string, email: string, role: string }} user
=======
 * @param {{ id?: string, email?: string, role?: string }} user
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
 * @param {{ view?: 'daily'|'weekly', startDate?: string, endDate?: string }} params
 */
export async function getMyRecords(user, params = {}) {
  const qs = new URLSearchParams()
  if (params.view) qs.set('view', params.view)
  if (params.startDate) qs.set('startDate', params.startDate)
  if (params.endDate) qs.set('endDate', params.endDate)

  const url = `${BASE_URL}/my-records${qs.toString() ? `?${qs}` : ''}`
  return apiFetch(url, { headers: makeHeaders(user) })
}

/**
 * GET /api/attendance/all  (Admin only)
<<<<<<< HEAD
 * @param {{ id: string, email: string, role: string }} user
=======
 * @param {{ id?: string, email?: string, role?: string }} user
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
 * @param {{
 *   employeeId?: string,
 *   status?: string,
 *   startDate?: string,
 *   endDate?: string,
 *   page?: number,
 *   limit?: number
 * }} params
 */
export async function getAllRecords(user, params = {}) {
  const qs = new URLSearchParams()
  if (params.employeeId) qs.set('employeeId', params.employeeId)
  if (params.status) qs.set('status', params.status)
  if (params.startDate) qs.set('startDate', params.startDate)
  if (params.endDate) qs.set('endDate', params.endDate)
  if (params.page) qs.set('page', String(params.page))
  if (params.limit) qs.set('limit', String(params.limit))

  const url = `${BASE_URL}/all${qs.toString() ? `?${qs}` : ''}`
  return apiFetch(url, { headers: makeHeaders(user) })
}
