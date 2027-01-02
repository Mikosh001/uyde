import { pool, transaction } from '../db.js'
import { members } from './home.model.js'

const columns = `id, home_id AS "homeId", title, assignee_id AS "assigneeId",
                 due_date::text AS date, period, icon_key AS "iconKey"`

export async function list(homeId, assigneeId, page, limit) {
  const offset = (page - 1) * limit
  const { rows } = await pool.query(
    `WITH matching AS NOT MATERIALIZED (
       SELECT * FROM chores
       WHERE home_id = $1 AND ($2::integer IS NULL OR assignee_id = $2)
     ), selected AS (
       SELECT ${columns} FROM matching
       ORDER BY due_date, id LIMIT $3 OFFSET $4
     )
     SELECT (SELECT count(*)::integer FROM matching) AS total,
            COALESCE(json_agg(selected ORDER BY date, id), '[]'::json) AS data
     FROM selected`,
    [homeId, assigneeId, limit, offset]
  )
  return { ...rows[0], page, limit }
}

export async function find(homeId, id) {
  const { rows } = await pool.query(
    `SELECT c.id, c.home_id AS "homeId", c.title, c.assignee_id AS "assigneeId",
            m.name AS "assigneeName", c.due_date::text AS date,
            c.period, c.icon_key AS "iconKey"
     FROM chores c
     JOIN members m ON m.home_id = c.home_id AND m.id = c.assignee_id
     WHERE c.home_id = $1 AND c.id = $2`,
    [homeId, id]
  )
  return rows[0]
}

export async function add(homeId, data) {
  const { rows } = await pool.query(
    `INSERT INTO chores (home_id, title, assignee_id, due_date, period, icon_key)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING ${columns}`,
    [homeId, data.title.trim(), data.assigneeId, data.date, data.period, data.iconKey]
  )
  return rows[0]
}

export async function update(homeId, id, data) {
  const { rows } = await pool.query(
    `UPDATE chores SET title = COALESCE($3, title),
                       assignee_id = COALESCE($4, assignee_id),
                       due_date = COALESCE($5, due_date),
                       period = COALESCE($6, period),
                       icon_key = COALESCE($7, icon_key)
     WHERE home_id = $1 AND id = $2 RETURNING ${columns}`,
    [homeId, id, data.title?.trim(), data.assigneeId, data.date, data.period, data.iconKey]
  )
  return rows[0]
}

export async function past(homeId) {
  const { rows } = await pool.query(
    `SELECT id, home_id AS "homeId", title, assignee_id AS "assigneeId",
            completed_on::text AS date, period, icon_key AS "iconKey"
     FROM chore_history WHERE home_id = $1 ORDER BY id DESC`,
    [homeId]
  )
  return rows
}

export function complete(homeId, id, expectedDate) {
  return transaction(async db => {
    const { rows } = await db.query(
      `SELECT ${columns} FROM chores WHERE home_id = $1 AND id = $2 FOR UPDATE`,
      [homeId, id]
    )
    const chore = rows[0]
    if (!chore) return null
    if (chore.date !== expectedDate) return false

    const today = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10)
    await db.query(
      `INSERT INTO chore_history (home_id, title, assignee_id, completed_on, period, icon_key)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [homeId, chore.title, chore.assigneeId, today, chore.period, chore.iconKey]
    )
    if (chore.period === 0) {
      await remove(homeId, id, db)
      return chore
    }

    const people = await members(homeId, db)
    const current = people.findIndex(person => person.id === chore.assigneeId)
    const next = people[(current + 1) % people.length]
    const result = await db.query(
      `UPDATE chores SET assignee_id = $3, due_date = GREATEST(due_date, $4::date) + period
       WHERE home_id = $1 AND id = $2 RETURNING ${columns}`,
      [homeId, id, next.id, today]
    )
    return result.rows[0]
  })
}

export async function remove(homeId, id, db = pool) {
  const { rowCount } = await db.query('DELETE FROM chores WHERE home_id = $1 AND id = $2',
    [homeId, id])
  return rowCount > 0
}
