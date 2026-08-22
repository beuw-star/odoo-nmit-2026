import type { ApiResponse, EmployeeListData, EmployeeProfile } from './profile.types'

async function parseResponse<T>(res: Response): Promise<ApiResponse<T>> {
  const body = (await res.json().catch(() => ({}))) as ApiResponse<T>
  if (!res.ok || body.success === false) {
    throw new Error(body.message || `Request failed (${res.status})`)
  }
  return body
}

export async function fetchMyProfile() {
  const res = await fetch('/api/employee/me', { credentials: 'include' })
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
  })
  return parseResponse<EmployeeListData>(res)
}

export async function fetchEmployeeByUserId(userId: string) {
  const res = await fetch(`/api/employee/${userId}`, { credentials: 'include' })
  return parseResponse<EmployeeProfile>(res)
}

export async function updateMyProfile(payload: Record<string, unknown>) {
  const res = await fetch('/api/employee/me', {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return parseResponse<EmployeeProfile>(res)
}

export async function adminUpdateProfile(userId: string, payload: Record<string, unknown>) {
  const res = await fetch(`/api/employee/admin/${userId}`, {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return parseResponse<EmployeeProfile>(res)
}
