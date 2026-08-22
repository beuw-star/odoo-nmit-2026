<<<<<<< HEAD
/**
 * authMiddleware.js — DEV STUB
 *
 * Reads user identity from request headers so the attendance module can be
 * tested independently before the project-wide JWT auth middleware is wired up.
 *
 * The lead should REPLACE this with the real JWT-based authMiddleware once it
 * is available. The contract this stub fulfils:
 *
 *   req.user = { id: string, email: string, role: 'Admin' | 'Employee' }
 *
 * Headers expected:
 *   x-user-id    — MongoDB ObjectId string of the authenticated user
 *   x-user-email — email address (informational)
 *   x-user-role  — 'Admin' or 'Employee'
 *
 * Production replacement example (JWT):
 *   const payload = jwt.verify(token, process.env.JWT_SECRET)
 *   req.user = { id: payload.sub, email: payload.email, role: payload.role }
 */
export function authMiddleware(req, res, next) {
  const id = req.headers['x-user-id']
  const email = req.headers['x-user-email']
  const role = req.headers['x-user-role']

  if (!id || !role) {
    return res.status(401).json({
      success: false,
      data: null,
      message: 'Unauthorized: missing x-user-id or x-user-role header.',
    })
  }

  const allowedRoles = ['Admin', 'Employee']
  if (!allowedRoles.includes(role)) {
    return res.status(401).json({
      success: false,
      data: null,
      message: `Unauthorized: role must be one of ${allowedRoles.join(', ')}.`,
    })
  }

  req.user = { id, email: email ?? '', role }
  next()
}
=======
import { authMiddleware } from '../../middlewares/authMiddleware.js'

export { authMiddleware }
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812

/**
 * adminMiddleware — must be used AFTER authMiddleware in the middleware chain.
 * Restricts access to Admin and HR Officer roles only.
 */
export function adminMiddleware(req, res, next) {
<<<<<<< HEAD
  if (req.user?.role !== 'Admin') {
=======
  if (req.user?.role !== 'Admin' && req.user?.role !== 'HR') {
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
    return res.status(403).json({
      success: false,
      data: null,
      message: 'Forbidden: Admin access required.',
    })
  }
  next()
}
