import { useCallback, useEffect, useRef, useState } from 'react'
import { newSeed } from '../sketch/sketchGenerator'

/**
 * A Rough.js seed that can "boil": while boiling, the seed changes every
 * `interval` ms so the sketch redraws with a new wobble (hand-animation look).
 */
export function useBoilingSeed({ enabled = true, interval = 140 } = {}) {
  const [seed, setSeed] = useState(newSeed)
  const timer = useRef(null)

  const stop = useCallback(() => {
    clearInterval(timer.current)
    timer.current = null
  }, [])

  const start = useCallback(() => {
    if (!enabled || timer.current) return
    timer.current = setInterval(() => setSeed(newSeed()), interval)
  }, [enabled, interval])

  useEffect(() => stop, [stop])

  return { seed, start, stop }
}
