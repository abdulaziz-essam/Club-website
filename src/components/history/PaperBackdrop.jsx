/**
 * PaperBackdrop — the room behind the shadow boxes: cut-paper stadium stands
 * stacked in club colours, a paper sun, drifting clouds and bunting.
 * Each layer drifts a little with the mouse (deeper layers move less).
 * Pure SVG + CSS: no images.
 */

import { useEffect, useMemo, useRef } from 'react'
import { rng } from '../../papercraft/paperKit'

const VW = 1600
const VH = 900

/** A wavy, slightly uneven cut edge from left to right, closed at the bottom. */
function bandPath(y, amp, bumps, seed) {
  const r = rng(seed)
  let d = `M -40 ${VH + 40} L -40 ${y}`
  for (let i = 0; i <= 64; i++) {
    const x = -40 + (i / 64) * (VW + 80)
    const yy = y - Math.abs(Math.sin((i / 64) * Math.PI * bumps)) * amp + (r() - 0.5) * 3
    d += ` L ${x.toFixed(1)} ${yy.toFixed(1)}`
  }
  return `${d} L ${VW + 40} ${VH + 40} Z`
}

function cloudPath(x, y, s) {
  return `M ${x - 60 * s} ${y + 20 * s}
    a ${30 * s} ${26 * s} 0 0 1 ${20 * s} ${-44 * s}
    a ${40 * s} ${36 * s} 0 0 1 ${70 * s} ${-12 * s}
    a ${32 * s} ${30 * s} 0 0 1 ${44 * s} ${36 * s}
    a ${20 * s} ${20 * s} 0 0 1 ${-10 * s} ${40 * s} Z`
}

const BANDS = [
  { y: 560, amp: 26, bumps: 9, color: '#efcabc', depth: 4 },
  { y: 630, amp: 22, bumps: 12, color: '#e09a8c', depth: 8 },
  { y: 700, amp: 20, bumps: 14, color: '#c8414b', depth: 13 },
  { y: 772, amp: 18, bumps: 16, color: '#8f1a28', depth: 19 },
  { y: 846, amp: 14, bumps: 20, color: '#4a0f18', depth: 26 },
]

const FLAG_COLORS = ['#c8102e', '#fbf6ec', '#e8b43c']

export default function PaperBackdrop() {
  const root = useRef(null)

  // mouse parallax via CSS variables (no React re-render per move)
  useEffect(() => {
    const el = root.current
    const move = e => {
      el.style.setProperty('--mx', (e.clientX / window.innerWidth - 0.5).toFixed(3))
      el.style.setProperty('--my', (e.clientY / window.innerHeight - 0.5).toFixed(3))
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  const bands = useMemo(() => BANDS.map((b, i) => ({ ...b, d: bandPath(b.y, b.amp, b.bumps, 40 + i) })), [])

  const flags = useMemo(() => {
    const out = []
    const n = 22
    for (let i = 0; i < n; i++) {
      const t0 = (i + 0.12) / n
      const t1 = (i + 0.88) / n
      const at = t => [t * VW, 120 + Math.sin(t * Math.PI) * 60]
      const [ax, ay] = at(t0)
      const [bx, by] = at(t1)
      out.push({ d: `M ${ax} ${ay} L ${bx} ${by} L ${(ax + bx) / 2} ${(ay + by) / 2 + 42} Z`, color: FLAG_COLORS[i % 3] })
    }
    return out
  }, [])

  return (
    <div ref={root} className="ph-backdrop" aria-hidden="true">
      <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMax slice">
        <g className="ph-layer" style={{ '--depth': 2 }}>
          <circle cx="1270" cy="250" r="92" fill="#f3c45a" className="ph-cut" />
          <circle cx="1270" cy="250" r="64" fill="#f7d77e" className="ph-cut" />
        </g>
        <g className="ph-layer ph-clouds" style={{ '--depth': 3 }}>
          <path d={cloudPath(260, 300, 1.4)} fill="#fffaf1" className="ph-cut ph-cloud ph-cloud--a" />
          <path d={cloudPath(760, 220, 1)} fill="#fffaf1" className="ph-cut ph-cloud ph-cloud--b" />
          <path d={cloudPath(1500, 360, 1.2)} fill="#fffaf1" className="ph-cut ph-cloud ph-cloud--c" />
        </g>
        {bands.map(b => (
          <g key={b.y} className="ph-layer" style={{ '--depth': b.depth }}>
            <path d={b.d} fill={b.color} className="ph-cut" />
          </g>
        ))}
        <g className="ph-layer" style={{ '--depth': 6 }}>
          <path d={`M 0 120 Q ${VW / 2} 240 ${VW} 120`} fill="none" stroke="#8a6a4a" strokeWidth="3" />
          {flags.map((f, i) => <path key={i} d={f.d} fill={f.color} className="ph-cut" />)}
        </g>
      </svg>
      <div className="ph-grain" />
    </div>
  )
}
