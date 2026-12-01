import { useEffect, useRef, useState } from 'react'

const easeInOutCubic = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

/**
 * Animates a list of [x, y] points to `target` whenever it changes.
 * Returns the current points and `settled` (true once the move is finished).
 */
export function useFormationTween(target, duration = 750) {
  const [points, setPoints] = useState(target)
  const [settled, setSettled] = useState(true)
  const current = useRef(target)

  useEffect(() => {
    const from = current.current
    if (from === target) return
    const start = performance.now()
    let raf
    setSettled(false)

    const tick = now => {
      const t = Math.min(1, (now - start) / duration)
      const k = easeInOutCubic(t)
      const next = target.map(([x, y], i) => [
        from[i][0] + (x - from[i][0]) * k,
        from[i][1] + (y - from[i][1]) * k,
      ])
      current.current = next
      setPoints(next)
      if (t < 1) raf = requestAnimationFrame(tick)
      else setSettled(true)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])

  return { points, settled }
}
