const items = []
const expenses = []
let nextId = 1

export const listItems = homeId => items.filter(x => x.homeId === homeId)
export const listExpenses = homeId => expenses.filter(x => x.homeId === homeId)
