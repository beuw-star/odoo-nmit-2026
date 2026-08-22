import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import type { UserRole } from '../../context/AuthContext'

interface RoleBasedGuardProps {
  allowedRoles: UserRole[]
  /** Where to redirect unauthorized users. Defaults to /dashboard */
  redirectTo?: string
}

/**
 * RoleBasedGuard
 *
 * Must be used INSIDE a <ProtectedRoute> (user is already authenticated).
 * Checks whether the authenticated user's role is in `allowedRoles`.
 * If not, redirects to `redirectTo` (default: /dashboard).
 *
 * Usage:
 *   <Route element={<RoleBasedGuard allowedRoles={['Admin']} />}>
 *     <Route path="/admin/dashboard" element={<AdminDashboard />} />
 *   </Route>
 */
export default function RoleBasedGuard({
  allowedRoles,
  redirectTo = '/dashboard',
}: RoleBasedGuardProps) {
  const { user } = useAuth()

  if (!user || !allowedRoles.includes(user.role)) {
    return <Navigate to={redirectTo} replace />
  }

  return <Outlet />
}
