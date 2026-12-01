/**
 * SketchFrame
 * -----------
 * Wraps content in a hand-drawn Rough.js border (rectangle or ellipse).
 *  - Fits itself to the element's size.
 *  - Draws itself in the first time it scrolls into view.
 *  - "Boils" (redraws with new seeds) while hovered.
 * Use `as="button"` for a sketchy button; other props go to that element.
 */

import { useMemo, useRef } from 'react'
import { sketch, toPaths } from './sketchGenerator'
import { CHALK } from './chalkPalette'
import SketchPaths from './SketchPaths'
import { useInView } from '../hooks/useInView'
import { useElementSize } from '../hooks/useElementSize'
import { useBoilingSeed } from '../hooks/useBoilingSeed'

export default function SketchFrame({
  as: Tag = 'div',
  shape = 'rect',
  options,
  padding = 4,
  boil = true,
  draw = true,
  delay = 0,
  className = '',
  children,
  onMouseEnter,
  onMouseLeave,
  ...rest
}) {
  const ref = useRef(null)
  const size = useElementSize(ref)
  const inView = useInView(ref)
  const { seed, start, stop } = useBoilingSeed({ enabled: boil })

  // options usually arrive as inline objects; compare by value, not identity
  const optionsKey = JSON.stringify(options ?? {})
  const paths = useMemo(() => {
    if (!size || size.w < 4 || size.h < 4) return []
    const { w, h } = size
    const o = { roughness: 1.5, bowing: 1.1, stroke: CHALK, strokeWidth: 2, seed, ...JSON.parse(optionsKey) }
    return toPaths(shape === 'ellipse'
      ? sketch.ellipse(w / 2, h / 2, w - padding * 2, h - padding * 2, o)
      : sketch.rectangle(padding, padding, w - padding * 2, h - padding * 2, o))
  }, [size, seed, shape, padding, optionsKey])

  return (
    <Tag
      ref={ref}
      className={`sketch-frame ${className}`}
      onMouseEnter={e => { start(); onMouseEnter?.(e) }}
      onMouseLeave={e => { stop(); onMouseLeave?.(e) }}
      {...rest}
    >
      {size && (
        <svg
          className={`sketch-frame__svg ${inView || !draw ? 'in-view' : ''}`}
          width={size.w}
          height={size.h}
          viewBox={`0 0 ${size.w} ${size.h}`}
          aria-hidden="true"
        >
          <SketchPaths paths={paths} draw={draw} delay={delay} />
        </svg>
      )}
      <div className="sketch-frame__content">{children}</div>
    </Tag>
  )
}
