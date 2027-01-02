import { Pool } from 'pg'

const connectionString = process.env.DATABASE_URL?.trim()
if (!connectionString) {
  throw new Error('DATABASE_URL is required')
}

export const pool = new Pool({ connectionString })

export async function transaction(work) {
  const client = await pool.connect()
  let discard = false

  try {
    await client.query('BEGIN')
    const result = await work(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    try {
      await client.query('ROLLBACK')
    } catch (rollbackError) {
      // A connection with an unknown transaction state cannot be reused.
      discard = true
      throw new AggregateError([error, rollbackError], 'Transaction and rollback failed')
    }
    throw error
  } finally {
    client.release(discard)
  }
}
