import { useEffect, useMemo } from 'react'

/**
 * Builds a Three.js texture (or an array of them) once and disposes it on
 * unmount, so leaving the page frees the GPU memory.
 */
export function useCanvasTexture(factory) {
  // the factory runs once by design: textures are drawn a single time
  const texture = useMemo(() => factory(), []) // oxlint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => {
    for (const t of [texture].flat()) t?.dispose?.()
  }, [texture])
  return texture
}
