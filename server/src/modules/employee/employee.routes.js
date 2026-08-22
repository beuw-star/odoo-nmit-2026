import { Router } from 'express'
import { requireAdmin } from './employee.auth.js'
import {
  adminUpdateById,
  getAll,
  getById,
  getMe,
  updateMe,
} from './employee.controller.js'

/**
 * Mount with shared authMiddleware:
 * app.use('/api/employee', authMiddleware, employeeRouter)
 */
const employeeRouter = Router()

employeeRouter.get('/me', getMe)
employeeRouter.put('/me', updateMe)

employeeRouter.get('/all', requireAdmin, getAll)
employeeRouter.put('/admin/:id', requireAdmin, adminUpdateById)
employeeRouter.get('/:id', requireAdmin, getById)

export default employeeRouter
export { employeeRouter }
