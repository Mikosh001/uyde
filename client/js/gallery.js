'use strict'
// Positions in the four-column, three-row transparent illustration sheet.
const artKeys = [
  'cook',
  'dish',
  'clean',
  'trash',
  'wash',
  'vacuum',
  'mop',
  'basket',
  'plant',
  'iron',
  'bed',
  'other',
]
const suggestions = [
  ['dish', /ыдыс|табақ|посуд|тарел|dish|plate/],
  ['wash', /кір жу|кірді|стир|бель[ёяе]|laundry|clothes/],
  ['vacuum', /шаң|пылесос|vacuum/],
  ['mop', /еден|полы|мыть пол|помыть пол|мытьё пола|mop|floor/],
  ['trash', /қоқыс|мусор|отход|trash|bin |garbage|rubbish/],
  ['basket', /дүкен|азық|магазин|покуп|продукт|shop|grocer/],
  ['plant', /өсімдік|гүл|суар|цвет|полив|полить|plant|flower/],
  ['iron', /үтік|глад|глаж|iron/],
  ['bed', /төсек|постел|кроват|bed/],
  [
    'cook',
    /тамақ|ас әзір|ас дайын|таңғы ас|түскі ас|кешкі ас|готов|завтрак|обед|ужин|cook|dinner|lunch|breakfast|meal/,
  ],
  ['clean', /жина|сыпы|тазала|убор|убрат|подмес|clean|sweep/],
]
function suggest(title) {
  return suggestions.find(([, pattern]) => pattern.test(title.toLowerCase()))?.[0] || 'other'
}
function taskIcon(o) {
  let name = o.iconKey || o.icon
  if (!artKeys.includes(name)) name = 'other'
  if (name === 'cook')
    return `<span class="taskArt"><img src="${artFiles.cook}" alt="" draggable="false"></span>`
  const i = artKeys.indexOf(name)
  return `<span class="taskArt"><img data-sheet src="${artFiles.gallery}" alt="" draggable="false" style="--col:${i % 4};--row:${Math.floor(i / 4)}"></span>`
}
document.addEventListener(
  'error',
  (e) => {
    if (e.target.closest?.('.taskArt')) e.target.parentElement.innerHTML = icon('house', 32)
  },
  true,
)

function taskModal(id) {
  const a = h.tasks.find((x) => x.id === id)
  let selected = a?.iconKey || a?.icon || 'other'
  let manual = Boolean(a),
    preset = false
  const gallery = `<details class="picker" open>
  <summary><span class="currentArt">${taskIcon({ iconKey: selected })}</span>${tr('photo')}${icon('down', 17)}</summary>
  <div class="artGrid">${artKeys.map((name) => btn('art:' + name, taskIcon({ iconKey: name }) + `<span>${tr(name)}</span>`, 'choice', `aria-pressed="${name === selected}"`)).join('')}</div>
  ${btn('autoArt', icon('repeat', 15) + tr('auto'), 'text match')}
 </details>`
  const fields =
    selectPeople('who', 'owner', a?.owner ?? h.user) +
    `<div class="pair">${fieldDate(a?.date)}<label>${tr('every')}<select name="period">${[0, 1, 2, 7].map((n) => `<option value="${n}" ${(a?.period ?? 1) === n ? 'selected' : ''}>${periodName(n)}</option>`).join('')}</select></label></div>`
  modal(
    tr(a ? 'editask' : 'newtask'),
    nameField('title', nameOf(a)) + gallery + fields + (a ? deleteBtn('tasks', id) : ''),
    (d) => {
      if (!d.title) return tr('invalidName')
      if (remote)
        return syncWrite('/chores' + (a ? '/' + a.id : ''), a ? 'PATCH' : 'POST', {
          title: d.title,
          assigneeId: h.ids[+d.owner],
          date: d.date,
          period: +d.period,
          iconKey: selected,
        })
      change(() => {
        const item = a || { id: h.next++ }
        if (preset && d.title === tr(selected)) {
          item.icon = selected
          delete item.title
        } else rename(item, d.title)
        Object.assign(item, { owner: +d.owner, date: d.date, period: +d.period, iconKey: selected })
        if (!a) h.tasks.push(item)
        filter = 'all'
        search = ''
      })
    },
  )
  const input = $('#dialogForm [name=title]')
  function redraw() {
    $('.currentArt').innerHTML = taskIcon({ iconKey: selected })
    $$('.choice').forEach((b) => b.setAttribute('aria-pressed', b.dataset.act === 'art:' + selected))
    $('.match').classList.toggle('matched', !manual)
  }
  $('.picker').onclick = (e) => {
    const act = e.target.closest('button')?.dataset.act
    if (!act) return
    manual = act !== 'autoArt'
    selected = manual ? act.split(':')[1] : suggest(input.value)
    if (manual && (preset || !input.value.trim())) {
      preset = selected !== 'other'
      input.value = preset ? tr(selected) : ''
    }
    redraw()
  }
  input.oninput = () => {
    preset = false
    if (!manual) {
      selected = suggest(input.value)
      redraw()
    }
  }
  redraw()
}
