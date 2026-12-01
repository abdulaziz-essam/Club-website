/**
 * JourneyScene
 * ------------
 * Fixed 3D background for /journey, everything textured with Rough.js.
 * As the page scrolls (progressRef 0 → 1) the ball plays a passing move and
 * finishes in the far goal while the camera follows it.
 * Pieces live in ./scene: ChalkPitch, ChalkGoal, PlayerTokens, MatchBall, FollowCamera.
 */

import { useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import ChalkPitch from './scene/ChalkPitch'
import ChalkGoal from './scene/ChalkGoal'
import PlayerTokens from './scene/PlayerTokens'
import MatchBall from './scene/MatchBall'
import FollowCamera from './scene/FollowCamera'
import { BALL_RADIUS, CAMERA_START } from './scene/ballRun'

const BACKGROUND = '#0c0004'

export default function JourneyScene({ progressRef }) {
  // shared between the ball (writes) and the camera (reads)
  const runRef = useRef({ t: 0, position: new THREE.Vector3(0, BALL_RADIUS, 0) })

  return (
    <Canvas
      camera={{ position: CAMERA_START, fov: 42, near: 0.1, far: 400 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true }}
      onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
    >
      <color attach="background" args={[BACKGROUND]} />
      <fog attach="fog" args={[BACKGROUND, 70, 190]} />
      <ChalkPitch />
      <ChalkGoal side={1} />
      <ChalkGoal side={-1} />
      <PlayerTokens />
      <MatchBall progressRef={progressRef} runRef={runRef} />
      <FollowCamera runRef={runRef} />
    </Canvas>
  )
}
