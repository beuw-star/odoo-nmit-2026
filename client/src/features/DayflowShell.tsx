import { useState } from 'react'
import { AdminDashboard }    from './dashboard/AdminDashboard'
import { EmployeeDashboard } from './dashboard/EmployeeDashboard'
import './dashboard/dashboard.css'
import type { AuthUser } from './profile/profile.types'

/**
 * DayflowShell
 *
 * Lightweight demo wrapper that the repo lead will replace with real auth
 * routing once the JWT/session layer (Person 1) is merged.
 *
 * Role switcher → switches between EmployeeDashboard and AdminDashboard.
 * This component lives inside client/src/features/ to avoid touching
 * root-level files unnecessarily.
 */
export function DayflowShell() {
  const [role, setRole] = useState<'Employee' | 'Admin'>('Employee')

  const demoUser: AuthUser = {
    id:    'demo-user-id',
    email: role === 'Admin' ? 'admin@dayflow.hr' : 'employee@dayflow.hr',
    role,
  }

  return (
    <>
      {/* Sticky top bar */}
      <header className="shell-topbar">
        <div className="shell-brand">
          <span className="shell-brand-dot" />
          Dayflow HRMS
        </div>
        <div className="shell-role-switcher">
          <span>Viewing as</span>
          <select
            id="demo-role-switcher"
            value={role}
            onChange={(e) => setRole(e.target.value as 'Employee' | 'Admin')}
            aria-label="Switch demo role"
          >
            <option value="Employee">Employee</option>
            <option value="Admin">Admin</option>
          </select>
        </div>
      </header>

      {/* Dashboard */}
      {role === 'Admin'
        ? <AdminDashboard    user={demoUser} />
        : <EmployeeDashboard user={demoUser} />
      }
    </>
  )
}

export default DayflowShell
