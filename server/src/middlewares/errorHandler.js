export function errorHandler(err, req, res, next) {
  const statusCode = err.status || err.statusCode || 500
  const message = err.message || 'Internal Server Error'

  console.error(`[Error] ${req.method} ${req.originalUrl}:`, err)

  res.status(statusCode).json({
    success: false,
    data: null,
    message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
}

export default errorHandler
