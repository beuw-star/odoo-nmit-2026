import type { ApiResponse, EmployeeListData, EmployeeProfile } from './profile.types'

<<<<<<< HEAD
=======
function getHeaders(customHeaders?: Record<string, string>): Record<string, string> {
  const token =
    typeof window !== 'undefined'
      ? localStorage.getItem('token') || sessionStorage.getItem('token')
      : null
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(customHeaders || {}),
  }
}

>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
async function parseResponse<T>(res: Response): Promise<ApiResponse<T>> {
  const body = (await res.json().catch(() => ({}))) as ApiResponse<T>
  if (!res.ok || body.success === false) {
    throw new Error(body.message || `Request failed (${res.status})`)
  }
  return body
}

export async function fetchMyProfile() {
<<<<<<< HEAD
  const res = await fetch('/api/employee/me', { credentials: 'include' })
=======
  const res = await fetch('/api/employee/me', {
    credentials: 'include',
    headers: getHeaders(),
  })
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
  return parseResponse<EmployeeProfile>(res)
}

export async function fetchAllEmployees(params: {
  search?: string
  page?: number
  limit?: number
}) {
  const query = new URLSearchParams()
  if (params.search) query.set('search', params.search)
  if (params.page) query.set('page', String(params.page))
  if (params.limit) query.set('limit', String(params.limit))

  const res = await fetch(`/api/employee/all?${query.toString()}`, {
    credentials: 'include',
<<<<<<< HEAD
=======
    headers: getHeaders(),
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
  })
  return parseResponse<EmployeeListData>(res)
}

export async function fetchEmployeeByUserId(userId: string) {
<<<<<<< HEAD
  const res = await fetch(`/api/employee/${userId}`, { credentials: 'include' })
=======
  const res = await fetch(`/api/employee/${userId}`, {
    credentials: 'include',
    headers: getHeaders(),
  })
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
  return parseResponse<EmployeeProfile>(res)
}

export async function updateMyProfile(payload: Record<string, unknown>) {
  const res = await fetch('/api/employee/me', {
    method: 'PUT',
    credentials: 'include',
<<<<<<< HEAD
    headers: { 'Content-Type': 'application/json' },
=======
    headers: getHeaders({ 'Content-Type': 'application/json' }),
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
    body: JSON.stringify(payload),
  })
  return parseResponse<EmployeeProfile>(res)
}

export async function adminUpdateProfile(userId: string, payload: Record<string, unknown>) {
  const res = await fetch(`/api/employee/admin/${userId}`, {
    method: 'PUT',
    credentials: 'include',
<<<<<<< HEAD
    headers: { 'Content-Type': 'application/json' },
=======
    headers: getHeaders({ 'Content-Type': 'application/json' }),
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
    body: JSON.stringify(payload),
  })
  return parseResponse<EmployeeProfile>(res)
}
