import { useMemo } from 'react'
import { sketch, toPaths } from '../../../sketch/sketchGenerator'
import { CHALK, CLUB_RED } from '../../../sketch/chalkPalette'
import SketchSvg from '../../../sketch/SketchSvg'

const W = 440
const H = 220
const BASELINE = 30 // px from the bottom
const TOP_ROOM = 40 // px kept free above the tallest bar for its number
const BAR_W = 70

/** Hand-drawn bar chart of season numbers, with values above each bar. */
export default function SeasonChart({ data }) {
  const { gap, bars } = useMemo(() => {
    const max = Math.max(...data.map(d => d.value))
    const gap = (W - data.length * BAR_W) / (data.length + 1)
    const bars = data.map((d, i) => ({
      ...d,
      x: gap + i * (BAR_W + gap),
      h: ((H - BASELINE - TOP_ROOM) * d.value) / max,
    }))
    return { gap, bars }
  }, [data])

  const paths = useMemo(() => [
    ...toPaths(sketch.line(10, H - BASELINE, W - 10, H - BASELINE, { stroke: CHALK, strokeWidth: 2 })),
    ...bars.flatMap((b, i) => toPaths(sketch.rectangle(b.x, H - BASELINE - b.h, BAR_W, b.h, {
      stroke: CHALK, strokeWidth: 2, roughness: 1.6, seed: 40 + i,
      fill: b.tone === 'chalk' ? CHALK : CLUB_RED,
      fillStyle: b.tone === 'cross' ? 'cross-hatch' : 'hachure',
      hachureGap: 6, fillWeight: 2,
    }))),
  ], [bars])

  return (
    <div className="j-chart">
      <SketchSvg width={W} height={H} paths={paths} step={0.08} className="j-chart__svg"
        label={data.map(d => `${d.label} ${d.value}`).join(', ')} />
      <div className="j-chart__labels" style={{ paddingLeft: gap, gap }} aria-hidden="true">
        {bars.map(b => (
          <div key={b.label} style={{ width: BAR_W }} className="j-chart__label">
            <b style={{ bottom: BASELINE + b.h + 6 }}>{b.value}</b>
            <span>{b.label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
