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
