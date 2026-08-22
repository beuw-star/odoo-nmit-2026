import { Routes, Route, NavLink, Navigate } from 'react-router-dom'
import MyLeavesPage from './features/leaves/MyLeavesPage'
import AdminLeaveApproval from './features/leaves/AdminLeaveApproval'
import MyPayrollPage from './features/payroll/MyPayrollPage'
import AdminPayrollPage from './features/payroll/AdminPayrollPage'
import { EmployeeAttendanceView, AdminAttendanceView } from './features/attendance'
import { EmployeeDashboard, AdminDashboard } from './features/dashboard'
import { ProfileView } from './features/profile'
import './App.css'

const mockUser = {
  id: 'emp-001',
  name: 'John Doe',
  email: 'john.doe@company.com',
  role: 'Employee',
  department: 'Engineering',
}

const mockAdmin = {
  id: 'admin-001',
  name: 'Admin User',
  email: 'admin@company.com',
  role: 'Admin',
  department: 'Human Resources',
}

function App() {
  return (
    <div className="app-layout">
      {/* Sidebar Navigation */}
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
            Salary & Payslips
          </NavLink>
          <NavLink to="/profile" className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}>
            <span className="sidebar__link-icon">👤</span>
            My Profile
          </NavLink>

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
            Time Off & Quotas
          </NavLink>
          <NavLink to="/admin/payroll" className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}>
            <span className="sidebar__link-icon">💰</span>
            Payroll Control
          </NavLink>
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__user">
            <div className="sidebar__user-avatar">JD</div>
            <div>
              <div className="sidebar__user-name">John Doe</div>
              <div className="sidebar__user-role">Employee (emp-001)</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Navigate to="/timeoff" replace />} />
          <Route path="/dashboard" element={<EmployeeDashboard user={mockUser} />} />
          <Route path="/attendance" element={<EmployeeAttendanceView user={mockUser} />} />
          <Route path="/timeoff" element={<MyLeavesPage />} />
          <Route path="/leaves" element={<Navigate to="/timeoff" replace />} />
          <Route path="/payroll" element={<MyPayrollPage />} />
          <Route path="/profile" element={<ProfileView user={mockUser} />} />

          <Route path="/admin/dashboard" element={<AdminDashboard user={mockAdmin} />} />
          <Route path="/admin/attendance" element={<AdminAttendanceView user={mockAdmin} />} />
          <Route path="/admin/timeoff" element={<AdminLeaveApproval />} />
          <Route path="/admin/leaves" element={<Navigate to="/admin/timeoff" replace />} />
          <Route path="/admin/payroll" element={<AdminPayrollPage />} />
        </Routes>
      </main>
    </div>
import React from 'react'
import { Routes, Route, Navigate, Link } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

// Route Guards
import ProtectedRoute from './components/guards/ProtectedRoute'
import RoleBasedGuard from './components/guards/RoleBasedGuard'

// Auth Pages
import SignInPage from './features/auth/SignInPage'
import SignUpPage from './features/auth/SignUpPage'
import EmailVerificationPage from './features/auth/EmailVerificationPage'

// ─── Placeholder Dashboards ────────────────────────────────────────────────
function EmployeeDashboard() {
  const { user, logout } = useAuth()
  return (
    <div className="dashboard-layout">
      <header className="dashboard-header">
        <div className="auth-logo">
          <span className="auth-logo-icon">⚡</span>
          <span className="auth-logo-text">Dayflow Employee</span>
        </div>
        <button className="btn btn--secondary" onClick={logout}>Sign Out</button>
      </header>
      <main className="dashboard-content">
        <h2>Welcome, {user?.employeeId}</h2>
        <p>You are logged in as an Employee.</p>
      </main>
    </div>
  )
}

function AdminDashboard() {
  const { user, logout } = useAuth()
  return (
    <div className="dashboard-layout">
      <header className="dashboard-header">
        <div className="auth-logo">
          <span className="auth-logo-icon" style={{ background: 'linear-gradient(135deg, #f43f5e, #be123c)'}}>⚡</span>
          <span className="auth-logo-text">Dayflow Admin</span>
        </div>
        <button className="btn btn--secondary" onClick={logout}>Sign Out</button>
      </header>
      <main className="dashboard-content">
        <h2>Welcome, {user?.employeeId}</h2>
        <p>You are logged in as an Admin.</p>
        <p style={{ marginTop: '1rem', color: 'var(--text-muted)' }}>
          This area is protected by the RoleBasedGuard. Employees cannot access this route.
        </p>
      </main>
    </div>
  )
}

// ─── Main App Routing ──────────────────────────────────────────────────────
function App() {
  const { isAuthenticated, user, isLoading } = useAuth()

  // Wait for initial session check before rendering routes to prevent 
  // flashing the login screen for logged-in users hitting root /
  if (isLoading) return null 

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={
        isAuthenticated ? (
          <Navigate to={user?.role === 'Admin' ? '/admin/dashboard' : '/dashboard'} replace />
        ) : (
          <SignInPage />
        )
      } />
      <Route path="/register" element={
        isAuthenticated ? (
          <Navigate to={user?.role === 'Admin' ? '/admin/dashboard' : '/dashboard'} replace />
        ) : (
          <SignUpPage />
        )
      } />
      <Route path="/verify-email" element={<EmailVerificationPage />} />

      {/* Root redirect */}
      <Route path="/" element={
        <Navigate to={isAuthenticated 
          ? (user?.role === 'Admin' ? '/admin/dashboard' : '/dashboard') 
          : '/login'} replace />
      } />

      {/* Protected Routes (Require Login) */}
      <Route element={<ProtectedRoute />}>
        {/* Employee Dashboard (Allowed for all authenticated users) */}
        <Route path="/dashboard" element={<EmployeeDashboard />} />

        {/* Admin Area (Requires Admin role) */}
        <Route element={<RoleBasedGuard allowedRoles={['Admin']} />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
