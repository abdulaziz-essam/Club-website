/**
 * HistoryHud — the paper interface over the Hall of History:
 * ribbon title, round paper arrow buttons, a paper luggage-tag back button,
 * and a bottom tag with the current era + paper dots.
 */

import { useNavigate } from 'react-router-dom'
import { CHAPTERS } from '../../data/chapters'

function Dots({ current, onGo }) {
  return (
    <div className="ph-dots" role="tablist" aria-label="Chapters">
      {CHAPTERS.map((ch, i) => (
        <button
          key={ch.year}
          type="button"
          role="tab"
          aria-selected={i === current}
          aria-label={`${ch.year} · ${ch.era}`}
          className={`ph-dot ${i === current ? 'is-on' : ''}`}
          style={{ '--accent': ch.color }}
          onClick={() => onGo(i)}
        />
      ))}
    </div>
  )
}

export default function HistoryHud({ current, onGo }) {
  const navigate = useNavigate()
  const ch = CHAPTERS[current]
  const last = CHAPTERS.length - 1

  return (
    <>
      <header className="ph-header">
        <p className="ph-kicker">Vortex FC · Est. 1994</p>
        <h1 className="ph-ribbon">Hall of History</h1>
      </header>

      <button type="button" className="ph-back" onClick={() => navigate('/')}>← Back to the city</button>

      <button type="button" className="ph-arrow ph-arrow--left" disabled={current === 0} onClick={() => onGo(i => i - 1)} aria-label="Previous chapter">‹</button>
      <button type="button" className="ph-arrow ph-arrow--right" disabled={current === last} onClick={() => onGo(i => i + 1)} aria-label="Next chapter">›</button>

      <footer className="ph-footer">
        <div key={current} className="ph-era" style={{ '--accent': ch.color }}>
          {ch.year} — {ch.era}
        </div>
        <Dots current={current} onGo={onGo} />
        <p className="ph-hint">swipe · ← → keys · or tap the paper dots</p>
      </footer>
    </>
  )
}
