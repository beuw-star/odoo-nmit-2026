import { Request, Response, NextFunction } from 'express'

interface AppError extends Error {
  statusCode?: number
  status?: string
  code?: number    // mongoose/mongo duplicate key
  errors?: Record<string, { message: string }> // mongoose validation errors
}

/**
 * errorHandler
 *
 * Global Express error-handling middleware (4-argument signature required).
 * Mount LAST in the middleware chain after all routes.
 *
 * Formats all errors into the standard API response shape:
 *   { success: false, data: null, message: "..." }
 */
export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  let statusCode = err.statusCode ?? 500
  let message = err.message ?? 'An unexpected error occurred'

  // ── Mongoose duplicate key error ──────────────────────────────────────────
  if (err.code === 11000) {
    statusCode = 409
    message = 'A record with that value already exists'
  }

  // ── Mongoose validation error ─────────────────────────────────────────────
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 422
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ')
  }

  // ── JWT errors (caught individually in authMiddleware, but just in case) ──
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401
    message = 'Invalid token'
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401
    message = 'Token expired'
  }

  // ── Never leak stack traces in production ─────────────────────────────────
  if (process.env.NODE_ENV !== 'production') {
    console.error('[ErrorHandler]', err)
  }

  res.status(statusCode).json({
    success: false,
    data: null,
    message,
  })
}
