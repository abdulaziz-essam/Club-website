/**
 * TacticsBoard
 * ------------
 * A coach's chalkboard drawn with Rough.js (SVG). Pick a formation and the
 * eleven players slide to their new spots; once they settle, the key runs
 * are sketched in as red chalk arrows.
 */

import { useMemo, useState } from 'react'
import { sketch, toPaths, arrowPaths } from '../../../sketch/sketchGenerator'
import { CHALK, CLUB_RED, GOLD } from '../../../sketch/chalkPalette'
import SketchPaths from '../../../sketch/SketchPaths'
import { useFormationTween } from '../../../hooks/useFormationTween'
import { FORMATIONS, SHIRT_NUMBERS } from '../../../data/journey'
import FormationPicker from './FormationPicker'
import { BOARD_W, BOARD_H, PITCH_PATHS, PLAYER_SIZE, toBoardX, toBoardY } from './boardGeometry'

const NAMES = Object.keys(FORMATIONS)

function playerPaths([x, y], i) {
  return toPaths(sketch.circle(toBoardX(x), toBoardY(y), PLAYER_SIZE, {
    stroke: CHALK, strokeWidth: 2, roughness: 1.2, seed: 100 + i,
    fill: i === 0 ? GOLD : CLUB_RED, fillStyle: 'cross-hatch', hachureGap: 4, fillWeight: 1.4,
  }))
}

function runPaths(formation) {
  const { players, runs } = FORMATIONS[formation]
  return runs.flatMap(([i, tx, ty]) => {
    const [x, y] = players[i]
    return arrowPaths(toBoardX(x) + PLAYER_SIZE / 2, toBoardY(y), toBoardX(tx), toBoardY(ty), { seed: 300 + i })
  })
}

export default function TacticsBoard() {
  const [formation, setFormation] = useState(NAMES[0])
  const { points, settled } = useFormationTween(FORMATIONS[formation].players)

  const players = useMemo(() => points.map(playerPaths), [points])
  const runs = useMemo(() => runPaths(formation), [formation])

  return (
    <div className="tactics">
      <FormationPicker names={NAMES} value={formation} onChange={setFormation} />

      <svg className="tactics__board" viewBox={`0 0 ${BOARD_W} ${BOARD_H}`} role="img" aria-label={`Vortex FC in a ${formation}`}>
        <g className="in-view">
          <SketchPaths paths={PITCH_PATHS} draw step={0.04} />
        </g>
        {settled && (
          <g key={formation} className="in-view">
            <SketchPaths paths={runs} draw step={0.18} />
          </g>
        )}
        {players.map((paths, i) => (
          <g key={i}>
            <SketchPaths paths={paths} />
            <text x={toBoardX(points[i][0])} y={toBoardY(points[i][1]) + 6} textAnchor="middle" className="tactics__num">
              {SHIRT_NUMBERS[i]}
            </text>
          </g>
        ))}
      </svg>

      <p className="tactics__note">{FORMATIONS[formation].note}</p>
    </div>
  )
}
