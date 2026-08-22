/**
 * Attendance feature barrel export.
 *
 * Lead usage (in client/src/App.jsx or a route file):
 *
 *   import { CheckInOutButton, EmployeeAttendanceView, AdminAttendanceView } from './features/attendance'
 *
 * Pass the authenticated user object to each component:
 *   const user = { id: '...', email: '...', role: 'Employee' | 'Admin' }
 *
 *   <CheckInOutButton user={user} onAction={() => { ... }} />
 *   <EmployeeAttendanceView user={user} />
 *   <AdminAttendanceView user={user} />   // Admin only
 */
export { default as CheckInOutButton } from './CheckInOutButton.jsx'
export { default as EmployeeAttendanceView } from './EmployeeAttendanceView.jsx'
export { default as AdminAttendanceView } from './AdminAttendanceView.jsx'
export * from './attendanceApi.js'
