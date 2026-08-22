import React from 'react'
import { Routes, Route, Navigate, NavLink } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

// Route Guards
import ProtectedRoute from './components/guards/ProtectedRoute'
import RoleBasedGuard from './components/guards/RoleBasedGuard'

// Auth Pages
import SignInPage from './features/auth/SignInPage'
import SignUpPage from './features/auth/SignUpPage'
import EmailVerificationPage from './features/auth/EmailVerificationPage'

// Feature Pages — Dashboard & Profile (Person 2)
import { EmployeeDashboard, AdminDashboard } from './features/dashboard'
import { ProfileView } from './features/profile'

// Feature Pages — Attendance (Person 3)
import { EmployeeAttendanceView, AdminAttendanceView } from './features/attendance'

// Feature Pages — Leaves & Payroll (Person 4)
import MyLeavesPage from './features/leaves/MyLeavesPage'
import AdminLeaveApproval from './features/leaves/AdminLeaveApproval'
import MyPayrollPage from './features/payroll/MyPayrollPage'
import AdminPayrollPage from './features/payroll/AdminPayrollPage'

import './App.css'

// ─── Sidebar Navigation ───────────────────────────────────────────────────────
function Sidebar() {
  const { user, logout } = useAuth()
  const initials = user?.employeeId?.slice(0, 2).toUpperCase() || 'ME'

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <div className="sidebar__logo">DF</div>
        <span className="sidebar__brand-text">Dayflow HR</span>
      </div>

      <nav className="sidebar__nav">
        <span className="sidebar__section-label">Employee</span>
        <NavLink to="/dashboard" className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}>
          <span className="sidebar__link-icon">📊</span>
          Dashboard
        </NavLink>
        <NavLink to="/attendance" className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}>
          <span className="sidebar__link-icon">⏱️</span>
          Attendance
        </NavLink>
        <NavLink to="/timeoff" className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}>
          <span className="sidebar__link-icon">🏖️</span>
          Time Off
        </NavLink>
        <NavLink to="/payroll" className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}>
          <span className="sidebar__link-icon">💵</span>
          Salary &amp; Payslips
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}>
          <span className="sidebar__link-icon">👤</span>
          My Profile
        </NavLink>

        {user?.role === 'Admin' && (
          <>
            <span className="sidebar__section-label">Admin / HR Officer</span>
            <NavLink to="/admin/dashboard" className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}>
              <span className="sidebar__link-icon">📈</span>
              Admin Dashboard
            </NavLink>
            <NavLink to="/admin/attendance" className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}>
              <span className="sidebar__link-icon">🕒</span>
              Attendance Log
            </NavLink>
            <NavLink to="/admin/timeoff" className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}>
              <span className="sidebar__link-icon">⚡</span>
              Time Off &amp; Quotas
            </NavLink>
            <NavLink to="/admin/payroll" className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}>
              <span className="sidebar__link-icon">💰</span>
              Payroll Control
            </NavLink>
          </>
        )}
      </nav>

      <div className="sidebar__footer">
        <div className="sidebar__user">
          <div className="sidebar__user-avatar">{initials}</div>
          <div>
            <div className="sidebar__user-name">{user?.employeeId || 'Employee'}</div>
            <div className="sidebar__user-role">{user?.role} · {user?.email}</div>
          </div>
        </div>
        <button className="btn btn--secondary" onClick={logout} style={{ marginTop: '0.75rem', width: '100%' }}>
          Sign Out
        </button>
      </div>
    </aside>
  )
}

// ─── App Shell (authenticated layout) ────────────────────────────────────────
function AppShell() {
  const { user } = useAuth()

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Routes>
          {/* Root redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Employee routes */}
          <Route path="/dashboard" element={<EmployeeDashboard user={user} />} />
          <Route path="/attendance" element={<EmployeeAttendanceView user={user} />} />
          <Route path="/timeoff" element={<MyLeavesPage user={user} />} />
          <Route path="/leaves" element={<Navigate to="/timeoff" replace />} />
          <Route path="/payroll" element={<MyPayrollPage />} />
          <Route path="/profile" element={<ProfileView profile={null} role={user?.role || 'Employee'} />} />

          {/* Admin-only routes */}
          <Route element={<RoleBasedGuard allowedRoles={['Admin']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard user={user} />} />
            <Route path="/admin/attendance" element={<AdminAttendanceView user={user} />} />
            <Route path="/admin/timeoff" element={<AdminLeaveApproval user={user} />} />
            <Route path="/admin/leaves" element={<Navigate to="/admin/timeoff" replace />} />
            <Route path="/admin/payroll" element={<AdminPayrollPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
    </div>
  )
}

// ─── Main App Routing ──────────────────────────────────────────────────────────
function App() {
  const { isAuthenticated, user, isLoading } = useAuth()

  // Wait for session check before rendering to prevent flash
  if (isLoading) return null

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={
          isAuthenticated
            ? <Navigate to={user?.role === 'Admin' ? '/admin/dashboard' : '/dashboard'} replace />
            : <SignInPage />
        }
      />
      <Route
        path="/register"
        element={
          isAuthenticated
            ? <Navigate to={user?.role === 'Admin' ? '/admin/dashboard' : '/dashboard'} replace />
            : <SignUpPage />
        }
      />
      <Route path="/verify-email" element={<EmailVerificationPage />} />

      {/* Root redirect for unauthenticated */}
      {!isAuthenticated && (
        <Route path="/" element={<Navigate to="/login" replace />} />
      )}

      {/* Protected App Shell — handles all /dashboard, /timeoff, /payroll, /admin/* etc. */}
      <Route element={<ProtectedRoute />}>
        <Route path="/*" element={<AppShell />} />
      </Route>
    </Routes>
  )
}

export default App
