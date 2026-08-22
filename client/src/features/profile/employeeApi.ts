import type { ApiResponse, EmployeeListData, EmployeeProfile } from './profile.types'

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

async function parseResponse<T>(res: Response): Promise<ApiResponse<T>> {
  const body = (await res.json().catch(() => ({}))) as ApiResponse<T>
  if (!res.ok || body.success === false) {
    throw new Error(body.message || `Request failed (${res.status})`)
  }
  return body
}

export async function fetchMyProfile() {
  const res = await fetch('/api/employee/me', {
    credentials: 'include',
    headers: getHeaders(),
  })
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
    headers: getHeaders(),
  })
  return parseResponse<EmployeeListData>(res)
}

export async function fetchEmployeeByUserId(userId: string) {
  const res = await fetch(`/api/employee/${userId}`, {
    credentials: 'include',
    headers: getHeaders(),
  })
  return parseResponse<EmployeeProfile>(res)
}

export async function updateMyProfile(payload: Record<string, unknown>) {
  const res = await fetch('/api/employee/me', {
    method: 'PUT',
    credentials: 'include',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  })
  return parseResponse<EmployeeProfile>(res)
}

export async function adminUpdateProfile(userId: string, payload: Record<string, unknown>) {
  const res = await fetch(`/api/employee/admin/${userId}`, {
    method: 'PUT',
    credentials: 'include',
    headers: getHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  })
  return parseResponse<EmployeeProfile>(res)
}
