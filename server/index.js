import cors from 'cors'
import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { authStub } from './src/middlewares/authStub.js'
import leaveRouter from './src/modules/leave/leaveRoutes.js'
import payrollRouter from './src/modules/payroll/payrollRoutes.js'
import { attendanceRouter } from './src/modules/attendance/index.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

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
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    message: 'Node.js API is running',
    time: new Date().toISOString(),
  })
})

// Module routes (decentralized per team rules)
app.use('/api/leaves', leaveRouter)          // Person 4
app.use('/api/payroll', payrollRouter)        // Person 4
app.use('/api/attendance', attendanceRouter)  // Person 3
// app.use('/api/auth', authRouter)           // Person 1
// app.use('/api/employee', employeeRouter)   // Person 2

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}`)
})
