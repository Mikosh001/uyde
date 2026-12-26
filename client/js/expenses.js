'use strict'
function share(e) {
  const base = Math.floor(e.amount / e.people.length)
  return h.members.map((_, i) => {
    let j = e.people.indexOf(i)
    return j === -1 ? 0 : base + (j < e.amount % e.people.length ? 1 : 0)
  })
}
function ledger() {
  let b = h.members.map(() => 0)
  for (const e of h.expenses) {
    b[e.payer] += e.amount
    share(e).forEach((v, n) => (b[n] -= v))
  }
  return b
}
function debts() {
  const b = ledger(),
    d = []
  b.forEach((v, i) => {
    for (let j = 0; j < b.length && b[i] < 0; j++)
      if (b[j] > 0) {
        let n = Math.min(b[j], -b[i])
        d.push({ i, j, n })
        b[i] += n
        b[j] -= n
      }
  })
  return d
}
function moneyView() {
  let b = ledger(),
    n = b[h.user]
  return (
    title(tr('money'), addbtn('exp')) +
    `<div class="columns"><div class="gap">${box(`<div class="inline">${icon('money')}${tr('net')}</div><div class="metric">${net(n)}</div><p>${n === 0 ? tr('equal') : tr(n > 0 ? 'plus' : 'owe')}</p><div class="spread sectionspace"><span>${tr('spent')}</span><b>${amount(monthly())}</b></div>`, 'tint')}
 ${box(
   `<h2>${tr('records')}</h2>` +
     (h.expenses
       .slice()
       .sort((a, b) => b.date.localeCompare(a.date))
       .map((e) =>
         detail(
           'exp:' + e.id,
           pic(e.payer),
           txt(e),
           person(e.payer) +
             ' · ' +
             fmt(e.date) +
             '<br>' +
             tr('mineShare') +
             ' · ' +
             amount(share(e)[h.user]),
           `<span class="amt">${amount(e.amount)}</span>${chev}`,
         ),
       )
       .join('') || empty()),
 )}</div>
 <div class="gap">${box(
   `<h2>${tr('settle')}</h2>` +
     (debts()
       .map(
         (d) =>
           `<div class="line"><div class="inline grow" style="flex-wrap:wrap">${person(d.i)} ${icon('arrow', 17)} ${person(d.j)}</div><b class="amt">${amount(d.n)}</b></div>`,
       )
       .join('') || empty(tr('equal'))) +
     `<p class="hint sectionspace">${tr('notpay')}</p>`,
 )}
 ${box(`<h2>${tr('balanceBy')}</h2>` + b.map((v, i) => `<div class="line">${pic(i)}<div class="grow">${person(i)}</div><b class="amt ${v < 0 ? 'neg' : 'pos'}">${net(v)}</b></div>`).join(''))}</div></div>`
  )
}
const price = (required) =>
  `<label>${tr(required ? 'total' : 'price')}<input name="amount" inputmode="numeric" type="number" min="1" step="1" max="999999999" ${required ? 'required' : ''} placeholder="0"></label>`
function expModal(id) {
  let a = h.expenses.find((e) => e.id === id)
  modal(
    tr(a ? 'edexp' : 'newexp'),
    nameField('title', nameOf(a)) +
      price(true) +
      selectPeople('payer', 'payer', a?.payer ?? h.user) +
      fieldDate(a?.date) +
      `<fieldset><legend>${tr('share')}</legend>${h.members.map((_, i) => `<label class="fieldcheck"><input name="people" type="checkbox" value="${i}" ${!a || a.people.includes(i) ? 'checked' : ''}>${person(i)}<span class="grow"></span><b class="part" data-i="${i}"></b></label>`).join('')}</fieldset><p class="hint">${tr('tip')}</p>` +
      (a ? deleteBtn('expenses', id) : ''),
    (d, f) => {
      const people = f.getAll('people').map(Number)
      if (!d.title) return tr('invalidName')
      if (!people.length) return tr('part')
      if (!Number.isInteger(+d.amount) || +d.amount < 1) return tr('bad')
      if (remote)
        return syncWrite('/expenses' + (a ? '/' + a.id : ''), a ? 'PATCH' : 'POST', {
          title: d.title,
          amount: +d.amount,
          payerId: h.ids[+d.payer],
          date: d.date,
          people: people.map((i) => h.ids[i]),
        })
      change(() => {
        let e = a || { id: h.next++ }
        rename(e, d.title)
        Object.assign(e, { amount: +d.amount, payer: +d.payer, date: d.date, people })
        if (!a) h.expenses.unshift(e)
      })
    },
  )
  let form = $('#dialogForm')
  if (a) form.elements.amount.value = a.amount
  const calc = () => {
    let people = new FormData(form).getAll('people').map(Number),
      n = Number(form.elements.amount.value)
    let v = people.length && Number.isInteger(n) && n > 0 ? share({ people, amount: n }) : null
    $$('.part').forEach((el, i) => (el.textContent = v && people.includes(i) ? amount(v[i]) : ''))
  }
  form.oninput = calc
  calc()
}
