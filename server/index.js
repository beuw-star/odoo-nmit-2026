import 'dotenv/config'
import cors from 'cors'
import express from 'express'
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

// Employee routes — require authentication via authMiddleware
app.use('/api/employee', authMiddleware, employeeRouter)

// Attendance routes — internal authMiddleware handling
app.use('/api/attendance', attendanceRouter)

app.listen(port, () => {
  console.log(`✓ Server running at http://localhost:${port}`)
})

export default app
