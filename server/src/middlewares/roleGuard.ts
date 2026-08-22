import { Request, Response, NextFunction } from 'express'
import type { UserRole } from '../types/index.js'

/**
 * roleGuard
 *
 * Higher-order middleware factory. Usage:
 *   router.get('/admin', authMiddleware, roleGuard(['Admin']), handler)
 *
 * Returns 403 Forbidden if the authenticated user's role is not in `allowedRoles`.
 * Must be used AFTER `authMiddleware` (requires `req.user` to be set).
 */
export function roleGuard(allowedRoles: UserRole[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        data: null,
        message: 'Authentication required.',
      })
      return
    }

    if (!allowedRoles.includes(req.user.role as UserRole)) {
      res.status(403).json({
        success: false,
        data: null,
        message: `Access denied. This resource requires one of the following roles: ${allowedRoles.join(', ')}.`,
      })
      return
    }

    next()
  }
}
