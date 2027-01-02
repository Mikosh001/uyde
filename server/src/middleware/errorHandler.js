const invalidData = new Set(['23502', '23514', '22003', '22007', '22008', '22P02'])

export default function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err)

  if (err.code === '23503') return res.status(400).json({ message: 'Invalid reference' })
  if (err.code === '23505') return res.status(409).json({ message: 'Duplicate record' })
  if (invalidData.has(err.code)) return res.status(400).json({ message: 'Invalid data' })

  if (Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ message: 'Invalid request' })
  }
  res.status(500).json({ message: 'Server error' })
}
