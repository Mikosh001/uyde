import * as model from '../models/budget.model.js'

const bad = res => res.status(400).json({ message: 'Invalid data' })
const conflict = res => res.status(409).json({ message: 'Item unavailable' })
const missing = res => res.status(404).json({ message: 'Record not found' })
const text = s => typeof s === 'string' && s.trim()
const positive = n => Number.isSafeInteger(n) && n > 0 && n <= 2147483647

export async function items(req, res) {
  res.json(await model.listItems(req.home.id))
}

export async function getItem(req, res) {
  const item = await model.getItem(req.home.id, req.id)
  if (!item) return missing(res)
  res.json(item)
}

export async function createItem(req, res) {
  const data = req.body || {}
  if (!text(data.title) || Object.keys(data).length !== 1) return bad(res)
  const item = await model.addItem(req.home.id, data.title.trim())
  if (!item) return conflict(res)
  res.location('/api/items/' + item.id).status(201).json(item)
}

export async function updateItem(req, res) {
  const data = req.body || {}
  const { title, action, amount } = data
  const count = Object.keys(data).length
  const rename = text(title) && count === 1
  const claim = ['claim', 'release'].includes(action) && count === 1
  const buy = action === 'buy' && count === 2 && (amount === null || positive(amount))
  if (!rename && !claim && !buy) return bad(res)

  let item
  try {
    item = await model.changeItem(req.home.id, req.id, req.user.id,
      rename ? { title: title.trim() } : data)
  } catch (error) {
    if (error.code === '23505' && error.constraint === 'items_open_title') return conflict(res)
    throw error
  }
  if (item === false) return conflict(res)
  if (!item) return missing(res)
  res.json(item)
}

export async function deleteItem(req, res) {
  if (!await model.removeItem(req.home.id, req.id)) return missing(res)
  res.sendStatus(204)
}

function valid(data, home) {
  if (!data || Object.keys(data).length !== 5) return false
  if (!text(data.title) || !positive(data.amount)) return false
  const ids = home.members.map(m => m.id)
  if (!ids.includes(data.payerId)) return false
  if (!Array.isArray(data.people) || data.people.length === 0) return false
  if (new Set(data.people).size !== data.people.length) return false
  if (!data.people.every(id => ids.includes(id))) return false
  if (typeof data.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) return false
  return new Date(data.date).toJSON() === data.date + 'T00:00:00.000Z'
}

export async function expenses(req, res) {
  res.json(await model.listExpenses(req.home.id))
}

export async function getExpense(req, res) {
  const [expense] = await model.listExpenses(req.home.id, req.id)
  if (!expense) return missing(res)
  res.json(expense)
}

export async function createExpense(req, res) {
  if (!valid(req.body, req.home)) return bad(res)
  const expense = await model.addExpense(req.home.id, req.body)
  res.location('/api/expenses/' + expense.id).status(201).json(expense)
}

export async function updateExpense(req, res) {
  const [expense] = await model.listExpenses(req.home.id, req.id)
  if (!expense) return missing(res)
  const { id, homeId, ...old } = expense
  const changes = req.body || {}
  if (!Object.keys(changes).length) return bad(res)
  const data = { ...old, ...changes }
  if (!valid(data, req.home)) return bad(res)
  const saved = await model.updateExpense(homeId, id, data)
  if (!saved) return missing(res)
  res.json(saved)
}

export async function deleteExpense(req, res) {
  if (!await model.removeExpense(req.home.id, req.id)) return missing(res)
  res.sendStatus(204)
}
