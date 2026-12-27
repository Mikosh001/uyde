import { randomUUID, randomBytes } from 'node:crypto'

const homes = []
const sessions = new Map()
let personId = 1

export function addMember(home, name) {
  const user = { id: personId++, name: name.trim() }
  home.members.push(user)
  return user
}

export function createHome(title) {
  let code
  do {
    code = randomBytes(5).toString('hex').toUpperCase()
  } while (byCode(code))
  const home = { id: homes.length + 1, title: title.trim(), code, members: [] }
  homes.push(home)
  return home
}

export function byCode(code) {
  return homes.find(h => h.code === code)
}

export function session(key) {
  return sessions.get(key)
}

export function enter(key, home, name) {
  const state = session(key) || { links: [] }
  let link = state.links.find(x => x.home === home)
  if (!link) {
    link = { home, user: addMember(home, name) }
    state.links.push(link)
  }
  state.current = link
  sessions.delete(key)
  const token = randomUUID()
  sessions.set(token, state)
  return token
}

export function logout(key) {
  sessions.delete(key)
}
