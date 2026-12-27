import { session } from '../models/home.model.js'

export function token(req) {
  const cookies = req.headers.cookie || ''
  for (const part of cookies.split(';')) {
    const cookie = part.trim()
    if (cookie.startsWith('uyde=')) return cookie.slice(5)
  }
}

export default function member(req, res, next) {
  req.state = session(token(req))
  if (!req.state) return res.status(401).json({ message: 'Sign in first' })
  req.home = req.state.current.home
  req.user = req.state.current.user
  next()
}
