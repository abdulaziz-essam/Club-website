/**
 * jersey.js
 * ---------
 * Procedural football shirts for the club store (and the product viewer).
 *
 *  - The shirt is a real jersey silhouette (body, short sleeves, V-neck, curved hem)
 *    extruded with a soft bevel, so it reads as a garment from every angle.
 *  - Each kit gets printed front/back textures drawn on a canvas in metre units:
 *    pattern, collar + cuff trims, side piping, crest, kit-maker mark, sponsor,
 *    name + number on the back, plus fake fabric shading and a knit grain.
 *  - Mannequins wear a "worn" version: a body-shaped surface wrapped with the
 *    same print, with separate sleeves.
 */
import * as THREE from 'three'

/* ─── Kits ───────────────────────────────────────────────────── */
export const KITS = {
  home: {
    name: 'Home Shirt 26/27', section: 'Home Kit', price: 75,
    base: '#c8102e', trim: '#ffffff', accent: '#f2c14e', text: '#ffffff', pattern: 'pinstripe',
    blurb: 'The classic Vortex red with fine tonal pinstripes, white V-neck and a woven gold crest.',
  },
  away: {
    name: 'Away Shirt 26/27', section: 'Away Kit', price: 75,
    base: '#f3f2ee', trim: '#c8102e', accent: '#c8102e', text: '#c8102e', pattern: 'sash',
    blurb: 'Off-white with the red diagonal sash first worn on the 1998 title run.',
  },
  third: {
    name: 'Third Shirt 26/27', section: 'Third Kit', price: 75,
    base: '#141414', trim: '#d4a72c', accent: '#d4a72c', text: '#d4a72c', pattern: 'hoops',
    blurb: 'Night-match black with tonal hoops and gold trim. Made for the cup nights.',
  },
  training: {
    name: 'Training Top 26/27', section: 'Training', price: 50,
    base: '#1b2442', trim: '#c8102e', accent: '#ffffff', text: '#ffffff', pattern: 'yoke',
    blurb: 'Lightweight navy training top with a red shoulder yoke, as worn at the Riverside Complex.',
  },
  gk: {
    name: 'Goalkeeper Shirt 26/27', section: 'Goalkeeper', price: 70,
    base: '#16a35a', trim: '#0b3d24', accent: '#e8ff5a', text: '#0b3d24', pattern: 'shards',
    blurb: 'High-visibility green with a shard print and padded-look sleeves.',
  },
  retro: {
    name: '1994 Retro Shirt', section: 'Retro', price: 55,
    base: '#c8102e', trim: '#ffffff', accent: '#ffffff', text: '#ffffff', pattern: 'stripes',
    blurb: 'A faithful remake of the founding-season shirt: bold red and white stripes, button collar feel.',
  },
}
export const KIT_IDS = Object.keys(KITS)

/* ─── Silhouette (metres, centred on x, hem at y = 0) ────────── */
export const SHIRT_H = 0.74
function shirtShape() {
  const s = new THREE.Shape()
  s.moveTo(-0.262, 0.012)
  s.quadraticCurveTo(0, -0.025, 0.262, 0.012)          // curved hem
  s.lineTo(0.272, 0.30)
  s.quadraticCurveTo(0.268, 0.42, 0.282, 0.468)        // side seam up to the armpit
  s.lineTo(0.372, 0.405)                               // sleeve underside
  s.quadraticCurveTo(0.405, 0.47, 0.432, 0.548)        // cuff
  s.quadraticCurveTo(0.35, 0.63, 0.262, 0.682)         // sleeve top → shoulder
  s.quadraticCurveTo(0.19, 0.708, 0.105, 0.728)        // shoulder seam
  s.quadraticCurveTo(0.05, 0.69, 0.0, 0.638)           // V-neck
  s.quadraticCurveTo(-0.05, 0.69, -0.105, 0.728)
  s.quadraticCurveTo(-0.19, 0.708, -0.262, 0.682)
  s.quadraticCurveTo(-0.35, 0.63, -0.432, 0.548)
  s.quadraticCurveTo(-0.405, 0.47, -0.372, 0.405)
  s.lineTo(-0.282, 0.468)
  s.quadraticCurveTo(-0.268, 0.42, -0.272, 0.30)
  s.lineTo(-0.262, 0.012)
  return s
}

/* Canvas window in shirt metres: x -0.45..0.45, y -0.05..0.77 */
const WX0 = -0.45, WX1 = 0.45, WY0 = -0.05, WY1 = 0.77
const TEX_W = 512, TEX_H = Math.round(TEX_W * (WY1 - WY0) / (WX1 - WX0))

let _geo = null
/** Shared geometries: extruded body (groups: 0 = front cap, 1 = sides) + back print plane. */
export function shirtGeometries() {
  if (_geo) return _geo
  const shape = shirtShape()
  const depth = 0.045
  const body = new THREE.ExtrudeGeometry(shape, {
    depth, curveSegments: 10, bevelEnabled: true,
    bevelThickness: 0.018, bevelSize: 0.012, bevelSegments: 3,
  })
  body.translate(0, 0, -depth / 2)
  // Front cap keeps the shape's metre UVs; remap them into the texture window.
  const uv = body.attributes.uv
  const pos = body.attributes.position
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (pos.getX(i) - WX0) / (WX1 - WX0), (pos.getY(i) - WY0) / (WY1 - WY0))
  }

  const back = new THREE.ShapeGeometry(shape, 10)
  const buv = back.attributes.uv, bpos = back.attributes.position
  for (let i = 0; i < buv.count; i++) {
    const x = bpos.getX(i), y = bpos.getY(i)
    buv.setXY(i, (x - WX0) / (WX1 - WX0), (y - WY0) / (WY1 - WY0))
    bpos.setZ(i, depth / 2 + 0.018 + 0.0015)
  }
  back.rotateY(Math.PI)      // faces -Z, reads correctly from behind
  back.computeVertexNormals()
  _geo = { body, back }
  return _geo
}

/* ─── Printing ───────────────────────────────────────────────── */
function rng(seed) {
  let s = seed >>> 0
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}

function textAt(ctx, str, x, y, size, color, weight = 800, font = "'Permanent Marker', 'Arial Black', sans-serif", spacing = 0) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(0.001, -0.001)            // draw text at 1000x size: tiny canvas fonts render badly
  ctx.font = `${weight} ${Math.round(size * 1000)}px ${font}`
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  if (spacing && 'letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`
  ctx.fillText(str, 0, 0)
  ctx.restore()
}

function crest(ctx, x, y, k, s = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.beginPath()
  ctx.moveTo(-0.034, 0.04); ctx.lineTo(0.034, 0.04); ctx.lineTo(0.034, 0.0)
  ctx.quadraticCurveTo(0.03, -0.035, 0, -0.048)
  ctx.quadraticCurveTo(-0.03, -0.035, -0.034, 0.0)
  ctx.closePath()
  ctx.fillStyle = '#d4a72c'; ctx.fill()
  ctx.lineWidth = 0.005; ctx.strokeStyle = '#7a5a10'; ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(-0.026, 0.033); ctx.lineTo(0.026, 0.033); ctx.lineTo(0.026, 0.0)
  ctx.quadraticCurveTo(0.022, -0.027, 0, -0.038)
  ctx.quadraticCurveTo(-0.022, -0.027, -0.026, 0.0)
  ctx.closePath()
  ctx.fillStyle = k.base === '#c8102e' ? '#8a0b20' : '#c8102e'; ctx.fill()
  textAt(ctx, 'V', 0, -0.002, 0.048, '#f7e7b0')
  ctx.restore()
}

function kitMaker(ctx, x, y, color) {
  ctx.save()
  ctx.translate(x, y)
  ctx.beginPath()
  ctx.moveTo(-0.026, -0.006); ctx.lineTo(0.0, 0.016); ctx.lineTo(0.026, -0.006)
  ctx.lineTo(0.016, -0.006); ctx.lineTo(0.0, 0.006); ctx.lineTo(-0.016, -0.006)
  ctx.closePath()
  ctx.fillStyle = color; ctx.fill()
  ctx.restore()
}

function pattern(ctx, k, side) {
  const r = rng(side === 'front' ? 7 : 11)
  switch (k.pattern) {
    case 'pinstripe':
      ctx.fillStyle = 'rgba(80,0,10,0.28)'
      for (let x = -0.44; x < 0.45; x += 0.032) ctx.fillRect(x, -0.05, 0.006, 0.82)
      break
    case 'sash':
      ctx.save()
      ctx.beginPath()
      if (side === 'front') { ctx.moveTo(0.20, 0.74); ctx.lineTo(0.33, 0.74); ctx.lineTo(-0.20, -0.05); ctx.lineTo(-0.33, -0.05) }
      else { ctx.moveTo(-0.20, 0.74); ctx.lineTo(-0.33, 0.74); ctx.lineTo(0.20, -0.05); ctx.lineTo(0.33, -0.05) }
      ctx.closePath(); ctx.fillStyle = k.trim; ctx.fill()
      ctx.lineWidth = 0.007; ctx.strokeStyle = '#d4a72c'; ctx.stroke()
      ctx.restore()
      break
    case 'hoops':
      ctx.fillStyle = 'rgba(255,255,255,0.045)'
      for (let y = -0.05; y < 0.77; y += 0.07) ctx.fillRect(-0.45, y, 0.9, 0.035)
      ctx.fillStyle = k.trim
      ctx.fillRect(-0.285, 0, 0.012, 0.46); ctx.fillRect(0.273, 0, 0.012, 0.46)
      break
    case 'yoke':
      ctx.beginPath()
      ctx.moveTo(-0.45, 0.50); ctx.quadraticCurveTo(0, 0.56, 0.45, 0.50)
      ctx.lineTo(0.45, 0.77); ctx.lineTo(-0.45, 0.77); ctx.closePath()
      ctx.fillStyle = k.trim; ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.85)'
      ctx.fillRect(-0.45, 0.50, 0.9, 0.006)
      break
    case 'shards':
      for (let i = 0; i < 60; i++) {
        const x = -0.45 + r() * 0.9, y = -0.05 + r() * 0.82, s = 0.03 + r() * 0.07
        ctx.beginPath()
        ctx.moveTo(x, y); ctx.lineTo(x + s, y + s * 0.4); ctx.lineTo(x + s * 0.3, y + s)
        ctx.closePath()
        ctx.fillStyle = r() > 0.5 ? 'rgba(0,60,30,0.35)' : 'rgba(180,255,120,0.18)'
        ctx.fill()
      }
      break
    case 'stripes':
      ctx.fillStyle = '#ffffff'
      for (let x = -0.44; x < 0.45; x += 0.16) ctx.fillRect(x + 0.04, -0.05, 0.08, 0.82)
      break
    default:
  }
}

function trims(ctx, k, side) {
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  // cuffs
  ctx.strokeStyle = k.trim; ctx.lineWidth = 0.03
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sgn * 0.358, 0.418); ctx.lineTo(sgn * 0.414, 0.548); ctx.stroke()
  }
  // collar
  ctx.lineWidth = 0.028
  ctx.beginPath()
  if (side === 'front') { ctx.moveTo(-0.112, 0.735); ctx.quadraticCurveTo(-0.05, 0.69, 0, 0.632); ctx.quadraticCurveTo(0.05, 0.69, 0.112, 0.735) }
  else { ctx.moveTo(-0.112, 0.735); ctx.quadraticCurveTo(0, 0.70, 0.112, 0.735) }
  ctx.stroke()
  // shoulder piping
  ctx.lineWidth = 0.008
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sgn * 0.11, 0.722); ctx.quadraticCurveTo(sgn * 0.19, 0.70, sgn * 0.26, 0.676); ctx.stroke()
  }
}

function shading(ctx) {
  // soft light on the chest, darker sides/hem and two fold shadows from the armpits
  const g = ctx.createRadialGradient(0, 0.44, 0.02, 0, 0.40, 0.48)
  g.addColorStop(0, 'rgba(255,255,255,0.10)')
  g.addColorStop(0.6, 'rgba(0,0,0,0)')
  g.addColorStop(1, 'rgba(0,0,0,0.22)')
  ctx.fillStyle = g; ctx.fillRect(-0.45, -0.05, 0.9, 0.82)
  const h = ctx.createLinearGradient(0, -0.05, 0, 0.12)
  h.addColorStop(0, 'rgba(0,0,0,0.20)'); h.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = h; ctx.fillRect(-0.45, -0.05, 0.9, 0.17)
  ctx.strokeStyle = 'rgba(0,0,0,0.07)'; ctx.lineWidth = 0.03
  for (const sgn of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sgn * 0.26, 0.44); ctx.quadraticCurveTo(sgn * 0.14, 0.30, sgn * 0.08, 0.06); ctx.stroke()
  }
}

function grain(canvas, seed) {
  const ctx = canvas.getContext('2d')
  const img = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const d = img.data, r = rng(seed)
  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const i = (y * canvas.width + x) * 4
      const n = ((x + y) % 3 === 0 ? -7 : 3) + (r() - 0.5) * 8   // knit mesh + noise
      d[i] += n; d[i + 1] += n; d[i + 2] += n
    }
  }
  ctx.putImageData(img, 0, 0)
}

/** Draw one side of a kit in metre space onto ctx (already transformed to metres, y up). */
function drawKit(ctx, k, side, number = '10', player = 'VORTEX') {
  ctx.fillStyle = k.base
  ctx.fillRect(-1, -1, 2, 2)
  pattern(ctx, k, side)
  trims(ctx, k, side)
  if (side === 'front') {
    crest(ctx, 0.118, 0.565, k)
    kitMaker(ctx, -0.118, 0.57, k.accent === '#ffffff' && k.base === '#f3f2ee' ? '#c8102e' : k.accent)
    textAt(ctx, 'NOVA AIR', 0, 0.40, 0.078, k.text, 800, "'Permanent Marker', 'Arial Black', sans-serif")
    textAt(ctx, 'VORTEX FC', 0, 0.335, 0.022, k.text, 600, "'Patrick Hand', Arial, sans-serif", 2)
  } else {
    textAt(ctx, player, 0, 0.585, 0.06, k.text, 800)
    ctx.save()
    // outlined number
    ctx.translate(0, 0.36); ctx.scale(0.001, -0.001)
    ctx.font = "800 250px 'Permanent Marker', 'Arial Black', sans-serif"
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.lineWidth = 10; ctx.strokeStyle = k.trim === k.text ? 'rgba(0,0,0,0.35)' : k.trim
    ctx.strokeText(number, 0, 0)
    ctx.fillStyle = k.text; ctx.fillText(number, 0, 0)
    ctx.restore()
    crest(ctx, 0, 0.12, k, 0.6)
  }
  shading(ctx)
}

const _tex = new Map()
/** Flat print textures for the extruded shirt: { front, back }. */
export function shirtTextures(kitId, number = '10', player = 'VORTEX') {
  const key = `${kitId}|${number}|${player}`
  if (_tex.has(key)) return _tex.get(key)
  const k = KITS[kitId]
  const make = (side, seed) => {
    const c = document.createElement('canvas')
    c.width = TEX_W; c.height = TEX_H
    const ctx = c.getContext('2d')
    ctx.setTransform(TEX_W / (WX1 - WX0), 0, 0, -TEX_H / (WY1 - WY0), -WX0 * TEX_W / (WX1 - WX0), WY1 * TEX_H / (WY1 - WY0))
    drawKit(ctx, k, side, number, player)
    grain(c, seed)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }
  const res = { front: make('front', 3), back: make('back', 5) }
  _tex.set(key, res)
  return res
}

const _mats = new Map()
/** Materials: [frontCap, sides] for the body, and the back print. */
export function shirtMaterials(kitId) {
  if (_mats.has(kitId)) return _mats.get(kitId)
  const k = KITS[kitId]
  const t = shirtTextures(kitId)
  const fabric = { roughness: 0.78, metalness: 0, sheen: 0.6, sheenRoughness: 0.7, sheenColor: new THREE.Color('#ffffff') }
  const front = new THREE.MeshPhysicalMaterial({ map: t.front, ...fabric })
  const side = new THREE.MeshPhysicalMaterial({ color: k.base, ...fabric })
  const back = new THREE.MeshPhysicalMaterial({ map: t.back, ...fabric })
  const res = { body: [front, side], back }
  _mats.set(kitId, res)
  return res
}

/** One free-standing shirt (hem at y = 0, front facing +Z). */
export function createShirt(kitId) {
  const g = shirtGeometries(), m = shirtMaterials(kitId)
  const grp = new THREE.Group()
  const body = new THREE.Mesh(g.body, m.body)
  const back = new THREE.Mesh(g.back, m.back)
  body.castShadow = true; body.receiveShadow = true
  grp.add(body, back)
  return grp
}

/**
 * Many shirts of one kit as instanced meshes.
 * matrices: THREE.Matrix4[] (each places a shirt whose hem is at local y = 0)
 */
export function createShirtInstances(kitId, matrices) {
  const g = shirtGeometries(), m = shirtMaterials(kitId)
  const body = new THREE.InstancedMesh(g.body, m.body, matrices.length)
  const back = new THREE.InstancedMesh(g.back, m.back, matrices.length)
  matrices.forEach((mx, i) => { body.setMatrixAt(i, mx); back.setMatrixAt(i, mx) })
  body.castShadow = true; body.receiveShadow = true
  const grp = new THREE.Group()
  grp.add(body, back)
  return grp
}

/* ─── Hanger ─────────────────────────────────────────────────── */
let _hanger = null
export function hangerGeometry() {
  if (_hanger) return _hanger
  // hook + shoulder bar, origin at the top of the hook
  const pts = []
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI * (i / 12) * 1.4
    pts.push(new THREE.Vector3(Math.sin(a) * 0.025, -Math.cos(a) * 0.025 + 0.0, 0))
  }
  pts.push(new THREE.Vector3(0, -0.07, 0))
  const hook = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.003, 5)
  const bar = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.21, -0.115, 0), new THREE.Vector3(-0.1, -0.09, 0),
    new THREE.Vector3(0, -0.075, 0), new THREE.Vector3(0.1, -0.09, 0), new THREE.Vector3(0.21, -0.115, 0),
  ]), 20, 0.009, 6)
  hook.translate(0, 0.025, 0)
  _hanger = { hook, bar }
  return _hanger
}

/* ─── Worn shirt (mannequin) ─────────────────────────────────── */
const WRAP_W = 1024, WRAP_H = 512
const _wrap = new Map()
function wrapTexture(kitId) {
  if (_wrap.has(kitId)) return _wrap.get(kitId)
  const k = KITS[kitId]
  const c = document.createElement('canvas')
  c.width = WRAP_W; c.height = WRAP_H
  const ctx = c.getContext('2d')
  // torso circumference ≈ 1.1 m across the full width; torso height 0.62 m (hem → collar)
  const sx = WRAP_W / 1.1, sy = WRAP_H / 0.64
  const drawAt = (cx, side) => {
    ctx.save()
    ctx.setTransform(sx, 0, 0, -sy, cx, WRAP_H + -0.0 * sy)
    ctx.translate(0, 0.0)
    // map the flat design so its neck (y≈0.73) lands at the top of the torso
    ctx.scale(1, 0.64 / 0.74)
    drawKit(ctx, k, side)
    ctx.restore()
  }
  ctx.fillStyle = k.base; ctx.fillRect(0, 0, WRAP_W, WRAP_H)
  ctx.save(); ctx.beginPath(); ctx.rect(WRAP_W * 0.25, 0, WRAP_W * 0.5, WRAP_H); ctx.clip(); drawAt(WRAP_W * 0.5, 'front'); ctx.restore()
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, WRAP_W * 0.25, WRAP_H); ctx.clip(); drawAt(0, 'back'); ctx.restore()
  ctx.save(); ctx.beginPath(); ctx.rect(WRAP_W * 0.75, 0, WRAP_W * 0.25, WRAP_H); ctx.clip(); drawAt(WRAP_W, 'back'); ctx.restore()
  grain(c, 9)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  _wrap.set(kitId, t)
  return t
}

/** Torso surface: u around (front at u = 0.5, +Z), v up. */
function torsoGeometry(rx, rz, height, profile, segU = 40, segV = 16) {
  const pos = [], uv = [], idx = []
  for (let j = 0; j <= segV; j++) {
    const v = j / segV
    const s = profile(v)
    for (let i = 0; i <= segU; i++) {
      const u = i / segU
      const a = (u - 0.5) * Math.PI * 2
      pos.push(Math.sin(a) * rx * s, v * height, Math.cos(a) * rz * s)
      uv.push(u, v)
    }
  }
  for (let j = 0; j < segV; j++) {
    for (let i = 0; i < segU; i++) {
      const a = j * (segU + 1) + i, b = a + segU + 1
      idx.push(a, a + 1, b, b, a + 1, b + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

const torsoProfile = (v) => 0.93 + 0.07 * Math.sin(v * Math.PI * 0.9) - (v > 0.86 ? (v - 0.86) * 2.2 : 0)

/** A store mannequin (stand + torso) wearing the kit. Floor at y = 0, faces +Z. */
export function createMannequin(kitId) {
  const k = KITS[kitId]
  const grp = new THREE.Group()
  const gloss = new THREE.MeshStandardMaterial({ color: '#f1f1f1', roughness: 0.25, metalness: 0.05 })
  const chrome = new THREE.MeshStandardMaterial({ color: '#c9ccd1', roughness: 0.2, metalness: 0.9 })
  const fabric = { roughness: 0.8, sheen: 0.6, sheenRoughness: 0.7, sheenColor: new THREE.Color('#ffffff') }

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.03, 32), chrome)
  base.position.y = 0.015
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.95, 10), chrome)
  pole.position.y = 0.5
  // legs / hips in gloss white (shorts would be overkill; it is a shirt display)
  const hips = new THREE.Mesh(torsoGeometry(0.17, 0.11, 0.18, (v) => 1 - v * 0.05), gloss)
  hips.position.y = 0.92
  const shirtTorso = new THREE.Mesh(
    torsoGeometry(0.185, 0.125, 0.64, torsoProfile),
    new THREE.MeshPhysicalMaterial({ map: wrapTexture(kitId), ...fabric, side: THREE.DoubleSide }),
  )
  shirtTorso.position.y = 1.0
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.12, 16), gloss)
  neck.position.y = 1.67
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 18), gloss)
  head.scale.set(0.9, 1.15, 1)
  head.position.y = 1.83
  grp.add(base, pole, hips, shirtTorso, neck, head)

  const sleeveMat = new THREE.MeshPhysicalMaterial({ color: k.pattern === 'yoke' ? k.trim : k.base, ...fabric })
  const cuffMat = new THREE.MeshPhysicalMaterial({ color: k.trim, ...fabric })
  for (const sgn of [-1, 1]) {
    const arm = new THREE.Group()
    arm.position.set(sgn * 0.175, 1.56, 0)
    arm.rotation.z = sgn * 0.32
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.062, 0.22, 20, 1, true), sleeveMat)
    sleeve.position.y = -0.1
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.063, 0.063, 0.03, 20, 1, true), cuffMat)
    cuff.position.y = -0.2
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.5, 14), gloss)
    limb.position.y = -0.38
    arm.add(sleeve, cuff, limb)
    grp.add(arm)
  }
  // close the shoulders with a soft cap
  const yoke = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: k.pattern === 'yoke' ? k.trim : k.base, ...fabric }))
  yoke.scale.set(0.185 * 0.84, 0.05, 0.125 * 0.84)
  yoke.position.y = 1.64
  grp.add(yoke)
  grp.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } })
  return grp
}
