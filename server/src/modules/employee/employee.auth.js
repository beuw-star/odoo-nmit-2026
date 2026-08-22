import { sendError } from './employee.response.js'

export function getAuthUser(req) {
  return req.user
}

export function requireAdmin(req, res, next) {
  const user = getAuthUser(req)

  if (!user) {
    return sendError(res, 'Authentication required', 401)
  }

  if (user.role !== 'Admin' && user.role !== 'HR') {
    return sendError(res, 'Forbidden: admin access required', 403)
  }

  return next()
}
