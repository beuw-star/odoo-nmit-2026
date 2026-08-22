import { Router } from 'express'
import { authMiddleware, adminMiddleware } from './authMiddleware.js'
import { checkIn, checkOut, getMyRecords, getAllRecords } from './attendance.controller.js'

/**
 * Attendance Router
 *
 * Mount point (set by the lead in server/index.js or app.ts):
 *   import { attendanceRouter } from './src/modules/attendance/index.js'
 *   app.use('/api/attendance', attendanceRouter)
 *
 * Routes:
 *   POST   /api/attendance/check-in    → Employee: record check-in timestamp
 *   POST   /api/attendance/check-out   → Employee: record check-out, calc duration
 *   GET    /api/attendance/my-records  → Employee: own records (daily/weekly/range)
 *   GET    /api/attendance/all         → Admin only: company-wide, paginated, filterable
 */
const attendanceRouter = Router()

// Employee routes — require authentication
attendanceRouter.post('/check-in', authMiddleware, checkIn)
attendanceRouter.post('/check-out', authMiddleware, checkOut)
attendanceRouter.get('/my-records', authMiddleware, getMyRecords)

// Admin-only route — require authentication + admin role
attendanceRouter.get('/all', authMiddleware, adminMiddleware, getAllRecords)

export { attendanceRouter }
