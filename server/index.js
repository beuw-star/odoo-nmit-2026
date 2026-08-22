import cors from 'cors'
import express from 'express'
import mongoose from 'mongoose'

// ── Modules ────────────────────────────────────────────────────────────────
// Attendance module ships a dev-stub authMiddleware that reads x-user-* headers.
// The repo lead will swap this for the real JWT middleware once it is ready.
import { authMiddleware } from './src/modules/attendance/authMiddleware.js'

// Employee module (TypeScript, compiled to ESM via Node's --experimental-strip-types
// or ts-node; for plain Node usage the .ts files are imported directly when the
// package.json sets "type": "module" and Node 22+ is used with the loader flag).
// Import the barrel — if TS stripping is not available this will be swapped for
// the compiled output path by the lead.
import { employeeRouter } from './src/modules/employee/index.ts'

// ── Database ───────────────────────────────────────────────────────────────
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/dayflow'

mongoose
  .connect(MONGO_URI)
  .then(() => console.log(`MongoDB connected → ${MONGO_URI}`))
  .catch((err) => {
    console.warn(
      `⚠  MongoDB connection failed (${err.message}). Employee endpoints will return DB errors until a connection is available.`,
    )
  })

// ── App ────────────────────────────────────────────────────────────────────
const app = express()
const port = process.env.PORT || 3001

app.use(cors())
app.use(express.json())

// Health — no auth required
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    message: 'Dayflow API is running',
    time: new Date().toISOString(),
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})

// Employee routes — require authentication via stub middleware
// Mount: authMiddleware sets req.user = { id, email, role }
app.use('/api/employee', authMiddleware, employeeRouter)

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`)
})
