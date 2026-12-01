/**
 * storeFit.js
 * -----------
 * Re-fits the inside of the Official Club Store (coordinates are three.js world
 * metres; the store box spans x -30..30, z -131..-105, floor at y 0.3).
 *
 *  - Hides the old blocky kit racks / mannequins (StoreRetail_*) from the city GLB.
 *  - Six sections on clothing rails, each with a hanging sign, real shirts on
 *    hangers and a face-out shirt towards the main aisle:
 *      left:  Home Kit · Third Kit · Training      right: Away Kit · Goalkeeper · Retro
 *  - A kit wall on the left wall showing every shirt face-out.
 *  - Four mannequins by the entrance wearing the kits.
 *  - Returns hotspots so the player can press E to inspect a shirt.
 */
import * as THREE from 'three'
import { KITS, KIT_IDS, createShirtInstances, createShirt, createMannequin, hangerGeometry, SHIRT_H } from './jersey'

const FLOOR = 0.3
const RAIL_Y = 1.74 + FLOOR
const RAIL_ZS = [-124.2, -119.0, -114.1]
const LEFT = ['home', 'third', 'training']
const RIGHT = ['away', 'gk', 'retro']

export const STORE_BOUNDS = { x0: -30, x1: 30, z0: -131, z1: -105 }

/** names of GLB meshes replaced by this fit-out */
export const isReplacedStoreMesh = (o) => o.name.startsWith('StoreRetail_') || o.name === 'StoreDetails_PriceTag'

const chrome = new THREE.MeshStandardMaterial({ color: '#cfd3d8', roughness: 0.18, metalness: 0.95 })
const graphite = new THREE.MeshStandardMaterial({ color: '#26282c', roughness: 0.6, metalness: 0.2 })

function signTexture(title, sub, color) {
  const c = document.createElement('canvas')
  c.width = 1024; c.height = 320
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#111215'; ctx.fillRect(0, 0, c.width, c.height)
  ctx.fillStyle = color; ctx.fillRect(0, c.height - 26, c.width, 26)
  ctx.fillStyle = '#d4a72c'; ctx.fillRect(56, 70, 10, 150)
  ctx.font = "800 120px 'Permanent Marker', 'Arial Black', sans-serif"
  ctx.fillStyle = '#ffffff'; ctx.textBaseline = 'middle'
  ctx.fillText(title.toUpperCase(), 96, 128)
  ctx.font = "500 46px 'Patrick Hand', Arial, sans-serif"
  ctx.fillStyle = 'rgba(255,255,255,0.65)'
  ctx.fillText(sub, 100, 228)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function doubleSign(w, h, tex) {
  const g = new THREE.Group()
  const board = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.04, 0.05), graphite)
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.35 })
  const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)
  f.position.z = 0.027
  const b = f.clone()
  b.rotation.y = Math.PI
  b.position.z = -0.027
  g.add(board, f, b)
  return g
}

function kitColor(id) { return KITS[id].base === '#f3f2ee' ? '#c8102e' : KITS[id].base }

/**
 * @param addBlock (x0, z0, x1, z1, top) → marks the collision grid solid
 * @returns {{ group: THREE.Group, hotspots: object[] }}
 */
export function buildStore(addBlock) {
  const group = new THREE.Group()
  group.name = 'StoreFit'
  const hotspots = []
  const hang = hangerGeometry()
  const hangerMats = []          // hook/bar instance matrices
  const shirtMats = Object.fromEntries(KIT_IDS.map((k) => [k, []]))
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1)
  const place = (x, y, z, ry) => m4.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(0, ry, 0)), one).clone()
  let seed = 3
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

  /* ── rails ── */
  const sides = [{ ids: LEFT, sgn: -1 }, { ids: RIGHT, sgn: 1 }]
  for (const { ids, sgn } of sides) {
    ids.forEach((kit, i) => {
      const z = RAIL_ZS[i]
      const xin = sgn * 11.7, xout = sgn * 16.8
      const len = Math.abs(xout - xin), cx = (xin + xout) / 2
      // rail + uprights + feet
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, len + 0.1, 12), chrome)
      rail.rotation.z = Math.PI / 2
      rail.position.set(cx, RAIL_Y, z)
      group.add(rail)
      for (const x of [xin, xout]) {
        const up = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, RAIL_Y - FLOOR, 10), chrome)
        up.position.set(x, (RAIL_Y + FLOOR) / 2, z)
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.62), chrome)
        foot.position.set(x, FLOOR + 0.015, z)
        group.add(up, foot)
      }
      // shirts on hangers; they face the main aisle (x = 0)
      const ry = sgn < 0 ? Math.PI / 2 : -Math.PI / 2
      const n = 30
      for (let s = 0; s < n; s++) {
        const t = s / (n - 1)
        const x = xin + (xout - xin) * (0.04 + 0.92 * t) + (rnd() - 0.5) * 0.03
        const jit = (rnd() - 0.5) * 0.06
        shirtMats[kit].push(place(x, RAIL_Y - 0.11 - SHIRT_H + 0.012, z + (rnd() - 0.5) * 0.02, ry + jit))
        hangerMats.push(place(x, RAIL_Y + 0.005, z, ry + jit))
      }
      // sign on a post above the aisle end of the rail
      const k = KITS[kit]
      const sign = doubleSign(1.5, 0.47, signTexture(k.section, `${k.name.replace(/ 26\/27/, '')} · £${k.price}`, kitColor(kit)))
      sign.position.set(xin, RAIL_Y + 0.75, z)
      sign.rotation.y = Math.PI / 2
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.52, 8), chrome)
      post.position.set(xin, RAIL_Y + 0.26, z)
      group.add(sign, post)
      addBlock(Math.min(xin, xout) - 0.3, z - 0.36, Math.max(xin, xout) + 0.3, z + 0.36, RAIL_Y)
      hotspots.push({ id: `rail-${kit}`, type: 'shop', kit, x: xin - sgn * 0.9, z, r: 1.9, label: `View ${k.name} — £${k.price}` })
    })
  }

  /* ── kit wall (left wall) ── */
  const wallX = -29.5
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.9, 14.6), graphite)
  wall.position.set(wallX - 0.03, FLOOR + 1.85, -116.6)
  group.add(wall)
  const wallSign = doubleSign(4.2, 0.6, signTexture('Kit Wall', 'Every 26/27 shirt · Home · Away · Third · GK · Retro', '#c8102e'))
  wallSign.position.set(wallX + 0.06, FLOOR + 3.7, -116.6)
  wallSign.rotation.y = Math.PI / 2
  group.add(wallSign)
  const armGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.3, 6)
  let w = 0
  for (const yHem of [FLOOR + 2.0, FLOOR + 0.82]) {
    for (let z = -123.4; z <= -109.6; z += 1.15) {
      const kit = KIT_IDS[w++ % KIT_IDS.length]
      shirtMats[kit].push(place(wallX + 0.22, yHem, z, Math.PI / 2))
      hangerMats.push(place(wallX + 0.22, yHem + SHIRT_H + 0.098, z, Math.PI / 2))
      const arm = new THREE.Mesh(armGeo, chrome)
      arm.rotation.z = Math.PI / 2
      arm.position.set(wallX + 0.15, yHem + SHIRT_H + 0.12, z)
      group.add(arm)
    }
  }
  addBlock(-30.5, -124.2, wallX + 0.6, -109, 3)
  hotspots.push({ id: 'kitwall', type: 'shop', kit: 'home', x: -27.4, z: -116.6, r: 3.2, label: 'Browse the Kit Wall' })

  /* ── instanced shirts + hangers ── */
  for (const kit of KIT_IDS) if (shirtMats[kit].length) group.add(createShirtInstances(kit, shirtMats[kit]))
  for (const [geo, mat] of [[hang.hook, chrome], [hang.bar, new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.5 })]]) {
    const im = new THREE.InstancedMesh(geo, mat, hangerMats.length)
    hangerMats.forEach((mx, i) => im.setMatrixAt(i, mx))
    group.add(im)
  }

  /* ── mannequins by the entrance ── */
  const plinthMat = new THREE.MeshStandardMaterial({ color: '#b30f28', roughness: 0.35, metalness: 0.1 })
  const manns = [[-20.3, 'home'], [-14.2, 'away'], [14.2, 'third'], [20.3, 'gk']]
  for (const [x, kit] of manns) {
    const z = -107.6
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.16, 40), plinthMat)
    plinth.position.set(x, FLOOR + 0.08, z)
    plinth.receiveShadow = true
    const m = createMannequin(kit)
    m.position.set(x, FLOOR + 0.16, z)
    m.rotation.y = Math.atan2(-x, -101 - z)          // turned towards the entrance / main aisle
    group.add(plinth, m)
    addBlock(x - 0.66, z - 0.66, x + 0.66, z + 0.66, 2)
    hotspots.push({ id: `mann-${kit}`, type: 'shop', kit, x, z: z - 1.3, r: 1.5, label: `View ${KITS[kit].name} — £${KITS[kit].price}` })
  }

  /* ── hero shirt in a glass case on the central plinth's front ── */
  const feature = createShirt('home')
  feature.scale.setScalar(1.35)
  feature.position.set(0, FLOOR + 1.0, -116.6)
  feature.rotation.y = 0
  group.add(feature)
  const caseMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 1.6, 0.5),
    new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transmission: 0.0, transparent: true, opacity: 0.12 }),
  )
  caseMesh.position.set(0, FLOOR + 1.45, -116.6)
  const caseBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 0.6), graphite)
  caseBase.position.set(0, FLOOR + 0.3, -116.6)
  group.add(caseMesh, caseBase)
  addBlock(-0.85, -116.95, 0.85, -116.25, 2.3)
  hotspots.push({ id: 'feature', type: 'shop', kit: 'home', x: 0, z: -115.2, r: 1.4, label: 'View the new Home Shirt 26/27 — £75' })

  group.traverse((o) => { if (o.isMesh && !o.isInstancedMesh) { o.castShadow = true; o.receiveShadow = true } })
  return { group, hotspots }
}
