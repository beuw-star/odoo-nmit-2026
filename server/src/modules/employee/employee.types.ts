export type UserRole = 'Admin' | 'Employee'

export interface AuthUser {
  id: string
  email: string
  role: UserRole
}

export interface ApiResponse<T = unknown> {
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
  dateOfBirth?: Date | string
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
  dateOfJoining?: Date | string
  employmentStatus?: string
}

export interface SalaryStructure {
  baseSalary?: number
  allowances?: number
  deductions?: number
}

export interface EmployeeDocument {
  title?: string
  fileUrl?: string
  uploadedAt?: Date | string
}

export interface PaginationQuery {
  search?: string
  page?: string | number
  limit?: string | number
}
