import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mongoose from 'mongoose'

// ── Models (register before routes use them) ────────────────────────────────
import './src/models/user.model.js'

// ── Middleware ─────────────────────────────────────────────────────────────
import { authMiddleware } from './src/modules/attendance/authMiddleware.js'
import { authStub } from './src/middlewares/authStub.js'

// ── Module Routers ──────────────────────────────────────────────────────────
import { attendanceRouter } from './src/modules/attendance/index.js'
import { employeeRouter } from './src/modules/employee/index.js'
import leaveRouter from './src/modules/leave/leaveRoutes.js'
import payrollRouter from './src/modules/payroll/payrollRoutes.js'

// ── Database ────────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dayflow'

mongoose
  .connect(MONGO_URI)
  .then(() => console.log(`✓ MongoDB connected → ${MONGO_URI}`))
  .catch((err) =>
    console.warn(`⚠  MongoDB connection failed (${err.message}). Retrying...`),
  )

// ── Static paths ─────────────────────────────────────────────────────────────
const __dirname = path.dirname(fileURLToPath(import.meta.url))

// ── App ────────────────────────────────────────────────────────────────────
const app = express()
const port = process.env.PORT || 3001

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  }),
)
app.use(express.json())

// Serve uploaded files (leave attachments, etc.)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// ── Health Check ───────────────────────────────────────────────────────────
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

// ── Routes ──────────────────────────────────────────────────────────────────
// Employee module — uses authMiddleware (supports x-user-* dev headers)
app.use('/api/employee', authMiddleware, employeeRouter)

// Attendance module — uses attendanceRouter
app.use('/api/attendance', attendanceRouter)

// Leaves & Payroll modules — use authStub
app.use('/api/leaves', authStub, leaveRouter)
app.use('/api/payroll', authStub, payrollRouter)

app.listen(port, () => {
  console.log(`✓ Server running at http://localhost:${port}`)
})

export default app
