/**
 * SketchSvg — a fixed-size SVG of Rough.js paths that draws itself in
 * the first time it scrolls into view.
 */

import { useRef } from 'react'
import { useInView } from '../hooks/useInView'
import SketchPaths from './SketchPaths'

export default function SketchSvg({ width, height, paths, className = '', delay = 0, step, label }) {
  const ref = useRef(null)
  const inView = useInView(ref)
  return (
    <svg
      ref={ref}
      className={`${className} ${inView ? 'in-view' : ''}`}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <SketchPaths paths={paths} draw delay={delay} step={step} />
    </svg>
  )
}
