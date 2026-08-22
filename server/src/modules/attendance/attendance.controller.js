import mongoose from 'mongoose'
import Attendance from './attendance.model.js'

/** Working-hours threshold below which status is downgraded to Half-day (minutes). */
const HALF_DAY_THRESHOLD_MINUTES = parseInt(process.env.HALF_DAY_THRESHOLD_MINUTES ?? '240', 10)

// ─── Helpers ────────────────────────────────────────────────────────────────

/**
 * Returns the UTC midnight Date for today (or a given date string/Date).
 */
function utcStartOfDay(d = new Date()) {
  const dt = new Date(d)
  dt.setUTCHours(0, 0, 0, 0)
  return dt
}

/**
 * Returns the UTC end-of-day (23:59:59.999) Date for a given date.
 */
function utcEndOfDay(d = new Date()) {
  const dt = new Date(d)
  dt.setUTCHours(23, 59, 59, 999)
  return dt
}

// ─── Controllers ─────────────────────────────────────────────────────────────

/**
 * POST /api/attendance/check-in
 *
 * Records the current time as checkIn for the authenticated user's today record.
 * Creates the attendance document if it doesn't exist yet.
 * Returns 409 if a checkIn timestamp already exists for today.
 */
export async function checkIn(req, res) {
  try {
    const userId = req.user.id
    const now = new Date()
    const todayUTC = utcStartOfDay(now)

    // Try to find or create today's attendance record atomically
    const existing = await Attendance.findOne({ userId, date: todayUTC })

    if (existing) {
      if (existing.checkIn) {
        return res.status(409).json({
          success: false,
          data: null,
          message: 'Already checked in for today.',
        })
      }
      // Record exists but no checkIn yet (e.g. manually created as 'Absent' or 'Leave')
      existing.checkIn = now
      existing.status = 'Present'
      await existing.save()

      return res.status(200).json({
        success: true,
        data: existing,
        message: 'Check-in recorded successfully.',
      })
    }

    // No record for today — create a fresh one
    const record = await Attendance.create({
      userId,
      date: todayUTC,
      checkIn: now,
      status: 'Present',
    })

    return res.status(201).json({
      success: true,
      data: record,
      message: 'Check-in recorded successfully.',
    })
  } catch (err) {
    // Duplicate key from a race condition — another request beat us to it
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        data: null,
        message: 'Already checked in for today.',
      })
    }
    console.error('[checkIn]', err)
    return res.status(500).json({ success: false, data: null, message: 'Internal server error.' })
  }
}

/**
 * POST /api/attendance/check-out
 *
 * Records checkOut, computes workDuration (minutes), and auto-adjusts status:
 *   - workDuration >= HALF_DAY_THRESHOLD_MINUTES → 'Present'
 *   - workDuration <  HALF_DAY_THRESHOLD_MINUTES → 'Half-day'
 *
 * Returns 400 if the user hasn't checked in today, or has already checked out.
 */
export async function checkOut(req, res) {
  try {
    const userId = req.user.id
    const now = new Date()
    const todayUTC = utcStartOfDay(now)

    const record = await Attendance.findOne({ userId, date: todayUTC })

    if (!record || !record.checkIn) {
      return res.status(400).json({
        success: false,
        data: null,
        message: 'No check-in found for today. Please check in first.',
      })
    }

    if (record.checkOut) {
      return res.status(409).json({
        success: false,
        data: null,
        message: 'Already checked out for today.',
      })
    }

    const durationMinutes = Math.floor((now - record.checkIn) / 60_000)

    record.checkOut = now
    record.workDuration = durationMinutes
    record.status = durationMinutes >= HALF_DAY_THRESHOLD_MINUTES ? 'Present' : 'Half-day'

    await record.save()

    return res.status(200).json({
      success: true,
      data: record,
      message: `Check-out recorded. Duration: ${durationMinutes} minutes. Status: ${record.status}.`,
    })
  } catch (err) {
    console.error('[checkOut]', err)
    return res.status(500).json({ success: false, data: null, message: 'Internal server error.' })
  }
}

/**
 * GET /api/attendance/my-records
 *
 * Returns attendance logs strictly for the authenticated user (req.user.id).
 * Any ?userId query param from the client is IGNORED — data isolation is enforced here.
 *
 * Query params:
 *   ?view=daily  — returns only today's record
 *   ?view=weekly — returns this ISO calendar week (Mon–Sun)
 *   ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD — custom range (inclusive)
 *   (no params)  — returns last 30 days
 */
export async function getMyRecords(req, res) {
  try {
    // SECURITY: always use req.user.id — never trust any client-supplied userId
    const userId = req.user.id

    let startDate, endDate

    const { view, startDate: qs, endDate: qe } = req.query

    const now = new Date()

    if (view === 'daily') {
      startDate = utcStartOfDay(now)
      endDate = utcEndOfDay(now)
    } else if (view === 'weekly') {
      // ISO week: Monday to Sunday
      const day = now.getUTCDay() // 0=Sun, 1=Mon, ...
      const diffToMonday = (day === 0 ? -6 : 1 - day)
      const monday = new Date(now)
      monday.setUTCDate(now.getUTCDate() + diffToMonday)
      const sunday = new Date(monday)
      sunday.setUTCDate(monday.getUTCDate() + 6)
      startDate = utcStartOfDay(monday)
      endDate = utcEndOfDay(sunday)
    } else if (qs && qe) {
      startDate = utcStartOfDay(new Date(qs))
      endDate = utcEndOfDay(new Date(qe))
    } else {
      // Default: last 30 days
      const thirtyDaysAgo = new Date(now)
      thirtyDaysAgo.setUTCDate(now.getUTCDate() - 30)
      startDate = utcStartOfDay(thirtyDaysAgo)
      endDate = utcEndOfDay(now)
    }

    const records = await Attendance.find({
      userId,
      date: { $gte: startDate, $lte: endDate },
    }).sort({ date: -1 })

    return res.status(200).json({
      success: true,
      data: records,
      message: `Found ${records.length} record(s).`,
    })
  } catch (err) {
    console.error('[getMyRecords]', err)
    return res.status(500).json({ success: false, data: null, message: 'Internal server error.' })
  }
}

/**
 * GET /api/attendance/all
 *
 * Admin / HR Officer only — returns company-wide attendance with pagination.
 *
 * Query params:
 *   ?employeeId=<ObjectId>  — filter by a specific employee
 *   ?status=Present|Absent|Half-day|Leave — filter by status
 *   ?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD
 *   ?page=1&limit=20
 */
export async function getAllRecords(req, res) {
  try {
    const { employeeId, status, startDate, endDate, page = '1', limit = '20' } = req.query

    const filter = {}

    // Employee filter
    if (employeeId) {
      if (!mongoose.Types.ObjectId.isValid(employeeId)) {
        return res.status(400).json({
          success: false,
          data: null,
          message: 'Invalid employeeId format.',
        })
      }
      filter.userId = new mongoose.Types.ObjectId(employeeId)
    }

    // Status filter
    const validStatuses = ['Present', 'Absent', 'Half-day', 'Leave']
    if (status) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          data: null,
          message: `Invalid status. Must be one of: ${validStatuses.join(', ')}.`,
        })
      }
      filter.status = status
    }

    // Date range filter
    if (startDate || endDate) {
      filter.date = {}
      if (startDate) filter.date.$gte = utcStartOfDay(new Date(startDate))
      if (endDate) filter.date.$lte = utcEndOfDay(new Date(endDate))
    }

    const pageNum = Math.max(1, parseInt(page, 10))
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)))
    const skip = (pageNum - 1) * limitNum

    const [records, total] = await Promise.all([
      Attendance.find(filter)
        .sort({ date: -1, userId: 1 })
        .skip(skip)
        .limit(limitNum)
        .populate('userId', 'name email department'), // populate basic user info
      Attendance.countDocuments(filter),
    ])

    return res.status(200).json({
      success: true,
      data: {
        records,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      },
      message: `Found ${total} record(s).`,
    })
  } catch (err) {
    console.error('[getAllRecords]', err)
    return res.status(500).json({ success: false, data: null, message: 'Internal server error.' })
  }
}
