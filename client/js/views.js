'use strict'
const txt = (o) => esc(o.title || tr(o.icon || 'other'))
const person = (n, home = h) => esc(home.members[n] || tr(['me', 'as', 'be'][n] || 'me'))
const homeName = (home) => esc(home.title || tr('our'))
const amount = (n) => Math.abs(n).toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + ' ₸'
const net = (n) => (n < 0 ? '−' : n > 0 ? '+' : '') + amount(n)
const chev = `<span class="chev">${icon('right', 17)}</span>`
const pic = (i, c = '') =>
  `<span class="avatar a${i % 4} ${c}">${esc(Array.from(h.members[i] || person(i))[0].toUpperCase())}</span>`
const btn = (a, s, c = '', extras = '') =>
  `<button type="button" data-act="${a}" class="${c}" ${extras}>${s}</button>`
const round = (a, k, label, on = false) =>
  btn(a, icon(k, 22), 'icon' + (on ? ' on' : ''), `aria-label="${tr(label)}" title="${tr(label)}"`)
const title = (s, action = '', sub = '') =>
  `<div class="title spread"><div><h1>${s}</h1>${sub ? `<div class="date">${sub}</div>` : ''}</div>${action}</div>`
const addbtn = (a) => btn(a, icon('plus', 19) + tr('add'), 'primary')
const box = (s, c = '') => `<div class="panel ${c}">${s}</div>`
const header = (s, a = '') => `<div class="paneltitle spread"><h2>${s}</h2>${a}</div>`
const detail = (a, visual, s, d, other = chev) =>
  btn(
    a,
    `${visual}<span class="grow"><b>${s}</b>${d ? `<small>${d}</small>` : ''}</span>${other}`,
    'rowbtn',
  )
const empty = (s = tr('no')) => `<div class="empty">${s}</div>`
function localDate(d, long) {
  const m = d.getMonth(),
    dow = d.getDay()
  const mo = [
    'қаңтар ақпан наурыз сәуір мамыр маусым шілде тамыз қыркүйек қазан қараша желтоқсан',
    'января февраля марта апреля мая июня июля августа сентября октября ноября декабря',
    'January February March April May June July August September October November December',
  ][db.lang].split(' ')[m]
  const wd = [
    'Жексенбі Дүйсенбі Сейсенбі Сәрсенбі Бейсенбі Жұма Сенбі',
    'Воскресенье Понедельник Вторник Среда Четверг Пятница Суббота',
    'Sunday Monday Tuesday Wednesday Thursday Friday Saturday',
  ][db.lang].split(' ')[dow]
  return (long ? wd + ', ' : '') + d.getDate() + ' ' + mo
}
const fmt = (date, rel = true) =>
  rel && date === day()
    ? tr('today')
    : rel && date === day(1)
      ? tr('tomorrow')
      : localDate(new Date(date + 'T12:00:00'), false)
const due = (o) => (o.date < day() ? tr('late') + ' · ' : '') + fmt(o.date)
const nav = () =>
  `<nav class="navs">${['main', 'chores', 'money', 'shop', 'house'].map((k) => btn('go:' + k, icon(k === 'house' ? 'users' : k, 19) + tr(k), tab === k ? 'sel' : '', tab === k ? 'aria-current="page"' : '')).join('')}</nav>`
function closePop() {
  if (!$('#popup').firstChild) return
  $('#popup').innerHTML = ''
  popCb = null
  $('#app').inert = false
  document.body.style.overflow = ''
  if (popFocus?.isConnected) popFocus.focus({ preventScroll: true })
  winter.attach()
}
function modal(heading, body, submit = null, submitName = 'save') {
  if (!$('#popup').firstChild) popFocus = document.activeElement
  popCb = submit
  $('#app').inert = true
  document.body.style.overflow = 'hidden'
  $('#popup').innerHTML =
    `<div class="overlay"><section class="sheet" role="dialog" aria-labelledby="modalhead" aria-modal="true"><div class="spread"><h2 id="modalhead">${heading}</h2>${round('close', 'x', 'close')}</div>${submit ? `<form id="dialogForm" class="gap">${body}<p id="err" class="error" role="alert"></p><button class="primary fill" type="submit">${tr(submitName)}</button></form>` : `<div class="gap">${body}</div>`}</section></div>`
  $('.sheet .icon').focus({ preventScroll: true })
  winter.attach()
}
function toast(msg, undo = false) {
  if (!undo) undoState = null
  clearTimeout(delay)
  $('#toast').innerHTML = msg + (undo ? btn('undo', tr('undo')) : '')
  delay = setTimeout(
    () => {
      $('#toast').innerHTML = ''
      undoState = null
    },
    undo ? 6200 : 3300,
  )
}
const nameField = (key = 'title', val = '', max = 52) =>
  `<label>${tr(key)}<input required name="title" maxlength="${max}" value="${esc(val)}" autocomplete="off"></label>`
const fieldDate = (val = day()) =>
  `<label>${tr('date')}<input name="date" type="date" required value="${val}"></label>`
const selectPeople = (label, name, who) =>
  `<label>${tr(label)}<select name="${name}">${h.members.map((_, i) => `<option value="${i}" ${who === i ? 'selected' : ''}>${person(i)}</option>`).join('')}</select></label>`
const deleteBtn = (k, id) => btn('del:' + k + ':' + id, icon('trash', 17) + tr('del'), 'danger slim')
function nameOf(a) {
  return a ? a.title || tr(a.icon) : ''
}
function change(fn, out = 'saved', canUndo = true) {
  const before = JSON.stringify(db)
  fn()
  undoState = canUndo ? before : null
  closePop()
  save()
  render()
  toast(tr(out), canUndo)
}
function rename(a, s) {
  if (!a.title && a.icon && tr(a.icon) === s) return
  a.title = s
}
