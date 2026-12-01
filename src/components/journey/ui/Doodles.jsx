/** Small hand-drawn decorations: a scribbled underline and a down arrow. */

import { useMemo } from 'react'
import { sketch, toPaths, arrowPaths } from '../../../sketch/sketchGenerator'
import { CHALK, CLUB_RED } from '../../../sketch/chalkPalette'
import SketchSvg from '../../../sketch/SketchSvg'

export function ScribbleUnderline({ width = 220, color = CLUB_RED }) {
  const paths = useMemo(() => toPaths(sketch.curve(
    [[4, 10], [width * 0.35, 4], [width * 0.7, 12], [width - 4, 6]],
    { stroke: color, strokeWidth: 4, roughness: 1.8 },
  )), [width, color])
  return <SketchSvg className="j-underline" width={width} height={18} paths={paths} delay={0.3} />
}

export function ScrollArrow() {
  const paths = useMemo(() => arrowPaths(30, 6, 34, 84, { stroke: CHALK, strokeWidth: 3, bend: 0.2 }), [])
  return <SketchSvg className="j-downarrow" width={64} height={92} paths={paths} delay={0.8} step={0.25} />
}
