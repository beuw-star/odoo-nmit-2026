import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import mongoose from 'mongoose'
import { connectDB } from './config/db.js'
import authRouter from './modules/auth/auth.routes.js'
import { authMiddleware } from './middlewares/authMiddleware.js'
import { employeeRouter } from './modules/employee/index.js'
import { attendanceRouter } from './modules/attendance/index.js'
import { errorHandler } from './middlewares/errorHandler.js'

const app = express()
const port = Number(process.env.PORT ?? 3001)

// ─── Global Middleware ────────────────────────────────────────────────────────
app.use(
  cors({
    origin: process.env.CLIENT_URL ?? 'http://localhost:5173',
    credentials: true, // required for cookies
  }),
)
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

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

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth', authRouter)
app.use('/api/employee', authMiddleware, employeeRouter)
app.use('/api/attendance', attendanceRouter)

// ─── Global Error Handler (must be last) ─────────────────────────────────────
app.use(errorHandler)

// ─── Boot ─────────────────────────────────────────────────────────────────────
async function bootstrap(): Promise<void> {
  await connectDB()
  app.listen(port, () => {
    console.log(`\n🚀 Dayflow HRMS API listening on http://localhost:${port}`)
    console.log(`   Environment: ${process.env.NODE_ENV ?? 'development'}\n`)
  })
}

bootstrap()
