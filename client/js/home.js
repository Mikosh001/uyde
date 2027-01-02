'use strict'
function hero(o) {
  if (!o)
    return `<div class="hero lead"><div class="heroBody"><div class="heroText"><h2>${tr('noneToday')}</h2></div><div class="pot">${icon('check')}</div></div>${btn('task', icon('plus') + tr('start'), 'primary')}</div>`
  const img = taskIcon(o)
  return `<div class="hero lead"><div class="heroBody"><div class="heroText"><div class="label">${icon('chores', 18)}${o.date === day() ? tr('current') : due(o)}</div><h2>${txt(o)}</h2><div class="heroWho">${pic(o.owner)}<span class="grow">${person(o.owner)}</span></div></div><div class="pot">${img}</div></div><div class="herofoot">${o.date <= day() ? btn('done:' + o.id, icon('check', 23) + tr('done'), 'primary') : btn('task:' + o.id, icon('edit', 19) + tr('edit'), 'primary')}<small>${o.period ? tr('next') + ' · ' + person(nextPerson(o)) + ' · ' + fmt(day(o.period, o.date < day() ? day() : o.date)) : tr('once')}</small></div></div>`
}
function mainView() {
  let current = tasks(),
    o = current.shift(),
    bal = ledger()[h.user],
    need = h.items.filter((i) => !i.done).length
  const forecast = remote && h.weather
    ? `<a class="forecast" href="https://open-meteo.com/" target="_blank" rel="noopener">${tr('astana')} · ${h.weather.temperatureC} °C · ${tr('wind')} ${h.weather.windKmh} ${tr('kmh')} · Open-Meteo ↗</a>`
    : ''
  const tile = (a, k, v, c) =>
    btn(
      'go:' + a,
      `<span class="inline">${sym(a, c)}<span class="label">${tr(k)}</span></span><strong class="number${a === 'money' && bal < 0 ? ' neg' : ''}">${v}</strong>${chev}`,
      'tile',
    )
  const date = localDate(new Date(), true)
  const more = (k) => btn('go:' + k, tr('view') + icon('right', 15), 'text')
  return (
    title(
      tr('hi') + person(h.user) + '!',
      btn('go:house', icon('house', 18) + homeName(h) + chev, 'homeTag'),
      date[0].toUpperCase() + date.slice(1),
    ) +
    forecast +
    `<div class="homegrid">${hero(o)}
 <div class="info">${tile('money', 'bal', net(bal), 'warm')}${tile('shop', 'shop', need + ' ' + (db.lang === 2 && need === 1 ? 'item' : tr('items')), '')}</div>
 ${box(
   header(tr('soon'), more('chores')) +
     (current
       .slice(0, 2)
       .map((a) => detail('task:' + a.id, taskIcon(a), txt(a), person(a.owner) + ' · ' + due(a)))
       .join('') || empty()),
   'upcoming',
 )}
 ${box(header(tr('stats'), btn('go:stats', icon('stats', 18) + tr('moreStats'), 'text')) + chart(), 'report')}
 ${box(header(tr('people'), more('house')) + members(), 'people')}</div>`
  )
}
function groupView() {
  return (
    title(tr('house'), round('go:settings', 'settings', 'settings')) +
    `<div class="columns"><div class="gap">${box(header(homeName(h), btn('homeedit', icon('edit', 17) + tr('edit'), 'text')) + `<p class="dim">${tr('invite')}</p><div class="spread" style="flex-wrap:wrap"><strong class="metric" style="letter-spacing:.07em">${esc(h.code)}</strong>${btn('copy', icon('copy', 18) + tr('copy'), 'secondary slim')}</div><p class="hint">${tr(remote ? 'memberCode' : 'sharehint')}</p>`, 'tint')}
 ${box(header(tr('people'), btn('member', icon('plus', 17) + tr('add'), 'text')) + members() + `<p class="hint sectionspace">${tr('memberHint')}</p>`)}</div>
 <div class="gap">${box(`<h2>${tr('houses')}</h2>` + db.homes.map((home, i) => (!remote && i === 0 && db.active !== 0 ? '' : detail('switch:' + i, sym('main'), homeName(home), esc(home.code), db.active === i ? icon('check') : chev))).join('') + `<div class="btns sectionspace">${btn('homeadd', tr('newhouse'), 'primary slim')}${btn('join', tr('join'), 'secondary slim')}</div>`)}
 ${box(detail('go:stats', sym('stats', 'gold'), tr('statTitle'), tr('monthly')) + detail('go:settings', sym('settings'), tr('settings'), tr('appearance') + ' · ' + tr('language')) + btn('signout', icon('exit', 18) + tr('exit'), 'secondary fill sectionspace'))}</div></div>`
  )
}
