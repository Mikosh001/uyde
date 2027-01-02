'use strict'
const tasks = () => h.tasks.slice().sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id)
const nextPerson = (a) => (a.owner + 1) % h.members.length
const periodName = (n) => tr({ 0: 'once', 1: 'daily', 2: 'every2', 7: 'weekly' }[n])
function choreView() {
  let a = tasks(),
    msg = ''
  if (remote) msg = lookup ? tr(lookup) : ''
  else if (search) {
    let id = Number(search)
    if (!Number.isInteger(id) || id <= 0 || !/^[0-9]+$/.test(search)) msg = tr('badId')
    else {
      a = a.filter((o) => o.id === id)
      if (!a.length) msg = tr('notfound')
    }
  }
  if (filter === 'mine') a = a.filter((o) => o.owner === h.user)
  const pages = remote && !search && filter !== 'hist' && h.pages > 1
    ? `<div class="pager">
       ${chorePage > 1 ? btn('page:' + (chorePage - 1), tr('prevPage'), 'secondary slim') : ''}
       <b>${chorePage} / ${h.pages}</b>
       ${chorePage < h.pages ? btn('page:' + (chorePage + 1), tr('nextPage'), 'secondary slim') : ''}
       </div>`
    : ''
  const list =
    filter === 'hist'
      ? h.history
          .map(
            (e) =>
              `<div class="line">${taskIcon(e)}<div class="grow"><b>${txt(e)}</b><small>${person(e.owner)} · ${fmt(e.date)}</small></div>${icon('check')}</div>`,
          )
          .join('')
      : a
          .map(
            (
              o,
            ) => `<div class="taskrow">${detail('task:' + o.id, taskIcon(o), txt(o), person(o.owner) + ' · ' + due(o) + ' · #' + o.id, icon('edit', 16))}
 ${btn('done:' + o.id, icon('check'), 'tick', `aria-label="${tr('check')}"`)}</div>`,
          )
          .join('')
  return (
    title(tr('chores'), addbtn('task')) +
    `<div class="columns"><div class="gap">${box(`<div class="tabs">${['all', 'mine', 'hist'].map((k) => btn('filter:' + k, tr(k), k === filter ? 'sel' : '')).join('')}</div>${search ? btn('clear', icon('left', 16) + tr('show'), 'text sectionspace') : ''}<div class="body">${msg ? `<p role="alert" class="error">${msg}</p>` : list || empty()}${pages}</div>`)}
 </div><div class="gap">${box(`<h2>${tr('find')}</h2><form id="search" class="inputrow"><input name="id" required aria-label="ID" maxlength="18" placeholder="${tr('codehint')}" value="${esc(search)}"><button class="primary slim">${icon('search', 17)}${tr('findBtn')}</button></form>`)}
 ${box(`<h2>${tr('cycle')}</h2><div class="cluster" style="flex-wrap:wrap">${h.members.map((_, i) => `<span class="inline">${pic(i, 'small')}<b style="overflow-wrap:anywhere">${person(i)}</b>${i === h.members.length - 1 ? icon('repeat', 17) : icon('arrow', 16)}</span>`).join('')}</div><p class="hint sectionspace">${tr('cyclehint')}</p>`, 'tint')}</div></div>`
  )
}
function complete(id) {
  let a = h.tasks.find((o) => o.id === id)
  if (!a) return
  const completeNow = async () => {
    if (remote) await syncWrite('/chores/' + id, 'PATCH', { completed: true, date: a.date })
    else
      change(
        () => {
          h.history.unshift({ ...a, date: day() })
          if (!a.period) h.tasks = h.tasks.filter((x) => x.id !== id)
          else {
            a.owner = nextPerson(a)
            a.date = day(a.period, a.date < day() ? day() : a.date)
          }
          search = ''
          filter = 'all'
        },
        a.period ? 'finished' : 'finishedTask',
      )
    const target = $('.hero') || $('.tabs')
    if (!winter.reduced())
      target?.animate(
        [
          { opacity: 0.54, transform: 'translateY(5px)' },
          { opacity: 1, transform: 'none' },
        ],
        250,
      )
  }
  if (a.date > day())
    modal(
      txt(a),
      `<p>${person(a.owner)} · ${fmt(a.date)}</p><p class="hint">${tr('pending')}</p>`,
      completeNow,
      'done2',
    )
  else return completeNow()
}
