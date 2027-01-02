import { randomBytes, randomUUID } from 'node:crypto'
import { pool, transaction } from '../db.js'

export async function members(homeId, db = pool) {
  const { rows } = await db.query(
    'SELECT id, name FROM members WHERE home_id = $1 ORDER BY id',
    [homeId]
  )
  return rows
}

export async function session(token) {
  if (!token) return null
  const { rows } = await pool.query(
    `SELECT h.id, h.title, h.code, m.id AS "userId",
            (SELECT json_agg(json_build_object('id', person.id, 'name', person.name)
                             ORDER BY person.id)
             FROM members person WHERE person.home_id = h.id) AS members,
            (SELECT json_agg(json_build_object('id', linked.id, 'title', linked.title)
                             ORDER BY link.id)
             FROM sessions link
             JOIN members owner ON owner.id = link.member_id
             JOIN homes linked ON linked.id = owner.home_id
             WHERE link.token = s.token) AS homes
     FROM sessions s
     JOIN members m ON m.id = s.member_id
     JOIN homes h ON h.id = m.home_id
     WHERE s.token = $1 AND s.active`,
    [token]
  )
  return rows[0] ?? null
}

export async function addMember(homeId, name, db = pool) {
  const { rows } = await db.query(
    'INSERT INTO members (home_id, name) VALUES ($1, $2) RETURNING id',
    [homeId, name]
  )
  return rows[0].id
}

async function findOrCreateHome(db, { title, code }) {
  if (code) {
    const { rows } = await db.query('SELECT id FROM homes WHERE code = $1', [code])
    return rows[0]
  }

  const invite = randomBytes(5).toString('hex').toUpperCase()
  const { rows } = await db.query(
    'INSERT INTO homes (title, code) VALUES ($1, $2) RETURNING id',
    [title, invite]
  )
  return rows[0]
}

export function enter({ oldToken, name, title, code }) {
  return transaction(async db => {
    const home = await findOrCreateHome(db, { title, code })
    if (!home) return null

    // Rotate the cookie while keeping the browser's existing household links.
    const token = randomUUID()
    if (oldToken) {
      await db.query('UPDATE sessions SET token = $1, active = false WHERE token = $2',
        [token, oldToken])
    }

    const existing = await db.query(
      `UPDATE sessions s SET active = true
       FROM members m
       WHERE s.member_id = m.id AND s.token = $1 AND m.home_id = $2`,
      [token, home.id]
    )
    if (!existing.rowCount) {
      const memberId = await addMember(home.id, name, db)
      await db.query('INSERT INTO sessions (token, member_id) VALUES ($1, $2)',
        [token, memberId])
    }
    return { id: home.id, token }
  })
}

export function switchHome(token, homeId) {
  return transaction(async db => {
    const { rows } = await db.query(
      `SELECT s.id, m.home_id AS "homeId"
       FROM sessions s JOIN members m ON m.id = s.member_id
       WHERE s.token = $1 ORDER BY s.id FOR UPDATE OF s`,
      [token]
    )
    const target = rows.find(link => link.homeId === homeId)
    if (!target) return false

    await db.query('UPDATE sessions SET active = false WHERE token = $1 AND active', [token])
    await db.query('UPDATE sessions SET active = true WHERE id = $1', [target.id])
    return true
  })
}

export function renameHome(id, title) {
  return pool.query('UPDATE homes SET title = $1 WHERE id = $2', [title, id])
}

export function renameMember(id, name) {
  return pool.query('UPDATE members SET name = $1 WHERE id = $2', [name, id])
}

export function logout(token) {
  return pool.query('DELETE FROM sessions WHERE token = $1', [token])
}
