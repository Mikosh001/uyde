'use strict'
function shopView() {
  const list = (done) =>
    h.items
      .filter((o) => o.done === done)
      .map((o) => {
        const own = o.claim === h.user
        return `<div class="taskrow">${detail('item:' + o.id, sym(done ? 'check' : 'shop', done ? '' : 'gold'), done ? `<span class="strike">${txt(o)}</span>` : txt(o), o.claim != null ? (done ? tr('by') : tr('buying')) + ' · ' + person(o.claim) : '', done ? chev : '')}
 ${!done && (own || o.claim == null) ? btn(own ? 'buy:' + o.id : 'claim:' + o.id, own ? icon('check') : tr('claim'), own ? 'tick' : 'soft slim', `aria-label="${own ? tr('purchase') : tr('claim')}"`) : !done ? chev : ''}</div>`
      })
      .join('') || empty()
  return (
    title(tr('shop'), addbtn('item')) +
    `<div class="columns"><div class="gap">${box(`<h2>${tr('need')} · ${h.items.filter((o) => !o.done).length}</h2>${list(false)}`)}${box(`<p class="hint">${tr('shopHint')}</p>`, 'tint')}</div>${box(`<h2>${tr('bought')}</h2>${list(true)}`)}</div>`
  )
}
function itemModal(id) {
  let a = h.items.find((o) => o.id === id)
  if (a?.done) {
    modal(
      txt(a),
      `<p>${tr('by')} · ${person(a.claim)}</p><p class="hint">${tr('linked')}</p>` + deleteBtn('items', id),
    )
    return
  }
  let aux = a
    ? (a.claim === h.user
        ? btn('buy:' + id, icon('check') + tr('purchase'), 'soft') +
          btn('release:' + id, tr('release'), 'secondary slim')
        : a.claim == null
          ? btn('claim:' + id, tr('claim'), 'soft')
          : `<p class="hint">${tr('claimed')} ${person(a.claim)}</p>`) + deleteBtn('items', id)
    : ''
  modal(tr(a ? 'edititem' : 'newitem'), nameField('title', nameOf(a)) + aux, (d) => {
    if (!d.title) return tr('invalidName')
    if (h.items.some((o) => !o.done && o !== a && nameOf(o).toLowerCase() === d.title.toLowerCase()))
      return tr('exists')
    if (remote) return syncWrite('/items' + (a ? '/' + a.id : ''), a ? 'PATCH' : 'POST', { title: d.title })
    change(() => {
      if (a) rename(a, d.title)
      else h.items.unshift({ title: d.title, id: h.next++, done: false, claim: null })
    })
  })
}
function buy(id) {
  let a = h.items.find((o) => o.id === id)
  if (!a || a.done || a.claim !== h.user) return
  modal(
    txt(a),
    price(false) + `<p class="hint">${tr('priceHint')}</p>`,
    (d) => {
      if (d.amount && (!Number.isInteger(+d.amount) || +d.amount < 1)) return tr('bad')
      if (remote)
        return syncWrite('/items/' + id, 'PATCH', { action: 'buy', amount: d.amount ? +d.amount : null })
      change(() => {
        a.done = true
        if (d.amount)
          h.expenses.unshift({
            id: h.next++,
            icon: a.icon,
            title: a.title,
            amount: +d.amount,
            payer: h.user,
            people: h.members.map((_, i) => i),
            date: day(),
          })
      }, 'bought')
    },
    'purchase',
  )
}
