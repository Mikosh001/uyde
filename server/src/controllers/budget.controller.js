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

const missing = res => res.status(404).json({ message: 'Record not found' })
const getItem = req => model.listItems(req.home.id).find(x => x.id === req.id)

export function updateItem(req, res) {
  const item = getItem(req)
  if (!item) return missing(res)
  if (item.done) return conflict(res)
  const data = req.body || {}
  const { title, action, amount } = data
  const count = Object.keys(data).length
  if (text(title) && count === 1) {
    if (duplicate(req.home, title, item.id)) return conflict(res)
    item.title = title.trim()
  } else if (action === 'claim' && count === 1) {
    if (item.claimId !== null) return conflict(res)
    item.claimId = req.user.id
  } else if (action === 'release' && count === 1) {
    if (item.claimId !== req.user.id) return conflict(res)
    item.claimId = null
  } else return bad(res)
  res.json(item)
}

export function deleteItem(req, res) {
  const item = getItem(req)
  if (!item) return missing(res)
  model.removeItem(item)
  res.sendStatus(204)
}

export function expenses(req, res) {
  res.json(model.listExpenses(req.home.id))
}
