/**
 * Unified API Response Helper
 * All endpoints must use this wrapper per team contract.
 *
 * Response shape:
 * {
 *   "success": true|false,
 *   "data": {} | null,
 *   "message": "string"
 * }
 */

export function sendSuccess(res, data = {}, message = 'Operation successful', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
    message,
  })
}

export function sendError(res, message = 'Something went wrong', statusCode = 500) {
  return res.status(statusCode).json({
    success: false,
    data: null,
    message,
  })
}
