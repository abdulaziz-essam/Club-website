import { CHALK } from '../../../sketch/chalkPalette'
import { HALF_LENGTH } from './ballRun'

const POST_R = 0.09
const GOAL_W = 7.32
const GOAL_H = 2.44
const GOAL_D = 2.2

const ROTATE = { y: [0, 0, 0], x: [0, 0, Math.PI / 2], z: [Math.PI / 2, 0, 0] }

function Bar({ position, length, axis = 'y' }) {
  return (
    <mesh position={position} rotation={ROTATE[axis]}>
      <cylinderGeometry args={[POST_R, POST_R, length, 6]} />
      <meshBasicMaterial color={CHALK} />
    </mesh>
  )
}

/** A chalk-white goal frame with a wireframe net. side = 1 (right) or -1 (left). */
export default function ChalkGoal({ side }) {
  const x = side * HALF_LENGTH
  const back = x + side * GOAL_D
  const midDepth = x + (side * GOAL_D) / 2
  const z = GOAL_W / 2
  const y = GOAL_H / 2

  return (
    <group>
      <Bar position={[x, y, -z]} length={GOAL_H} />
      <Bar position={[x, y, z]} length={GOAL_H} />
      <Bar position={[x, GOAL_H, 0]} length={GOAL_W} axis="z" />
      <Bar position={[midDepth, GOAL_H, -z]} length={GOAL_D} axis="x" />
      <Bar position={[midDepth, GOAL_H, z]} length={GOAL_D} axis="x" />
      <Bar position={[back, y, -z]} length={GOAL_H} />
      <Bar position={[back, y, z]} length={GOAL_H} />
      <mesh position={[back, y, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[GOAL_W, GOAL_H, 14, 5]} />
        <meshBasicMaterial color={CHALK} wireframe transparent opacity={0.35} />
      </mesh>
    </group>
  )
}
