import { useEffect, useState } from 'react'

/** True once the element has scrolled into view (stays true afterwards). */
export function useInView(ref, threshold = 0.2) {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || inView) return
    const io = new IntersectionObserver(
      entries => {
        if (entries.some(e => e.isIntersecting)) {
          setInView(true)
          io.disconnect()
        }
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, threshold, inView])

  return inView
}
