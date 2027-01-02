'use strict'
const languages = ['Қазақша', 'Русский', 'English']
function applyTheme() {
  const body = document.body
  body.dataset.hue = db.hue
  const accent = getComputedStyle(body).getPropertyValue('--accent').trim()
  const key = accent + db.winter
  const favicon = $('link[rel="icon"]')
  if (favicon.dataset.theme === key) return
  document.documentElement.style.backgroundColor = getComputedStyle(body).getPropertyValue('--bg').trim()
  $('meta[name="theme-color"]').content = accent
  const tile = document.createElement('canvas')
  tile.width = tile.height = 64
  const g = tile.getContext('2d')
  g.scale(1.6, 1.6)
  g.fillStyle = accent
  g.beginPath()
  g.roundRect(0, 0, 40, 40, 11)
  g.fill()
  g.strokeStyle = '#fffefa'
  g.lineWidth = 3.25
  g.lineJoin = 'round'
  g.stroke(new Path2D('M8 18 20 8l12 10v13h-8v-9h-8v9H8Z'))
  if (db.winter) {
    g.fillStyle = '#ffda8c'
    g.fillRect(18, 24, 4, 7)
  }
  favicon.type = 'image/png'
  favicon.href = tile.toDataURL()
  favicon.dataset.theme = key
}
function render() {
  h = db.homes[db.active]
  const guest = !db.signedIn
  const app = $('#app')
  const preserve = document.activeElement?.dataset.act
  const prior = app.dataset.page
  applyTheme()
  winter.updateMode()
  document.documentElement.lang = ['kk', 'ru', 'en'][db.lang]
  document.documentElement.style.fontSize = db.large ? '18px' : '16px'
  document.title = 'ÜYDE · ' + (tab === 'entry' ? tr('slogan') : tr(tab === 'stats' ? 'statTitle' : tab))
  document.body.classList.toggle('entry', tab === 'entry')
  document.body.classList.toggle('guest', guest)
  document.body.classList.toggle('winter', db.winter)
  document.body.classList.toggle('festive', db.winter && (db.ornaments || db.lights))
  const fn = {
    entry: entryView,
    main: mainView,
    chores: choreView,
    money: moneyView,
    shop: shopView,
    house: groupView,
    settings: settingsView,
    stats: statsView,
  }[tab]
  const language = btn(
    'langpick',
    icon('globe', 18) + ['ҚАЗ', 'РУС', 'EN'][db.lang] + icon('down', 14),
    'langBtn',
    `aria-label="${tr('language')}"`,
  )
  const controls =
    language +
    round('opt:winter', 'snow', 'winter', db.winter) +
    round('go:settings', 'settings', 'settings', tab === 'settings')
  const logo = btn('go:' + (guest ? 'entry' : 'main'), icon('house', 30) + 'ÜYDE', 'brand')
  app.dataset.page = tab
  app.innerHTML =
    `<header class="top"><div class="wrap head row">${logo}${guest ? '' : nav()}<div class="cluster">${controls}</div></div></header>
 <main class="wrap ${tab !== prior ? 'arriving' : ''}">${fn()}</main>` +
    (guest
      ? ''
      : `<footer>${tr('slogan')} ${remote ? '' : ' · ' + tr(canSave ? 'demo' : 'noStorage')}</footer><div class="phone">${nav()}</div>`)
  if (preserve && prior === tab)
    $$('button[data-act]')
      .find((el) => el.dataset.act === preserve && el.offsetWidth)
      ?.focus({ preventScroll: true })
  winter.attach()
}
function navigate(to) {
  if (to === 'settings' && tab !== 'settings') prevTab = tab
  if (!db.signedIn && to !== 'settings') to = 'entry'
  $('#toast').innerHTML = ''
  undoState = null
  closePop()
  tab = to
  chorePage = 1
  filter = 'all'
  search = ''
  lookup = ''
  render()
  window.scrollTo(0, 0)
  if (remote && db.signedIn) refresh()
}
async function handle(act) {
  const [a, b, c] = act.split(':'),
    id = Number(b)
  switch (a) {
    case 'go':
      navigate(b)
      break
    case 'resume':
      enter(id)
      break
    case 'demo':
      if (!remote) enter(0)
      break
    case 'signout':
      if (remote) {
        await request('/session', 'DELETE')
        fetching++
      }
      db.signedIn = false
      save()
      navigate('entry')
      break
    case 'page':
      chorePage = id
      await refresh()
      break
    case 'filter':
      chorePage = 1
      filter = b
      search = ''
      if (remote) await refresh()
      else render()
      break
    case 'task':
      taskModal(id)
      break
    case 'done':
      await complete(id)
      break
    case 'exp':
      expModal(id)
      break
    case 'item':
      itemModal(id)
      break
    case 'clear':
      chorePage = 1
      filter = 'all'
      search = ''
      if (remote) await refresh()
      else render()
      break
    case 'buy':
      buy(id)
      break
    case 'claim':
    case 'release': {
      const e = h.items.find((o) => o.id === id)
      if (e && !e.done && (e.claim == null || e.claim === h.user)) {
        if (remote) await syncWrite('/items/' + id, 'PATCH', { action: a })
        else change(() => (e.claim = a === 'claim' ? h.user : null))
      }
      break
    }
    case 'del':
      modal(
        tr('confirm'),
        btn('close', tr('cancel'), 'secondary'),
        () => {
          if (remote) return syncWrite('/' + (b === 'tasks' ? 'chores' : b) + '/' + Number(c), 'DELETE')
          change(() => {
            h[b] = h[b].filter((o) => o.id !== Number(c))
            filter = 'all'
            search = ''
          }, 'deleted')
        },
        'del',
      )
      break
    case 'reset':
      modal(
        tr('reset'),
        `<p>${tr('resetnote')}</p>` + btn('close', tr('cancel'), 'secondary'),
        () => {
          db = init()
          save()
          navigate('entry')
        },
        'reset',
      )
      break
    case 'undo':
      if (undoState) {
        db.homes = JSON.parse(undoState).homes
        undoState = null
        save()
        closePop()
        render()
        toast(tr('saved'))
      }
      break
    case 'profile':
      profileModal(id)
      break
    case 'switch':
      if (remote) await syncWrite('/homes/current', 'PATCH', { homeId: db.homes[id].id }, true)
      else {
        db.active = id
        save()
        navigate('house')
      }
      break
    case 'homeedit':
    case 'homeadd':
    case 'join':
    case 'member':
      groupModal(a)
      break
    case 'copy':
      try {
        await navigator.clipboard.writeText(h.code)
        toast(tr('copied'))
      } catch {
        toast(esc(h.code))
      }
      break
    case 'close':
      closePop()
      break
    case 'langpick':
      modal(
        tr('language'),
        languages
          .map((t, i) =>
            btn(
              'lang:' + i,
              t + (db.lang === i ? icon('check') : ''),
              db.lang === i ? 'primary' : 'secondary',
            ),
          )
          .join(''),
      )
      break
    case 'lang':
      db.lang = id
      $('#toast').innerHTML = ''
      closePop()
      save()
      render()
      break
    case 'opt':
      if (b === 'move' && db.motion === 'off') {
        db.motion = 'light'
        db.move = true
      } else db[b] = !db[b]
      if ((b === 'move' || b === 'winter') && db[b] && !db.amount) db.amount = 62
      save()
      render()
      if (b === 'winter') {
        if (db.winter) toast(tr(db.motion === 'off' ? 'staticHint' : 'brush'))
        else $('#toast').innerHTML = ''
      }
      break
    case 'hue':
      db.hue = b
      save()
      render()
      break
    case 'shake':
      winter.clear()
      break
  }
}
document.addEventListener('click', async (e) => {
  if (e.target.classList.contains('overlay')) closePop()
  const b = e.target.closest('button[data-act]')
  if (!b) return
  try {
    await handle(b.dataset.act)
  } catch (err) {
    reportFailure(err)
    console.error(err)
  }
})
document.addEventListener('submit', async (e) => {
  e.preventDefault()
  const form = e.target
  if (form.getAttribute('id') === 'search') {
    chorePage = 1
    search = form.elements.id.value.trim()
    filter = 'all'
    if (remote) await refresh()
    else render()
    window.scrollTo(0, 0)
    return
  }
  if (!popCb || form.dataset.busy) return
  const data = new FormData(form)
  form.dataset.busy = 'true'
  try {
    const err = await popCb(Object.fromEntries(Array.from(data, ([k, v]) => [k, String(v).trim()])), data)
    if (err && $('#err')) $('#err').textContent = err
  } catch (err) {
    reportFailure(err)
  } finally {
    delete form.dataset.busy
  }
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && $('#popup').firstChild) closePop()
})
document.addEventListener('input', (e) => {
  if (e.target.id === 'motion') {
    db.motion = e.target.value
    save()
    render()
    $('#motion')?.focus({ preventScroll: true })
  }
  if (e.target.id === 'degrees') {
    db.amount = +e.target.value
    $('output[for="degrees"]').textContent = db.amount + '%'
    save()
    winter.attach()
  }
})
if (remote) {
  db.signedIn = false
  tab = 'entry'
  loadHome()
    .then((ok) => {
      if (ok) tab = 'main'
      render()
    })
    .catch((e) => {
      render()
      if (e.status !== 401) reportFailure(e)
    })
  window.addEventListener('focus', () => {
    if (db.signedIn && !$('#popup').firstChild) refresh()
  })
} else render()
