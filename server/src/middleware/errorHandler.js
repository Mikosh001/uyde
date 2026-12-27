export default function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)
  const status = err.status >= 400 && err.status < 500 ? err.status : 500
  res.status(status).json({ message: status === 500 ? 'Server error' : 'Invalid request' })
}
