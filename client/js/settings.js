'use strict'
let prevTab = 'main'
function settingsView() {
  const toggle = (k, on = db[k]) =>
    btn(
      'opt:' + k,
      `<span class="grow"><b>${tr(k)}</b></span><span class="toggle ${on ? 'yes' : ''}"><i></i></span>`,
      'rowbtn',
      `role="switch" aria-checked="${on}"`,
    )
  const animations = `<label class="motionChoice">${tr('animations')}<select id="motion">${['auto', 'light', 'full', 'off'].map((mode) => `<option value="${mode}" ${db.motion === mode ? 'selected' : ''}>${tr(mode + 'Motion')}</option>`).join('')}</select></label><p class="hint">${tr({ off: 'staticHint', light: 'lightHint', full: 'fullHint', auto: 'motionHint' }[db.motion])}</p>`
  return (
    title(tr('settings'), btn('go:' + prevTab, icon('left', 17) + tr('previous'), 'soft')) +
    `<div class="columns"><div class="gap">${box(`<h2>${tr('language')}</h2><div class="tabs">${['Қазақша', 'Русский', 'English'].map((v, i) => btn('lang:' + i, v, db.lang === i ? 'sel' : '', `lang="${['kk', 'ru', 'en'][i]}"`)).join('')}</div>`)}
 ${box(`<h2>${tr('appearance')}</h2><p class="hint">${tr('color')}</p><div class="btns" style="margin:11px 0">${['green', 'blue', 'coral', 'plum'].map((k, i) => btn('hue:' + k, `<i style="background:${['#18543b', '#275474', '#973d25', '#654381'][i]}">${db.hue === k ? icon('check') : ''}</i>`, db.hue === k ? 'swatch sel' : 'swatch', `aria-label="${tr(k)}" aria-pressed="${db.hue === k}"`)).join('')}</div>${toggle('large')}${animations}`)}</div>
 <div class="gap">${box(`<h2 class="inline">${icon('snow')}${tr('holiday')}</h2>${toggle('winter')}${db.winter ? toggle('lights') + toggle('ornaments') + toggle('move', db.motion !== 'off' && db.move && db.amount > 0) + `<label class="sectionspace"><span class="spread">${tr('snow')}<output for="degrees">${db.amount}%</output></span><input type="range" id="degrees" min="5" max="100" value="${db.amount}"></label><p class="hint">${tr('brush')} ${db.motion === 'off' ? tr('staticHint') : ''}</p>` + btn('shake', icon('snow', 17) + tr('fresh'), 'secondary fill slim sectionspace') : ''}`)}
 ${remote ? '' : box(`<p class="hint">${tr(canSave ? 'demo' : 'noStorage')}</p>${btn('reset', tr('reset'), 'danger slim fill sectionspace')}`)}</div></div>`
  )
}
