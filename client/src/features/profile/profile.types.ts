export type UserRole = 'Admin' | 'Employee' | 'HR'

export interface AuthUser {
  id: string
  email: string
  role: UserRole
}

export interface ApiResponse<T> {
  success: boolean
  data: T
  message: string
}

export interface Address {
  line1?: string
  line2?: string
  city?: string
  state?: string
  country?: string
  postalCode?: string
}

export interface PersonalDetails {
  firstName?: string
  lastName?: string
  dateOfBirth?: string
  gender?: string
  nationality?: string
}

export interface ContactInfo {
  address?: Address | string
  phone?: string
}

export interface JobDetails {
  department?: string
  designation?: string
  dateOfJoining?: string
  employmentStatus?: string
}

export interface SalaryStructure {
  baseSalary?: number
  allowances?: number
  deductions?: number
}

export interface ProfileDocument {
  title?: string
  fileUrl?: string
  uploadedAt?: string
}

export interface EmployeeProfile {
  _id?: string
  userId:
    | string
    | {
        _id?: string
        email?: string
        role?: UserRole
      }
  personalDetails?: PersonalDetails
  contactInfo?: ContactInfo
  jobDetails?: JobDetails
  salaryStructure?: SalaryStructure
  profilePicture?: string
  documents?: ProfileDocument[]
  createdAt?: string
  updatedAt?: string
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface EmployeeListData {
  items: EmployeeProfile[]
  pagination: PaginationMeta
}

<<<<<<< HEAD
export function getUserId(profile: EmployeeProfile): string {
  if (typeof profile.userId === 'string') return profile.userId
  return profile.userId?._id || ''
=======
export function getUserId(profile?: EmployeeProfile | null): string {
  if (!profile) return ''
  if (typeof profile.userId === 'string') return profile.userId
  if (typeof profile.userId === 'object' && profile.userId !== null) {
    return profile.userId._id || ''
  }
  return profile._id || ''
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
}

export function getEmployeeId(profile?: EmployeeProfile | null): string {
  if (!profile) return '—'
  if (typeof profile.userId === 'object' && profile.userId !== null) {
    return (profile.userId as { employeeId?: string }).employeeId || '—'
  }
  return '—'
}

export function getFullName(profile?: EmployeeProfile | null): string {
  const first = profile?.personalDetails?.firstName?.trim() || ''
  const last = profile?.personalDetails?.lastName?.trim() || ''
  const name = `${first} ${last}`.trim()
  return name || 'Unnamed employee'
}

export function formatAddress(address?: Address | string): string {
  if (!address) return '—'
  if (typeof address === 'string') return address || '—'
  return (
    [address.line1, address.line2, address.city, address.state, address.postalCode, address.country]
      .filter(Boolean)
      .join(', ') || '—'
  )
}

export function formatMoney(value?: number): string {
  if (value === undefined || value === null || Number.isNaN(value)) return '—'
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)
}

export function isPrivilegedRole(role?: UserRole): boolean {
  return role === 'Admin' || role === 'HR'
}
