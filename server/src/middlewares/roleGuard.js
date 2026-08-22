export function roleGuard(allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        data: null,
        message: 'Authentication required. Please sign in.',
      })
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        data: null,
        message: `Forbidden: Access restricted to ${allowedRoles.join(', ')} roles.`,
      })
    }

    return next()
  }
}

export default roleGuard
