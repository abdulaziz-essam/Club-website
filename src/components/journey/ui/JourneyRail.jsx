import SketchFrame from '../../../sketch/SketchFrame'
import { CHALK, CHALK_SOFT, CLUB_RED } from '../../../sketch/chalkPalette'

const dotStyle = (i, active) => {
  if (i > active) return { stroke: 'rgba(244,239,230,0.5)', roughness: 1.2 }
  return { stroke: CHALK, fill: i === active ? CLUB_RED : CHALK_SOFT, fillStyle: 'solid', roughness: 1.2 }
}

/** Left-hand chapter rail: passed chapters filled, current one red, click to jump. */
export default function JourneyRail({ steps, active, onJump }) {
  return (
    <nav className="j-rail" aria-label="Journey chapters">
      {steps.map((s, i) => (
        <button
          key={s.id}
          type="button"
          className={`j-rail__item ${i === active ? 'is-active' : ''}`}
          aria-current={i === active ? 'step' : undefined}
          onClick={() => onJump(i)}
        >
          <SketchFrame shape="ellipse" className="j-rail__dot" padding={2} draw={false} options={dotStyle(i, active)} />
          <span className="j-rail__label">{s.label}</span>
        </button>
      ))}
    </nav>
  )
}
