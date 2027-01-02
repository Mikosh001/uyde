import { pool, transaction } from '../db.js'

const expenses = []
let nextId = 1

const itemFields = 'id, home_id AS "homeId", title, claim_id AS "claimId", done'

export async function listItems(homeId) {
  const { rows } = await pool.query(
    `SELECT ${itemFields} FROM items WHERE home_id = $1 ORDER BY id`,
    [homeId]
  )
  return rows
}

export async function getItem(homeId, id) {
  const { rows } = await pool.query(
    `SELECT ${itemFields} FROM items WHERE home_id = $1 AND id = $2`,
    [homeId, id]
  )
  return rows[0]
}

export async function addItem(homeId, title) {
  const { rows } = await pool.query(
    `INSERT INTO items (home_id, title) VALUES ($1, $2)
     ON CONFLICT (home_id, lower(btrim(title) COLLATE "unicode")) WHERE NOT done
     DO NOTHING RETURNING ${itemFields}`,
    [homeId, title]
  )
  return rows[0]
}

export async function removeItem(homeId, id) {
  const { rowCount } = await pool.query(
    'DELETE FROM items WHERE home_id = $1 AND id = $2',
    [homeId, id]
  )
  return rowCount > 0
}

export function changeItem(homeId, id, userId, data) {
  return transaction(async db => {
    const { rows } = await db.query(
      `SELECT ${itemFields} FROM items WHERE home_id = $1 AND id = $2 FOR UPDATE`,
      [homeId, id]
    )
    const item = rows[0]
    if (!item) return null
    if (item.done) return false

    if (data.title) {
      item.title = data.title
    } else if (data.action === 'claim') {
      if (item.claimId !== null) return false
      item.claimId = userId
    } else {
      if (item.claimId !== userId) return false
      if (data.action === 'release') item.claimId = null
      if (data.action === 'buy') item.done = true
    }

    const result = await db.query(
      `UPDATE items SET title = $3, claim_id = $4, done = $5
       WHERE home_id = $1 AND id = $2 RETURNING ${itemFields}`,
      [homeId, id, item.title, item.claimId, item.done]
    )
    return result.rows[0]
  })
}

export const listExpenses = homeId => expenses.filter(x => x.homeId === homeId)

export function addExpense(homeId, data) {
  const expense = { ...data, id: nextId++, homeId, people: [...data.people] }
  expenses.unshift(expense)
  return expense
}

export function removeExpense(expense) {
  expenses.splice(expenses.indexOf(expense), 1)
}

export function buy(item, home, payerId, amount) {
  if (amount !== null) {
    addExpense(home.id, {
      title: item.title, amount, payerId,
      people: home.members.map(m => m.id),
      date: new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10)
    })
  }
}
