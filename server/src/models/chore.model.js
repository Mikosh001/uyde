const chores = []
let nextId = 1

export function list(homeId, assigneeId) {
  const result = chores.filter(c => c.homeId === homeId)
  if (!assigneeId) return result
  return result.filter(c => c.assigneeId === assigneeId)
}

export function find(homeId, id) {
  return chores.find(c => c.homeId === homeId && c.id === id)
}

export function add(homeId, data) {
  const chore = { ...data, id: nextId++, homeId }
  chores.push(chore)
  return chore
}

const history = []

export function past(homeId) {
  return history.filter(c => c.homeId === homeId)
}

export function complete(chore, members) {
  const today = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10)
  history.unshift({ ...chore, date: today })
  if (!chore.period) {
    chores.splice(chores.indexOf(chore), 1)
    return
  }
  const index = members.findIndex(m => m.id === chore.assigneeId)
  chore.assigneeId = members[(index + 1) % members.length].id
  const start = new Date(chore.date < today ? today : chore.date)
  start.setUTCDate(start.getUTCDate() + chore.period)
  chore.date = start.toISOString().slice(0, 10)
}

export function remove(chore) {
  chores.splice(chores.indexOf(chore), 1)
}
