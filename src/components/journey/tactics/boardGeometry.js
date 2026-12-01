/**
 * boardGeometry — sizes for the SVG tactics board and the Rough.js pitch
 * lines drawn on it (built once; fixed seed so they never wobble).
 */

import { sketch, toPaths } from '../../../sketch/sketchGenerator'
import { CHALK } from '../../../sketch/chalkPalette'

export const BOARD_W = 700
export const BOARD_H = 460
const MARGIN = 22
const PITCH_W = BOARD_W - MARGIN * 2
const PITCH_H = BOARD_H - MARGIN * 2

/** Formation coordinates (0..1) → board pixels */
export const toBoardX = fx => MARGIN + fx * PITCH_W
export const toBoardY = fy => MARGIN + fy * PITCH_H

export const PLAYER_SIZE = 30

function buildPitchPaths() {
  const o = { stroke: CHALK, strokeWidth: 2, roughness: 1.3, seed: 7 }
  const net = { ...o, fill: CHALK, fillStyle: 'hachure', hachureGap: 4 }
  const m = PITCH_W / 105 // px per metre
  const cy = BOARD_H / 2
  const right = BOARD_W - MARGIN

  return [
    sketch.rectangle(MARGIN, MARGIN, PITCH_W, PITCH_H, o),
    sketch.line(BOARD_W / 2, MARGIN, BOARD_W / 2, BOARD_H - MARGIN, o),
    sketch.circle(BOARD_W / 2, cy, 18.3 * m, o),
    sketch.rectangle(MARGIN, cy - 20.15 * m, 16.5 * m, 40.3 * m, o),
    sketch.rectangle(right - 16.5 * m, cy - 20.15 * m, 16.5 * m, 40.3 * m, o),
    sketch.rectangle(MARGIN, cy - 9.15 * m, 5.5 * m, 18.3 * m, o),
    sketch.rectangle(right - 5.5 * m, cy - 9.15 * m, 5.5 * m, 18.3 * m, o),
    sketch.rectangle(MARGIN - 8, cy - 3.66 * m, 8, 7.32 * m, net),
    sketch.rectangle(right, cy - 3.66 * m, 8, 7.32 * m, net),
  ].flatMap(toPaths)
}

export const PITCH_PATHS = buildPitchPaths()
