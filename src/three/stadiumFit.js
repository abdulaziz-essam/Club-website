/**
 * stadiumFit.js
 * -------------
 * Makes Vortex Arena (centred on the origin, pitch 105 x 68 m) feel alive:
 *
 *  - Pitch: a hi-res procedural grass texture (mowing stripes, cross-cut, blade noise,
 *    goalmouth wear, regulation markings) with a fine bump grain for close-ups.
 *  - LED advertising boards around the pitch that scroll.
 *  - Crowd that bounces / sways in waves (vertex shader on the crowd mesh).
 *  - Players in training kit jogging a warm-up lap, a passing drill with a ball,
 *    and goalkeepers working their lines.
 */
import * as THREE from 'three'
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js'

const PITCH_W = 115, PITCH_D = 78          // grass area (markings are 105 x 68)

export const isReplacedStadiumMesh = (o) =>
  o.name === 'Stadium_PitchA' || o.name === 'Stadium_PitchB' || o.name === 'Stadium_AdBoard'

/* ─── Grass ──────────────────────────────────────────────────── */
function pitchTexture() {
  const W = 4096, H = Math.round(W * PITCH_D / PITCH_W)
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const ctx = c.getContext('2d')
  const s = W / PITCH_W
  const X = (m) => (m + PITCH_W / 2) * s, Y = (m) => (m + PITCH_D / 2) * s

  // mowing stripes along the length + a faint cross-cut
  const bands = 20
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = i % 2 ? '#3d7a2e' : '#4a8b37'
    ctx.fillRect((i * W) / bands, 0, W / bands + 1, H)
  }
  for (let j = 0; j < 12; j++) {
    ctx.fillStyle = j % 2 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.025)'
    ctx.fillRect(0, (j * H) / 12, W, H / 12 + 1)
  }
  // wear: goalmouths, centre circle, a touchline strip in front of the dugouts
  const wear = (x, y, rx, ry, a) => {
    ctx.save(); ctx.translate(X(x), Y(y)); ctx.scale(rx * s, ry * s)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, `rgba(122,104,60,${a})`); g.addColorStop(1, 'rgba(122,104,60,0)')
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill(); ctx.restore()
  }
  wear(-51.5, 0, 4.5, 6, 0.55); wear(51.5, 0, 4.5, 6, 0.55)
  wear(-41.5, 0, 2.5, 3, 0.25); wear(41.5, 0, 2.5, 3, 0.25)
  wear(0, 0, 3, 3, 0.2); wear(0, 33.5, 22, 1.4, 0.18)

  // blade noise
  const img = ctx.getImageData(0, 0, W, H), d = img.data
  let seed = 12345
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    const n = ((seed >> 8) % 23) - 11
    d[i] += n * 0.6; d[i + 1] += n; d[i + 2] += n * 0.4
  }
  ctx.putImageData(img, 0, 0)

  // markings (105 x 68)
  ctx.strokeStyle = 'rgba(250,250,245,0.92)'
  ctx.fillStyle = 'rgba(250,250,245,0.92)'
  ctx.lineWidth = 0.12 * s
  const L = 52.5, T = 34
  ctx.strokeRect(X(-L), Y(-T), 105 * s, 68 * s)
  ctx.beginPath(); ctx.moveTo(X(0), Y(-T)); ctx.lineTo(X(0), Y(T)); ctx.stroke()
  ctx.beginPath(); ctx.arc(X(0), Y(0), 9.15 * s, 0, Math.PI * 2); ctx.stroke()
  const spot = (x, y) => { ctx.beginPath(); ctx.arc(X(x), Y(y), 0.15 * s, 0, Math.PI * 2); ctx.fill() }
  spot(0, 0)
  for (const sg of [-1, 1]) {
    const gx = sg * L
    ctx.strokeRect(Math.min(X(gx), X(gx - sg * 16.5)), Y(-20.16), 16.5 * s, 40.32 * s)
    ctx.strokeRect(Math.min(X(gx), X(gx - sg * 5.5)), Y(-9.16), 5.5 * s, 18.32 * s)
    spot(gx - sg * 11, 0)
    // penalty arc (outside the box only)
    const a = Math.acos(5.5 / 9.15)
    ctx.beginPath()
    if (sg > 0) ctx.arc(X(gx - 11), Y(0), 9.15 * s, Math.PI - a, Math.PI + a)
    else ctx.arc(X(gx + 11), Y(0), 9.15 * s, -a, a)
    ctx.stroke()
    // corner arcs
    for (const sy of [-1, 1]) {
      ctx.beginPath()
      const cx = X(gx), cy = Y(sy * T)
      const start = sg > 0 ? (sy > 0 ? Math.PI : Math.PI / 2) : (sy > 0 ? -Math.PI / 2 : 0)
      ctx.arc(cx, cy, 1 * s, start, start + Math.PI / 2)
      ctx.stroke()
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 16
  return t
}

function grainTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(256, 256)
  let seed = 99
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    const v = 100 + ((seed >> 8) % 156)
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(PITCH_W * 2.2, PITCH_D * 2.2)
  return t
}

/* ─── LED boards ─────────────────────────────────────────────── */
const ADS = [
  ['VORTEX FC', '#c8102e', '#ffffff'], ['NOVA AIR', '#0d1b3d', '#ffffff'], ['AERO SPORTS', '#111111', '#f2c14e'],
  ['VORTEX ARENA · 87,000', '#ffffff', '#c8102e'], ['RIVERSIDE BANK', '#0f5132', '#ffffff'], ['CITY ENERGY', '#f2c14e', '#111111'],
  ['SEASON TICKETS ON SALE', '#c8102e', '#ffffff'], ['#VORTEXTOGETHER', '#141414', '#ffffff'],
]
function ledTexture() {
  const c = document.createElement('canvas')
  c.width = 4096; c.height = 128
  const ctx = c.getContext('2d')
  const seg = c.width / ADS.length
  ADS.forEach(([txt, bg, fg], i) => {
    ctx.fillStyle = bg; ctx.fillRect(i * seg, 0, seg, c.height)
    ctx.fillStyle = fg
    ctx.font = "800 70px 'Permanent Marker', 'Arial Black', sans-serif"
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillText(txt, i * seg + seg / 2, c.height / 2 + 4)
  })
  // LED pixel grid
  ctx.fillStyle = 'rgba(0,0,0,0.28)'
  for (let x = 0; x < c.width; x += 4) ctx.fillRect(x, 0, 1, c.height)
  for (let y = 0; y < c.height; y += 4) ctx.fillRect(0, y, c.width, 1)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.wrapS = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}

function ledBoards(tex) {
  const g = new THREE.Group()
  const face = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
  face.color.setScalar(0.85)
  const body = new THREE.MeshStandardMaterial({ color: '#16171a', roughness: 0.6 })
  const add = (cx, cz, len, ry) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(len, 0.9, 0.3), body)
    box.position.set(cx, 0.55, cz); box.rotation.y = ry
    const geo = new THREE.PlaneGeometry(len, 0.82)
    const uv = geo.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (len / 30))   // one ad loop every 30 m
    const f = new THREE.Mesh(geo, face)
    f.position.set(cx, 0.55, cz); f.rotation.y = ry
    f.translateZ(0.151)
    g.add(box, f)
  }
  add(-25, -38.6, 48, 0); add(25, -38.6, 48, 0)
  add(-34, 38.6, 30, Math.PI); add(34, 38.6, 30, Math.PI)
  add(-57, -16, 28, Math.PI / 2); add(-57, 16, 28, Math.PI / 2)
  add(57, -16, 28, -Math.PI / 2); add(57, 16, 28, -Math.PI / 2)
  g.traverse((o) => { if (o.isMesh) o.receiveShadow = true })
  return g
}

/* ─── Crowd motion ───────────────────────────────────────────── */
function animateCrowd(mesh, uniforms) {
  const mat = mesh.material.clone()
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = uniforms.uTime
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       vec2 cell = floor(position.xz * 1.4);
       float h = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
       float wave = sin(uTime * 1.3 - atan(position.z, position.x) * 3.0) * 0.5 + 0.5;
       float bounce = max(0.0, sin(uTime * (5.0 + h * 3.0) + h * 6.2831));
       transformed.y += bounce * (0.05 + wave * 0.14) * step(0.3, position.y);
       transformed.x += sin(uTime * 2.0 + h * 9.0) * 0.03;`,
    )
  }
  mesh.material = mat
}

/* ─── Players ────────────────────────────────────────────────── */
function recolor(srcMap, cols) {
  const img = srcMap.image
  const c = document.createElement('canvas')
  c.width = img.width; c.height = img.height
  const ctx = c.getContext('2d')
  ctx.drawImage(img, 0, 0)
  // palette order from blender/convert_character.py
  const PAL = ['skin', 'hair', 'dark', 'shirt', 'sleeve', 'pants', 'shoe', 'sole']
  const cw = c.width / PAL.length
  PAL.forEach((n, i) => { if (cols[n]) { ctx.fillStyle = cols[n]; ctx.fillRect(i * cw, 0, cw, c.height) } })
  const t = new THREE.CanvasTexture(c)
  t.flipY = srcMap.flipY
  t.colorSpace = srcMap.colorSpace
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter
  t.generateMipmaps = false
  return t
}

const SKINS = ['#f1c7a5', '#c68a5e', '#8d5a3b', '#e0ac85', '#5c3a26']
const HAIRS = ['#1d140e', '#3b2516', '#0d0d0d', '#6b4a2a', '#1d140e']

function makePlayer(heroGltf, cols) {
  const obj = cloneSkinned(heroGltf.scene)
  obj.traverse((o) => {
    if (o.isMesh) {
      o.material = o.material.clone()
      if (o.material.map) o.material.map = recolor(o.material.map, cols)
      o.castShadow = true
      o.frustumCulled = false
    }
  })
  const mixer = new THREE.AnimationMixer(obj)
  const actions = {}
  heroGltf.animations.forEach((clip) => { actions[clip.name] = mixer.clipAction(clip) })
  return { obj, mixer, actions, anim: null }
}

function play(p, name, timeScale) {
  const a = p.actions[name]
  if (!a) return
  a.timeScale = timeScale
  if (p.anim === name) return
  a.reset().play()
  if (p.anim) p.actions[p.anim].crossFadeTo(a, 0.3, false)
  p.anim = name
}

function ballTexture() {
  const c = document.createElement('canvas')
  c.width = 256; c.height = 128
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#fafafa'; ctx.fillRect(0, 0, 256, 128)
  ctx.fillStyle = '#c8102e'
  for (let i = 0; i < 8; i++) {
    ctx.beginPath()
    const x = (i % 4) * 64 + 32 + (i > 3 ? 32 : 0), y = i > 3 ? 92 : 36
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2
      ctx.lineTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14)
    }
    ctx.fill()
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

/**
 * @param city   loaded city gltf
 * @param hero   loaded hero gltf (cloned into the players)
 * @returns {{ group, update(dt, t, playerPos) }}
 */
export function buildStadium(city, hero) {
  const group = new THREE.Group()
  group.name = 'StadiumFit'
  const uniforms = { uTime: { value: 0 } }

  // pitch
  const pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(PITCH_W, PITCH_D),
    new THREE.MeshStandardMaterial({ map: pitchTexture(), bumpMap: grainTexture(), bumpScale: 1.2, roughness: 0.92 }),
  )
  pitch.rotation.x = -Math.PI / 2
  pitch.position.y = 0.118
  pitch.receiveShadow = true
  group.add(pitch)

  // LED boards
  const led = ledTexture()
  group.add(ledBoards(led))

  // crowd + hide replaced meshes
  city.scene.traverse((o) => {
    if (!o.isMesh) return
    if (isReplacedStadiumMesh(o)) o.visible = false
    if (o.name === 'Stadium_Crowd') animateCrowd(o, uniforms)
  })

  // players
  const players = []
  const training = { shirt: '#1b2442', sleeve: '#c8102e', pants: '#1b2442', shoe: '#121212', sole: '#c8102e' }
  const keeper = { shirt: '#16a35a', sleeve: '#16a35a', pants: '#0b3d24', shoe: '#121212', sole: '#e8ff5a' }
  const kitOf = (i) => ({ ...training, skin: SKINS[i % SKINS.length], hair: HAIRS[(i * 3) % HAIRS.length] })

  // warm-up lap: 8 jogging in pairs round an ellipse
  for (let i = 0; i < 8; i++) {
    const p = makePlayer(hero, kitOf(i))
    p.role = 'lap'; p.phase = -Math.floor(i / 2) * 0.05; p.lane = i % 2 ? 1.1 : 0
    players.push(p)
  }
  // passing square: 4 players, ball goes round
  const square = [[-8, -8], [8, -8], [8, 8], [-8, 8]].map(([x, z]) => [x - 20, z])
  for (let i = 0; i < 4; i++) {
    const p = makePlayer(hero, kitOf(i + 8))
    p.role = 'square'; p.home = square[i]
    players.push(p)
  }
  // keepers
  for (const sg of [-1, 1]) {
    const p = makePlayer(hero, { ...keeper, skin: SKINS[sg > 0 ? 1 : 3], hair: HAIRS[0] })
    p.role = 'gk'; p.side = sg
    players.push(p)
  }
  players.forEach((p) => group.add(p.obj))

  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), new THREE.MeshStandardMaterial({ map: ballTexture(), roughness: 0.4 }))
  ball.castShadow = true
  group.add(ball)
  const ballState = { from: 0, t: 0 }

  function update(dt, time, playerPos) {
    uniforms.uTime.value = time
    led.offset.x = (led.offset.x + dt * 0.035) % 1
    // only animate the people when the visitor is close enough to see them
    const near = !playerPos || Math.hypot(playerPos.x, playerPos.z) < 140
    if (!near) return

    // ball passes round the square every 1.6 s
    ballState.t += dt / 1.6
    if (ballState.t >= 1) { ballState.t -= 1; ballState.from = (ballState.from + 1) % 4 }
    const a = square[ballState.from], b = square[(ballState.from + 1) % 4]
    const bt = ballState.t
    ball.position.set(a[0] + (b[0] - a[0]) * bt, 0.23 + Math.sin(bt * Math.PI) * 0.25, a[1] + (b[1] - a[1]) * bt)
    ball.rotation.x += dt * 9; ball.rotation.z += dt * 4

    for (const p of players) {
      let x, z, vx = 0, vz = 0
      if (p.role === 'lap') {
        const rx = 45 + p.lane, rz = 29 + p.lane, w = 3.0 / ((rx + rz) / 2)    // ~3 m/s
        const ang = time * w + p.phase * Math.PI * 2
        x = Math.cos(ang) * rx; z = Math.sin(ang) * rz
        vx = -Math.sin(ang) * rx; vz = Math.cos(ang) * rz
        play(p, 'Run', 0.85)
      } else if (p.role === 'square') {
        // step towards the ball when it is coming to you, otherwise drift back to the cone
        const idx = square.indexOf(p.home)
        const incoming = (ballState.from + 1) % 4 === idx
        const tx = p.home[0] + (incoming ? (a[0] - p.home[0]) * 0.08 : 0)
        const tz = p.home[1] + (incoming ? (a[1] - p.home[1]) * 0.08 : 0)
        p.x ??= p.home[0]; p.z ??= p.home[1]
        const dx = tx - p.x, dz = tz - p.z, dd = Math.hypot(dx, dz)
        const sp = Math.min(dd * 2, 1.4)
        if (dd > 0.01) { p.x += (dx / dd) * sp * dt; p.z += (dz / dd) * sp * dt }
        x = p.x; z = p.z
        // face the ball
        vx = ball.position.x - x; vz = ball.position.z - z
        play(p, sp > 0.3 ? 'Walk' : 'Idle', 1)
      } else {
        // keeper shuffles along the goal line
        x = p.side * 50.6
        z = Math.sin(time * 0.6 + p.side) * 2.4
        vx = -p.side; vz = 0
        const zs = Math.abs(Math.cos(time * 0.6 + p.side) * 2.4 * 0.6)
        play(p, zs > 0.4 ? 'Walk' : 'Idle', 0.9)
      }
      p.obj.position.set(x, 0.1, z)
      if (vx || vz) p.obj.rotation.y = Math.atan2(vx, vz)   // the model's front is +Z
      p.mixer.update(dt)
    }
  }

  return { group, update }
}
