import { Request } from 'express'

// ─── User Role ────────────────────────────────────────────────────────────────
export type UserRole = 'Admin' | 'Employee'

// ─── Global IUser Interface ───────────────────────────────────────────────────
export interface IUser {
  _id: string
  employeeId: string
  email: string
  password: string
  role: UserRole
  isEmailVerified: boolean
  verificationToken?: string
  createdAt: Date
  updatedAt: Date
}

// ─── JWT Payload ──────────────────────────────────────────────────────────────
export interface JwtPayload {
  id: string
  email: string
  role: UserRole
  employeeId: string
}

// ─── Standard API Response ────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean
  data: T
  message: string
}

// ─── Express Request augmentation ────────────────────────────────────────────
declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload
    }
  }
}

export {}
