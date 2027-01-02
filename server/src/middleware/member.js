import { session } from '../models/home.model.js'

const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

export function token(req) {
  const cookies = req.headers.cookie || ''
  for (const part of cookies.split(';')) {
    const cookie = part.trim()
    if (!cookie.startsWith('uyde=')) continue
    const value = cookie.slice(5)
    return uuid.test(value) ? value : null
  }
  return null
}

export default async function member(req, res, next) {
  req.token = token(req)
  req.home = await session(req.token)
  if (!req.home) return res.status(401).json({ message: 'Sign in first' })
  req.user = req.home.members.find(person => person.id === req.home.userId)
  next()
}
