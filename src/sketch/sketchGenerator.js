/**
 * sketchGenerator
 * ---------------
 * One shared Rough.js generator for the site.
 *  - sketch.rectangle / circle / curve … build a drawable;
 *    toPaths() turns it into { d, stroke, strokeWidth, fill } for React <path>s.
 *  - Same seed = same wobble. Shapes only "boil" when the seed changes on purpose.
 */

import rough from 'roughjs'
import { CLUB_RED } from './chalkPalette'

export const sketch = rough.generator()

export const toPaths = drawable => sketch.toPaths(drawable)

export const newSeed = () => 1 + Math.floor(Math.random() * 2 ** 20)

/** Hand-drawn arrow from (x1,y1) to (x2,y2): a bent line plus a two-stroke head. */
export function arrowPaths(x1, y1, x2, y2, { bend = 0.12, head = 14, ...opts } = {}) {
  const o = { roughness: 1.4, strokeWidth: 3, stroke: CLUB_RED, ...opts }
  const len = Math.hypot(x2 - x1, y2 - y1) || 1
  // control point pushed sideways from the midpoint
  const mx = (x1 + x2) / 2 + (-(y2 - y1) / len) * bend * len
  const my = (y1 + y2) / 2 + ((x2 - x1) / len) * bend * len

  // arrow head follows the direction of the last segment
  const al = Math.hypot(x2 - mx, y2 - my) || 1
  const ux = (x2 - mx) / al
  const uy = (y2 - my) / al
  const left = [x2 - ux * head + uy * head * 0.6, y2 - uy * head - ux * head * 0.6]
  const right = [x2 - ux * head - uy * head * 0.6, y2 - uy * head + ux * head * 0.6]

  return [
    ...toPaths(sketch.curve([[x1, y1], [mx, my], [x2, y2]], o)),
    ...toPaths(sketch.linearPath([left, [x2, y2], right], o)),
  ]
}
