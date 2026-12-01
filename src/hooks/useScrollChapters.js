import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Tracks a scroll container split into chapter sections.
 * Returns:
 *  - scrollerRef / onScroll: attach to the scrolling element
 *  - registerChapter(i): ref callback for each section
 *  - progressRef: 0 → 1 scroll progress (a ref, so 3D can read it every frame
 *    without re-rendering React)
 *  - active: index of the chapter in the middle of the screen
 *  - jumpTo(i): smooth-scroll to a chapter
 */
export function useScrollChapters() {
  const scrollerRef = useRef(null)
  const chapters = useRef([])
  const progressRef = useRef(0)
  const [active, setActive] = useState(0)

  const onScroll = useCallback(() => {
    const el = scrollerRef.current
    if (!el) return
    const max = el.scrollHeight - el.clientHeight
    progressRef.current = max > 0 ? el.scrollTop / max : 0

    const middle = el.scrollTop + el.clientHeight / 2
    let idx = 0
    chapters.current.forEach((s, i) => { if (s && s.offsetTop <= middle) idx = i })
    setActive(a => (a === idx ? a : idx))
  }, [])

  useEffect(() => { onScroll() }, [onScroll])

  const registerChapter = useCallback(i => el => { chapters.current[i] = el }, [])
  const jumpTo = useCallback(i => chapters.current[i]?.scrollIntoView({ behavior: 'smooth' }), [])

  return { scrollerRef, onScroll, registerChapter, progressRef, active, jumpTo }
}
