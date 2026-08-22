/**
 * Attendance module barrel export.
 *
 * Lead usage (in server/index.js):
 *
 *   import { attendanceRouter } from './src/modules/attendance/index.js'
 *   app.use('/api/attendance', attendanceRouter)
 *
 * To connect mongoose before the server starts:
 *   import mongoose from 'mongoose'
 *   await mongoose.connect(process.env.MONGODB_URI)
 */
export { attendanceRouter } from './attendance.routes.js'
export { authMiddleware, adminMiddleware } from './authMiddleware.js'
export { default as Attendance } from './attendance.model.js'
