import { authMiddleware } from '../../middlewares/authMiddleware.js'

export { authMiddleware }

/**
 * adminMiddleware — must be used AFTER authMiddleware in the middleware chain.
 * Restricts access to Admin and HR Officer roles only.
 */
export function adminMiddleware(req, res, next) {
  if (req.user?.role !== 'Admin' && req.user?.role !== 'HR') {
    return res.status(403).json({
      success: false,
      data: null,
      message: 'Forbidden: Admin access required.',
    })
  }
  next()
}
