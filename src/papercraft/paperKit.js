/**
 * paperKit — draws cut-paper pieces on a 2D canvas.
 * Every piece gets: slightly uneven scissor-cut edges, paper fibres, a soft
 * drop shadow (it sits on the pieces below) and a light catch on the cut edge.
 *
 *   const p = createPaper(ctx, seed)
 *   p.rect(x, y, w, h, '#c8102e')
 *   p.circle(cx, cy, r, '#f6c945', { lift: 2 })
 *   p.hills(y, amp, bumps, '#8cc084', W, H)
 *   p.strip([[x1,y1],[x2,y2]], 6, '#fff')       // a thin paper strip (lines, rain…)
 *   p.cut(points)                                // punch a hole through this layer
 * Deterministic: the same seed always cuts the same shapes.
 */

import * as THREE from 'three'

export function rng(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

export function toTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/* fibre texture shared by every piece */
let fibres = null
function fibreCanvas() {
  if (fibres) return fibres
  const [c, ctx] = makeCanvas(160, 160)
  const r = rng(99)
  for (let i = 0; i < 1400; i++) {
    const x = r() * 160
    const y = r() * 160
    const a = r() * Math.PI
    const l = 2 + r() * 7
    ctx.strokeStyle = r() > 0.5 ? `rgba(255,255,255,${0.05 + r() * 0.1})` : `rgba(60,35,20,${0.04 + r() * 0.08})`
    ctx.lineWidth = 0.6 + r() * 0.6
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
    ctx.stroke()
  }
  fibres = c
  return c
}

export function ellipsePoints(cx, cy, rx, ry, { n = 44, rotate = 0, from = 0, to = Math.PI * 2 } = {}) {
  const pts = []
  const closed = to - from >= Math.PI * 2 - 1e-6
  const count = closed ? n : n + 1
  for (let i = 0; i < count; i++) {
    const a = from + ((to - from) * i) / n
    const x = Math.cos(a) * rx
    const y = Math.sin(a) * ry
    pts.push([cx + x * Math.cos(rotate) - y * Math.sin(rotate), cy + x * Math.sin(rotate) + y * Math.cos(rotate)])
  }
  return pts
}

export function createPaper(ctx, seed = 1) {
  const rand = rng(seed)
  const pattern = ctx.createPattern(fibreCanvas(), 'repeat')

  // add points along long edges so they wobble like a real scissor cut
  function densify(pts, step = 16) {
    const out = []
    for (let i = 0; i < pts.length; i++) {
      const [x1, y1] = pts[i]
      const [x2, y2] = pts[(i + 1) % pts.length]
      const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / step))
      for (let k = 0; k < n; k++) out.push([x1 + ((x2 - x1) * k) / n, y1 + ((y2 - y1) * k) / n])
    }
    return out
  }

  function pathOf(pts, rough) {
    const p = densify(pts).map(([x, y]) => [x + (rand() - 0.5) * rough, y + (rand() - 0.5) * rough])
    const path = new Path2D()
    p.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)))
    path.closePath()
    return path
  }

  /** A cut-paper piece. lift = how high it sits (shadow size); alpha < 1 = vellum/tracing paper. */
  function piece(pts, color, { lift = 1, rough = 1.6, edge = true, alpha = 1 } = {}) {
    const path = pathOf(pts, rough)
    ctx.save()
    ctx.globalAlpha = alpha
    if (lift > 0) {
      ctx.shadowColor = 'rgba(45,22,12,0.38)'
      ctx.shadowBlur = 5 * lift
      ctx.shadowOffsetX = 1.2 * lift
      ctx.shadowOffsetY = 2.6 * lift
    }
    ctx.fillStyle = color
    ctx.fill(path)
    ctx.restore()

    ctx.save()
    ctx.clip(path)
    ctx.globalAlpha = 0.55 * alpha
    ctx.fillStyle = pattern
    ctx.fill(path)
    ctx.restore()

    if (edge) {
      ctx.save()
      ctx.globalAlpha = alpha
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'
      ctx.lineWidth = 1.1
      ctx.stroke(path)
      ctx.restore()
    }
    return path
  }

  /** Punch a hole through everything already drawn on this layer. */
  function cut(pts) {
    const path = pathOf(pts, 1.2)
    ctx.save()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fill(path)
    ctx.restore()
  }

  /** A thin paper strip following a polyline (pitch lines, rain, ribbons). */
  function strip(pts, width, color, { lift = 0.6, alpha = 1 } = {}) {
    ctx.save()
    ctx.globalAlpha = alpha
    ctx.shadowColor = 'rgba(45,22,12,0.32)'
    ctx.shadowBlur = 3 * lift
    ctx.shadowOffsetY = 1.6 * lift
    ctx.strokeStyle = color
    ctx.lineWidth = width
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    pts.forEach(([x, y], i) => {
      const jx = x + (rand() - 0.5) * 1.2
      const jy = y + (rand() - 0.5) * 1.2
      if (i) ctx.lineTo(jx, jy)
      else ctx.moveTo(jx, jy)
    })
    ctx.stroke()
    ctx.restore()
  }

  /** Rolling paper hills from y down to the bottom of the canvas. */
  function hills(y, amp, bumps, color, W, H, opts) {
    const pts = []
    const phase = rand() * Math.PI * 2
    for (let i = 0; i <= 40; i++) {
      const x = (i / 40) * W
      pts.push([x, y - Math.abs(Math.sin((i / 40) * Math.PI * bumps + phase)) * amp])
    }
    pts.push([W + 4, H + 4], [-4, H + 4])
    return piece(pts, color, opts)
  }

  function star(cx, cy, r, color, opts) {
    const pts = []
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5
      const rr = i % 2 ? r * 0.45 : r
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr])
    }
    return piece(pts, color, opts)
  }

  /** Cut-out lettering: the words sit on the paper with a small shadow. */
  function text(str, x, y, { font, color, lift = 1, align = 'center', maxWidth } = {}) {
    ctx.save()
    ctx.font = font
    ctx.textAlign = align
    ctx.textBaseline = 'middle'
    ctx.shadowColor = 'rgba(45,22,12,0.35)'
    ctx.shadowBlur = 3 * lift
    ctx.shadowOffsetX = 1 * lift
    ctx.shadowOffsetY = 2 * lift
    ctx.fillStyle = color
    ctx.fillText(str, x, y, maxWidth)
    ctx.restore()
  }

  return {
    rand,
    piece,
    cut,
    strip,
    hills,
    star,
    text,
    rect: (x, y, w, h, color, opts) => piece([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], color, opts),
    circle: (cx, cy, r, color, opts) => piece(ellipsePoints(cx, cy, r, r), color, opts),
    ellipse: (cx, cy, rx, ry, color, opts, rotate = 0) => piece(ellipsePoints(cx, cy, rx, ry, { rotate }), color, opts),
  }
}
