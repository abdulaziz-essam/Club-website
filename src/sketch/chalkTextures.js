/**
 * chalkTextures — Rough.js drawings turned into Three.js textures.
 * Each function draws with Rough.js on an offscreen canvas and returns a
 * THREE.CanvasTexture, so 3D objects look hand-drawn in chalk.
 */

import rough from 'roughjs'
import * as THREE from 'three'
import { CHALK, CLUB_RED, BOARD_GREEN, INK } from './chalkPalette'

function makeCanvas(w, h) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d'), rough.canvas(c)]
}

function toTexture(canvas) {
  const t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/* Pitch size in metres (real pitch + run-off) */
export const PITCH = { length: 105, width: 68, margin: 5 }

/** Chalkboard football pitch, 1 texture pixel row = PITCH scale. */
export function pitchTexture() {
  const { length, width, margin } = PITCH
  const s = 18 // px per metre
  const W = Math.round((length + margin * 2) * s)
  const H = Math.round((width + margin * 2) * s)
  const [c, ctx, rc] = makeCanvas(W, H)

  // dark board + mowing stripes
  ctx.fillStyle = BOARD_GREEN
  ctx.fillRect(0, 0, W, H)
  for (let i = 0; i < 14; i++) {
    if (i % 2) continue
    ctx.fillStyle = 'rgba(255,255,255,0.025)'
    ctx.fillRect((margin + (i * length) / 14) * s, margin * s, (length / 14) * s, width * s)
  }
  // chalk dust specks
  for (let i = 0; i < 2200; i++) {
    ctx.fillStyle = `rgba(244,239,230,${Math.random() * 0.06})`
    ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2)
  }

  const X = m => (margin + m) * s // metres from left goal line
  const Y = m => (margin + m) * s // metres from top touchline
  const o = { stroke: CHALK, strokeWidth: 5, roughness: 1.6, bowing: 0.8 }
  const cy = width / 2

  rc.rectangle(X(0), Y(0), length * s, width * s, o)
  rc.line(X(length / 2), Y(0), X(length / 2), Y(width), o)
  rc.circle(X(length / 2), Y(cy), 18.3 * s, o)
  rc.circle(X(length / 2), Y(cy), 0.9 * s, { ...o, fill: CHALK, fillStyle: 'solid' })

  for (const side of [0, 1]) {
    const gx = side ? length : 0
    const dir = side ? -1 : 1
    const box = (depth, wide) => {
      const x0 = side ? X(length - depth) : X(0)
      rc.rectangle(x0, Y(cy - wide / 2), depth * s, wide * s, o)
    }
    box(16.5, 40.3)
    box(5.5, 18.3)
    rc.circle(X(gx + dir * 11), Y(cy), 0.8 * s, { ...o, fill: CHALK, fillStyle: 'solid' })
    // penalty arc
    const a0 = side ? Math.PI - 0.93 : -0.93
    rc.arc(X(gx + dir * 11), Y(cy), 18.3 * s, 18.3 * s, a0, a0 + 1.86, false, o)
    // corner arcs
    for (const top of [0, 1]) {
      const start = side ? (top ? Math.PI / 2 : Math.PI) : (top ? 0 : -Math.PI / 2)
      rc.arc(X(gx), Y(top ? 0 : width), 2 * s, 2 * s, start, start + Math.PI / 2, false, o)
    }
  }

  // red chalk tactics, scribbled like a coach's board
  const r = { stroke: CLUB_RED, strokeWidth: 6, roughness: 2 }
  rc.curve([[X(30), Y(56)], [X(48), Y(62)], [X(70), Y(54)]], r)
  rc.curve([[X(60), Y(14)], [X(78), Y(10)], [X(92), Y(26)]], r)
  rc.circle(X(84), Y(32), 4 * s, { ...r, strokeWidth: 4 })
  rc.circle(X(76), Y(46), 4 * s, { ...r, strokeWidth: 4 })
  rc.linearPath([[X(66), Y(52)], [X(70), Y(54)], [X(67), Y(57.5)]], r)
  rc.linearPath([[X(89), Y(23)], [X(92), Y(26)], [X(88), Y(27.5)]], r)

  return toTexture(c)
}

/** Sketchy football skin (equirectangular). */
export function ballTexture() {
  const W = 1024
  const H = 512
  const [c, ctx, rc] = makeCanvas(W, H)
  ctx.fillStyle = '#f6f1e7'
  ctx.fillRect(0, 0, W, H)

  const ink = { stroke: INK, strokeWidth: 4, roughness: 1.4, fill: INK, fillStyle: 'hachure', hachureGap: 6, fillWeight: 2.5 }
  const pent = (cx, cy, rx, ry, rot = 0) => {
    const pts = []
    for (let i = 0; i < 5; i++) {
      const a = rot + (i / 5) * Math.PI * 2 - Math.PI / 2
      pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry])
    }
    rc.polygon(pts, ink)
    return pts
  }

  const rows = [
    { y: H * 0.5, n: 5, off: 0, rx: 62, ry: 58 },
    { y: H * 0.2, n: 5, off: 0.5, rx: 80, ry: 40 },
    { y: H * 0.8, n: 5, off: 0.5, rx: 80, ry: 40, rot: Math.PI },
  ]
  for (const row of rows) {
    for (let i = 0; i < row.n; i++) {
      const cx = ((i + row.off) / row.n) * W
      for (const wrap of [0, -W, W]) pent(cx + wrap, row.y, row.rx, row.ry, row.rot)
    }
  }
  // poles + seams
  rc.rectangle(-10, -10, W + 20, 34, ink)
  rc.rectangle(-10, H - 24, W + 20, 34, ink)
  for (let i = 0; i < 10; i++) {
    const x = (i / 10) * W + W / 20
    rc.line(x, 40, x, H - 40, { stroke: INK, strokeWidth: 2, roughness: 2.2 })
  }
  return toTexture(c)
}

/** Round chalk player token with a shirt number. */
export function playerTexture(no, { home = true } = {}) {
  const S = 256
  const [c, ctx, rc] = makeCanvas(S, S)
  rc.circle(S / 2, S / 2, S * 0.82, home
    ? { stroke: CHALK, strokeWidth: 7, roughness: 1.6, fill: CLUB_RED, fillStyle: 'cross-hatch', hachureGap: 9, fillWeight: 4 }
    : { stroke: CHALK, strokeWidth: 7, roughness: 1.6, fill: 'rgba(244,239,230,0.35)', fillStyle: 'hachure', hachureGap: 12 })
  ctx.fillStyle = CHALK
  ctx.font = `bold 96px 'Permanent Marker', sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(String(no), S / 2, S / 2 + 6)
  return toTexture(c)
}
