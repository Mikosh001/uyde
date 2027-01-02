'use strict'
// Set data-source="api" in index.html when Express serves the client.
let chorePage = 1

async function loadChores(path) {
  if (search) return request(path)

  const paged = tab === 'chores' && filter !== 'hist'
  const limit = paged ? 5 : 100
  const separator = path.includes('?') ? '&' : '?'
  const getPage = page => request(`${path}${separator}page=${page}&limit=${limit}`)
  let result = await getPage(paged ? chorePage : 1)

  if (paged && result.page > 1 && !result.data.length) {
    const lastPage = Math.max(1, Math.ceil(result.total / limit))
    result = await getPage(lastPage)
  }
  if (!paged) {
    for (let page = 2; page <= Math.ceil(result.total / limit); page++) {
      const next = await getPage(page)
      result.data.push(...next.data)
    }
  }
  return result
}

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
    pendingSearch = search,
    pendingTab = tab
  const path = search
    ? '/chores/' + encodeURIComponent(search)
    : filter === 'mine'
      ? '/chores?assigneeId=' + home.userId
      : '/chores'
  const [chores, history, expenses, items] = await Promise.all([
    loadChores(path).catch((err) => {
      if (!pendingSearch || ![400, 404].includes(err.status)) throw err
      return err
    }),
    request('/chores/history'),
    request('/expenses'),
    request('/items'),
  ])
  if (ticket !== fetching || pendingFilter !== filter || pendingSearch !== search || pendingTab !== tab) return false
  lookup = chores instanceof Error ? (chores.status === 400 ? 'badId' : 'notfound') : ''
  const rows = lookup ? [] : search ? [chores] : chores.data
  if (!search && !lookup) chorePage = chores.page
  const convert = (o) => ({ ...o, owner: ids.indexOf(o.assigneeId) })
  const current = {
    ...home,
    ids,
    user: ids.indexOf(home.userId),
    members: home.members.map((m) => m.name),
    tasks: rows.map(convert),
    pages: search || lookup ? 1 : Math.ceil(chores.total / chores.limit),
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
  if (entering) {
    chorePage = 1
    tab = 'main'
  }
  if (!(await refresh())) return
  if (entering) window.scrollTo(0, 0)
  toast(tr(method === 'DELETE' ? 'deleted' : 'saved'))
}
