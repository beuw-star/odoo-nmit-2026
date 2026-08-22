import type { NextFunction, Request, Response } from 'express'
import { sendError } from './employee.response.js'
import type { AuthUser } from './employee.types.js'

export function getAuthUser(req: Request): AuthUser | undefined {
  return (req as Request & { user?: AuthUser }).user
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = getAuthUser(req)

  if (!user) {
    return sendError(res, 'Authentication required', 401)
  }

  if (user.role !== 'Admin') {
    return sendError(res, 'Forbidden: admin access required', 403)
  }

  return next()
}
