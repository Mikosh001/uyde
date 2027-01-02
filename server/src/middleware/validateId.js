export function positiveInteger(value) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null
  const number = Number(value)
  return number > 0 && number <= 2147483647 ? number : null
}

export default function validateId(req, res, next) {
  const id = positiveInteger(req.params.id)
  if (id === null) {
    return res.status(400).json({ message: 'ID must be a positive integer' })
  }
  req.id = id
  next()
}
