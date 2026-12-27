const items = []
const expenses = []
let nextId = 1

export const listItems = homeId => items.filter(x => x.homeId === homeId)
export const listExpenses = homeId => expenses.filter(x => x.homeId === homeId)

export function addItem(homeId, title) {
  const item = { id: nextId++, homeId, title, claimId: null, done: false }
  items.push(item)
  return item
}

export function removeItem(item) {
  items.splice(items.indexOf(item), 1)
}

export function addExpense(homeId, data) {
  const expense = { ...data, id: nextId++, homeId, people: [...data.people] }
  expenses.unshift(expense)
  return expense
}

export function removeExpense(expense) {
  expenses.splice(expenses.indexOf(expense), 1)
}
