'use strict'
const artFiles = {
  entry: 'assets/entry.png',
  winter: 'assets/winter.png',
  cook: 'assets/tasks/cook.png',
  gallery: 'assets/tasks/gallery.png',
}
const remote = document.documentElement.dataset.source === 'api'
const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s)),
  key = 'uyde-ui-1' + (remote ? '-api' : '')
const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '&': '&amp;' })[c],
  )
function day(add = 0, base = null) {
  let d = base ? new Date(base + 'T12:00:00') : new Date()
  d.setDate(d.getDate() + add)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
function init() {
  return {
    lang: 0,
    hue: 'green',
    winter: false,
    lights: true,
    move: true,
    motion: 'auto',
    amount: 62,
    large: false,
    signedIn: false,
    ornaments: true,
    active: 0,
    homes: [
      {
        title: '',
        code: 'UYD247',
        members: ['', '', ''],
        user: 0,
        next: 5,
        tasks: [
          ['cook', 1, 0, 1],
          ['dish', 0, 0, 1],
          ['clean', 2, 1, 7],
          ['trash', 1, 1, 2],
        ].map(([icon, owner, d, period], i) => ({
          icon,
          iconKey: icon,
          owner,
          period,
          date: day(d),
          id: i + 1,
        })),
        history: [
          ['dish', 0],
          ['trash', 1],
          ['clean', 2],
          ['cook', 0],
          ['trash', 2],
          ['dish', 1],
          ['cook', 2],
          ['clean', 0],
          ['cook', 1],
          ['dish', 0],
        ].map(([icon, owner], i) => ({ icon, owner, date: day(-1 - i) })),
        expenses: [{ id: 1, icon: 'groc', amount: 9000, payer: 0, people: [0, 1, 2], date: day() }],
        items: ['milk', 'bread', 'eggs', 'apple'].map((icon, i) => ({
          icon,
          id: i + 1,
          claim: null,
          done: false,
        })),
      },
    ],
  }
}
let db,
  canSave = true
try {
  db = JSON.parse(localStorage.getItem(key))
} catch {}
if (!db?.homes?.length) db = init()
// Older builds stored the OS animation preference as if it was a user choice.
if (!db.motion) {
  db.motion = 'auto'
  db.move = true
  if (!db.amount) db.amount = 62
}
let h = db.homes[db.active],
  tab = db.signedIn ? 'main' : 'entry',
  filter = 'all',
  search = '',
  undoState = null,
  delay,
  popCb,
  popFocus
const save = () => {
  try {
    localStorage.setItem(
      key,
      JSON.stringify(remote ? { ...db, homes: init().homes, active: 0, signedIn: false } : db),
    )
    canSave = true
  } catch {
    canSave = false
  }
}
