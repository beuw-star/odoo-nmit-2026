export function sendSuccess(res, data, message, status = 200) {
  const payload = { success: true, data, message }
  return res.status(status).json(payload)
}

export function sendError(res, message, status = 400, data = {}) {
  const payload = { success: false, data, message }
  return res.status(status).json(payload)
}
