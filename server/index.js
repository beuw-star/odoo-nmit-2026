import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { authStub } from './src/middlewares/authStub.js'
import leaveRouter from './src/modules/leave/leaveRoutes.js'
import payrollRouter from './src/modules/payroll/payrollRoutes.js'
import { attendanceRouter } from './src/modules/attendance/index.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
import mongoose from 'mongoose'

// ── Models & Modules ────────────────────────────────────────────────────────
import './src/models/user.model.js'
import { attendanceRouter } from './src/modules/attendance/index.js'
import { authMiddleware } from './src/modules/attendance/authMiddleware.js'
import { employeeRouter } from './src/modules/employee/index.js'

// ── Database ───────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dayflow'

mongoose
  .connect(MONGO_URI)
  .then(() => console.log(`✓ MongoDB connected successfully → ${MONGO_URI}`))
  .catch((err) => {
    console.warn(
      `⚠  MongoDB connection failed (${err.message}). Database operations will return errors until connected.`,
    )
  })

// ── App ────────────────────────────────────────────────────────────────────
const app = express()
const port = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Temporary auth stub — attaches mock user to req.user
// Pass ?role=Admin or header x-user-role: Admin to test admin flows
app.use(authStub)

// Health check
// Health — no auth required
app.get('/api/health', (_req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting']
  res.json({
    ok: true,
    message: 'Dayflow HRMS API is running',
    timestamp: new Date().toISOString(),
    database: {
      status: states[mongoose.connection.readyState] || 'unknown',
      host: mongoose.connection.host || null,
      name: mongoose.connection.name || 'dayflow',
    },
  })
})

// Module routes (decentralized per team rules)
app.use('/api/leaves', leaveRouter)          // Person 4
app.use('/api/payroll', payrollRouter)        // Person 4
app.use('/api/attendance', attendanceRouter)  // Person 3
// app.use('/api/auth', authRouter)           // Person 1
// app.use('/api/employee', employeeRouter)   // Person 2
// Employee routes — require authentication via authMiddleware
app.use('/api/employee', authMiddleware, employeeRouter)

// Attendance routes — internal authMiddleware handling
app.use('/api/attendance', attendanceRouter)

app.listen(port, () => {
  console.log(`✓ Server running at http://localhost:${port}`)
})

export default app
