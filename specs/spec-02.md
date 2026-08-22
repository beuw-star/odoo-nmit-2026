# Attendance Management Specification

## Overview
Attendance module enables day-wise tracking of employee presence, work hours, and overtime, serving as the basis for payslip generation and payable days calculation.

## Core Rules & Requirements (from Wireframe)
1. **Employee Attendance View:**
   - Day-wise attendance of the logged-in user by default for the ongoing month.
   - Display details based on working time, including breaks: Check In, Check Out, Work Hours, Extra hours.
   - Summary cards at top:
     - Count of days present
     - Leaves count (linked to approved leave records)
     - Total working days in period
   - Real-time Check In / Check Out toggle action.

2. **Admin / HR Officer View:**
   - View attendance of all employees present on the selected date.
   - Search bar to filter employees by name or ID.
   - Date navigation: `[ <- ] [ -> ] [ Date Picker ] [ Day ]`.
   - Table columns: `Emp`, `Check In`, `Check Out`, `Work Hours`, `Extra hours`.

3. **Payroll / Payslip Integration Rules:**
   - Attendance data serves as the foundation for payslip generation.
   - The system should use generated attendance records to determine the total number of payable days for each employee.
   - Any unpaid leave or missing attendance days should automatically reduce the number of payable days during payslip computation.

## Ownership & Guardrails (specs/rules.txt)
- Person 3 scope: `server/src/modules/attendance/` and `client/src/features/attendance/`
- Decentralized route: `app.use('/api/attendance', attendanceRouter)`
- Unified API Response: `{ "success": true, "data": {}, "message": "..." }`
- Decoupled schema: `Attendance` collection referenced by `userId`.

