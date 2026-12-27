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

export function current(req, res) {
  const homes = []
  for (const link of req.state.links) {
    homes.push({ id: link.home.id, title: link.home.title })
  }
  res.json({ ...req.home, userId: req.user.id, homes })
}

export function update(req, res) {
  const data = req.body || {}
  if (Object.keys(data).length !== 1) return res.status(400).json({ message: 'One change required' })
  if (text(data.title)) req.home.title = data.title.trim()
  else if (text(data.name)) req.user.name = data.name.trim()
  else if (text(data.addMember)) model.addMember(req.home, data.addMember)
  else if (Number.isSafeInteger(data.homeId) && data.homeId > 0) {
    const link = req.state.links.find(x => x.home.id === data.homeId)
    if (!link) return res.status(404).json({ message: 'Home not found' })
    req.state.current = link
    req.home = link.home
    req.user = link.user
  } else return res.status(400).json({ message: 'Invalid change' })
  current(req, res)
}

export function logout(req, res) {
  model.logout(token(req))
  res.clearCookie('uyde').sendStatus(204)
}
