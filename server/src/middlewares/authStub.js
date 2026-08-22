import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret_change_me_at_least_64_chars'

const MOCK_USERS = {
  Admin: { id: 'admin-001', name: 'Admin User', role: 'Admin' },
  Employee: { id: 'emp-001', name: 'John Doe', role: 'Employee' },
}

export function authStub(req, _res, next) {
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
