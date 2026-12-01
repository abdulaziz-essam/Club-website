/**
 * SketchPaths — renders Rough.js path objects as SVG <path>s.
 * With `draw`, each stroke animates in as if drawn by hand
 * (see sketch.css; starts when an ancestor gets the `in-view` class).
 */
export default function SketchPaths({ paths, draw = false, delay = 0, step = 0.06 }) {
  return paths.map((p, i) => (
    <path
      key={i}
      d={p.d}
      stroke={p.stroke}
      strokeWidth={p.strokeWidth}
      fill={p.fill || 'none'}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={draw ? 1 : undefined}
      className={draw ? 'sketch-draw' : undefined}
      style={draw ? { animationDelay: `${delay + i * step}s` } : undefined}
    />
  ))
}
