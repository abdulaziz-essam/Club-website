/**
 * paperFigures — reusable cut-paper things built from paperKit pieces.
 * Each takes the `p` returned by createPaper(ctx).
 */

import { ellipsePoints } from './paperKit'

export const SKIN = ['#f1c8a0', '#d9a57a', '#a8704a', '#7a4b2e']
export const CREAM = '#fbf6ec'
export const INK = '#2b1a1c'

export function cloud(p, x, y, s = 1, color = CREAM, opts = { lift: 1.4 }) {
  p.piece([
    ...ellipsePoints(x - 30 * s, y + 6 * s, 26 * s, 20 * s, { from: Math.PI / 2, to: Math.PI * 1.5, n: 12 }),
    ...ellipsePoints(x - 4 * s, y - 10 * s, 30 * s, 28 * s, { from: Math.PI, to: Math.PI * 2, n: 14 }),
    ...ellipsePoints(x + 32 * s, y + 2 * s, 26 * s, 24 * s, { from: -Math.PI / 2, to: Math.PI / 2, n: 12 }),
  ], color, opts)
}

/** Standing player: legs, shorts, shirt, arms, head. pose: 'stand' | 'cheer' | 'sad' */
export function player(p, x, y, { s = 1, shirt = '#c8102e', shorts = CREAM, skin = SKIN[0], hair = INK, pose = 'stand', lift = 1.2 } = {}) {
  const o = { lift, rough: 1 }
  const sock = shirt
  // legs
  p.rect(x - 9 * s, y - 2 * s, 7 * s, 26 * s, skin, o)
  p.rect(x + 2 * s, y - 2 * s, 7 * s, 26 * s, skin, o)
  p.rect(x - 9 * s, y + 12 * s, 7 * s, 14 * s, sock, o)
  p.rect(x + 2 * s, y + 12 * s, 7 * s, 14 * s, sock, o)
  p.rect(x - 11 * s, y + 24 * s, 10 * s, 5 * s, INK, o)
  p.rect(x + 1 * s, y + 24 * s, 10 * s, 5 * s, INK, o)
  // shorts
  p.rect(x - 12 * s, y - 12 * s, 24 * s, 14 * s, shorts, o)
  // arms
  if (pose === 'cheer') {
    p.piece([[x - 13 * s, y - 36 * s], [x - 26 * s, y - 66 * s], [x - 19 * s, y - 69 * s], [x - 7 * s, y - 40 * s]], skin, o)
    p.piece([[x + 13 * s, y - 36 * s], [x + 26 * s, y - 66 * s], [x + 19 * s, y - 69 * s], [x + 7 * s, y - 40 * s]], skin, o)
  } else {
    const droop = pose === 'sad' ? 2 : 0
    p.rect(x - 19 * s, y - 38 * s + droop, 7 * s, 26 * s, skin, o)
    p.rect(x + 12 * s, y - 38 * s + droop, 7 * s, 26 * s, skin, o)
  }
  // shirt
  p.piece([[x - 14 * s, y - 42 * s], [x + 14 * s, y - 42 * s], [x + 13 * s, y - 10 * s], [x - 13 * s, y - 10 * s]], shirt, o)
  p.rect(x - 4 * s, y - 42 * s, 8 * s, 4 * s, CREAM, { lift: 0.3, rough: 0.5 })
  // head
  const headY = pose === 'sad' ? y - 50 * s : y - 53 * s
  p.circle(x, headY, 10 * s, skin, o)
  p.piece(ellipsePoints(x, headY - 3 * s, 10.5 * s, 8 * s, { from: Math.PI, to: Math.PI * 2, n: 10 }), hair, { lift: 0.4, rough: 0.8 })
}

export function football(p, x, y, r, opts = { lift: 1.6 }) {
  p.circle(x, y, r, CREAM, opts)
  p.piece(ellipsePoints(x, y, r * 0.36, r * 0.36, { n: 5, rotate: -Math.PI / 2 }), INK, { lift: 0.3, rough: 0.6 })
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 5
    p.strip([[x + Math.cos(a) * r * 0.36, y + Math.sin(a) * r * 0.36], [x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95]], 2, INK, { lift: 0 })
  }
}

export function trophy(p, x, y, s = 1, { gold = '#e8b43c', shine = '#f6d36a', base = '#6b3d1d', lift = 1.6 } = {}) {
  const o = { lift }
  // base
  p.rect(x - 26 * s, y - 14 * s, 52 * s, 14 * s, base, o)
  p.rect(x - 18 * s, y - 26 * s, 36 * s, 12 * s, gold, o)
  p.rect(x - 5 * s, y - 46 * s, 10 * s, 22 * s, gold, o)
  // handles: rings cut out of gold
  for (const side of [-1, 1]) {
    p.circle(x + side * 34 * s, y - 80 * s, 15 * s, gold, o)
    p.cut(ellipsePoints(x + side * 34 * s, y - 80 * s, 8 * s, 8 * s, { n: 18 }))
  }
  // cup
  p.piece([
    [x - 36 * s, y - 108 * s], [x + 36 * s, y - 108 * s],
    ...ellipsePoints(x, y - 108 * s, 36 * s, 62 * s, { from: 0, to: Math.PI, n: 16 }).slice(1, -1),
  ], gold, o)
  p.piece([[x - 22 * s, y - 104 * s], [x - 12 * s, y - 104 * s], [x - 14 * s, y - 64 * s], [x - 20 * s, y - 70 * s]], shine, { lift: 0.3, rough: 0.6 })
  p.rect(x - 38 * s, y - 112 * s, 76 * s, 8 * s, shine, { lift: 0.8 })
}

export function house(p, x, y, w, h, wall, roof) {
  p.rect(x, y - h, w, h, wall, { lift: 0.8 })
  p.piece([[x - 5, y - h], [x + w / 2, y - h - w * 0.55], [x + w + 5, y - h]], roof, { lift: 0.9 })
  p.rect(x + w * 0.35, y - h * 0.5, w * 0.3, h * 0.5, '#7a4a2a', { lift: 0.3 })
}

export function tree(p, x, y, s, green = '#5e9e5a', trunk = '#7a4a2a') {
  p.rect(x - 3 * s, y - 18 * s, 6 * s, 18 * s, trunk, { lift: 0.6 })
  p.circle(x, y - 30 * s, 16 * s, green, { lift: 1 })
}

/** Row of small fans: heads + shoulders in mixed colours. */
export function crowd(p, x0, x1, y, { spacing = 18, colors = ['#c8102e', CREAM, '#f2c94c', '#2f6fb3'], s = 1 } = {}) {
  let i = 0
  for (let x = x0; x <= x1; x += spacing) {
    const yy = y + (p.rand() - 0.5) * 4
    p.ellipse(x, yy, 8 * s, 9 * s, colors[i % colors.length], { lift: 0.5, rough: 0.8 })
    p.circle(x, yy - 12 * s, 5.5 * s, SKIN[i % SKIN.length], { lift: 0.4, rough: 0.6 })
    i++
  }
}

/** String of triangle flags hanging between two points. */
export function bunting(p, x0, y0, x1, y1, colors, { flags = 9, sag = 26, size = 26 } = {}) {
  const at = t => [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * sag]
  const line = Array.from({ length: 21 }, (_, i) => at(i / 20))
  p.strip(line, 2.2, '#8a6a4a', { lift: 0.4 })
  for (let i = 0; i < flags; i++) {
    const [ax, ay] = at((i + 0.15) / flags)
    const [bx, by] = at((i + 0.85) / flags)
    p.piece([[ax, ay], [bx, by], [(ax + bx) / 2, (ay + by) / 2 + size]], colors[i % colors.length], { lift: 1.1, rough: 1 })
  }
}

/** Radial paper rays (sunburst) behind a scene. */
export function sunburst(p, cx, cy, r, count, color, opts = { lift: 0 }) {
  for (let i = 0; i < count; i++) {
    const a0 = (i / count) * Math.PI * 2
    const a1 = a0 + Math.PI / count
    p.piece([[cx, cy], [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r], [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r]], color, opts)
  }
}
