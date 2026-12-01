/**
 * CityHub.jsx
 * -----------
 * The whole Vortex FC website as one 3D club quarter, seen from above.
 *
 *  - Map view: the camera circles high over the city (drag to turn, wheel to zoom).
 *    Each section has a pin over its building, and there are cards along the bottom.
 *  - Picking a section flies the camera there and opens its window (CityPanels.jsx):
 *      Club Store   → inside the store, section pins on the rails + the store window
 *      Vortex Arena → over the pitch (players training) + matches window
 *      Tickets      → the ticket windows outside the arena + the ticket window
 *      Museum       → flies to the new museum doors, fades inside the gallery hall;
 *                     click a history picture to walk up to it and read about it
 *  - City: /falcon_city_compressed.glb (Draco), real scale (1 unit = 1 m), traffic loops.
 *  - Store fit-out, stadium life and the museum come from src/three/*.
 */

import { useState, Suspense, useRef, useEffect, useCallback, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useGLTF, Environment, Html } from '@react-three/drei'
import * as THREE from 'three'
import { buildStore, isReplacedStoreMesh } from '../three/storeFit'
import { buildStadium } from '../three/stadiumFit'
import { buildMuseum, MUSEUM_HALL } from '../three/museumFit'
import { KITS } from '../three/jersey'
import { CHAPTERS } from '../data/chapters'
import { ShopPanel, ArenaPanel, MuseumPanel, TicketsPanel, ExhibitPanel } from './CityPanels'
import SketchEffect from '../sketch/SketchEffect'
import './CityHub.css'

const CITY_URL = '/falcon_city_compressed.glb'
const HERO_URL = '/models/hero.glb'          // used for the players training in the stadium
const SKY_URL = '/models/sky_1k.hdr'

const V = (x, y, z) => new THREE.Vector3(x, y, z)

/* Sections on the map: pin position + where the camera goes */
const PLACES = {
  store:   { label: 'Club Store',   icon: '👕', sub: 'Shirts & more',     pin: V(0, 24, -118),   cam: V(0, 8.2, -104.6), look: V(0, 0.4, -119.5), color: '#CE1126', glow: 'rgba(206,17,38,0.55)' },
  arena:   { label: 'Vortex Arena', icon: '🏟', sub: 'Matches & pitch',   pin: V(0, 34, 0),      cam: V(0, 17, 45),      look: V(0, 0, -4),       color: '#FFD700', glow: 'rgba(255,215,0,0.55)' },
  tickets: { label: 'Tickets',      icon: '🎟', sub: 'Matches & members', pin: V(0, 10, -72),    cam: V(0, 4.6, -86),    look: V(0, 3, -64),      color: '#9966ff', glow: 'rgba(153,102,255,0.55)' },
  museum:  { label: 'Museum',       icon: '🏛', sub: 'Our history',       pin: V(-62, 24, -120), cam: V(-62, 3.6, -95),  look: V(-62, 3.2, -108), color: '#ff8a3d', glow: 'rgba(255,138,61,0.55)' },
}
const PITCH_SHOT = { cam: V(-6, 1.7, 30), look: V(0, 1.2, 0) }
const MAP = { center: V(0, 12, -62), radius: 170, height: 115, minR: 70, maxR: 260 }

/* Store section pins (rails) → open that part of the store window */
const STORE_PINS = [
  { label: 'Home Kit',   kit: 'home',     p: V(-11.7, 3.4, -124.2) },
  { label: 'Third Kit',  kit: 'third',    p: V(-11.7, 3.4, -119.0) },
  { label: 'Training',   kit: 'training', p: V(-11.7, 3.4, -114.1) },
  { label: 'Away Kit',   kit: 'away',     p: V(11.7, 3.4, -124.2) },
  { label: 'Goalkeeper', kit: 'gk',       p: V(11.7, 3.4, -119.0) },
  { label: 'Retro',      kit: 'retro',    p: V(11.7, 3.4, -114.1) },
]

/* ─── 3D world + camera ─────────────────────────────────────── */
function CityWorld({ view, onLoaded, onPick, onStorePin, onExhibit }) {
  const city = useGLTF(CITY_URL)
  const hero = useGLTF(HERO_URL)
  const { camera, gl } = useThree()
  const sun = useRef()

  const world = useMemo(() => {
    const mixer = new THREE.AnimationMixer(city.scene)
    const trafficActions = city.animations.map((clip) => mixer.clipAction(clip))
    city.scene.traverse((o) => {
      if (!o.isMesh) return
      o.castShadow = true; o.receiveShadow = true
      if (isReplacedStoreMesh(o)) o.visible = false        // old blocky racks → store fit-out
    })
    const store = buildStore(() => {})
    const stadium = buildStadium(city, hero)
    const museum = buildMuseum()
    return { mixer, trafficActions, store, stadium, museum }
  }, [city, hero])

  useEffect(() => { onLoaded() }, [world, onLoaded])
  useEffect(() => {
    world.trafficActions.forEach((a) => a.reset().play())
    return () => world.mixer.stopAllAction()
  }, [world])

  /* map orbit: drag to turn, wheel to zoom */
  const orbit = useRef({ angle: 0.35, radius: MAP.radius, drag: false, lastX: 0, idle: 0, moved: 0 })
  useEffect(() => {
    const el = gl.domElement
    const down = (e) => { const o = orbit.current; o.drag = true; o.lastX = e.clientX; o.moved = 0 }
    const move = (e) => {
      const o = orbit.current
      if (!o.drag) return
      o.angle -= (e.clientX - o.lastX) * 0.005
      o.moved += Math.abs(e.clientX - o.lastX)
      o.lastX = e.clientX; o.idle = 0
    }
    const up = () => { orbit.current.drag = false }
    const wheel = (e) => {
      if (view.mode !== 'map') return
      e.preventDefault()
      const o = orbit.current
      o.radius = THREE.MathUtils.clamp(o.radius * (e.deltaY > 0 ? 1.1 : 0.9), MAP.minR, MAP.maxR)
      o.idle = 0
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.removeEventListener('wheel', wheel)
    }
  }, [gl, view.mode])

  /* where the camera should be for the current view */
  const shot = useMemo(() => {
    if (view.mode === 'place') {
      if (view.id === 'arena' && view.pitch) return PITCH_SHOT
      return PLACES[view.id]
    }
    if (view.mode === 'museum') {
      if (view.exhibit != null) return world.museum.exhibits[view.exhibit]
      return world.museum.overview
    }
    return null
  }, [view, world])

  const cur = useRef({ look: V(0, 0, -60), init: false })
  const tmp = useMemo(() => ({ cam: V(0, 0, 0), look: V(0, 0, 0) }), [])

  // a "cut" (through the museum doors) jumps straight to the new shot
  useEffect(() => {
    if (view.cut && shot) {
      camera.position.copy(shot.cam)
      cur.current.look.copy(shot.look)
      cur.current.init = true
    }
  }, [view, shot, camera])

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    world.mixer.update(dt)

    if (shot) {
      tmp.cam.copy(shot.cam); tmp.look.copy(shot.look)
      tmp.cam.y += Math.sin(state.clock.elapsedTime * 0.5) * 0.05     // a little life in the shot
    } else {
      const o = orbit.current
      o.idle += dt
      if (!o.drag && o.idle > 2) o.angle += dt * 0.025
      tmp.look.copy(MAP.center)
      const h = MAP.height * (o.radius / MAP.radius)
      tmp.cam.set(MAP.center.x + Math.sin(o.angle) * o.radius, h, MAP.center.z + Math.cos(o.angle) * o.radius)
    }
    if (!cur.current.init) { camera.position.copy(tmp.cam); cur.current.look.copy(tmp.look); cur.current.init = true }
    const k = 1 - Math.exp(-(shot ? 2.0 : 1.6) * dt)
    camera.position.lerp(tmp.cam, k)
    cur.current.look.lerp(tmp.look, k)
    camera.lookAt(cur.current.look)

    // the museum hall is only drawn while you're in it
    world.museum.hall.visible = camera.position.x > MUSEUM_HALL.x0 - 20
    world.stadium.update(dt, state.clock.elapsedTime, null)

    // sun shadows follow what you're looking at; wider (softer) over the map
    const l = sun.current
    if (l) {
      const s = shot ? 45 : 170
      if (l.shadow.camera.right !== s) {
        l.shadow.camera.left = -s; l.shadow.camera.right = s; l.shadow.camera.top = s; l.shadow.camera.bottom = -s
        l.shadow.camera.updateProjectionMatrix()
      }
      const c = cur.current.look
      l.position.set(c.x - 60, 110, c.z + 45)
      l.target.position.copy(c)
      l.target.updateMatrixWorld()
    }
  })

  const pinClick = (fn) => (e) => {
    e.stopPropagation()
    if (orbit.current.moved > 6) return       // that was a drag, not a click
    fn()
  }

  return (
    <>
      <directionalLight
        ref={sun}
        intensity={2.4}
        color="#fff4e2"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.05}
        shadow-camera-far={400}
      />
      <primitive object={city.scene} />
      <primitive object={world.store.group} />
      <primitive object={world.stadium.group} />
      <primitive object={world.museum.entrance} />
      <primitive object={world.museum.hall} />

      {view.mode === 'map' && Object.entries(PLACES).map(([id, p]) => (
        <Html key={id} position={p.pin} center zIndexRange={[20, 10]}>
          <button className="city-pin" style={{ '--pin': p.color }} onClick={pinClick(() => onPick(id))}>
            <span className="city-pin-icon">{p.icon}</span>
            <span className="city-pin-label">{p.label}</span>
          </button>
        </Html>
      ))}

      {view.mode === 'place' && view.id === 'store' && STORE_PINS.map((s) => (
        <Html key={s.label} position={s.p} center zIndexRange={[20, 10]}>
          <button
            className="city-pin city-pin--small"
            style={{ '--pin': KITS[s.kit].base === '#f3f2ee' ? '#c8102e' : KITS[s.kit].base }}
            onClick={pinClick(() => onStorePin(s.kit))}
          >
            <span className="city-pin-label">{s.label}</span>
          </button>
        </Html>
      ))}

      {view.mode === 'museum' && world.museum.exhibits.map((ex) => (
        <Html key={ex.i} position={ex.pin} center zIndexRange={[20, 10]}>
          <button
            className={`city-pin city-pin--small ${view.exhibit === ex.i ? 'city-pin--on' : ''}`}
            style={{ '--pin': '#c99a2e' }}
            onClick={pinClick(() => onExhibit(ex.i))}
          >
            <span className="city-pin-label">{CHAPTERS[ex.i].year} · {CHAPTERS[ex.i].era}</span>
          </button>
        </Html>
      ))}
    </>
  )
}

/* ─── Main component ────────────────────────────────────────── */
export default function CityHub() {
  const [loaded, setLoaded] = useState(false)
  const [hovered, setHovered] = useState(null)
  const [view, setView] = useState(() => {
    // dev: /?view=store|arena|tickets|museum
    const v = import.meta.env.DEV && new URLSearchParams(location.search).get('view')
    const ex = new URLSearchParams(location.search).get('exhibit')
    if (v === 'museum') return ex ? { mode: 'museum', cut: true, exhibit: +ex } : { mode: 'museum', cut: true }
    return v ? { mode: 'place', id: v } : { mode: 'map' }
  })
  const [panel, setPanel] = useState(() => {
    const ex = import.meta.env.DEV && new URLSearchParams(location.search).get('exhibit')
    return ex && !location.search.includes('nopanel') ? { type: 'exhibit', i: +ex } : null
  })
  const [bag, setBag] = useState([])
  const [fade, setFade] = useState(false)
  const timers = useRef([])

  const handleLoaded = useCallback(() => setLoaded(true), [])
  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)) }
  const clearTimers = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // fly to a place and open its window once the camera has (mostly) arrived
  const pick = useCallback((id, then) => {
    clearTimers()
    setPanel(null)
    setView({ mode: 'place', id })
    if (id === 'museum') {
      // fly to the doors, fade, and step inside the gallery
      later(() => setFade(true), 1700)
      later(() => { setView({ mode: 'museum', cut: true }); setFade(false) }, 2150)
      // then walk up to the first history picture
      later(() => { setView({ mode: 'museum', exhibit: 0 }); setPanel({ type: 'exhibit', i: 0 }) }, 3400)
      return
    }
    const p = then ?? (id === 'store' ? { type: 'shop', section: null }
      : id === 'arena' ? { type: 'arena' }
      : { type: 'tickets', tab: 'tickets' })
    later(() => setPanel(p), 1100)
  }, [])

  const backToMap = useCallback(() => {
    clearTimers()
    setPanel(null)
    if (view.mode === 'museum') {
      // out through the doors, then up over the city
      setFade(true)
      later(() => { setView({ mode: 'place', id: 'museum', cut: true }); setFade(false) }, 400)
      later(() => setView({ mode: 'map' }), 1000)
      return
    }
    setView({ mode: 'map' })
  }, [view.mode])

  const openExhibit = useCallback((i) => {
    setView({ mode: 'museum', exhibit: i })
    setPanel({ type: 'exhibit', i })
  }, [])

  const openStorePin = useCallback((kit) => {
    setPanel({ type: 'shop', section: kit === 'training' ? 'training' : 'shirts', kit })
  }, [])

  // Esc: close the window, then go back to the map
  useEffect(() => {
    const key = (e) => {
      if (e.target instanceof HTMLInputElement || e.code !== 'Escape') return
      if (panel) setPanel(null)
      else if (view.mode !== 'map') backToMap()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [panel, view.mode, backToMap])

  const bagTotal = bag.reduce((s, b) => s + b.price, 0)
  const title = view.mode === 'map' ? 'Vortex FC · Club Quarter'
    : view.mode === 'museum' ? 'Vortex Museum'
    : PLACES[view.id]?.label
  const hint = view.mode === 'map' ? 'Pick a place · drag to turn · scroll to zoom'
    : view.mode === 'museum' ? 'Click a picture to look closer'
    : view.id === 'store' ? 'Click a section on the rails, or use the store window'
    : ''
  const placePanel = (id) => (id === 'store' ? { type: 'shop', section: null } : id === 'arena' ? { type: 'arena' } : { type: 'tickets', tab: 'tickets' })

  return (
    <div className={`city-hub-wrapper ${import.meta.env.DEV && location.search.includes('noui') ? 'city-noui' : ''}`}>

      {!loaded && (
        <div className="city-hub-overlay">
          <div className="city-hub-spinner" />
          <p className="city-hub-loading-text">Loading the club quarter…</p>
        </div>
      )}

      <div className="city-hub-spline" aria-hidden="true">
        <Canvas
          shadows
          camera={{ position: [60, 120, 100], fov: 50, near: 0.1, far: 2000 }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.0 }}
          style={{ width: '100%', height: '100%' }}
        >
          <fog attach="fog" args={['#c4d2e2', 260, 900]} />
          <hemisphereLight args={['#dfeaff', '#5a5a48', 0.6]} />
          <Suspense fallback={null}>
            <Environment files={SKY_URL} background environmentIntensity={0.9} />
            <CityWorld view={view} onLoaded={handleLoaded} onPick={pick} onStorePin={openStorePin} onExhibit={openExhibit} />
          </Suspense>
          {/* chalk everywhere, except inside the paper-craft museum */}
          <SketchEffect enabled={view.mode !== 'museum'} />
        </Canvas>
      </div>

      {loaded && (
        <div className="city-hub-hud-top">
          <span className="city-hub-place">{title}</span>
          {hint && <span className="city-hub-hint">{hint}</span>}
        </div>
      )}

      {loaded && view.mode !== 'map' && (
        <button className="city-hub-back" onClick={backToMap}>← Back to map</button>
      )}

      {loaded && view.mode === 'museum' && !panel && (
        <button className="city-hub-reopen" onClick={() => setPanel({ type: 'museum' })}>📜 Club story & timeline</button>
      )}

      {loaded && view.mode === 'place' && !panel && view.id !== 'museum' && (
        <button className="city-hub-reopen" onClick={() => setPanel(placePanel(view.id))}>
          Open {PLACES[view.id]?.label} window
        </button>
      )}

      {loaded && bag.length > 0 && (
        <button
          className="city-hub-bag"
          onClick={() => {
            if (view.mode === 'place' && view.id === 'store') setPanel({ type: 'shop', section: 'bag' })
            else pick('store', { type: 'shop', section: 'bag' })
          }}
        >
          🛍 {bag.length} · £{bagTotal}
        </button>
      )}

      {loaded && view.mode === 'map' && (
        <div className="city-hub-cards" role="navigation" aria-label="Club sections">
          {Object.entries(PLACES).map(([id, card]) => (
            <button
              key={id}
              className={`city-hub-card ${hovered === id ? 'city-hub-card--hovered' : ''}`}
              style={{ '--card-color': card.color, '--card-glow': card.glow }}
              onMouseEnter={() => setHovered(id)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => pick(id)}
              aria-label={`Go to ${card.label}`}
            >
              <span className="city-hub-card-icon">{card.icon}</span>
              <span className="city-hub-card-label">{card.label}</span>
              <span className="city-hub-card-sub">{card.sub}</span>
              <span className="city-hub-card-arrow">→</span>
            </button>
          ))}
        </div>
      )}

      {panel && (
        <div className="city-panel-layer">
          {panel.type === 'shop' && (
            <ShopPanel
              view={panel}
              onView={(v) => setPanel({ type: 'shop', ...v })}
              bag={bag}
              onAdd={(item) => setBag((b) => [...b, item])}
              onRemove={(i) => setBag((b) => b.filter((_, j) => j !== i))}
              onClose={() => setPanel(null)}
            />
          )}
          {panel.type === 'arena' && (
            <ArenaPanel
              inside={!!view.pitch}
              onPitch={() => setView((v) => ({ ...v, pitch: !v.pitch }))}
              onTickets={() => pick('tickets')}
              onClose={() => setPanel(null)}
            />
          )}
          {panel.type === 'tickets' && (
            <TicketsPanel tab={panel.tab} onTab={(tab) => setPanel({ type: 'tickets', tab })} onClose={() => setPanel(null)} />
          )}
          {panel.type === 'museum' && <MuseumPanel onClose={() => setPanel(null)} />}
          {panel.type === 'exhibit' && (
            <ExhibitPanel
              i={panel.i}
              onGo={openExhibit}
              onClose={() => { setPanel(null); setView({ mode: 'museum' }) }}
            />
          )}
        </div>
      )}

      <div className={`city-fade ${fade ? 'city-fade--on' : ''}`} aria-hidden="true" />
    </div>
  )
}

useGLTF.preload(CITY_URL)
useGLTF.preload(HERO_URL)
