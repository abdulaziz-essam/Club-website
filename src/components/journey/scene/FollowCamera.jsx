import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { cameraOffsetAt } from './ballRun'

const _offset = new THREE.Vector3()
const _want = new THREE.Vector3()

/** Keeps the camera trailing the ball (position read from runRef). */
export default function FollowCamera({ runRef }) {
  const look = useRef(new THREE.Vector3())

  // mounted after MatchBall, so it runs after the ball has moved this frame
  // (a positive useFrame priority would switch off R3F's automatic render)
  useFrame(({ camera }, dt) => {
    const { t, position } = runRef.current
    _want.copy(position).add(cameraOffsetAt(t, _offset))
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _want.x, 2.5, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _want.y, 2.5, dt)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _want.z, 2.5, dt)
    look.current.lerp(position, 1 - Math.exp(-dt * 4))
    camera.lookAt(look.current)
  })

  return null
}
