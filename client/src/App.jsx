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
