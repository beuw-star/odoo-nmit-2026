import { Routes, Route, NavLink, Navigate } from 'react-router-dom'
import MyLeavesPage from './features/leaves/MyLeavesPage'
import AdminLeaveApproval from './features/leaves/AdminLeaveApproval'
import MyPayrollPage from './features/payroll/MyPayrollPage'
import AdminPayrollPage from './features/payroll/AdminPayrollPage'
import './App.css'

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
          <NavLink to="/timeoff" className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}>
            <span className="sidebar__link-icon">🏖️</span>
            Time Off
          </NavLink>
          <NavLink to="/payroll" className={({ isActive }) => `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`}>
            <span className="sidebar__link-icon">💵</span>
            Salary & Payslips
          </NavLink>

          <span className="sidebar__section-label">Admin / HR Officer</span>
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
          <Route path="/timeoff" element={<MyLeavesPage />} />
          <Route path="/leaves" element={<Navigate to="/timeoff" replace />} />
          <Route path="/payroll" element={<MyPayrollPage />} />
          <Route path="/admin/timeoff" element={<AdminLeaveApproval />} />
          <Route path="/admin/leaves" element={<Navigate to="/admin/timeoff" replace />} />
          <Route path="/admin/payroll" element={<AdminPayrollPage />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
