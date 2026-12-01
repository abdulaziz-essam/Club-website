/**
 * CityPanels.jsx
 * --------------
 * The website's content, shown inside the city as windows that open when the
 * player walks up to a place and presses E (or picks it from the map menu):
 *
 *   shop    → Official Club Store (compact window): main sections first, then
 *             Shirts → colour (kit) + size, or another section's products
 *   tickets → Ticket window: next home matches → stand → quantity → pay (demo),
 *             plus a Membership tab
 *   arena   → Vortex Arena: fixtures + walk onto the pitch
 *   museum  → Vortex Museum: club story + history timeline
 */
import { useMemo, useRef, useState, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useNavigate } from 'react-router-dom'
import * as THREE from 'three'
import { KITS, shirtGeometries, shirtTextures, SHIRT_H } from '../three/jersey'
import { CHAPTERS } from '../data/chapters'
import { chapterImageURL } from '../three/museumFit'
import SketchEffect from '../sketch/SketchEffect'
import './CityPanels.css'

/* ─── Shell ──────────────────────────────────────────────────── */
function Panel({ eyebrow, title, onClose, onBack, children, footer, compact }) {
  return (
    <aside className={`city-panel ${compact ? 'city-panel--compact' : ''}`} role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
      <header className="city-panel-head">
        {onBack && <button className="city-panel-back" onClick={onBack} aria-label="Back">←</button>}
        <div className="city-panel-headtext">
          <div className="city-panel-eyebrow">{eyebrow}</div>
          <h2 className="city-panel-title">{title}</h2>
        </div>
        <button className="city-panel-close" onClick={onClose} aria-label="Close and keep exploring">✕</button>
      </header>
      <div className="city-panel-body">{children}</div>
      {footer && <footer className="city-panel-foot">{footer}</footer>}
    </aside>
  )
}

/* ─── 3D shirt viewer ───────────────────────────────────────── */
function SpinningShirt({ kit, drag }) {
  const ref = useRef()
  const mats = useMemo(() => {
    const t = shirtTextures(kit)
    const fabric = { roughness: 0.78, sheen: 0.6, sheenRoughness: 0.7, sheenColor: new THREE.Color('#ffffff') }
    return {
      body: [new THREE.MeshPhysicalMaterial({ map: t.front, ...fabric }), new THREE.MeshPhysicalMaterial({ color: KITS[kit].base, ...fabric })],
      back: new THREE.MeshPhysicalMaterial({ map: t.back, ...fabric }),
    }
  }, [kit])
  const g = shirtGeometries()
  useFrame((_, dt) => {
    if (!ref.current) return
    if (!drag.current.active) drag.current.rot += dt * 0.6
    ref.current.rotation.y = drag.current.rot
  })
  return (
    <group ref={ref} position={[0, -SHIRT_H / 2, 0]}>
      <mesh geometry={g.body} material={mats.body} />
      <mesh geometry={g.back} material={mats.back} />
    </group>
  )
}

function ShirtViewer({ kit }) {
  const drag = useRef({ active: false, rot: 0, x: 0 })
  return (
    <div
      className="city-shop-viewer"
      onPointerDown={(e) => { drag.current.active = true; drag.current.x = e.clientX; e.currentTarget.setPointerCapture(e.pointerId) }}
      onPointerMove={(e) => { if (drag.current.active) { drag.current.rot += (e.clientX - drag.current.x) * 0.01; drag.current.x = e.clientX } }}
      onPointerUp={() => { drag.current.active = false }}
    >
      <Canvas camera={{ position: [0, 0.02, 1.55], fov: 32 }} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}>
        <ambientLight intensity={0.55} />
        <directionalLight position={[1.5, 2, 2.5]} intensity={2.2} />
        <directionalLight position={[-2, 1, -2]} intensity={1.2} color="#ffd9d9" />
        <Suspense fallback={null}>
          <SpinningShirt kit={kit} drag={drag} />
        </Suspense>
        <SketchEffect transparent tint={0.55} />
      </Canvas>
      <span className="city-shop-viewer-hint">Drag to turn</span>
    </div>
  )
}

/* ─── Store data ────────────────────────────────────────────── */
const SHIRT_COLOURS = [
  { kit: 'home',  label: 'Home · Red',      swatch: '#c8102e' },
  { kit: 'away',  label: 'Away · White',    swatch: '#f3f2ee' },
  { kit: 'third', label: 'Third · Black',   swatch: '#141414' },
  { kit: 'gk',    label: 'Keeper · Green',  swatch: '#16a35a' },
  { kit: 'retro', label: '1994 · Stripes',  swatch: 'repeating-linear-gradient(90deg,#c8102e 0 6px,#fff 6px 12px)' },
]
const CLOTH = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

const SECTIONS = [
  { id: 'shirts',   icon: '👕', label: 'Shirts',          sub: 'Home · Away · Third · GK · Retro' },
  { id: 'training', icon: '🧥', label: 'Training Wear',   sub: 'Tops, jackets, shorts' },
  { id: 'scarves',  icon: '🧣', label: 'Scarves & Hats',  sub: 'Matchday essentials' },
  { id: 'balls',    icon: '⚽', label: 'Footballs',       sub: 'Match & replica' },
  { id: 'boots',    icon: '👟', label: 'Boots',           sub: 'Vortex Strike range' },
  { id: 'gifts',    icon: '🎁', label: 'Gifts',           sub: 'Mugs, bottles, keyrings' },
]

const PRODUCTS = {
  training: [
    { name: 'Training Top', price: 50, colours: [['Navy / Red', '#1b2442'], ['Black', '#151515']], sizes: CLOTH },
    { name: 'Track Jacket', price: 70, colours: [['Navy', '#1b2442'], ['Red', '#c8102e']], sizes: CLOTH },
    { name: 'Training Shorts', price: 30, colours: [['White', '#f3f2ee'], ['Navy', '#1b2442'], ['Red', '#c8102e']], sizes: CLOTH },
  ],
  scarves: [
    { name: 'Bar Scarf', price: 18, colours: [['Red / White', '#c8102e'], ['Black / Gold', '#d4a72c']] },
    { name: 'Bobble Beanie', price: 15, colours: [['Red', '#c8102e'], ['Navy', '#1b2442']] },
    { name: 'Club Cap', price: 20, colours: [['Red', '#c8102e'], ['Black', '#151515']], sizes: ['S/M', 'L/XL'] },
  ],
  balls: [
    { name: 'Official Match Ball', price: 90, colours: [['White / Red', '#f3f2ee']], sizes: ['5'] },
    { name: 'Replica Ball', price: 25, colours: [['White / Red', '#f3f2ee'], ['Black / Gold', '#151515']], sizes: ['3', '4', '5'] },
    { name: 'Mini Skills Ball', price: 10, colours: [['Red', '#c8102e']], sizes: ['1'] },
  ],
  boots: [
    { name: 'Vortex Strike FG', price: 120, colours: [['Red', '#c8102e'], ['Black', '#151515'], ['White', '#f3f2ee']], sizes: ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'] },
    { name: 'Vortex Strike Junior', price: 55, colours: [['Red', '#c8102e']], sizes: ['UK 1', 'UK 2', 'UK 3', 'UK 4', 'UK 5'] },
  ],
  gifts: [
    { name: 'Crest Mug', price: 10, colours: [['White', '#f3f2ee'], ['Red', '#c8102e']] },
    { name: 'Water Bottle', price: 12, colours: [['Red', '#c8102e'], ['Steel', '#9aa0a6']] },
    { name: 'Crest Keyring', price: 6, colours: [['Gold', '#d4a72c']] },
  ],
}

function Swatches({ options, value, onChange }) {
  return (
    <div className="city-swatches">
      {options.map(([label, col]) => (
        <button
          key={label}
          className={`city-swatch ${value === label ? 'city-swatch--on' : ''}`}
          style={{ '--sw': col }}
          onClick={() => onChange(label)}
          title={label}
          aria-label={label}
        />
      ))}
    </div>
  )
}

function Sizes({ sizes, value, onChange }) {
  return (
    <div className="city-sizes">
      {sizes.map((s) => (
        <button key={s} className={`city-size ${s === value ? 'city-size--on' : ''}`} onClick={() => onChange(s)}>{s}</button>
      ))}
    </div>
  )
}

function BagLine({ bag, onOpenBag }) {
  const total = bag.reduce((s, b) => s + b.price, 0)
  return (
    <button className="city-shop-total" onClick={onOpenBag}>
      <span>🛍 Bag · {bag.length} item{bag.length === 1 ? '' : 's'}</span>
      <strong>£{total}</strong>
    </button>
  )
}

function ProductCard({ p, onAdd }) {
  const [colour, setColour] = useState(p.colours[0][0])
  const [size, setSize] = useState(p.sizes?.[Math.min(2, p.sizes.length - 1)] ?? null)
  const [added, setAdded] = useState(false)
  const col = p.colours.find(([l]) => l === colour)[1]
  return (
    <article className="city-product">
      <div className="city-product-top">
        <span className="city-product-swatch" style={{ background: col }} />
        <div>
          <h3>{p.name}</h3>
          <small>{colour}</small>
        </div>
        <strong>£{p.price}</strong>
      </div>
      <Swatches options={p.colours} value={colour} onChange={setColour} />
      {p.sizes && p.sizes.length > 1 && <Sizes sizes={p.sizes} value={size} onChange={setSize} />}
      <button
        className="city-btn city-btn--ghost"
        onClick={() => {
          onAdd({ name: p.name, variant: colour, size, price: p.price, color: col })
          setAdded(true); setTimeout(() => setAdded(false), 1200)
        }}
      >
        {added ? 'Added ✓' : 'Add to bag'}
      </button>
    </article>
  )
}

/* ─── Store window ──────────────────────────────────────────── */
/** view: { section: null | 'shirts' | 'training' | … | 'bag', kit } */
export function ShopPanel({ view, onView, bag, onAdd, onRemove, onClose }) {
  const [size, setSize] = useState('M')
  const [added, setAdded] = useState(false)
  const section = view.section
  const openBag = () => onView({ section: 'bag' })

  if (!section) {
    return (
      <Panel compact eyebrow="Official Club Store" title="Choose a section" onClose={onClose}
        footer={bag.length > 0 && <BagLine bag={bag} onOpenBag={openBag} />}>
        <div className="city-sections">
          {SECTIONS.map((s) => (
            <button key={s.id} className="city-section-tile" onClick={() => onView({ section: s.id, kit: 'home' })}>
              <span className="city-section-icon">{s.icon}</span>
              <strong>{s.label}</strong>
              <small>{s.sub}</small>
            </button>
          ))}
        </div>
      </Panel>
    )
  }

  if (section === 'shirts') {
    const kit = view.kit && view.kit !== 'training' ? view.kit : 'home'
    const k = KITS[kit]
    return (
      <Panel compact eyebrow="Store · Shirts" title={k.name} onClose={onClose} onBack={() => onView({ section: null })}
        footer={(
          <>
            {bag.length > 0 && <BagLine bag={bag} onOpenBag={openBag} />}
            <button
              className="city-btn city-btn--primary"
              onClick={() => {
                onAdd({ name: k.name, variant: SHIRT_COLOURS.find((c) => c.kit === kit).label, size, price: k.price, color: k.base })
                setAdded(true); setTimeout(() => setAdded(false), 1200)
              }}
            >
              {added ? 'Added to bag ✓' : `Add to bag — £${k.price}`}
            </button>
          </>
        )}>
        <ShirtViewer kit={kit} />
        <div className="city-field-label">Colour <span>{SHIRT_COLOURS.find((c) => c.kit === kit).label}</span></div>
        <div className="city-swatches">
          {SHIRT_COLOURS.map((c) => (
            <button
              key={c.kit}
              className={`city-swatch city-swatch--lg ${c.kit === kit ? 'city-swatch--on' : ''}`}
              style={{ '--sw': c.swatch }}
              onClick={() => onView({ section: 'shirts', kit: c.kit })}
              title={c.label}
              aria-label={c.label}
            />
          ))}
        </div>
        <div className="city-field-label">Size</div>
        <Sizes sizes={CLOTH} value={size} onChange={setSize} />
      </Panel>
    )
  }

  if (section === 'bag') {
    const total = bag.reduce((s, b) => s + b.price, 0)
    return (
      <Panel compact eyebrow="Official Club Store" title="Your bag" onClose={onClose} onBack={() => onView({ section: null })}
        footer={<div className="city-shop-total city-shop-total--static"><span>Total</span><strong>£{total}</strong></div>}>
        {bag.length === 0 && <p className="city-panel-text">Your bag is empty.</p>}
        <ul className="city-bag">
          {bag.map((b, i) => (
            <li key={i}>
              <span className="city-chip-dot" style={{ background: b.color }} />
              <span>{b.name}<small> · {b.variant}{b.size ? ` · ${b.size}` : ''}</small></span>
              <strong>£{b.price}</strong>
              <button onClick={() => onRemove(i)} aria-label={`Remove ${b.name}`}>✕</button>
            </li>
          ))}
        </ul>
      </Panel>
    )
  }

  const meta = SECTIONS.find((s) => s.id === section)
  return (
    <Panel compact eyebrow="Official Club Store" title={meta.label} onClose={onClose} onBack={() => onView({ section: null })}
      footer={bag.length > 0 && <BagLine bag={bag} onOpenBag={openBag} />}>
      <div className="city-products">
        {PRODUCTS[section].map((p) => <ProductCard key={p.name} p={p} onAdd={onAdd} />)}
      </div>
    </Panel>
  )
}

/* ─── Fixtures (shared by Arena + Tickets) ──────────────────── */
const FIXTURES = [
  { id: 'nor', date: 'Sat 15 Nov 2026', time: '15:00', type: 'League Match', title: 'Vortex FC vs. Northgate Utd', desc: 'Top-of-the-table clash. The home crowd will be electric — roar the lads on as we chase the title.', venue: 'Vortex Arena', home: true },
  { id: 'aca', date: 'Wed 19 Nov 2026', time: '18:00', type: 'Open Training', title: 'Academy Open Day', desc: 'Coaches run skills sessions and 1-on-1 trials for players aged 10–18. Bring your boots.', venue: 'Training Ground, Riverside Complex' },
  { id: 'riv', date: 'Sat 29 Nov 2026', time: '15:00', type: 'Cup Quarter-Final', title: 'Regional Cup: Away at FC Riverside', desc: "Supporters' coaches depart at 12:30. Book your seat through the club office before 20 Nov.", venue: 'Riverside Park, Away End', away: true },
  { id: 'har', date: 'Sat 6 Dec 2026', time: '17:30', type: 'League Match', title: 'Vortex FC vs. Harbour City', desc: 'Saturday evening under the lights at the Arena.', venue: 'Vortex Arena', home: true },
  { id: 'ste', date: 'Tue 16 Dec 2026', time: '19:45', type: 'League Match', title: 'Vortex FC vs. Steelworks FC', desc: 'Midweek derby — the last home game before Christmas.', venue: 'Vortex Arena', home: true },
]

const STANDS = [
  { id: 'north', label: 'North Stand', sub: 'Behind the goal · singing end', price: 32 },
  { id: 'east',  label: 'East Stand',  sub: 'Side-on · family zone',        price: 38 },
  { id: 'west',  label: 'West Stand',  sub: 'Main stand · halfway line',    price: 48 },
  { id: 'south', label: 'South Stand', sub: 'Behind the goal',              price: 30 },
]

export function ArenaPanel({ inside, onPitch, onTickets, onClose }) {
  return (
    <Panel
      eyebrow="Vortex Arena · 87,000"
      title="Upcoming Matches"
      onClose={onClose}
      footer={(
        <>
          <button className="city-btn city-btn--primary" onClick={onTickets}>Buy match tickets</button>
          <button className="city-btn city-btn--ghost" onClick={onPitch}>
            {inside ? 'Back up to the stands' : 'View from the pitch →'}
          </button>
        </>
      )}
    >
      <p className="city-panel-text">
        {inside
          ? "You're pitch-side. The squad is in for a light session — watch the warm-up lap and the passing drill."
          : 'Home of Vortex FC since 1994. The first team is training on the pitch today.'}
      </p>
      <div className="city-fixtures">
        {FIXTURES.map((f) => (
          <article key={f.id} className="city-fixture">
            <div className="city-fixture-meta"><span>{f.date} · {f.time}</span><em>{f.type}</em></div>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
            <div className="city-fixture-venue">📍 {f.venue}</div>
          </article>
        ))}
      </div>
    </Panel>
  )
}

/* ─── Ticket window: match tickets + membership ─────────────── */
const TIERS = [
  { id: 'junior',  label: 'Junior',  price: 25,  perks: ['Under-16s', 'Priority tickets', 'Birthday card from the squad'] },
  { id: 'adult',   label: 'Adult',   price: 60,  perks: ['Priority tickets', '20% off in the store', 'AGM vote'] },
  { id: 'premium', label: 'Premium', price: 150, perks: ['Everything in Adult', '£5 off every match ticket', 'Stadium tour + training access'] },
]

function MatchTickets() {
  const matches = FIXTURES.filter((f) => f.home)
  const [match, setMatch] = useState(null)
  const [stand, setStand] = useState('west')
  const [qty, setQty] = useState(2)
  const [paid, setPaid] = useState(null)
  const st = STANDS.find((s) => s.id === stand)
  const total = st.price * qty

  if (paid) {
    return (
      <div className="city-ticket-done">
        <div className="city-ticket">
          <div className="city-ticket-head"><span>VORTEX FC</span><span>E-TICKET</span></div>
          <h3>{paid.match.title}</h3>
          <p>{paid.match.date} · KO {paid.match.time}</p>
          <div className="city-ticket-grid">
            <div><small>Stand</small><strong>{paid.stand.label}</strong></div>
            <div><small>Block</small><strong>{paid.block}</strong></div>
            <div><small>Seats</small><strong>{paid.seats}</strong></div>
            <div><small>Paid</small><strong>£{paid.total}</strong></div>
          </div>
          <div className="city-ticket-code" aria-hidden="true" />
        </div>
        <p className="city-panel-text">Demo booking — no payment was taken.</p>
        <button className="city-btn city-btn--ghost" onClick={() => { setPaid(null); setMatch(null) }}>Book another match</button>
      </div>
    )
  }

  if (!match) {
    return (
      <>
        <div className="city-field-label">Next home matches</div>
        <div className="city-match-list">
          {matches.map((m) => (
            <button key={m.id} className="city-match" onClick={() => setMatch(m)}>
              <div>
                <small>{m.date} · {m.time}</small>
                <strong>{m.title}</strong>
              </div>
              <span>from £{Math.min(...STANDS.map((s) => s.price))} →</span>
            </button>
          ))}
        </div>
      </>
    )
  }

  return (
    <>
      <button className="city-link" onClick={() => setMatch(null)}>← All matches</button>
      <div className="city-match city-match--picked">
        <div><small>{match.date} · KO {match.time}</small><strong>{match.title}</strong></div>
      </div>
      <div className="city-field-label">Choose a stand</div>
      <div className="city-stands">
        {STANDS.map((s) => (
          <button key={s.id} className={`city-stand ${s.id === stand ? 'city-stand--on' : ''}`} onClick={() => setStand(s.id)}>
            <strong>{s.label}</strong><small>{s.sub}</small><em>£{s.price}</em>
          </button>
        ))}
      </div>
      <div className="city-field-label">Tickets</div>
      <div className="city-qty">
        <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="One fewer">−</button>
        <span>{qty}</span>
        <button onClick={() => setQty((q) => Math.min(8, q + 1))} aria-label="One more">+</button>
        <strong>£{total}</strong>
      </div>
      <button
        className="city-btn city-btn--primary city-pay"
        onClick={() => {
          const row = 10 + Math.floor(Math.random() * 20), first = 1 + Math.floor(Math.random() * 20)
          setPaid({
            match, stand: st, total,
            block: `${st.label[0]}${1 + Math.floor(Math.random() * 8)}`,
            seats: `Row ${row} · ${first}${qty > 1 ? `–${first + qty - 1}` : ''}`,
          })
        }}
      >
        Pay £{total}
      </button>
    </>
  )
}

function Membership() {
  const [tier, setTier] = useState('adult')
  const [joined, setJoined] = useState(false)
  const t = TIERS.find((x) => x.id === tier)
  if (joined) {
    return (
      <div className="city-ticket-done">
        <div className="city-ticket city-ticket--member">
          <div className="city-ticket-head"><span>VORTEX FC</span><span>MEMBER 26/27</span></div>
          <h3>{t.label} Membership</h3>
          <p>Valid until 30 June 2027</p>
          <div className="city-ticket-code" aria-hidden="true" />
        </div>
        <p className="city-panel-text">Demo sign-up — no payment was taken.</p>
      </div>
    )
  }
  return (
    <>
      <p className="city-panel-text">Members are the heartbeat of Vortex FC: priority tickets, store discounts and a vote at the AGM.</p>
      <div className="city-tiers">
        {TIERS.map((x) => (
          <button key={x.id} className={`city-tier ${x.id === tier ? 'city-tier--on' : ''}`} onClick={() => setTier(x.id)}>
            <div><strong>{x.label}</strong><em>£{x.price}<small>/season</small></em></div>
            <ul>{x.perks.map((p) => <li key={p}>{p}</li>)}</ul>
          </button>
        ))}
      </div>
      <button className="city-btn city-btn--primary city-pay" onClick={() => setJoined(true)}>Pay £{t.price} · Join as {t.label}</button>
    </>
  )
}

export function TicketsPanel({ tab, onTab, onClose }) {
  return (
    <Panel compact eyebrow="Ticket Office" title={tab === 'members' ? 'Membership' : 'Match Tickets'} onClose={onClose}>
      <div className="city-tabs" role="tablist">
        <button role="tab" aria-selected={tab !== 'members'} className={tab !== 'members' ? 'city-tab--on' : ''} onClick={() => onTab('tickets')}>🎟 Tickets</button>
        <button role="tab" aria-selected={tab === 'members'} className={tab === 'members' ? 'city-tab--on' : ''} onClick={() => onTab('members')}>🏆 Membership</button>
      </div>
      {tab === 'members' ? <Membership /> : <MatchTickets />}
    </Panel>
  )
}

/* ─── Museum exhibit (one history picture) ─────────────────── */
export function ExhibitPanel({ i, onGo, onClose }) {
  const ch = CHAPTERS[i]
  const n = CHAPTERS.length
  return (
    <Panel compact eyebrow={`Vortex Museum · ${i + 1} of ${n}`} title={`${ch.year} · ${ch.era}`} onClose={onClose}
      footer={(
        <div className="city-exhibit-nav">
          <button className="city-btn city-btn--ghost" onClick={() => onGo((i + n - 1) % n)}>← {CHAPTERS[(i + n - 1) % n].year}</button>
          <button className="city-btn city-btn--primary" onClick={() => onGo((i + 1) % n)}>{CHAPTERS[(i + 1) % n].year} →</button>
        </div>
      )}>
      <img className="city-exhibit-img" src={chapterImageURL(i)} alt={`${ch.year}: ${ch.short}`} />
      <p className="city-exhibit-short">{ch.icon} {ch.short}</p>
      <p className="city-panel-text">{ch.text}</p>
      <div className="city-exhibit-meta">
        <div><small>Featured</small><strong>{ch.player}</strong><span>{ch.role}</span></div>
        <div><small>Record</small><strong>{ch.stat}</strong></div>
      </div>
    </Panel>
  )
}

/* ─── Museum ────────────────────────────────────────────────── */
export function MuseumPanel({ onClose }) {
  const navigate = useNavigate()
  return (
    <Panel
      eyebrow="Vortex Museum · Clubhouse"
      title="More Than a Football Club"
      onClose={onClose}
      footer={<button className="city-btn city-btn--primary" onClick={() => navigate('/history')}>Open the full history experience →</button>}
    >
      <p className="city-panel-text">
        Founded in 1994, Vortex FC was built on a single belief: that football belongs to the people. What started as a
        Sunday kickabout on the city's south side has grown into one of the most feared clubs in the regional game.
      </p>
      <div className="city-stats">
        {[['1994', 'Founded'], ['43', 'League titles'], ['87K', 'Capacity']].map(([n, l]) => (
          <div key={l}><strong>{n}</strong><span>{l}</span></div>
        ))}
      </div>
      <ol className="city-timeline">
        {CHAPTERS.map((c) => (
          <li key={c.year}>
            <span className="city-timeline-year">{c.year}</span>
            <div>
              <h3>{c.icon} {c.era}</h3>
              <p>{c.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </Panel>
  )
}
