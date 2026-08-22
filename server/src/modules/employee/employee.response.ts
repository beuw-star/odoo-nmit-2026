import type { Response } from 'express'
import type { ApiResponse } from './employee.types.js'

export function sendSuccess<T>(
  res: Response,
  data: T,
  message: string,
  status = 200,
) {
  const payload: ApiResponse<T> = { success: true, data, message }
  return res.status(status).json(payload)
}

export function sendError(
  res: Response,
  message: string,
  status = 400,
  data: unknown = {},
) {
  const payload: ApiResponse<unknown> = { success: false, data, message }
  return res.status(status).json(payload)
}
