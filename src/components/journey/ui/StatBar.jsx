import { useMemo } from 'react'
import { sketch, toPaths } from '../../../sketch/sketchGenerator'
import { CHALK, CLUB_RED } from '../../../sketch/chalkPalette'
import SketchSvg from '../../../sketch/SketchSvg'

const W = 180

/** A 0–100 rating as a hatched, hand-drawn bar. */
export default function StatBar({ label, value, delay = 0 }) {
  const paths = useMemo(() => [
    ...toPaths(sketch.rectangle(2, 3, W - 4, 14, { stroke: CHALK, strokeWidth: 1.4, roughness: 1 })),
    ...toPaths(sketch.rectangle(4, 5, (W - 8) * (value / 100), 10, {
      stroke: 'none', fill: CLUB_RED, fillStyle: 'hachure', hachureGap: 3.5, fillWeight: 2, roughness: 1.4,
    })),
  ], [value])

  return (
    <div className="j-stat">
      <span>{label}</span>
      <SketchSvg width={W} height={20} paths={paths} delay={delay} step={0.05} label={`${label} ${value} of 100`} />
      <b>{value}</b>
    </div>
  )
}
