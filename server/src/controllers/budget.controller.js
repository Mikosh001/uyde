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
  } else if (action === 'buy' && count === 2) {
    if (item.claimId !== req.user.id) return conflict(res)
    if (amount !== null && !positive(amount)) return bad(res)
    model.buy(item, req.home, req.user.id, amount)
  } else return bad(res)
  res.json(item)
}

export function deleteItem(req, res) {
  const item = getItem(req)
  if (!item) return missing(res)
  model.removeItem(item)
  res.sendStatus(204)
}

const positive = n => Number.isSafeInteger(n) && n > 0

function valid(data, home) {
  if (!data || Object.keys(data).length !== 5) return false
  if (!text(data.title) || !positive(data.amount)) return false
  const ids = home.members.map(m => m.id)
  if (!ids.includes(data.payerId)) return false
  if (!Array.isArray(data.people) || data.people.length === 0) return false
  const seen = []
  for (const id of data.people) {
    if (!ids.includes(id) || seen.includes(id)) return false
    seen.push(id)
  }
  if (typeof data.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) return false
  return new Date(data.date).toJSON() === data.date + 'T00:00:00.000Z'
}

export function expenses(req, res) {
  res.json(model.listExpenses(req.home.id))
}

export function createExpense(req, res) {
  if (!valid(req.body, req.home)) return bad(res)
  res.status(201).json(model.addExpense(req.home.id, req.body))
}

const getExpense = req => model.listExpenses(req.home.id).find(x => x.id === req.id)

export function updateExpense(req, res) {
  const expense = getExpense(req)
  if (!expense) return missing(res)
  const { id, homeId, ...old } = expense
  if (!Object.keys(req.body || {}).length || !valid({ ...old, ...req.body }, req.home)) return bad(res)
  Object.assign(expense, req.body)
  res.json(expense)
}

export function deleteExpense(req, res) {
  const expense = getExpense(req)
  if (!expense) return missing(res)
  model.removeExpense(expense)
  res.sendStatus(204)
}
