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
