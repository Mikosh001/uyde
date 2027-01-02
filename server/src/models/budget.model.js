import { pool, transaction } from '../db.js'
import { members } from './home.model.js'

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
    if (data.action === 'buy' && data.amount !== null) {
      const people = await members(homeId, db)
      await insertExpense(db, homeId, {
        title: item.title,
        amount: data.amount,
        payerId: userId,
        people: people.map(person => person.id),
        date: new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10)
      })
    }
    return result.rows[0]
  })
}

export async function listExpenses(homeId, id = null) {
  const { rows } = await pool.query(
    `SELECT e.id, e.home_id AS "homeId", e.title, e.amount,
            e.payer_id AS "payerId", e.spent_on::text AS date,
            array_agg(p.member_id ORDER BY p.id) AS people
     FROM expenses e
     JOIN expense_people p ON p.home_id = e.home_id AND p.expense_id = e.id
     WHERE e.home_id = $1 AND ($2::integer IS NULL OR e.id = $2)
     GROUP BY e.id ORDER BY e.id DESC`,
    [homeId, id]
  )
  return rows
}

async function addPeople(db, homeId, expenseId, people) {
  await db.query(
    `INSERT INTO expense_people (home_id, expense_id, member_id)
     SELECT $1, $2, member_id FROM unnest($3::integer[]) AS member_id`,
    [homeId, expenseId, people]
  )
}

async function insertExpense(db, homeId, data) {
  const { rows } = await db.query(
    `INSERT INTO expenses (home_id, title, amount, payer_id, spent_on)
     VALUES ($1, $2, $3, $4, $5) RETURNING id`,
    [homeId, data.title, data.amount, data.payerId, data.date]
  )
  const id = rows[0].id
  await addPeople(db, homeId, id, data.people)
  return { ...data, id, homeId }
}

export function addExpense(homeId, data) {
  return transaction(db => insertExpense(db, homeId, data))
}

export function updateExpense(homeId, id, data) {
  return transaction(async db => {
    const { rowCount } = await db.query(
      `UPDATE expenses SET title = $3, amount = $4, payer_id = $5, spent_on = $6
       WHERE home_id = $1 AND id = $2`,
      [homeId, id, data.title, data.amount, data.payerId, data.date]
    )
    if (!rowCount) return null
    await db.query('DELETE FROM expense_people WHERE home_id = $1 AND expense_id = $2',
      [homeId, id])
    await addPeople(db, homeId, id, data.people)
    return { ...data, homeId, id }
  })
}

export async function removeExpense(homeId, id) {
  const { rowCount } = await pool.query(
    'DELETE FROM expenses WHERE home_id = $1 AND id = $2',
    [homeId, id]
  )
  return rowCount > 0
}
