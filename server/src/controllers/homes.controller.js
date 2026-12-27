import * as model from '../models/home.model.js'
import { token } from '../middleware/member.js'

const text = value => typeof value === 'string' && value.trim().length > 0

function signIn(req, res, home) {
  const key = model.enter(token(req), home, req.body.name)
  res.cookie('uyde', key, { httpOnly: true, sameSite: 'lax' })
  res.status(201).json({ id: home.id })
}

export function create(req, res) {
  const { title, name } = req.body || {}
  if (!text(title) || !text(name)) return res.status(400).json({ message: 'Title and name required' })
  signIn(req, res, model.createHome(title))
}

export function join(req, res) {
  const { name, code } = req.body || {}
  if (!text(name) || !text(code)) return res.status(400).json({ message: 'Name and code required' })
  const home = model.byCode(code.trim().toUpperCase())
  if (!home) return res.status(404).json({ message: 'Home not found' })
  signIn(req, res, home)
}
