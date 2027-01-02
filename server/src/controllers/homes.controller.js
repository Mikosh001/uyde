import * as model from '../models/home.model.js'
import { token } from '../middleware/member.js'

const text = value => typeof value === 'string' && value.trim().length > 0
const missing = res => res.status(404).json({ message: 'Home not found' })

function signIn(res, result) {
  res.cookie('uyde', result.token, { httpOnly: true, sameSite: 'lax' })
  res.location('/api/homes/current').status(201).json({ id: result.id })
}

export async function create(req, res) {
  const { title, name } = req.body || {}
  if (!text(title) || !text(name)) return res.status(400).json({ message: 'Title and name required' })
  const result = await model.enter({ oldToken: token(req), title: title.trim(), name: name.trim() })
  signIn(res, result)
}

export async function join(req, res) {
  const { name, code } = req.body || {}
  if (!text(name) || !text(code)) return res.status(400).json({ message: 'Name and code required' })
  const result = await model.enter({
    oldToken: token(req),
    name: name.trim(),
    code: code.trim().toUpperCase()
  })
  if (!result) return missing(res)
  signIn(res, result)
}

export function current(req, res) {
  res.json(req.home)
}

export async function update(req, res) {
  const data = req.body || {}
  if (Object.keys(data).length !== 1) return res.status(400).json({ message: 'One change required' })

  if (text(data.title)) await model.renameHome(req.home.id, data.title.trim())
  else if (text(data.name)) await model.renameMember(req.home.userId, data.name.trim())
  else if (text(data.addMember)) await model.addMember(req.home.id, data.addMember.trim())
  else if (Number.isSafeInteger(data.homeId) && data.homeId > 0) {
    if (!await model.switchHome(req.token, data.homeId)) return missing(res)
  } else return res.status(400).json({ message: 'Invalid change' })

  const home = await model.session(req.token)
  if (!home) return res.status(401).json({ message: 'Sign in first' })
  res.json(home)
}

export async function logout(req, res) {
  await model.logout(req.token)
  res.clearCookie('uyde').sendStatus(204)
}
