import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mongoose from 'mongoose'

// ─── Models ───────────────────────────────────────────────────────────────────
import './src/modules/auth/user.model.js'
import './src/modules/employee/employee.model.js'
import './src/modules/attendance/attendance.model.js'

// ─── Middlewares ──────────────────────────────────────────────────────────────
import { authMiddleware } from './src/middlewares/authMiddleware.js'
import { authStub } from './src/middlewares/authStub.js'

// ─── Module Routers ───────────────────────────────────────────────────────────
import authRouter from './src/modules/auth/auth.routes.js'
import { employeeRouter } from './src/modules/employee/index.js'
import { attendanceRouter } from './src/modules/attendance/index.js'
import leaveRouter from './src/modules/leave/leaveRoutes.js'
import payrollRouter from './src/modules/payroll/payrollRoutes.js'

// ─── Database Setup ───────────────────────────────────────────────────────────
const MONGO_URI =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  'mongodb://127.0.0.1:27017/dayflow'

export async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI)
    console.log(`✓ MongoDB connected successfully → ${MONGO_URI}`)
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message)
  }
}

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️  MongoDB disconnected. Attempting to reconnect...')
})

mongoose.connection.on('reconnected', () => {
  console.log('✓ MongoDB reconnected.')
})

// ─── Server & Paths ───────────────────────────────────────────────────────────
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
const port = Number(process.env.PORT || 3001)

// ─── Global Middleware ────────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  }),
)
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

// Serve static uploads (leave attachments, receipts, etc.)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting']
  res.json({
    success: true,
    data: {
      time: new Date().toISOString(),
      database: {
        status: states[mongoose.connection.readyState] || 'unknown',
        host: mongoose.connection.host || null,
        name: mongoose.connection.name || 'dayflow',
      },
    },
    message: 'Dayflow HRMS API is running',
  })
})

// ─── API Routes (All 5 Modules) ───────────────────────────────────────────────
// 1. Authentication & Role-Based Access
app.use('/api/auth', authRouter)

// 2. Employee Profile & Directory Management
app.use('/api/employee', authMiddleware, employeeRouter)

// 3. Attendance Management
app.use('/api/attendance', attendanceRouter)

// 4. Leave & Time-Off Management
app.use('/api/leaves', authStub, leaveRouter)

// 5. Payroll & Salary Management
app.use('/api/payroll', authStub, payrollRouter)

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('Server error:', err)
  const status = err.status || err.statusCode || 500
  res.status(status).json({
    success: false,
    data: null,
    message: err.message || 'Internal server error',
  })
})

// ─── Server Start ─────────────────────────────────────────────────────────────
connectDB()

app.listen(port, () => {
  console.log(`\n🚀 Dayflow HRMS API listening on http://localhost:${port}`)
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}\n`)
})

export default app
