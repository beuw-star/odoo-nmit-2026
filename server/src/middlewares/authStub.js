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

const MOCK_USERS = {
  Admin: { id: 'admin-001', name: 'Admin User', role: 'Admin' },
  Employee: { id: 'emp-001', name: 'John Doe', role: 'Employee' },
}

export function authStub(req, _res, next) {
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
