/**
 * museumFit.js
 * ------------
 * The Vortex Museum.
 *
 *  - Outside: a proper entrance (glass doors, gold frame, lit sign) on the museum
 *    facade in the city (facade front at z ≈ -108, centred on x = -62).
 *  - Inside: a gallery hall built as its own room away from the city map
 *    (x 235..265, z -131..-109). It is only drawn while the camera is in there.
 *      · six large framed "archive photos", one per history chapter, painted on canvas
 *        in the style of their era (sepia team photo, 90s trophy lift, floodlit European
 *        night, rainy dark years, gold dynasty, the new arena), each with a plaque
 *      · a 30-years banner, a trophy cabinet, the 1994 shirt on a mannequin, a red runner
 */
import * as THREE from 'three'
import { CHAPTERS } from '../data/chapters'
import { createMannequin } from './jersey'

export const MUSEUM_DOOR = { x: -62, z: -107.9 }
const MX = 250, MZ = -120, W = 30, D = 22, H = 6.5
export const MUSEUM_HALL = { x0: MX - W / 2, x1: MX + W / 2, z0: MZ - D / 2, z1: MZ + D / 2 }

/* ─── Painted history pictures ───────────────────────────────── */
const IW = 1200, IH = 820

function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647) }

function player(ctx, x, y, s, shirt, shorts = '#f2f2f2', skin = '#c99772', pose = 'stand') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
  // legs
  ctx.strokeStyle = skin; ctx.lineCap = 'round'; ctx.lineWidth = 9
  if (pose === 'kick') {
    ctx.beginPath(); ctx.moveTo(-6, -70); ctx.lineTo(-14, -30); ctx.lineTo(-10, 0); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(6, -70); ctx.lineTo(30, -45); ctx.lineTo(52, -52); ctx.stroke()
  } else if (pose === 'sit') {
    ctx.beginPath(); ctx.moveTo(-8, -40); ctx.lineTo(18, -40); ctx.lineTo(18, 0); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(4, -40); ctx.lineTo(28, -40); ctx.lineTo(28, 0); ctx.stroke()
  } else {
    ctx.beginPath(); ctx.moveTo(-7, -70); ctx.lineTo(-9, 0); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(7, -70); ctx.lineTo(9, 0); ctx.stroke()
  }
  // shorts
  ctx.fillStyle = shorts
  if (pose === 'sit') ctx.fillRect(-14, -52, 34, 16)
  else ctx.fillRect(-15, -82, 30, 22)
  // torso
  const ty = pose === 'sit' ? -50 : -80
  ctx.fillStyle = shirt
  ctx.beginPath()
  ctx.moveTo(-18, ty); ctx.lineTo(-22, ty - 52); ctx.lineTo(-34, ty - 44); ctx.lineTo(-40, ty - 56)
  ctx.lineTo(-20, ty - 70); ctx.lineTo(20, ty - 70); ctx.lineTo(40, ty - 56); ctx.lineTo(34, ty - 44)
  ctx.lineTo(22, ty - 52); ctx.lineTo(18, ty); ctx.closePath(); ctx.fill()
  // arms
  ctx.strokeStyle = skin; ctx.lineWidth = 8
  if (pose === 'lift') {
    ctx.beginPath(); ctx.moveTo(-30, ty - 58); ctx.lineTo(-24, ty - 110); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(30, ty - 58); ctx.lineTo(24, ty - 110); ctx.stroke()
  } else if (pose === 'sit') {
    ctx.beginPath(); ctx.moveTo(-30, ty - 50); ctx.lineTo(-6, ty - 30); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(30, ty - 50); ctx.lineTo(8, ty - 30); ctx.stroke()
  } else {
    ctx.beginPath(); ctx.moveTo(-36, ty - 48); ctx.lineTo(-38, ty - 14); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(36, ty - 48); ctx.lineTo(38, ty - 14); ctx.stroke()
  }
  // head
  ctx.fillStyle = skin
  ctx.beginPath(); ctx.arc(0, ty - (pose === 'sit' ? 74 : 86), 15, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#2a1a10'
  ctx.beginPath(); ctx.arc(0, ty - (pose === 'sit' ? 78 : 90), 15, Math.PI, 0); ctx.fill()
  ctx.restore()
}

function ball(ctx, x, y, r) {
  ctx.fillStyle = '#f4f4f0'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#222'
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.22, 0, Math.PI * 2); ctx.fill()
  }
}

function trophy(ctx, x, y, s, col = '#e8c35a') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s)
  const g = ctx.createLinearGradient(-40, 0, 40, 0)
  g.addColorStop(0, '#8a6a1c'); g.addColorStop(0.45, col); g.addColorStop(0.55, '#fff3c4'); g.addColorStop(1, '#8a6a1c')
  ctx.fillStyle = g
  ctx.beginPath(); ctx.moveTo(-40, -120); ctx.quadraticCurveTo(-40, -50, -8, -40); ctx.lineTo(-8, -15); ctx.lineTo(-26, -8)
  ctx.lineTo(-26, 0); ctx.lineTo(26, 0); ctx.lineTo(26, -8); ctx.lineTo(8, -15); ctx.lineTo(8, -40)
  ctx.quadraticCurveTo(40, -50, 40, -120); ctx.closePath(); ctx.fill()
  ctx.strokeStyle = col; ctx.lineWidth = 7
  ctx.beginPath(); ctx.arc(-44, -95, 16, Math.PI * 0.4, Math.PI * 1.6); ctx.stroke()
  ctx.beginPath(); ctx.arc(44, -95, 16, -Math.PI * 0.6, Math.PI * 0.6); ctx.stroke()
  ctx.restore()
}

function crowd(ctx, y0, y1, cols, r, density = 1) {
  for (let i = 0; i < 2600 * density; i++) {
    const x = r() * IW, y = y0 + r() * (y1 - y0)
    ctx.fillStyle = cols[Math.floor(r() * cols.length)]
    ctx.fillRect(x, y, 5, 6)
  }
}

function finish(ctx, { sepia = 0, grain = 18, vignette = 0.55, fade = 0, r }) {
  const img = ctx.getImageData(0, 0, IW, IH), d = img.data
  for (let i = 0; i < d.length; i += 4) {
    let R = d[i], G = d[i + 1], B = d[i + 2]
    if (sepia) {
      const sr = R * 0.393 + G * 0.769 + B * 0.189, sg = R * 0.349 + G * 0.686 + B * 0.168, sb = R * 0.272 + G * 0.534 + B * 0.131
      R = R + (sr - R) * sepia; G = G + (sg - G) * sepia; B = B + (sb - B) * sepia
    }
    if (fade) { R = R + (235 - R) * fade * 0.25; G = G + (225 - G) * fade * 0.25; B = B + (205 - B) * fade * 0.3 }
    const n = (r() - 0.5) * grain
    d[i] = R + n; d[i + 1] = G + n; d[i + 2] = B + n
  }
  ctx.putImageData(img, 0, 0)
  const v = ctx.createRadialGradient(IW / 2, IH / 2, IH * 0.35, IW / 2, IH / 2, IW * 0.72)
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${vignette})`)
  ctx.fillStyle = v; ctx.fillRect(0, 0, IW, IH)
}

const PAINTERS = [
  // 1994 — The Founding: sepia team photo on a patch of grass
  (ctx, r) => {
    const sky = ctx.createLinearGradient(0, 0, 0, IH * 0.55)
    sky.addColorStop(0, '#9fb4c4'); sky.addColorStop(1, '#dfe3dc')
    ctx.fillStyle = sky; ctx.fillRect(0, 0, IW, IH)
    ctx.fillStyle = '#6f7d68'
    for (let x = 0; x < IW; x += 40) ctx.fillRect(x, IH * 0.42 - r() * 40, 42, 200)   // distant terraces
    ctx.fillStyle = '#5d7a3e'; ctx.fillRect(0, IH * 0.55, IW, IH)
    ctx.strokeStyle = '#ddd'; ctx.lineWidth = 8
    ctx.strokeRect(80, IH * 0.32, 220, 150)                                               // old goal
    for (let i = 0; i < 6; i++) player(ctx, 320 + i * 120, IH * 0.86, 1.9, '#b8102a', '#f0f0f0', ['#d2a07a', '#b07a55', '#e2b48e'][i % 3])
    ball(ctx, 620, IH * 0.9, 26)
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = "700 34px Georgia, serif"
    ctx.fillText('V.F.C.  1994', 60, IH - 40)
    finish(ctx, { sepia: 0.9, grain: 34, vignette: 0.7, fade: 1, r })
  },
  // 1998 — First League Title: faded 90s photo, captain lifts the trophy, confetti
  (ctx, r) => {
    ctx.fillStyle = '#2c2430'; ctx.fillRect(0, 0, IW, IH)
    crowd(ctx, 0, IH * 0.5, ['#c8102e', '#f0f0f0', '#8a1a22', '#3a3a3a', '#d8c070'], r)
    ctx.fillStyle = '#3f7a34'; ctx.fillRect(0, IH * 0.55, IW, IH)
    for (let i = 0; i < 7; i++) if (i !== 3) player(ctx, 200 + i * 135, IH * 0.92, 1.7, '#c8102e', '#ffffff', ['#d2a07a', '#8d5a3b', '#e2b48e'][i % 3], 'lift')
    player(ctx, 605, IH * 0.94, 2.1, '#c8102e', '#ffffff', '#c68a5e', 'lift')
    trophy(ctx, 605, IH * 0.94 - 2.1 * 190, 1.5)
    for (let i = 0; i < 380; i++) {
      ctx.fillStyle = ['#d4a72c', '#c8102e', '#ffffff'][i % 3]
      ctx.save(); ctx.translate(r() * IW, r() * IH * 0.8); ctx.rotate(r() * 6); ctx.fillRect(0, 0, 10, 5); ctx.restore()
    }
    finish(ctx, { sepia: 0.15, grain: 22, vignette: 0.5, fade: 0.8, r })
  },
  // 2003 — European Debut: floodlit night, striker mid-volley
  (ctx, r) => {
    const sky = ctx.createLinearGradient(0, 0, 0, IH * 0.5)
    sky.addColorStop(0, '#05070f'); sky.addColorStop(1, '#1b2340')
    ctx.fillStyle = sky; ctx.fillRect(0, 0, IW, IH)
    ctx.fillStyle = '#10131c'
    ctx.beginPath(); ctx.moveTo(0, IH * 0.5); ctx.lineTo(0, IH * 0.22); ctx.lineTo(IW, IH * 0.22); ctx.lineTo(IW, IH * 0.5); ctx.fill()
    crowd(ctx, IH * 0.25, IH * 0.5, ['#1d2030', '#c8102e', '#2a2f45', '#e8e8e8'], r, 0.8)
    for (const x of [140, 1060]) {
      const g = ctx.createRadialGradient(x, 70, 0, x, 70, 220)
      g.addColorStop(0, 'rgba(255,255,240,1)'); g.addColorStop(0.15, 'rgba(255,255,220,0.6)'); g.addColorStop(1, 'rgba(255,255,220,0)')
      ctx.fillStyle = g; ctx.fillRect(x - 220, 0, 440, 300)
      ctx.fillStyle = '#fff'; ctx.fillRect(x - 40, 55, 80, 30)
    }
    const pitch = ctx.createLinearGradient(0, IH * 0.5, 0, IH)
    pitch.addColorStop(0, '#2e6d2e'); pitch.addColorStop(1, '#4f9a45')
    ctx.fillStyle = pitch; ctx.fillRect(0, IH * 0.5, IW, IH)
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)'; ctx.fillRect(i * 150, IH * 0.5, 150, IH) }
    player(ctx, 560, IH * 0.92, 2.6, '#f3f2ee', '#c8102e', '#c99772', 'kick')
    ball(ctx, 760, IH * 0.62, 22)
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4
    ctx.beginPath(); ctx.moveTo(700, IH * 0.74); ctx.quadraticCurveTo(730, IH * 0.66, 750, IH * 0.63); ctx.stroke()
    finish(ctx, { grain: 16, vignette: 0.6, r })
  },
  // 2009 — The Dark Years: rain, empty seats, captain alone on the bench
  (ctx, r) => {
    ctx.fillStyle = '#5b6168'; ctx.fillRect(0, 0, IW, IH)
    for (let row = 0; row < 12; row++) {
      for (let x = 0; x < IW; x += 34) {
        ctx.fillStyle = r() > 0.92 ? '#7a2a30' : '#3c4249'
        ctx.fillRect(x + (row % 2) * 17, 40 + row * 34, 26, 20)
      }
    }
    ctx.fillStyle = '#2f3a2c'; ctx.fillRect(0, IH * 0.62, IW, IH)
    ctx.fillStyle = '#25282c'; ctx.fillRect(330, IH * 0.78, 540, 26)                     // bench
    ctx.fillRect(350, IH * 0.78, 14, 80); ctx.fillRect(840, IH * 0.78, 14, 80)
    player(ctx, 600, IH * 0.96, 2.2, '#1b1b1b', '#1b1b1b', '#8d5a3b', 'sit')
    ctx.strokeStyle = 'rgba(220,230,240,0.35)'; ctx.lineWidth = 2
    for (let i = 0; i < 900; i++) {
      const x = r() * IW, y = r() * IH
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 8, y + 30); ctx.stroke()
    }
    finish(ctx, { sepia: 0.25, grain: 26, vignette: 0.75, r })
  },
  // 2014 — Dynasty Begins: five trophies in a row under gold light
  (ctx, r) => {
    const bg = ctx.createRadialGradient(IW / 2, IH * 0.4, 50, IW / 2, IH * 0.4, IW * 0.7)
    bg.addColorStop(0, '#6a4a12'); bg.addColorStop(1, '#140c04')
    ctx.fillStyle = bg; ctx.fillRect(0, 0, IW, IH)
    crowd(ctx, 0, IH * 0.35, ['#3a2a10', '#c8102e', '#d4a72c', '#1a1208'], r, 0.7)
    ctx.fillStyle = '#7a0d1f'; ctx.fillRect(0, IH * 0.72, IW, IH)                           // red cloth table
    ctx.fillStyle = '#5a0a17'; ctx.fillRect(0, IH * 0.72, IW, 14)
    for (let i = 0; i < 5; i++) trophy(ctx, 200 + i * 200, IH * 0.74, 1.5 + (i === 2 ? 0.5 : 0))
    ctx.fillStyle = '#f2c14e'; ctx.font = "900 92px 'Russo One', 'Arial Black', sans-serif"; ctx.textAlign = 'center'
    ctx.fillText('5  IN  6', IW / 2, IH * 0.2)
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = `rgba(255,220,120,${r() * 0.6})`
      ctx.beginPath(); ctx.arc(r() * IW, r() * IH * 0.7, r() * 4, 0, Math.PI * 2); ctx.fill()
    }
    finish(ctx, { grain: 12, vignette: 0.5, r })
  },
  // 2024 — A New Era: the new Vortex Arena at sunset
  (ctx, r) => {
    const sky = ctx.createLinearGradient(0, 0, 0, IH * 0.7)
    sky.addColorStop(0, '#26164a'); sky.addColorStop(0.55, '#d0573a'); sky.addColorStop(1, '#f5b25a')
    ctx.fillStyle = sky; ctx.fillRect(0, 0, IW, IH)
    ctx.fillStyle = '#ffd88a'; ctx.beginPath(); ctx.arc(900, IH * 0.6, 70, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#1a0e14'
    ctx.beginPath(); ctx.moveTo(0, IH * 0.75); ctx.lineTo(IW, IH * 0.75); ctx.lineTo(IW, IH); ctx.lineTo(0, IH); ctx.fill()
    // stadium bowl
    ctx.fillStyle = '#9c0f26'
    ctx.beginPath(); ctx.moveTo(150, IH * 0.76); ctx.lineTo(190, IH * 0.42); ctx.quadraticCurveTo(600, IH * 0.3, 1010, IH * 0.42)
    ctx.lineTo(1050, IH * 0.76); ctx.closePath(); ctx.fill()
    ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 6
    for (let x = 210; x < 1000; x += 46) { ctx.beginPath(); ctx.moveTo(x, IH * 0.44); ctx.lineTo(x - 8, IH * 0.75); ctx.stroke() }
    ctx.fillStyle = '#ffffff'; ctx.font = "800 58px 'Russo One', 'Arial Black', sans-serif"; ctx.textAlign = 'center'
    ctx.fillText('VORTEX ARENA', 600, IH * 0.6)
    ctx.fillStyle = 'rgba(255,240,200,0.9)'
    for (let x = 220; x < 1000; x += 26) ctx.fillRect(x, IH * 0.715, 12, 8)
    finish(ctx, { grain: 10, vignette: 0.45, r })
  },
]

const _img = []
function chapterCanvas(i) {
  if (_img[i]) return _img[i]
  const c = document.createElement('canvas')
  c.width = IW; c.height = IH
  const ctx = c.getContext('2d')
  PAINTERS[i % PAINTERS.length](ctx, rng(17 + i * 31))
  _img[i] = c
  return c
}
const _url = []
/** data URL of a chapter's picture, for the exhibit window */
export function chapterImageURL(i) {
  if (!_url[i]) _url[i] = chapterCanvas(i).toDataURL('image/jpeg', 0.88)
  return _url[i]
}

function plaqueCanvas(ch) {
  const c = document.createElement('canvas')
  c.width = 800; c.height = 400
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#16100c'; ctx.fillRect(0, 0, 800, 400)
  ctx.strokeStyle = '#b8892a'; ctx.lineWidth = 6; ctx.strokeRect(10, 10, 780, 380)
  ctx.fillStyle = '#e2b84a'; ctx.font = "800 88px 'Russo One', 'Arial Black', sans-serif"
  ctx.fillText(ch.year, 40, 115)
  ctx.fillStyle = '#ffffff'; ctx.font = "700 44px 'DM Sans', Arial, sans-serif"
  ctx.fillText(ch.era, 300, 100)
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.font = "400 27px 'DM Sans', Arial, sans-serif"
  const words = ch.text.split(' '); let line = '', y = 180
  for (const w of words) {
    if (ctx.measureText(line + w).width > 710) { ctx.fillText(line, 40, y); line = ''; y += 38 }
    line += w + ' '
  }
  ctx.fillText(line, 40, y)
  ctx.fillStyle = '#e2b84a'; ctx.font = "600 26px 'DM Sans', Arial, sans-serif"
  ctx.fillText(`${ch.player} · ${ch.stat}`, 40, 365)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function bannerCanvas() {
  const c = document.createElement('canvas')
  c.width = 2048; c.height = 400
  const ctx = c.getContext('2d')
  const g = ctx.createLinearGradient(0, 0, 2048, 0)
  g.addColorStop(0, '#5a0a17'); g.addColorStop(0.5, '#c8102e'); g.addColorStop(1, '#5a0a17')
  ctx.fillStyle = g; ctx.fillRect(0, 0, 2048, 400)
  ctx.fillStyle = '#f2c14e'; ctx.font = "900 150px 'Russo One', 'Arial Black', sans-serif"; ctx.textAlign = 'center'
  ctx.fillText('30 YEARS OF VORTEX', 1024, 210)
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = "500 56px 'DM Sans', Arial, sans-serif"
  ctx.fillText('1994 · 2024 · Built on fire. Driven by hunger.', 1024, 320)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function woodFloor() {
  const c = document.createElement('canvas')
  c.width = 512; c.height = 512
  const ctx = c.getContext('2d')
  const r = rng(5)
  for (let y = 0; y < 512; y += 32) {
    let x = -r() * 200
    while (x < 512) {
      const len = 160 + r() * 140
      const v = 40 + r() * 22
      ctx.fillStyle = `rgb(${v + 30},${v + 12},${v - 6})`
      ctx.fillRect(x, y, len - 2, 30)
      ctx.fillStyle = 'rgba(0,0,0,0.12)'
      for (let k = 0; k < 6; k++) ctx.fillRect(x, y + r() * 30, len, 1)
      x += len
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(W / 4, D / 4)
  t.anisotropy = 8
  return t
}

/* ─── Build ─────────────────────────────────────────────────── */
export function buildMuseum() {
  const hall = new THREE.Group()
  hall.name = 'MuseumHall'
  const gold = new THREE.MeshStandardMaterial({ color: '#c99a2e', metalness: 0.85, roughness: 0.3 })
  const wallMat = new THREE.MeshStandardMaterial({ color: '#4a1018', roughness: 0.85 })
  const wainscot = new THREE.MeshStandardMaterial({ color: '#24150d', roughness: 0.6 })
  const dark = new THREE.MeshStandardMaterial({ color: '#141416', roughness: 0.7 })

  // floor, ceiling, walls
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: woodFloor(), roughness: 0.35, metalness: 0.05 }))
  floor.rotation.x = -Math.PI / 2; floor.position.set(MX, 0.01, MZ); floor.receiveShadow = true
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), dark)
  ceil.rotation.x = Math.PI / 2; ceil.position.set(MX, H, MZ)
  hall.add(floor, ceil)
  const wall = (w, h, x, z, ry) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat)
    m.position.set(x, h / 2, z); m.rotation.y = ry
    const ws = new THREE.Mesh(new THREE.BoxGeometry(w, 1.1, 0.06), wainscot)
    ws.position.set(x, 0.55, z); ws.rotation.y = ry; ws.translateZ(0.03)
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.08), gold)
    rail.position.set(x, 1.12, z); rail.rotation.y = ry; rail.translateZ(0.05)
    hall.add(m, ws, rail)
  }
  wall(W, H, MX, MZ - D / 2, 0)                   // back (north)
  wall(W, H, MX, MZ + D / 2, Math.PI)             // entrance (south)
  wall(D, H, MX - W / 2, MZ, Math.PI / 2)         // west
  wall(D, H, MX + W / 2, MZ, -Math.PI / 2)        // east

  // ceiling light strips
  const lightMat = new THREE.MeshBasicMaterial({ color: '#fff3dc' })
  for (const x of [MX - 7, MX, MX + 7]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.05, D - 4), lightMat)
    s.position.set(x, H - 0.03, MZ)
    hall.add(s)
  }
  // soft fill so the hall is evenly lit regardless of the sun
  const fill = new THREE.PointLight('#ffe8cc', 30, 40, 1.4)
  fill.position.set(MX, H - 0.8, MZ)
  hall.add(fill)

  // red runner
  const runner = new THREE.Mesh(new THREE.PlaneGeometry(3.2, D - 3), new THREE.MeshStandardMaterial({ color: '#8f0d22', roughness: 0.95 }))
  runner.rotation.x = -Math.PI / 2; runner.position.set(MX, 0.02, MZ + 0.5)
  hall.add(runner)

  // pictures: west wall (entrance → back) chapters 0-2, east wall (back → entrance) chapters 3-5
  const exhibits = []
  const slots = [
    { x: MX - W / 2 + 0.06, z: MZ + 6.5, ry: Math.PI / 2 },
    { x: MX - W / 2 + 0.06, z: MZ, ry: Math.PI / 2 },
    { x: MX - W / 2 + 0.06, z: MZ - 6.5, ry: Math.PI / 2 },
    { x: MX + W / 2 - 0.06, z: MZ - 6.5, ry: -Math.PI / 2 },
    { x: MX + W / 2 - 0.06, z: MZ, ry: -Math.PI / 2 },
    { x: MX + W / 2 - 0.06, z: MZ + 6.5, ry: -Math.PI / 2 },
  ]
  CHAPTERS.forEach((ch, i) => {
    const sl = slots[i]
    const g = new THREE.Group()
    g.position.set(sl.x, 0, sl.z); g.rotation.y = sl.ry
    const tex = new THREE.CanvasTexture(chapterCanvas(i))
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8
    const pw = 4.2, ph = pw * IH / IW, cy = 3.25
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.35 }))
    pic.position.set(0, cy, 0.06)
    g.add(pic)
    const fw = 0.16
    for (const [w, h, x, y] of [[pw + 2 * fw, fw, 0, cy + ph / 2 + fw / 2], [pw + 2 * fw, fw, 0, cy - ph / 2 - fw / 2], [fw, ph, -pw / 2 - fw / 2, cy], [fw, ph, pw / 2 + fw / 2, cy]]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), gold)
      f.position.set(x, y, 0.06)
      g.add(f)
    }
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.95),
      new THREE.MeshStandardMaterial({ map: plaqueCanvas(ch), roughness: 0.5, emissive: '#ffffff', emissiveMap: null, emissiveIntensity: 0 }))
    pl.position.set(0, 1.22, 0.05)
    pl.material.emissiveMap = pl.material.map; pl.material.emissiveIntensity = 0.25
    g.add(pl)
    // picture light + soft cone
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.1), dark)
    bar.position.set(0, cy + ph / 2 + 0.45, 0.35)
    g.add(bar)
    hall.add(g)

    // camera shot for this picture (looking at the wall)
    const n = new THREE.Vector3(Math.sin(sl.ry), 0, Math.cos(sl.ry))     // wall normal into the hall
    // screen-right when facing the wall: shift the shot so the picture sits left of the info window
    const right = new THREE.Vector3().crossVectors(n.clone().negate(), new THREE.Vector3(0, 1, 0))
    exhibits.push({
      i,
      pin: new THREE.Vector3(sl.x, cy + ph / 2 + 0.5, sl.z).addScaledVector(n, 0.4),
      cam: new THREE.Vector3(sl.x, 2.6, sl.z).addScaledVector(n, 8.2).addScaledVector(right, 2.2),
      look: new THREE.Vector3(sl.x, 2.45, sl.z).addScaledVector(right, 2.2),
    })
  })

  // back wall: banner + trophy cabinet
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(11, 11 * 400 / 2048), new THREE.MeshBasicMaterial({ map: bannerCanvas() }))
  banner.position.set(MX, 4.6, MZ - D / 2 + 0.05)
  hall.add(banner)
  const cabBase = new THREE.Mesh(new THREE.BoxGeometry(9, 0.9, 1.3), wainscot)
  cabBase.position.set(MX, 0.45, MZ - D / 2 + 0.9)
  const cabGlass = new THREE.Mesh(new THREE.BoxGeometry(9, 1.7, 1.3),
    new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transparent: true, opacity: 0.1 }))
  cabGlass.position.set(MX, 1.75, MZ - D / 2 + 0.9)
  hall.add(cabBase, cabGlass)
  const cupProfile = [[0, 0], [0.22, 0], [0.22, 0.05], [0.08, 0.1], [0.06, 0.35], [0.1, 0.42], [0.24, 0.62], [0.27, 0.85], [0.25, 0.88], [0, 0.6]]
    .map(([x, y]) => new THREE.Vector2(x, y))
  const cupGeo = new THREE.LatheGeometry(cupProfile, 40)
  ;[-3.4, -1.7, 0, 1.7, 3.4].forEach((dx, k) => {
    const cup = new THREE.Mesh(cupGeo, k % 2 ? new THREE.MeshStandardMaterial({ color: '#d9dde2', metalness: 0.95, roughness: 0.2 }) : gold)
    cup.position.set(MX + dx, 0.9, MZ - D / 2 + 0.9)
    cup.scale.setScalar(k === 2 ? 1.5 : 1.15)
    hall.add(cup)
  })

  // the 1994 shirt and today's home shirt on mannequins, the founding ball on a plinth
  for (const [dx, kit] of [[-4.5, 'retro'], [4.5, 'home']]) {
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.3, 40), wainscot)
    plinth.position.set(MX + dx, 0.15, MZ - 2)
    const m = createMannequin(kit)
    m.position.set(MX + dx, 0.3, MZ - 2)
    hall.add(plinth, m)
  }
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.4, 1.1, 32), wainscot)
  ped.position.set(MX, 0.55, MZ + 2.5)
  const old = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), new THREE.MeshStandardMaterial({ color: '#7a4a24', roughness: 0.6 }))
  old.position.set(MX, 1.26, MZ + 2.5)
  hall.add(ped, old)

  // exit door (south wall)
  const exitFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.6, 0.1), gold)
  exitFrame.position.set(MX, 1.8, MZ + D / 2 - 0.05)
  const exitDoor = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 3.4), new THREE.MeshStandardMaterial({ color: '#0e1a22', roughness: 0.1, metalness: 0.4 }))
  exitDoor.position.set(MX, 1.75, MZ + D / 2 - 0.11); exitDoor.rotation.y = Math.PI
  hall.add(exitFrame, exitDoor)

  hall.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true } })

  /* ── outside: the museum entrance on the facade ── */
  const entrance = new THREE.Group()
  entrance.position.set(MUSEUM_DOOR.x, 0, MUSEUM_DOOR.z)
  const frame = new THREE.Mesh(new THREE.BoxGeometry(5.4, 5.2, 0.4), gold)
  frame.position.set(0, 2.6, 0)
  const glass = new THREE.Mesh(new THREE.BoxGeometry(4.8, 4.8, 0.42),
    new THREE.MeshStandardMaterial({ color: '#0f2230', roughness: 0.05, metalness: 0.6, emissive: '#ffcc80', emissiveIntensity: 0.18 }))
  glass.position.set(0, 2.4, 0.02)
  const split = new THREE.Mesh(new THREE.BoxGeometry(0.08, 4.8, 0.46), gold)
  split.position.set(0, 2.4, 0.02)
  const signC = document.createElement('canvas')
  signC.width = 1024; signC.height = 200
  const sctx = signC.getContext('2d')
  sctx.fillStyle = '#16100c'; sctx.fillRect(0, 0, 1024, 200)
  sctx.fillStyle = '#e2b84a'; sctx.font = "800 96px 'Russo One', 'Arial Black', sans-serif"; sctx.textAlign = 'center'
  sctx.fillText('VORTEX MUSEUM', 512, 135)
  const st = new THREE.CanvasTexture(signC); st.colorSpace = THREE.SRGBColorSpace
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7, 7 * 200 / 1024), new THREE.MeshBasicMaterial({ map: st }))
  sign.position.set(0, 6.0, 0.25)
  entrance.add(frame, glass, split, sign)

  return {
    hall, entrance, exhibits,
    overview: { cam: new THREE.Vector3(MX, 3.6, MZ + D / 2 - 1.2), look: new THREE.Vector3(MX, 2.2, MZ - 4) },
  }
}
