import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_change_me_at_least_64_chars'

/**
 * authMiddleware
 *
 * Extracts a JWT from:
 *   1. Authorization header: `Bearer <token>`
 *   2. httpOnly cookie: `token`
 *   3. Dev fallback headers: `x-user-id`, `x-user-role`, `x-user-email` or query param `?role=`
 *
 * Attaches `{ id, email, role, employeeId }` to `req.user`.
 */
export function authMiddleware(req, res, next) {
  try {
    let token

    // 1. Try Authorization header
    const authHeader = req.headers.authorization
    if (authHeader?.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1]
    }

    // 2. Fall back to httpOnly cookie
    if (!token && req.cookies?.token) {
      token = req.cookies.token
    }

    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET)
      req.user = decoded
      return next()
    }

    // 3. Fall back to dev headers or query params if provided
    if (req.headers['x-user-id'] || req.headers['x-user-role'] || req.query.role) {
      req.user = {
        id: String(req.headers['x-user-id'] || '6a8949e5dcb8599ce6c81fd9'),
        email: String(req.headers['x-user-email'] || 'dev@dayflow.internal'),
        role: req.query.role || req.headers['x-user-role'] || 'Employee',
        employeeId: 'EMP-001',
      }
      return next()
    }

    return res.status(401).json({
      success: false,
      data: null,
      message: 'Authentication required. No token provided.',
    })
  } catch (err) {
    const message =
      err instanceof jwt.TokenExpiredError
        ? 'Your session has expired. Please sign in again.'
        : 'Invalid authentication token. Please sign in again.'

    return res.status(401).json({
      success: false,
      data: null,
      message,
    })
  }
}

export default authMiddleware
