import * as model from '../models/chore.model.js'

export function list(req, res) {
  const value = req.query.assigneeId
  if (value === undefined) return res.json(model.list(req.home.id))
  const id = Number(value)
  if (typeof value !== 'string' || !Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ message: 'Invalid assignee' })
  }
  res.json(model.list(req.home.id, id))
}
