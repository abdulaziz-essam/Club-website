import { useEffect } from 'react'
import { startSketchify } from '../sketch/sketchify'

/** Turns every CSS border inside `root` (default: the whole page) into a hand-drawn one. */
export function useSketchify(root) {
  useEffect(() => startSketchify(root ?? document.body), [root])
}
