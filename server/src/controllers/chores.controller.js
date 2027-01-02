import * as model from '../models/chore.model.js'
import { positiveInteger } from '../middleware/validateId.js'

const missing = res => res.status(404).json({ message: 'Chore not found' })

export function list(req, res) {
  const { page, limit, assigneeId } = req.query
  const pageNumber = positiveInteger(page ?? '1')
  const pageSize = positiveInteger(limit ?? '10')
  if (pageNumber === null || pageSize === null || pageSize > 100) {
    return res.status(400).json({ message: 'Invalid page or limit' })
  }

  const assignee = assigneeId === undefined ? undefined : positiveInteger(assigneeId)
  if (assignee === null) return res.status(400).json({ message: 'Invalid assignee' })

  const chores = model.list(req.home.id, assignee)
  if (page === undefined && limit === undefined) return res.json(chores)

  const start = (pageNumber - 1) * pageSize
  res.json({
    data: chores.slice(start, start + pageSize),
    page: pageNumber,
    limit: pageSize,
    total: chores.length
  })
}

export function get(req, res) {
  const chore = model.find(req.home.id, req.id)
  if (!chore) return missing(res)
  res.json(chore)
}

const icons = ['cook','dish','clean','trash','wash','vacuum','mop','basket','plant','iron','bed','other']
const fields = ['title','assigneeId','date','period','iconKey']

function valid(data, home) {
  if (!data) return false
  for (const key of Object.keys(data)) {
    if (!fields.includes(key)) return false
  }
  if (typeof data.title !== 'string' || !data.title.trim()) return false
  if (!home.members.some(m => m.id === data.assigneeId)) return false
  if (![0, 1, 2, 7].includes(data.period)) return false
  if (!icons.includes(data.iconKey)) return false
  if (typeof data.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.date)) return false
  return new Date(data.date).toJSON() === data.date + 'T00:00:00.000Z'
}

export function create(req, res) {
  if (!valid(req.body, req.home)) return res.status(400).json({ message: 'Invalid chore' })
  res.status(201).json(model.add(req.home.id, req.body))
}

export function update(req, res) {
  const chore = model.find(req.home.id, req.id)
  if (!chore) return missing(res)
  const data = req.body || {}
  if (data.completed === true) {
    if (data.date !== chore.date || Object.keys(data).length !== 2) {
      return res.status(400).json({ message: 'Check the planned date' })
    }
    model.complete(chore, req.home.members)
    return res.json(chore)
  }
  const { id, homeId, ...old } = chore
  if (!Object.keys(data).length || !valid({ ...old, ...data }, req.home)) {
    return res.status(400).json({ message: 'Invalid changes' })
  }
  Object.assign(chore, data)
  res.json(chore)
}

export function history(req, res) {
  res.json(model.past(req.home.id))
}

export function remove(req, res) {
  const chore = model.find(req.home.id, req.id)
  if (!chore) return missing(res)
  model.remove(chore)
  res.sendStatus(204)
}
