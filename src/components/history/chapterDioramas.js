/**
 * chapterDioramas — one cut-paper shadow box per history chapter.
 * Each diorama is 4 layers, back → front. Every layer is drawn on its own
 * transparent canvas and stacked in 3D with a gap, so the paper casts real
 * shadows and shows parallax (see PaperCard.jsx).
 */

import { ellipsePoints } from '../../papercraft/paperKit'
import {
  CREAM, INK, SKIN, cloud, player, football, trophy, house, tree, crowd, bunting, sunburst,
} from '../../papercraft/paperFigures'

export const LAYER_W = 640
export const LAYER_H = 574

const RED = '#c8102e'
const GOLD = '#e8b43c'
const SHINE = '#f6d36a'

/* ── 1994 · The Founding — a sunny patch of grass ─────────────────────── */
const founding = [
  (p, W, H) => {
    p.rect(-4, -4, W + 8, H + 8, '#bfe0ee', { lift: 0 })
    p.circle(520, 110, 52, '#f6c945', { lift: 1 })
    p.circle(520, 110, 36, '#f9dc7a', { lift: 0.6 })
    cloud(p, 150, 90, 1.1)
    cloud(p, 330, 150, 0.8)
  },
  (p, W, H) => {
    p.hills(330, 50, 2.2, '#a8d08f', W, H)
    house(p, 70, 318, 46, 40, '#efe1cc', '#c0504d')
    house(p, 130, 312, 38, 34, '#e9d8c4', '#8a5a3a')
    house(p, 470, 318, 50, 44, '#efe1cc', '#c0504d')
    tree(p, 210, 318, 1.1)
    tree(p, 560, 320, 1.3)
    p.hills(380, 22, 1.4, '#86bf72', W, H)
  },
  (p, W, H) => {
    crowd(p, 40, 600, 392, { spacing: 22 })
    p.hills(408, 6, 1, '#5aa04b', W, H, { lift: 1.6 })
    for (let i = 0; i < 6; i += 2) p.rect((i * W) / 6, 412, W / 6, H - 412, '#529643', { lift: 0, edge: false })
  },
  (p, W, H) => {
    bunting(p, -10, 18, W + 10, 18, [RED, CREAM, GOLD], { flags: 11, sag: 34 })
    const xs = [110, 215, 320, 425, 530]
    xs.forEach((x, i) => player(p, x, 470, { s: 1.25, shirt: i === 2 ? RED : CREAM, shorts: i === 2 ? CREAM : RED, skin: SKIN[i % SKIN.length] }))
    football(p, 360, 530, 20)
    for (let x = 0; x < W; x += 26) p.piece([[x, H + 4], [x + 8, H - 26 - p.rand() * 12], [x + 16, H + 4]], '#3f8a35', { lift: 0.8 })
  },
]

/* ── 1998 · First League Title — trophy night ─────────────────────────── */
const firstTitle = [
  (p, W, H) => {
    p.rect(-4, -4, W + 8, H + 8, '#5c0f1c', { lift: 0 })
    sunburst(p, W / 2, 250, 700, 16, '#721a2a')
  },
  (p, W, H) => {
    const rows = [['#3a0a12', 250], ['#4a0d17', 300], ['#5a1420', 350]]
    rows.forEach(([c, y], i) => {
      p.hills(y, 12, 9, c, W, H, { lift: 1.2 })
      crowd(p, 14 + i * 9, W, y - 2, { spacing: 20, colors: [RED, CREAM, GOLD, '#ff8fa3'], s: 0.8 })
    })
  },
  (p, W) => {
    trophy(p, W / 2, 360, 1.5, { gold: GOLD, shine: SHINE })
    p.rect(W / 2 - 80, 360, 160, 120, '#f3e7d3', { lift: 1.8 })
    p.rect(W / 2 - 210, 410, 130, 70, '#e9dcc5', { lift: 1.6 })
    p.rect(W / 2 + 80, 425, 130, 55, '#e9dcc5', { lift: 1.6 })
    p.text('1', W / 2, 415, { font: "64px 'Permanent Marker'", color: RED })
    p.text('2', W / 2 - 145, 448, { font: "44px 'Permanent Marker'", color: '#8a6a4a' })
    p.text('3', W / 2 + 145, 455, { font: "40px 'Permanent Marker'", color: '#8a6a4a' })
    p.rect(-4, 480, W + 8, 100, '#3a0a12', { lift: 2 })
  },
  (p, W, H) => {
    const colors = [RED, SHINE, CREAM, '#2f6fb3', '#ff8fa3']
    for (let i = 0; i < 70; i++) {
      const x = p.rand() * W
      const y = 70 + p.rand() * (H - 140)
      const a = p.rand() * Math.PI
      const w = 7 + p.rand() * 6
      const pts = [[-w, -4], [w, -4], [w, 4], [-w, 4]].map(([px, py]) => [x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)])
      p.piece(pts, colors[i % colors.length], { lift: 1, rough: 0.6, edge: false })
    }
    // ribbon banner with notched tails
    p.piece([[60, 30], [110, 40], [96, 62], [110, 84], [60, 74]], '#8f0b20', { lift: 1.2 })
    p.piece([[W - 60, 30], [W - 110, 40], [W - 96, 62], [W - 110, 84], [W - 60, 74]], '#8f0b20', { lift: 1.2 })
    p.piece([[100, 22], [W - 100, 22], [W - 100, 86], [100, 86]], RED, { lift: 2 })
    p.text('CHAMPIONS!', W / 2, 56, { font: "44px 'Permanent Marker'", color: CREAM })
  },
]

/* ── 2003 · European Debut — floodlit night ───────────────────────────── */
const european = [
  (p, W, H) => {
    p.rect(-4, -4, W + 8, H + 8, '#14213d', { lift: 0 })
    for (let i = 0; i < 40; i++) p.star(p.rand() * W, p.rand() * 230, 3 + p.rand() * 3, '#f4ecd0', { lift: 0.3, rough: 0.4, edge: false })
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      p.star(W / 2 + Math.cos(a) * 92, 150 + Math.sin(a) * 92, 15, '#f2c94c', { lift: 1 })
    }
  },
  (p, W) => {
    // vellum light beams
    p.piece([[60, 120], [100, 110], [330, 470], [140, 470]], '#fff6c8', { lift: 0, alpha: 0.28, edge: false })
    p.piece([[W - 60, 120], [W - 100, 110], [W - 330, 470], [W - 140, 470]], '#fff6c8', { lift: 0, alpha: 0.28, edge: false })
    p.piece([[0, 400], [0, 290], [W * 0.25, 250], [W * 0.75, 250], [W, 290], [W, 400]], '#22325a', { lift: 1.4 })
    for (let i = 0; i < 140; i++) p.circle(10 + p.rand() * (W - 20), 268 + p.rand() * 110, 2.2, i % 3 ? '#f4ecd0' : '#f2c94c', { lift: 0.2, rough: 0.3, edge: false })
  },
  (p, W, H) => {
    p.piece([[-4, 400], [W + 4, 400], [W + 4, H + 4], [-4, H + 4]], '#3e8a4a', { lift: 1.6 })
    for (let i = 0; i < 8; i += 2) p.piece([[(i * W) / 8, 402], [((i + 1) * W) / 8, 402], [((i + 1) * W) / 8 + 30, H], [(i * W) / 8 + 30, H]], '#368042', { lift: 0, edge: false })
    p.strip([[W / 2, 404], [W / 2 + 40, H]], 5, CREAM)
    p.strip(ellipsePoints(W / 2 + 20, 480, 80, 34, { n: 36, to: Math.PI * 2 + 0.1 }), 5, CREAM)
    p.strip([[0, 404], [W, 404]], 5, CREAM)
  },
  (p, W, H) => {
    for (const x of [44, W - 44]) {
      p.rect(x - 7, 96, 14, H - 80, '#6b7280', { lift: 1.4 })
      p.rect(x - 34, 70, 68, 36, '#3a4152', { lift: 1.6 })
      for (let k = 0; k < 3; k++) p.circle(x - 20 + k * 20, 88, 7, '#fff6c8', { lift: 0.3 })
    }
    bunting(p, 70, 20, W - 70, 20, ['#2f6fb3', '#f2c94c', CREAM], { flags: 9, sag: 20, size: 22 })
    p.text('UEFA CUP', W / 2, 330, { font: "40px 'Permanent Marker'", color: '#f2c94c', lift: 1.5 })
  },
]

/* ── 2009 · The Dark Years — rain on an empty ground ──────────────────── */
const darkYears = [
  (p, W, H) => {
    p.rect(-4, -4, W + 8, H + 8, '#7d8597', { lift: 0 })
    cloud(p, 120, 70, 1.6, '#5c6373')
    cloud(p, 380, 110, 1.9, '#666d7d')
    cloud(p, 560, 60, 1.3, '#5c6373')
  },
  (p, W) => {
    p.piece([[0, 400], [0, 210], [70, 180], [W - 70, 180], [W, 210], [W, 400]], '#4b5160', { lift: 1.4 })
    for (let y = 214; y < 390; y += 22) p.strip([[24, y], [W - 24, y]], 3, '#5d6474', { lift: 0.2 })
    p.text('FOR SALE', W - 130, 196, { font: "22px 'Permanent Marker'", color: '#c9b79c', lift: 0.6 })
  },
  (p, W, H) => {
    p.piece([[-4, 396], [W + 4, 396], [W + 4, H + 4], [-4, H + 4]], '#3c4250', { lift: 1.6 })
    p.ellipse(220, 470, 120, 20, '#6d7690', { lift: 0, alpha: 0.7 })
    p.ellipse(470, 520, 90, 16, '#6d7690', { lift: 0, alpha: 0.7 })
    for (let i = 0; i < 70; i++) {
      const x = p.rand() * (W + 80)
      const y = p.rand() * H
      p.strip([[x, y], [x - 10, y + 32]], 2.4, '#c9d3e6', { lift: 0.3, alpha: 0.75 })
    }
  },
  (p, W, H) => {
    player(p, W / 2, 470, { s: 1.6, shirt: RED, shorts: CREAM, pose: 'sad', skin: SKIN[1] })
    // umbrella
    p.strip([[W / 2 + 34, 300], [W / 2 + 34, 420]], 4, INK, { lift: 1 })
    p.piece([...ellipsePoints(W / 2 + 34, 304, 70, 44, { from: Math.PI, to: Math.PI * 2, n: 18 }), [W / 2 + 104, 304]], '#2b2d3a', { lift: 2 })
    for (let x = 0; x < W; x += 30) p.piece([[x, H + 4], [x + 10, H - 22 - p.rand() * 10], [x + 20, H + 4]], '#2f3a33', { lift: 0.8 })
    p.text('"We never gave up"', W / 2, 60, { font: "34px 'Caveat'", color: CREAM, lift: 0.8 })
  },
]

/* ── 2014 · Dynasty Begins — the trophy cabinet ───────────────────────── */
const dynasty = [
  (p, W, H) => {
    p.rect(-4, -4, W + 8, H + 8, '#3b2412', { lift: 0 })
    sunburst(p, W / 2, 200, 700, 18, '#4d3019')
  },
  (p, W) => {
    p.rect(-4, 300, W + 8, 18, '#7a4a24', { lift: 1.6 })
    p.rect(-4, 318, W + 8, 8, '#5a3418', { lift: 0.6 })
    ;[80, 200, 320, 440, 560].forEach((x, i) => trophy(p, x, 300, i === 2 ? 0.95 : 0.75, { gold: i % 2 ? SHINE : GOLD, shine: '#fbe6a2' }))
  },
  (p, W) => {
    // crown
    const cx = W / 2
    const cy = 450
    p.piece([[cx - 120, cy], [cx - 130, cy - 110], [cx - 70, cy - 60], [cx, cy - 140], [cx + 70, cy - 60], [cx + 130, cy - 110], [cx + 120, cy]], GOLD, { lift: 2.2 })
    p.rect(cx - 126, cy - 10, 252, 34, SHINE, { lift: 1.4 })
    ;[[-80, '#c8102e'], [0, '#2f6fb3'], [80, '#3f8a35']].forEach(([dx, c]) => p.circle(cx + dx, cy + 7, 11, c, { lift: 0.8 }))
    ;[-130, 0, 130].forEach(dx => p.circle(cx + dx, cy - (dx ? 112 : 142), 10, CREAM, { lift: 0.8 }))
  },
  (p, W, H) => {
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? 40 : W - 40
      p.strip([[x0, H], [x0 + side * -30, 300], [x0 + side * -10, 120]], 5, '#5a7a2c', { lift: 0.8 })
      for (let k = 0; k < 9; k++) {
        const t = k / 9
        const x = x0 + side * -30 * Math.sin(t * Math.PI)
        const y = H - 40 - t * 400
        p.ellipse(x + side * 18, y, 22, 9, k % 2 ? '#7fa64a' : '#6a8f3c', { lift: 1.2 }, side * -0.6)
        p.ellipse(x - side * 14, y - 12, 20, 8, k % 2 ? '#6a8f3c' : '#7fa64a', { lift: 1.2 }, side * 0.6)
      }
    }
    p.text('5 TITLES · 6 YEARS', W / 2, 60, { font: "36px 'Permanent Marker'", color: SHINE, lift: 1.4 })
  },
]

/* ── 2024 · A New Era — the new arena at dusk ─────────────────────────── */
const newEra = [
  (p, W, H) => {
    p.rect(-4, -4, W + 8, H + 8, '#2b2d5c', { lift: 0 })
    p.hills(170, 16, 1.5, '#5b3a76', W, H, { lift: 0.8 })
    p.hills(250, 14, 1.2, '#b4547a', W, H, { lift: 0.8 })
    p.hills(320, 12, 1, '#f08a5d', W, H, { lift: 0.8 })
    p.circle(W / 2, 330, 70, '#f9c74f', { lift: 0.6 })
  },
  (p, W, H) => {
    const blocks = [[0, 260, 50], [46, 230, 44], [86, 280, 60], [150, 200, 50], [470, 210, 56], [522, 250, 40], [560, 190, 60], [616, 270, 40]]
    blocks.forEach(([x, top, w]) => {
      p.rect(x, top, w, H - top, '#1f2140', { lift: 1.2 })
      for (let y = top + 12; y < 380; y += 22) for (let wx = x + 8; wx < x + w - 10; wx += 14) if (p.rand() > 0.35) p.rect(wx, y, 7, 10, '#f9d56e', { lift: 0, edge: false, rough: 0.4 })
    })
  },
  (p, W) => {
    const cx = W / 2
    p.piece([...ellipsePoints(cx, 420, 230, 150, { from: Math.PI, to: Math.PI * 2, n: 30 }), [cx + 230, 470], [cx - 230, 470]], '#e6e0d6', { lift: 2 })
    p.piece([...ellipsePoints(cx, 420, 230, 150, { from: Math.PI, to: Math.PI * 2, n: 30 }), ...ellipsePoints(cx, 420, 200, 118, { from: Math.PI * 2, to: Math.PI, n: 30 })], RED, { lift: 1 })
    for (let i = 1; i < 8; i++) {
      const a = Math.PI + (i / 8) * Math.PI
      p.strip([[cx + Math.cos(a) * 200, 420 + Math.sin(a) * 118], [cx + Math.cos(a) * 160, 470]], 4, '#cfc6b8', { lift: 0.5 })
    }
    p.rect(cx - 250, 470, 500, 30, '#cfc6b8', { lift: 1.6 })
    p.text('VORTEX ARENA', cx, 486, { font: "24px 'Permanent Marker'", color: RED, lift: 0.5 })
  },
  (p, W, H) => {
    ;[[110, 90, RED], [W - 120, 110, SHINE], [W / 2, 60, CREAM]].forEach(([x, y, c]) => {
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2
        p.strip([[x + Math.cos(a) * 12, y + Math.sin(a) * 12], [x + Math.cos(a) * 44, y + Math.sin(a) * 44]], 4, c, { lift: 0.8 })
      }
      p.circle(x, y, 6, c, { lift: 0.6 })
    })
    p.hills(H - 40, 26, 6, '#16182e', W, H, { lift: 2 })
    p.text('87,000 seats', W / 2, H - 26, { font: "38px 'Caveat'", color: SHINE, lift: 1 })
  },
]

export const DIORAMAS = [founding, firstTitle, european, darkYears, dynasty, newEra]
