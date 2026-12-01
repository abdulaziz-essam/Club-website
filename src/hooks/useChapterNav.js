import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Step through `count` chapters with arrow keys, swipes or direct jumps.
 * Ignores new moves for `lockMs` so the camera can finish gliding.
 * goTo accepts an index or a function of the current index.
 */
export function useChapterNav(count, lockMs = 900) {
  const [current, setCurrent] = useState(0)
  const currentRef = useRef(0)
  const locked = useRef(false)
  const touchX = useRef(null)

  const goTo = useCallback(next => {
    if (locked.current) return
    const target = typeof next === 'function' ? next(currentRef.current) : next
    const clamped = Math.max(0, Math.min(count - 1, target))
    if (clamped === currentRef.current) return
    locked.current = true
    currentRef.current = clamped
    setCurrent(clamped)
    setTimeout(() => { locked.current = false }, lockMs)
  }, [count, lockMs])

  useEffect(() => {
    const key = e => {
      if (e.key === 'ArrowRight') goTo(i => i + 1)
      if (e.key === 'ArrowLeft') goTo(i => i - 1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [goTo])

  const swipe = {
    onTouchStart: e => { touchX.current = e.touches[0].clientX },
    onTouchEnd: e => {
      if (touchX.current === null) return
      const d = touchX.current - e.changedTouches[0].clientX
      if (Math.abs(d) > 48) goTo(i => (d > 0 ? i + 1 : i - 1))
      touchX.current = null
    },
  }

  return { current, goTo, swipe }
}
