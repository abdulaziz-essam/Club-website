/**
 * museumFit.js
 * ------------
 * The Vortex Museum.
 *
 *  - Outside: a proper entrance (glass doors, gold frame, lit sign) on the museum
 *    facade in the city (facade front at z ≈ -108, centred on x = -62).
 *  - Inside: a gallery hall built as its own room away from the city map
 *    (x 235..265, z -131..-109). It is only drawn while the camera is in there.
 *      · six paper-craft shadow boxes, one per history chapter (the same cut-paper
 *        dioramas as the Hall of History), each with its paper story card as a plaque
 *      · a cut-paper 30-years banner, a trophy cabinet, the 1994 shirt on a mannequin, a red runner
 *      · all surfaces are matte card (paperSurface) so the hall matches the paper pictures
 */
import * as THREE from 'three'
import { CHAPTERS } from '../data/chapters'
import { createMannequin } from './jersey'
import { buildPaperShadowBox, buildPaperPlaque } from './paperShadowBox'
import { dioramaImageURL } from '../components/history/paperTextures'
import { createPaper, makeCanvas, toTexture } from '../papercraft/paperKit'

export const MUSEUM_DOOR = { x: -62, z: -107.9 }
const MX = 250, MZ = -120, W = 30, D = 22, H = 6.5
export const MUSEUM_HALL = { x0: MX - W / 2, x1: MX + W / 2, z0: MZ - D / 2, z1: MZ + D / 2 }

/* ─── History pictures: paper-craft shadow boxes (same dioramas as the Hall of History) ─── */
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647) }

/** Picture of a chapter for the exhibit window (the paper diorama, flattened). */
export function chapterImageURL(i) {
  return dioramaImageURL(i)
}

/* ─── Paper surfaces for the hall (matte card instead of gloss and wood) ─── */
function paperSurface(color, { size = 256, repeat = [1, 1], planks = false, seed = 3 } = {}) {
  const [c, ctx] = makeCanvas(size, size)
  const p = createPaper(ctx, seed)
  p.rect(-4, -4, size + 8, size + 8, color, { lift: 0, edge: false, rough: 0 })
  if (planks) {
    // card-strip floorboards: each strip a slightly different shade, with a cut edge
    const r = rng(seed + 11)
    for (let y = 0; y < size; y += size / 8) {
      let x = -r() * size * 0.4
      while (x < size) {
        const len = size * (0.3 + r() * 0.3)
        ctx.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '60,30,10'},${0.04 + r() * 0.06})`
        ctx.fillRect(x, y, len, size / 8)
        ctx.fillStyle = 'rgba(60,30,10,0.25)'
        ctx.fillRect(x, y, 2, size / 8)
        x += len
      }
      ctx.fillStyle = 'rgba(60,30,10,0.3)'
      ctx.fillRect(0, y, size, 2)
    }
  }
  const t = toTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(...repeat)
  return t
}

/** The "30 years" banner as a cut-paper ribbon with paper lettering. */
function bannerCanvas() {
  const [c, ctx] = makeCanvas(2048, 400)
  const p = createPaper(ctx, 30)
  p.piece([[0, 40], [140, 60], [90, 200], [140, 340], [0, 360]], '#8f0b20', { lift: 2 })
  p.piece([[2048, 40], [1908, 60], [1958, 200], [1908, 340], [2048, 360]], '#8f0b20', { lift: 2 })
  p.rect(110, 20, 1828, 340, '#c8102e', { lift: 3 })
  p.rect(150, 50, 1748, 280, '#d42a40', { lift: 0.6 })
  p.text('30 YEARS OF VORTEX', 1024, 165, { font: "150px 'Permanent Marker'", color: '#f6d36a', lift: 3 })
  p.text('1994 · 2024 · Built on fire. Driven by hunger.', 1024, 285, { font: "56px 'Patrick Hand'", color: '#fbf6ec', lift: 1 })
  return toTexture(c)
}

/* ─── Build ─────────────────────────────────────────────────── */
export function buildMuseum() {
  const hall = new THREE.Group()
  hall.name = 'MuseumHall'
  // everything is matte card: gold card trim, red paper walls, brown card panels
  const gold = new THREE.MeshStandardMaterial({ map: paperSurface('#d9a93a', { seed: 7 }), roughness: 1 })
  const wallMat = new THREE.MeshStandardMaterial({ map: paperSurface('#8f1a28', { repeat: [6, 2], seed: 4 }), roughness: 1 })
  const wainscot = new THREE.MeshStandardMaterial({ map: paperSurface('#5a3420', { repeat: [6, 1], seed: 5 }), roughness: 1 })
  const dark = new THREE.MeshStandardMaterial({ map: paperSurface('#2a1e24', { repeat: [4, 4], seed: 9 }), roughness: 1 })

  // floor, ceiling, walls
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: paperSurface('#a87e50', { planks: true, repeat: [W / 4, D / 4], seed: 6 }), roughness: 1 }))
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
  const runner = new THREE.Mesh(new THREE.PlaneGeometry(3.2, D - 3), new THREE.MeshStandardMaterial({ map: paperSurface('#c8102e', { repeat: [1, 6], seed: 8 }), roughness: 1 }))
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
    const cy = 3.55
    const pic = buildPaperShadowBox(i, ch, 3.6)
    const ph = pic.height
    pic.group.position.set(0, cy, 0.02)
    g.add(pic.group)
    const plaque = buildPaperPlaque(ch, 2.1)
    plaque.mesh.position.set(0, cy - ph / 2 - 0.25 - plaque.height / 2, 0.04)
    g.add(plaque.mesh)
    // picture light + soft cone
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 0.1), dark)
    bar.position.set(0, cy + ph / 2 + 0.45, pic.depth + 0.25)
    g.add(bar)
    hall.add(g)

    // camera shot for this picture (looking at the wall)
    const n = new THREE.Vector3(Math.sin(sl.ry), 0, Math.cos(sl.ry))     // wall normal into the hall
    // screen-right when facing the wall: shift the shot so the picture sits left of the info window
    const right = new THREE.Vector3().crossVectors(n.clone().negate(), new THREE.Vector3(0, 1, 0))
    exhibits.push({
      i,
      pin: new THREE.Vector3(sl.x, cy + ph / 2 + 0.5, sl.z).addScaledVector(n, 0.4),
      cam: new THREE.Vector3(sl.x, 2.9, sl.z).addScaledVector(n, 8.2).addScaledVector(right, 2.2),
      look: new THREE.Vector3(sl.x, 2.75, sl.z).addScaledVector(right, 2.2),
    })
  })

  // back wall: banner + trophy cabinet
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(11, 11 * 400 / 2048), new THREE.MeshBasicMaterial({ map: bannerCanvas(), transparent: true }))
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
    const cup = new THREE.Mesh(cupGeo, k % 2 ? new THREE.MeshStandardMaterial({ map: paperSurface('#cfd3d8', { seed: 10 }), roughness: 1 }) : gold)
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
  const old = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), new THREE.MeshStandardMaterial({ map: paperSurface('#9a6a3c', { seed: 12 }), roughness: 1 }))
  old.position.set(MX, 1.26, MZ + 2.5)
  hall.add(ped, old)

  // exit door (south wall)
  const exitFrame = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.6, 0.1), gold)
  exitFrame.position.set(MX, 1.8, MZ + D / 2 - 0.05)
  const exitDoor = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 3.4), new THREE.MeshStandardMaterial({ map: paperSurface('#1f3346', { seed: 13 }), roughness: 1 }))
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
  sctx.fillStyle = '#e2b84a'; sctx.font = "800 96px 'Permanent Marker', 'Arial Black', sans-serif"; sctx.textAlign = 'center'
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
