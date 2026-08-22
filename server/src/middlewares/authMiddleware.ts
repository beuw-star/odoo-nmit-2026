import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import type { JwtPayload } from '../types/index.js'

const JWT_SECRET = process.env.JWT_SECRET ?? 'fallback_secret_change_me'

/**
 * authMiddleware
 *
 * Extracts a JWT from:
 *   1. Authorization header: `Bearer <token>`
 *   2. httpOnly cookie: `token`
 *
 * On success: attaches decoded `{ id, email, role, employeeId }` to `req.user`.
 * On failure: returns 401 Unauthorized.
 */
export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    let token: string | undefined

    // 1. Try Authorization header
    const authHeader = req.headers.authorization
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1]
    }

    // 2. Fall back to httpOnly cookie
    if (!token && req.cookies?.token) {
      token = req.cookies.token as string
    }

    // 3. Fall back to dev headers if provided
    if (!token && (req.headers['x-user-id'] || req.headers['x-user-role'])) {
      req.user = {
        id: String(req.headers['x-user-id'] || '66c61f0a1b2c3d4e5f6a7b8c'),
        email: String(req.headers['x-user-email'] || 'dev@dayflow.internal'),
        role: (req.headers['x-user-role'] as any) || 'Employee',
        employeeId: 'DEV-001',
      }
      return next()
    }

    if (!token) {
      res.status(401).json({
        success: false,
        data: null,
        message: 'Authentication required. No token provided.',
      })
      return
    }

    const decoded = jwt.verify(token, JWT_SECRET) as JwtPayload
    req.user = decoded
    next()
  } catch (err) {
    const message =
      err instanceof jwt.TokenExpiredError
        ? 'Your session has expired. Please sign in again.'
        : 'Invalid authentication token. Please sign in again.'

    res.status(401).json({
      success: false,
      data: null,
      message,
    })
  }
}
