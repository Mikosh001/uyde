import * as model from '../models/budget.model.js'

const bad = res => res.status(400).json({ message: 'Invalid data' })
const conflict = res => res.status(409).json({ message: 'Item unavailable' })
const text = s => typeof s === 'string' && s.trim()
const duplicate = (home, title, id) => model.listItems(home.id).some(
  x => x.id !== id && !x.done && x.title.toLowerCase() === title.trim().toLowerCase()
)

export function items(req, res) {
  res.json(model.listItems(req.home.id))
}

export function createItem(req, res) {
  const title = req.body && req.body.title
  if (!text(title)) return bad(res)
  if (duplicate(req.home, title)) return conflict(res)
  res.status(201).json(model.addItem(req.home.id, title.trim()))
}
