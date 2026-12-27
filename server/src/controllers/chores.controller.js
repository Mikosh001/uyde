import * as model from '../models/chore.model.js'

const missing = res => res.status(404).json({ message: 'Chore not found' })

export function list(req, res) {
  const value = req.query.assigneeId
  if (value === undefined) return res.json(model.list(req.home.id))
  const id = Number(value)
  if (typeof value !== 'string' || !Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ message: 'Invalid assignee' })
  }
  res.json(model.list(req.home.id, id))
}

export function get(req, res) {
  const chore = model.find(req.home.id, req.id)
  if (!chore) return missing(res)
  res.json(chore)
}
