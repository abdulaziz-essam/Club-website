import SketchFrame from '../../../sketch/SketchFrame'
import { CHALK, CLUB_RED_FILL } from '../../../sketch/chalkPalette'

const ACTIVE = { stroke: CHALK, fill: CLUB_RED_FILL, fillStyle: 'solid' }
const IDLE = { stroke: CHALK }

/** Row of sketchy tab buttons, one per formation. */
export default function FormationPicker({ names, value, onChange }) {
  return (
    <div className="tactics__buttons" role="tablist" aria-label="Formation">
      {names.map(name => (
        <SketchFrame
          key={name}
          as="button"
          role="tab"
          aria-selected={value === name}
          className={`j-btn j-btn--sm ${value === name ? 'is-active' : ''}`}
          options={value === name ? ACTIVE : IDLE}
          onClick={() => onChange(name)}
        >
          {name}
        </SketchFrame>
      ))}
    </div>
  )
}
