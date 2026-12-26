'use strict'
const monthly = () =>
  h.expenses.filter((e) => e.date.startsWith(day().slice(0, 7))).reduce((s, e) => s + e.amount, 0)
function counts() {
  const v = h.members.map(() => 0)
  h.history.filter((e) => e.date.startsWith(day().slice(0, 7))).forEach((e) => v[e.owner]++)
  return v
}
function chart() {
  let v = counts()
  return `<div class="chart">${v.map((n, i) => `<div class="chartline"><span class="grow">${person(i)}</span><span class="bar"><i style="width:${(100 * n) / Math.max(1, ...v)}%"></i></span><b>${n}</b></div>`).join('')}</div>`
}
function statsView() {
  return (
    title(tr('statTitle'), btn('go:house', icon('left') + tr('house'), 'soft')) +
    `<div class="columns">${box(`<h2>${tr('tasksDone')}</h2><div class="metric">${counts().reduce((a, b) => a + b, 0)}</div><span class="dim">${tr('monthly')}</span>${chart()}`)}${box(`<h2>${tr('spent')}</h2><div class="metric">${amount(monthly())}</div>` + h.members.map((_, i) => `<div class="line">${pic(i)}<span class="grow">${person(i)}</span><b class="amt">${amount(h.expenses.filter((e) => e.date.startsWith(day().slice(0, 7)) && e.payer === i).reduce((a, b) => a + b.amount, 0))}</b></div>`).join(''), 'tint')}</div>`
  )
}
