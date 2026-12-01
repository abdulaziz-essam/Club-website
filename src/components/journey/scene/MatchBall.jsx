import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { ballTexture } from '../../../sketch/chalkTextures'
import { useCanvasTexture } from '../../../hooks/useCanvasTexture'
import { BALL_PATH, BALL_RADIUS } from './ballRun'

const _move = new THREE.Vector3()
const _axis = new THREE.Vector3()
const _spin = new THREE.Quaternion()

/**
 * The sketchy ball. Each frame it eases toward the scroll progress, moves
 * along BALL_PATH and rolls in the direction of travel. The eased position
 * is written to runRef so the camera can follow it.
 */
export default function MatchBall({ progressRef, runRef }) {
  const map = useCanvasTexture(ballTexture)
  const ball = useRef()
  const shadow = useRef()
  const prev = useRef(new THREE.Vector3(0, BALL_RADIUS, 0))

  useFrame((_, dt) => {
    const run = runRef.current
    const target = THREE.MathUtils.clamp(progressRef.current, 0, 1)
    run.t = THREE.MathUtils.damp(run.t, target, 4, dt)
    BALL_PATH.getPointAt(run.t, run.position)
    const pos = run.position
    ball.current.position.copy(pos)

    // roll around the axis perpendicular to the ground movement
    _move.subVectors(pos, prev.current).setY(0)
    const dist = _move.length()
    if (dist > 1e-4) {
      _axis.set(_move.z, 0, -_move.x).normalize()
      ball.current.quaternion.premultiply(_spin.setFromAxisAngle(_axis, dist / BALL_RADIUS))
    }
    prev.current.copy(pos)

    // shadow grows and fades while the ball is in the air
    const lift = Math.max(0, pos.y - BALL_RADIUS)
    shadow.current.position.set(pos.x, 0.03, pos.z)
    shadow.current.scale.setScalar(1 + lift * 0.12)
    shadow.current.material.opacity = 0.45 / (1 + lift * 0.3)
  })

  return (
    <>
      <mesh ref={ball} position={[0, BALL_RADIUS, 0]}>
        <sphereGeometry args={[BALL_RADIUS, 48, 32]} />
        <meshBasicMaterial map={map} />
      </mesh>
      <mesh ref={shadow} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[BALL_RADIUS * 1.1, 32]} />
        <meshBasicMaterial color="#000" transparent opacity={0.45} depthWrite={false} />
      </mesh>
    </>
  )
}
