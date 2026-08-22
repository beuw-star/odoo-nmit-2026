/**
 * Leave Routes (Time Off Module)
 *
 * Exports an Express router for the leave/time-off module.
 * Mounted at /api/leaves in the main app.
 */

import { Router } from 'express'
import multer from 'multer'
import path from 'node:path'
import crypto from 'node:crypto'
import { requireRole } from '../../middlewares/authStub.js'
import {
  applyLeave,
  getMyLeaves,
  getAllLeaves,
  reviewLeave,
  getMyAllocations,
  getAdminAllocations,
  updateAdminAllocation,
  fetchPublicHolidays,
} from './leaveController.js'

const router = Router()

// Public holidays route
router.get('/holidays', fetchPublicHolidays)

// Multer config for file uploads
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, path.join(process.cwd(), 'uploads'))
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `leave-${crypto.randomUUID()}${ext}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (_req, file, cb) => {
    const allowed = ['.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx']
    const ext = path.extname(file.originalname).toLowerCase()
    if (allowed.includes(ext)) {
      cb(null, true)
    } else {
      cb(new Error('Only PDF, image, and document files are allowed.'))
    }
  },
})

// ---- Allocation endpoints (must be before /:id routes) ----
router.get('/allocations/my', getMyAllocations)                                 // Employee balance
router.get('/allocations', requireRole('Admin'), getAdminAllocations)           // Admin: all allocations
router.put('/allocations/:id', requireRole('Admin'), updateAdminAllocation)     // Admin: update allocation

// ---- Employee endpoints ----
router.post('/', upload.single('attachment'), applyLeave)                       // Apply for time off
router.get('/my', getMyLeaves)                                                  // View own history

// ---- Admin endpoints ----
router.get('/', requireRole('Admin'), getAllLeaves)                              // View all requests
router.patch('/:id/review', requireRole('Admin'), reviewLeave)                  // Approve / reject

export default router
