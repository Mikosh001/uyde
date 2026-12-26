'use strict'
const svg = {
  house: '<path d="M3 10 12 2l9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
  main: '<path d="M3 10 12 2l9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
  chores: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 15l3 3 5-5"/>',
  money:
    '<path d="m19 7-2-4-12 3a3 3 0 0 0-2 3v9a3 3 0 0 0 3 3h14a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1H5"/><path d="M21 12h-5a2 2 0 0 0 0 4h5"/>',
  shop: '<path d="m6 9 4-6m8 6-4-6M2 9h20l-2.5 10a2 2 0 0 1-2 1.5h-11a2 2 0 0 1-2-1.5zM8 13l.7 4M12 13v4m4-4-.7 4"/>',
  users:
    '<circle cx="9" cy="8" r="4"/><path d="M2 21v-2c0-5.7 14-5.7 14 0v2M16 4a4 4 0 0 1 0 8m2 3c3 0 4 2 4 5v1"/>',
  settings:
    '<path d="m9 3 1-1h4l1 3 2 1 2.8-.6 2 3.5L20 11v2l1.8 2.1-2 3.5L17 18l-2 1-1 3h-4l-1-3-2-1-2.8.6-2-3.5L4 13v-2L2.2 8.9l2-3.5L7 6l2-1Z"/><circle cx="12" cy="12" r="3.5"/>',
  snow: Array.from(
    { length: 6 },
    (_, i) => '<path transform="rotate(' + i * 60 + ' 12 12)" d="M12 12V1M9 4l3 3 3-3"/>',
  ).join(''),
  right: '<path d="m9 6 6 6-6 6"/>',
  left: '<path d="m15 6-6 6 6 6"/>',
  arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
  minus: '<path d="M4 12h16"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  edit: '<path d="m5 15 12-12 4 4-12 12-6 2zM14 6l4 4"/>',
  clean: '<path d="m15 11 6-9M4 14q3 5 10 7l3-8-6-4-9 5q1 5 11 8m-4-5 2-2m0 4 2-2"/>',
  dish: '<circle cx="11" cy="13" r="9"/><circle cx="11" cy="13" r="5"/><path d="M19 1v6m-3-3h6"/>',
  trash: '<path d="M3 6h18M5 6l1 15h12l1-15M9 6V3h6v3M10 10v7m4-7v7"/>',
  cook: '<path d="m2 11 2 2m18-2-2 2M4 9h16v8q0 4-4 4H8q-4 0-4-4ZM9 6q2-1 0-4m5 4q2-1 0-4"/>',
  stats: '<path d="M4 20V10m8 10V4m8 16v-7" stroke-width="3.3"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h1"/>',
  search: '<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  repeat: '<path d="M4 10V8q0-3 3-3h12m-3-3 3 3-3 3M20 14v2q0 3-3 3H5m3 3-3-3 3-3"/>',
}
const icon = (k, z = 21) =>
  `<svg aria-hidden="true" width="${z}" height="${z}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${svg[k] || svg.chores}</svg>`
const sym = (k, c = '') => `<span class="symbol ${c}">${icon(k, 24)}</span>`

svg.key = '<circle cx="8" cy="15" r="5"/><path d="m11.5 11.5 9-9M17 6l3 3M14 9l2 2"/>'
svg.globe = '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>'
svg.exit = '<path d="M9 4H4v16h5M10 12h11m-4-4 4 4-4 4"/>'
svg.down = '<path d="m6 9 6 6 6-6"/>'
