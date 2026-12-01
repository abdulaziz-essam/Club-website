import { playerTexture, PITCH } from '../../../sketch/chalkTextures'
import { useCanvasTexture } from '../../../hooks/useCanvasTexture'
import { FORMATIONS, SHIRT_NUMBERS } from '../../../data/journey'
import { HALF_LENGTH } from './ballRun'

const LINEUP = FORMATIONS['4-3-3'].players

/** Formation spot (0..1) → world position. Home attacks +x, away is mirrored. */
function toWorld([fx, fy], home) {
  const x = home ? -HALF_LENGTH + fx * HALF_LENGTH * 0.96 : HALF_LENGTH - fx * HALF_LENGTH * 0.96
  const z = (fy - 0.5) * PITCH.width * 0.9 * (home ? 1 : -1)
  return [x, 1.6, z]
}

function buildTokens() {
  return [true, false].flatMap(home => LINEUP.map((spot, i) => ({
    key: `${home ? 'h' : 'a'}${i}`,
    position: toWorld(spot, home),
    map: playerTexture(SHIRT_NUMBERS[i], { home }),
  })))
}

/** Both teams as chalk-drawn sprites standing on the pitch. */
export default function PlayerTokens() {
  const tokens = useCanvasTexture(buildTokens)
  return tokens.map(t => (
    <sprite key={t.key} position={t.position} scale={[3.2, 3.2, 1]}>
      <spriteMaterial map={t.map} transparent depthWrite={false} />
    </sprite>
  ))
}
