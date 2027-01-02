'use strict'
// Set data-source="api" in index.html when Express serves the client.
let lookup = '',
  fetching = 0
async function request(path, method = 'GET', data) {
  const options = { method }
  if (data !== undefined) {
    options.headers = { 'Content-Type': 'application/json' }
    options.body = JSON.stringify(data)
  }
  const res = await fetch('/api' + path, options)
  if (res.status === 204) return null
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    const err = new Error(res.status + ' · ' + (body?.message || body?.error || tr('offline')))
    err.status = res.status
    throw err
  }
  if (body === null) throw new Error(tr('offline'))
  return body
}
function reportFailure(err) {
  const message = err.status ? err.message : tr('offline')
  if ($('#err')) $('#err').textContent = message
  else toast(esc(message))
}
async function loadWeather(home) {
  try {
    home.weather = await request('/weather/astana')
  } catch {
    home.weather = null
  }
  if (h === home && db.signedIn && tab === 'main' && !$('#popup').firstChild) render()
}

async function loadHome() {
  const ticket = ++fetching
  const home = await request('/homes/current')
  if (!home) return false
  const ids = home.members.map((m) => m.id)
  const pendingFilter = filter,
    pendingSearch = search
  const path = search
    ? '/chores/' + encodeURIComponent(search)
    : filter === 'mine'
      ? '/chores?assigneeId=' + home.userId
      : '/chores'
  const [chores, history, expenses, items] = await Promise.all([
    request(path).catch((err) => {
      if (!pendingSearch || ![400, 404].includes(err.status)) throw err
      return err
    }),
    request('/chores/history'),
    request('/expenses'),
    request('/items'),
  ])
  if (ticket !== fetching || pendingFilter !== filter || pendingSearch !== search) return false
  lookup = chores instanceof Error ? chores.message : ''
  const convert = (o) => ({ ...o, owner: ids.indexOf(o.assigneeId) })
  const current = {
    ...home,
    ids,
    user: ids.indexOf(home.userId),
    members: home.members.map((m) => m.name),
    tasks: lookup ? [] : (Array.isArray(chores) ? chores : [chores]).map(convert),
    history: history.map(convert),
    expenses: expenses.map((e) => ({
      ...e,
      payer: ids.indexOf(e.payerId),
      people: e.people.map((id) => ids.indexOf(id)),
    })),
    items: items.map((o) => ({ ...o, claim: o.claimId == null ? null : ids.indexOf(o.claimId) })),
  }
  db.homes = [current, ...(home.homes || []).filter((o) => o.id !== home.id)]
  db.active = 0
  db.signedIn = true
  h = current
  if (tab === 'main' || tab === 'entry') loadWeather(current)
  return true
}
async function refresh() {
  try {
    if (await loadHome()) {
      render()
      return true
    }
  } catch (err) {
    if (err.status === 401) {
      db.signedIn = false
      tab = 'entry'
      render()
    } else reportFailure(err)
  }
  return false
}
async function syncWrite(path, method, data, entering = false) {
  await request(path, method, data)
  closePop()
  filter = 'all'
  search = ''
  lookup = ''
  if (entering) tab = 'main'
  if (!(await refresh())) return
  if (entering) window.scrollTo(0, 0)
  toast(tr(method === 'DELETE' ? 'deleted' : 'saved'))
}
