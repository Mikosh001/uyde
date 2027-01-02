import * as model from '../models/chore.model.js'
import { positiveInteger } from '../middleware/validateId.js'

const missing = res => res.status(404).json({ message: 'Chore not found' })

export async function list(req, res) {
  const { page, limit, assigneeId } = req.query
  const pageNumber = positiveInteger(page ?? '1')
  const pageSize = positiveInteger(limit ?? '10')
  if (pageNumber === null || pageSize === null || pageSize > 100) {
    return res.status(400).json({ message: 'Invalid page or limit' })
  }

  const assignee = assigneeId === undefined ? undefined : positiveInteger(assigneeId)
  if (assignee === null) return res.status(400).json({ message: 'Invalid assignee' })

  const paged = page !== undefined || limit !== undefined
  const result = await model.list(req.home.id, assignee, pageNumber, paged ? pageSize : null)
  res.json(paged ? result : result.data)
}

export async function get(req, res) {
  const chore = await model.find(req.home.id, req.id)
  if (!chore) return missing(res)
  res.json(chore)
}

const icons = ['cook','dish','clean','trash','wash','vacuum','mop','basket','plant','iron','bed','other']
const fields = ['title','assigneeId','date','period','iconKey']

function valid(data, home, partial = false) {
  if (!data || !Object.keys(data).length) return false
  if (Object.keys(data).some(key => !fields.includes(key))) return false
  if ((!partial || 'title' in data) && (typeof data.title !== 'string' || !data.title.trim())) {
    return false
  }
  if ((!partial || 'assigneeId' in data) && !home.members.some(m => m.id === data.assigneeId)) {
    return false
  }
  if ((!partial || 'period' in data) && ![0, 1, 2, 7].includes(data.period)) return false
  if ((!partial || 'iconKey' in data) && !icons.includes(data.iconKey)) return false
  if (!partial || 'date' in data) {
    if (typeof data.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) return false
    if (new Date(data.date).toJSON() !== data.date + 'T00:00:00.000Z') return false
  }
  return true
}

export async function create(req, res) {
  if (!valid(req.body, req.home)) return res.status(400).json({ message: 'Invalid chore' })
  const chore = await model.add(req.home.id, req.body)
  res.location('/api/chores/' + chore.id).status(201).json(chore)
}

export async function update(req, res) {
  const data = req.body || {}
  let chore
  if (data.completed === true) {
    if (typeof data.date !== 'string' || Object.keys(data).length !== 2) {
      return res.status(400).json({ message: 'Check the planned date' })
    }
    chore = await model.complete(req.home.id, req.id, data.date)
    if (chore === false) return res.status(400).json({ message: 'Check the planned date' })
  } else {
    if (!valid(data, req.home, true)) return res.status(400).json({ message: 'Invalid changes' })
    chore = await model.update(req.home.id, req.id, data)
  }
  if (!chore) return missing(res)
  res.json(chore)
}

export async function history(req, res) {
  res.json(await model.past(req.home.id))
}

export async function remove(req, res) {
  if (!await model.remove(req.home.id, req.id)) return missing(res)
  res.sendStatus(204)
}
