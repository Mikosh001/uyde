'use strict'
let prevDecor = ''
const decor = document.querySelector('.decor')
function garland() {
  const on = db.winter && (db.lights || db.ornaments),
    token = on ? [window.innerWidth, db.lights, db.ornaments].join() : 'off'
  if (prevDecor === token) return
  prevDecor = token
  if (!on) {
    decor.innerHTML = ''
    return
  }
  const w = innerWidth,
    small = w < 760,
    ht = small ? 46 : 56,
    loops = Math.max(2, Math.round(w / 260)),
    step = w / loops
  let wire = '',
    shine = '',
    balls = '',
    tree = ''
  const gold = ['#ffebac', '#f1a536', '#98500d'],
    red = ['#ffc194', '#c7442f', '#651b13']
  let gradients = ''
  ;[red, gold, ['#cbedd7', '#388167', '#0d4232']].forEach(
    ([a, b, c], i) =>
      (gradients += `<radialGradient id="ball${i}" cx=".32" cy=".26" r=".83"><stop stop-color="${a}"/><stop offset=".44" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`),
  )
  const yAt = (t) => -3 + (small ? 17 : 19) * 4 * t * (1 - t)
  for (let i = 0; i < loops; i++) {
    let left = i * step
    wire += `<path d="M${left} -3q${step / 2} ${small ? 34 : 38} ${step} 0" stroke="#70552c" stroke-width="1.2" fill="none"/>`
    let count = Math.max(6, Math.round(step / 24))
    for (let j = 0; j < count; j++) {
      const t = (j + 0.4) / count,
        x = left + step * t,
        y = yAt(t)
      const phase = ((i * count + j) * 0.39) % 4.8
      shine += `<g transform="translate(${x} ${y}) rotate(${12 * Math.cos(j * 2.13)})">
        <rect x="-1.6" width="3.2" height="5" rx="1" fill="#80663a"/>
        <ellipse cy="7" rx="2.6" ry="3.8" fill="#c49e64"/>
        <g class="lamp" style="--delay:-${phase}s"><circle cy="7" r="19" fill="url(#bloom)"/>
        <ellipse cy="7" rx="2.6" ry="3.8" fill="#fff7cc" stroke="#ffbc46" stroke-width=".85"/>
        <ellipse cy="6.8" rx="1.3" ry="2.7" fill="white"/></g></g>`
    }
    if (i === 0 || i === loops - 1 || (!small && i % 2 === 0)) {
      const base = i === loops - 1 ? 0.73 : 0.27
      for (let k = 0; k < (small ? 1 : 2); k++) {
        const t = base + (k * 17) / step
        const r = small ? 6.7 : k ? 5.7 : 8.5
        const cord = small ? 9 : k ? 6 : 12
        const center = cord + r + 1
        balls += `<g transform="translate(${left + step * t} ${yAt(t)})">
          <g class="bauble" style="--period:${3.1 + ((i * 0.37 + k * 0.68) % 1.8)}s;--delay:-${(i * 1.47 + k * 0.85) % 3}s">
           <path d="M0 0V${cord}" stroke="#99692a" stroke-width="1.1"/>
           <rect x="-2.3" y="${cord - 2}" width="4.6" height="4.5" rx="1" fill="#cf9b49"/>
           <circle cy="${center}" r="${r}" fill="url(#ball${(i + k) % 3})"/>
           <ellipse cx="${-r * 0.33}" cy="${center - r * 0.49}" rx="${r * 0.26}" ry="${r * 0.17}" fill="#fff9da" opacity=".85"/>
          </g></g>`
      }
    }
  }
  const rng = seeded(782)
  for (let right = 0; right < 2; right++) {
    tree += `<g transform="${right ? 'translate(' + w + ' 0) scale(-1 1)' : ''}">`
    for (let j = 0; j < (small ? 3 : 5); j++) {
      let len = (small ? 36 : 67) * (1 - 0.13 * j)
      tree += `<g transform="translate(-5 -4) rotate(${j * 13})"><path d="M0 0 Q${len / 2} 8 ${len} 2" stroke="#4b5135" stroke-width="2.5"/>`
      // Batch needles by pigment so a branch needs only six paths.
      const palette = ['#2b5847', '#507451', '#1f4e3e', '#78926b', '#285338', '#cadbc9']
      const strokes = palette.map(() => '')
      for (let n = 0; n < 85; n++) {
        const u = rng(),
          px = len * u,
          py = 15 * u * (1 - u) + 2 * u
        const dx = 5 + rng() * 9,
          dy = (n % 2 === 0 ? -1 : 1) * (3 + rng() * 11) * (1 - 0.65 * u)
        strokes[Math.floor(rng() * 6)] +=
          `M${px.toFixed(1)} ${py.toFixed(1)}l${dx.toFixed(1)} ${dy.toFixed(1)}`
      }
      tree += strokes
        .map((d, i) => `<path d="${d}" stroke="${palette[i]}" stroke-width=".94" stroke-linecap="round"/>`)
        .join('')
      tree += '</g>'
    }
    tree += '</g>'
  }
  decor.innerHTML = `<svg viewBox="0 0 ${w} ${ht}" xmlns="http://www.w3.org/2000/svg"><defs>${gradients}<radialGradient id="bloom"><stop stop-color="#fff8d1"/><stop offset=".25" stop-color="#ffd36c" stop-opacity=".85"/><stop offset="1" stop-color="#ffa31f" stop-opacity="0"/></radialGradient></defs>${wire + tree + (db.lights ? shine : '') + (db.ornaments ? balls : '')}</svg>`
}
function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
