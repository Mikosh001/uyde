'use strict'
// Only airborne particles use viewport coordinates. Every bank is painted on its own control.
const winter = (() => {
  const sky = $('#snow'),
    ctx = sky.getContext('2d')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  function updateMode() {
    const limited = motion.matches || navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4
    document.documentElement.dataset.motion =
      db.motion === 'auto' ? (limited ? 'light' : 'full') : db.motion
  }
  const light = () => document.documentElement.dataset.motion === 'light'
  const reduced = () => document.documentElement.dataset.motion !== 'full'
  let lastMeasure = 0,
    surfaces = []
  const banks = new Map(),
    visible = new Set()
  let targets = [],
    flakes = [],
    crumbs = [],
    frameId = 0,
    last = 0,
    lastPaint = 0,
    dirty = true
  let gesture = null,
    skip = null,
    clearedAt = 0
  const active = () => db.winter && db.amount > 0
  const canAnimate = () => active() && db.motion !== 'off' && !document.hidden
  const falling = () => canAnimate() && db.move
  const dpr = () => Math.min(devicePixelRatio || 1, light() ? 1.25 : 2)
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
  const rand = (a, b) => a + Math.random() * (b - a)

  function resize() {
    const scale = Math.min(dpr(), Math.sqrt(3200000 / (innerWidth * innerHeight)))
    if (sky.width === Math.round(innerWidth * scale) && sky.height === Math.round(innerHeight * scale))
      return
    sky.width = Math.round(innerWidth * scale)
    sky.height = Math.round(innerHeight * scale)
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
  }
  function makeBank(key) {
    if (banks.has(key)) return banks.get(key)
    const height = new Float32Array(96)
    const start = clearedAt ? clamp((performance.now() - clearedAt) / 60000, 0, 0.72) : 0.72
    for (let i = 0; i < height.length; i++) height[i] = start * rand(0.85, 1.03)
    const bank = { height, seed: Math.floor(Math.random() * 65535), dirty: true }
    banks.set(key, bank)
    if (banks.size > 500) banks.delete(banks.keys().next().value)
    return bank
  }
  function paint(o) {
    const w = o.el.clientWidth
    if (!w) return
    if (!o.bank.dirty && o.paintedWidth === w && o.intensity === db.amount && o.ratio === dpr()) return
    o.paintedWidth = w
    o.intensity = db.amount
    o.ratio = dpr()
    const cn = o.cn,
      scale = dpr()
    if (cn.width !== Math.round(w * scale) || cn.height !== Math.round(25 * scale)) {
      cn.width = Math.round(w * scale)
      cn.height = Math.round(25 * scale)
    }
    const g = cn.getContext('2d'),
      rng = seeded(o.bank.seed)
    g.setTransform(scale, 0, 0, scale, 0, 0)
    g.clearRect(0, 0, w, 25)
    const inset = Math.min(w * 0.12, w < 70 ? 5 : 10),
      span = w - inset * 2
    const max = (o.small ? 6 : 13) * (0.4 + 0.006 * db.amount)
    const surface = [],
      floor = [],
      base = 20
    const gradient = g.createLinearGradient(0, base - max, 0, base + 3)
    gradient.addColorStop(0, '#fff')
    gradient.addColorStop(0.6, '#fafdff')
    gradient.addColorStop(0.88, '#deecfa')
    gradient.addColorStop(1, '#aac7df')
    const H = o.bank.height
    for (let x = 0; x <= Math.ceil(span); x++) {
      const t = x / span,
        p = t * (H.length - 1),
        i = clamp(Math.floor(p), 0, H.length - 1)
      const v = H[i] + ((H[i + 1] ?? H[i]) - H[i]) * (p - i)
      const edge = Math.sqrt(clamp(Math.min(x, span - x) / Math.min(10, w * 0.15), 0, 1))
      const depth =
        v *
        edge *
        (0.93 + 0.09 * Math.sin(0.12 * x + o.bank.seed) + 0.06 * Math.sin(0.38 * x) + 0.08 * rng())
      surface.push(base - depth * max)
      floor.push(base + depth * (2.2 + Math.sin(0.54 * x) + rng() * 1.4))
    }
    g.fillStyle = gradient
    g.beginPath()
    surface.forEach((y, x) => g.lineTo(x + inset, y))
    for (let x = floor.length - 1; x >= 0; x--) g.lineTo(x + inset, floor[x])
    g.closePath()
    g.shadowColor = 'rgba(47,87,124,.35)'
    g.shadowBlur = 2 * scale
    g.shadowOffsetY = 1.4 * scale
    g.fill()
    g.shadowColor = 'transparent'
    for (let x = 1; x < span; x += 1 + rng() * 3) {
      const i = Math.floor(x),
        depth = floor[i] - surface[i]
      if (depth < 1) continue
      g.fillStyle = rng() < 0.7 ? '#fff' : '#e8f4ff'
      g.beginPath()
      g.arc(x + inset, surface[i] + 0.9, Math.min(depth / 2, 0.45 + rng() * 1.55), 0, 7)
      g.fill()
      if (rng() < 0.38) {
        g.fillStyle = '#a6c7df73'
        g.beginPath()
        g.arc(x + inset, floor[i] - 0.8, 0.3 + rng(), 0, 7)
        g.fill()
      }
    }
    o.bank.dirty = false
  }
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const o = entry.target.snowTarget
      if (!o) continue
      if (entry.isIntersecting) {
        visible.add(o)
        paint(o)
      } else visible.delete(o)
    }
    dirty = true
  })
  const sizes = new ResizeObserver((entries) => {
    for (const e of entries)
      if (e.target.snowTarget && visible.has(e.target.snowTarget)) paint(e.target.snowTarget)
    dirty = true
  })
  function attach() {
    garland()
    const enabled = active()
    const nodes = enabled
      ? $$('#app button, #app .hero, #popup button').filter((e) => e.offsetWidth && e.offsetHeight)
      : []
    const keep = new Set(nodes)
    for (const o of targets)
      if (!keep.has(o.el)) {
        observer.unobserve(o.el)
        sizes.unobserve(o.el)
        visible.delete(o)
        o.cn.remove()
        o.el.classList.remove('snowy')
        delete o.el.snowTarget
      }
    targets = nodes.map((el, i) => {
      if (el.snowTarget) {
        if (visible.has(el.snowTarget)) paint(el.snowTarget)
        return el.snowTarget
      }
      const id = el.dataset.act || el.querySelector('[data-act]')?.dataset.act || el.type || i
      const key = [
        h?.code,
        el.closest('.head') ? 'head' : el.closest('.navs') ? 'nav' : el.closest('.sheet') ? 'sheet' : tab,
        el.className
          .split(' ')
          .filter((name) => !['on', 'sel'].includes(name))
          .join(' '),
        id,
      ].join(':')
      const cn = document.createElement('canvas')
      cn.className = 'snowCap'
      cn.setAttribute('aria-hidden', 'true')
      const o = {
        el,
        cn,
        bank: makeBank(key),
        small:
          el.matches(
            '.text,.icon,.langBtn,.brand,.choice,.rowbtn,.tick,.navs button,.tabs button,.swatch,.match',
          ) || el.clientHeight < 46,
      }
      el.snowTarget = o
      el.classList.add('snowy')
      el.append(cn)
      observer.observe(el)
      sizes.observe(el)
      return o
    })
    dirty = true
    if (enabled && canAnimate()) resize()
    if (!falling()) {
      cancelAnimationFrame(frameId)
      frameId = 0
      flakes = []
      crumbs = []
      last = 0
      ctx.clearRect(0, 0, innerWidth, innerHeight)
    } else start()
  }
  // Pre-render ice grains once. A frame then consists mostly of small image blits.
  function grain(crystal) {
    const c = document.createElement('canvas')
    c.width = c.height = 48
    const g = c.getContext('2d')
    g.translate(24, 24)
    const light = g.createRadialGradient(-4, -5, 2, 0, 1, 18)
    light.addColorStop(0, 'white')
    light.addColorStop(0.62, '#fcffff')
    light.addColorStop(0.84, '#dfedfc')
    light.addColorStop(1, '#98b6d4')
    g.fillStyle = light
    g.strokeStyle = '#eaf6ff'
    g.lineCap = 'round'
    g.shadowBlur = 4
    g.shadowOffsetY = 2
    g.shadowColor = '#446c9990'
    if (crystal) {
      g.lineWidth = 4
      g.beginPath()
      for (let i = 0; i < 6; i++) {
        g.rotate(Math.PI / 3)
        g.moveTo(0, 0)
        g.lineTo(0, -19)
        g.moveTo(-5, -13)
        g.lineTo(0, -9)
        g.lineTo(5, -13)
      }
      g.stroke()
      g.fillStyle = 'white'
      g.beginPath()
      g.arc(0, 0, 6, 0, 7)
      g.fill()
    } else {
      g.beginPath()
      g.arc(0, 0, 16, 0, 7)
      g.fill()
    }
    return c
  }
  const grains = [grain(false), grain(true)]
  function stamp(x, y, r, ice = false, angle = 0) {
    const size = r * 1.48
    if (ice) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(angle)
      x = 0
      y = 0
    }
    ctx.drawImage(grains[ice ? 1 : 0], x - size, y - size, 2 * size, 2 * size)
    if (ice) ctx.restore()
  }
  function spawn(initial) {
    const d = Math.random()
    return {
      x: rand(0, innerWidth),
      y: initial ? rand(0, innerHeight) : rand(-15, -6),
      r: 1.15 + 3.3 * d * d,
      speed: (30 + 54 * d) * (light() ? 0.68 : 1),
      phase: rand(0, Math.PI * 2),
      back: d < 0.42,
      ice: d > 0.91,
    }
  }
  // Both the brush direction and its measured velocity affect takeoff.
  function scatter(x, y, velocity, n, source, clearing = false) {
    if (!canAnimate()) return
    const bound = light() ? 90 : 190
    const speed = Math.min(Math.abs(velocity), 1300)
    for (let k = 0; k < n && crumbs.length < bound; k++) {
      const powder = Math.random() < 0.63
      crumbs.push({
        x: x + rand(-7, 7),
        y: y + rand(-5, 0),
        source,
        clearing,
        vx: clamp(velocity, -1150, 1150) * rand(0.14, 0.48) + rand(-68, 68),
        vy: -rand(60, 155) - speed * rand(0.025, 0.13),
        r: powder ? rand(0.85, 2.25) : rand(2.5, 4.9),
        powder,
        age: 0,
        life: powder ? rand(0.68, 1.05) : rand(1, 1.65),
        bounced: false,
      })
    }
    start()
  }
  function contact(x, y, previous, source) {
    for (const o of surfaces) {
      const r = o.rect
      if (o === source || x < r.left + 3 || x > r.right - 3 || previous > r.top || y < r.top) continue
      return o
    }
  }
  function deposit(o, x, mass) {
    const H = o.bank.height
    const bin = clamp(Math.round(((x - o.rect.left) / o.rect.width) * (H.length - 1)), 0, H.length - 1)
    for (let k = Math.max(0, bin - 4); k <= Math.min(H.length - 1, bin + 4); k++) {
      if (H[k] < 1) {
        H[k] = Math.min(1, H[k] + mass * (5 - Math.abs(bin - k)) * 0.2)
        o.bank.dirty = true
      }
    }
  }
  function powderFrame(dt) {
    for (let i = crumbs.length - 1; i >= 0; i--) {
      const p = crumbs[i],
        old = p.y
      p.age += dt
      p.vx *= Math.exp(-(p.powder ? 2.5 : 0.92) * dt)
      p.vy += (p.powder ? 510 : 860) * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      const hit = !p.clearing && !p.bounced && p.vy > 0 && contact(p.x, p.y, old, p.source)
      if (hit) {
        deposit(hit, p.x, 0.055 * p.r)
        if (!falling()) paint(hit)
        p.vy *= -0.26
        p.vx *= 0.48
        p.y = hit.rect.top - 3
        p.bounced = true
        p.life = Math.min(p.life, p.age + 0.24)
      }
      if (p.age >= p.life || p.y > innerHeight + 10 || p.x < -10 || p.x > innerWidth + 10) {
        crumbs[i] = crumbs[crumbs.length - 1]
        crumbs.pop()
        continue
      }
      ctx.globalAlpha = Math.min(1, (p.life - p.age) * 4)
      stamp(p.x, p.y, p.r)
      if (!p.powder) {
        stamp(p.x + p.r * 0.66, p.y - 1, p.r * 0.58)
        stamp(p.x - p.r * 0.55, p.y + 1, p.r * 0.65)
      }
    }
    ctx.globalAlpha = 1
  }
  function start() {
    if (!frameId && canAnimate() && (falling() || crumbs.length)) frameId = requestAnimationFrame(frame)
  }
  function frame(t) {
    frameId = 0
    if (!canAnimate()) return
    const gap = light() ? 46 : 30
    if (last && t - last < gap) {
      start()
      return
    }
    const dt = last ? Math.min(0.095, (t - last) / 1000) : gap / 1000
    last = t
    const w = innerWidth,
      h = innerHeight
    ctx.clearRect(0, 0, w, h)
    if (dirty || t - lastMeasure > 450) {
      const modalOpen = !!$('#popup').firstChild
      surfaces = []
      for (const o of visible) {
        if (modalOpen && !o.el.closest('.sheet')) continue
        o.rect = o.el.getBoundingClientRect()
        if (o.rect.width && o.rect.top >= 0 && o.rect.top < h) surfaces.push(o)
      }
      dirty = false
      lastMeasure = t
    }
    if (falling()) {
      const desired = Math.round(
        Math.min(light() ? 132 : 268, ((67 + (w * h) / 6150) * (light() ? 0.64 : 1) * db.amount) / 70),
      )
      while (flakes.length < desired) flakes.push(spawn(true))
      flakes.length = desired
      const wind = (light() ? 6 : 14) * Math.sin(t * 0.00055)
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i],
          old = f.y
        f.y += dt * f.speed
        f.x += dt * (wind + 12 * Math.sin(t * 0.001 + f.phase))
        if (f.x > w + 6) f.x = -5
        if (f.x < -6) f.x = w + 5
        const hit = !f.back && contact(f.x, f.y, old)
        if (hit) deposit(hit, f.x, 0.13)
        if (hit || f.y > h + 5) {
          flakes[i] = spawn(false)
          continue
        }
        ctx.globalAlpha = f.back ? 0.66 : 0.93
        stamp(f.x, f.y, f.r, f.ice, f.phase + t * 0.00032)
      }
      ctx.globalAlpha = 1
      if (t - lastPaint > (light() ? 460 : 290)) {
        const grow = (((0.022 * Math.min(600, t - lastPaint)) / 1000) * db.amount) / 60
        for (const o of surfaces) {
          const H = o.bank.height
          for (let i = 0; i < H.length; i++)
            if (H[i] < 1) {
              H[i] = Math.min(1, H[i] + grow)
              o.bank.dirty = true
            }
          if (o.bank.dirty) paint(o)
        }
        lastPaint = t
      }
    }
    if (crumbs.length) powderFrame(dt)
    start()
    if (!frameId) {
      last = 0
      ctx.clearRect(0, 0, w, h)
    }
  }
  function clear() {
    clearedAt = performance.now()
    crumbs = []
    for (const o of visible) {
      const r = o.el.getBoundingClientRect()
      if (r.top < 0 || r.top > innerHeight || !o.bank.height.some((n) => n > 0.05)) continue
      for (let x = 8; x < r.width; x += Math.max(18, r.width / 7)) {
        scatter(r.left + x, r.top, rand(-330, 330), 2, o, true)
      }
    }
    banks.forEach((bank) => {
      bank.height.fill(0)
      bank.dirty = true
    })
    visible.forEach(paint)
  }

  // Capture a horizontal brush stroke only. Normal taps and vertical pan stay native.
  document.addEventListener('pointerdown', (e) => {
    skip = null
    if (!active() || e.button !== 0 || !e.isPrimary) return
    const el = e.target.closest('.snowy'),
      o = el?.snowTarget
    if (!o) return
    const r = el.getBoundingClientRect()
    if (e.clientY > r.top + (el.matches('button') ? Math.min(45, r.height) : 15)) return
    gesture = {
      id: e.pointerId,
      o,
      x: e.clientX,
      y: e.clientY,
      last: e.clientX,
      time: e.timeStamp,
      speed: 0,
      moved: false,
    }
  })
  document.addEventListener('pointermove', (e) => {
    const a = gesture
    if (!a || a.id !== e.pointerId) return
    const dx = e.clientX - a.x,
      dy = e.clientY - a.y
    if (!a.moved) {
      if (Math.abs(dy) > 7 && Math.abs(dy) > Math.abs(dx)) {
        gesture = null
        return
      }
      if (Math.abs(dx) < 8) return
      a.moved = true
      a.o.el.setPointerCapture(e.pointerId)
    }
    const r = a.o.el.getBoundingClientRect(),
      dir = Math.sign(e.clientX - a.last)
    if (!dir || !r.width) return
    const velocity = ((e.clientX - a.last) * 1000) / Math.max(6, e.timeStamp - a.time)
    a.speed = Math.sign(a.speed) === dir ? a.speed * 0.38 + velocity * 0.62 : velocity
    a.time = e.timeStamp
    const H = a.o.bank.height
    const from = Math.min(a.last, e.clientX) - 19,
      to = Math.max(a.last, e.clientX) + 19
    let mass = 0
    for (let k = 0; k < H.length; k++) {
      const x = r.left + (r.width * k) / (H.length - 1)
      if (x >= from && x <= to) {
        mass += H[k]
        H[k] = 0
      }
    }
    const tip = Math.round((((dir > 0 ? to : from) - r.left) / r.width) * (H.length - 1))
    for (let j = 1; j <= 5; j++) {
      const k = tip + dir * j
      if (k >= 0 && k < H.length) H[k] = Math.min(1.28, H[k] + mass * 0.055)
    }
    if (mass > 0.04) {
      const span = Math.min(Math.abs(e.clientX - a.last), r.width)
      const bursts = Math.max(1, Math.ceil(span / 20))
      const speed = dir * clamp(Math.abs(a.speed), 110, 1180)
      for (let k = 0; k < bursts; k++) {
        const x = a.last + ((e.clientX - a.last) * (k + 0.6)) / bursts
        scatter(clamp(x, r.left, r.right), r.top - 1, speed, Math.ceil(Math.min(7, 1 + mass / bursts)), a.o)
      }
    }
    a.o.bank.dirty = true
    a.last = e.clientX
    if (!a.o.pending)
      a.o.pending = requestAnimationFrame(() => {
        a.o.pending = 0
        if (a.o.el.isConnected) paint(a.o)
      })
  })
  function finish(e) {
    if (!gesture || e.pointerId !== gesture.id) return
    if (gesture.moved) skip = { el: gesture.o.el, until: performance.now() + 500 }
    gesture = null
  }
  document.addEventListener('pointerup', finish)
  document.addEventListener('pointercancel', finish)
  document.addEventListener(
    'click',
    (e) => {
      if (skip && e.detail && performance.now() < skip.until && skip.el.contains(e.target)) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
      skip = null
    },
    true,
  )
  document.addEventListener(
    'scroll',
    () => {
      dirty = true
    },
    { passive: true, capture: true },
  )
  window.addEventListener('resize', () => {
    if (db.winter) attach()
  })
  document.addEventListener('visibilitychange', () => {
    document.documentElement.classList.toggle('paused', document.hidden)
    if (document.hidden) {
      cancelAnimationFrame(frameId)
      frameId = 0
      last = 0
      gesture = null
    } else attach()
  })
  motion.addEventListener('change', () => {
    updateMode()
    attach()
  })
  return { attach, clear, reduced, updateMode }
})()
