<<<<<<< HEAD
/**
 * Auth Stub Middleware
 *
 * TEMPORARY — will be replaced by Person 1's real auth module.
 *
 * Attaches a mock user to req.user. For testing different roles,
 * pass ?role=Admin or ?role=Employee as a query parameter.
 * Default: Employee with userId 'emp-001'.
 *
 * Admin test user: userId 'admin-001', role 'Admin'
 */
=======
import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_change_me_at_least_64_chars'
>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812

const MOCK_USERS = {
  Admin: { id: 'admin-001', name: 'Admin User', role: 'Admin' },
  Employee: { id: 'emp-001', name: 'John Doe', role: 'Employee' },
}

export function authStub(req, _res, next) {
<<<<<<< HEAD
=======
  let token = null
  const authHeader = req.headers.authorization
  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1]
  }
  if (!token && req.cookies?.token) {
    token = req.cookies.token
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET)
      req.user = decoded
      return next()
    } catch {
      // ignore and fall back to header/query role
    }
  }

>>>>>>> 818e98c02ca593c1b60a182737003a6a0150f812
  const role = req.query.role || req.headers['x-user-role'] || 'Employee'
  req.user = MOCK_USERS[role] || MOCK_USERS.Employee
  next()
}

/**
 * Role guard middleware factory.
 * Usage: router.get('/admin-only', requireRole('Admin'), handler)
 */
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        data: null,
        message: 'Access denied. Insufficient permissions.',
      })
    }
    next()
  }
}
