import SketchFrame from '../../../sketch/SketchFrame'
import { CHALK } from '../../../sketch/chalkPalette'

const FRAME = { stroke: CHALK, strokeWidth: 2.2, roughness: 1.8 }

/**
 * Dark chalkboard panel with a hand-drawn border, a numbered kicker and a title.
 * side: which side of the screen it sits on, leaving the 3D scene visible.
 */
export default function ChapterPanel({ number, kicker, title, intro, side = 'left', children }) {
  return (
    <SketchFrame className={`j-panel j-panel--${side}`} options={FRAME} padding={3} boil={false}>
      <div className="j-kicker">
        <span className="j-kicker__n">{String(number).padStart(2, '0')}</span>
        <span>{kicker}</span>
      </div>
      <h2 className="j-h2">{title}</h2>
      {intro && <p className="j-body">{intro}</p>}
      {children}
    </SketchFrame>
  )
}
