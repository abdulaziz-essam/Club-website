/**
 * HistoryScene — the 3D part of the Hall of History: a row of paper shadow
 * boxes, a warm "desk lamp" light that follows the current chapter and casts
 * soft paper shadows, and a camera that glides between chapters and leans
 * slightly with the mouse so the paper layers show their depth.
 */

import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CHAPTERS } from '../../data/chapters'
import PaperCard, { CARD_H, SPACING } from './PaperCard'

const CAM_Z = 6
const CAM_Y = 0.1

function CameraRig({ current }) {
  const { camera, gl } = useThree()
  const intro = useRef(0)
  const pointer = useRef({ x: 0, y: 0 })
  const lean = useRef({ x: 0, y: 0 })

  useEffect(() => {
    camera.position.set(0, 1.6, 13)
    const move = e => {
      const r = gl.domElement.getBoundingClientRect()
      pointer.current.x = ((e.clientX - r.left) / r.width) * 2 - 1
      pointer.current.y = ((e.clientY - r.top) / r.height) * 2 - 1
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [camera, gl])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.1)
    const tx = current * SPACING
    intro.current = Math.min(1, intro.current + dt / 3.2)
    const introDone = intro.current >= 1
    const k = 1 - (1 - intro.current) ** 3

    // time-based easing, so the glide feels the same at any frame rate
    const glide = 1 - Math.exp(-dt * 2.2)
    const follow = 1 - Math.exp(-dt * 3)
    lean.current.x += (pointer.current.x * 0.35 - lean.current.x) * follow
    lean.current.y += (-pointer.current.y * 0.2 - lean.current.y) * follow

    const wantZ = introDone ? CAM_Z : 13 + (CAM_Z - 13) * k
    const wantY = introDone ? CAM_Y : 1.6 + (CAM_Y - 1.6) * k
    camera.position.x += (tx + lean.current.x - camera.position.x) * glide
    camera.position.y += (wantY + lean.current.y - camera.position.y) * (introDone ? glide : 1)
    camera.position.z += (wantZ - camera.position.z) * (introDone ? glide : 1)
    camera.lookAt(camera.position.x - lean.current.x * 0.6, CAM_Y, 0)
  })
  return null
}

/** Warm key light that follows the current chapter, so shadows stay crisp. */
function DeskLamp({ current }) {
  const light = useRef()
  useFrame(() => {
    const l = light.current
    if (!l) return
    const tx = current * SPACING
    l.position.x += (tx - 2.6 - l.position.x) * 0.05
    l.target.position.x = l.position.x + 2.6
    l.target.updateMatrixWorld()
  })
  return (
    <directionalLight
      ref={light}
      position={[-2.6, 4.2, 6]}
      intensity={2.3}
      color="#fff3df"
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
      shadow-radius={6}
      shadow-camera-left={-4}
      shadow-camera-right={4}
      shadow-camera-top={4}
      shadow-camera-bottom={-4}
      shadow-camera-near={0.5}
      shadow-camera-far={20}
    />
  )
}

/** Invisible floor that only shows the shadows the paper boxes cast. */
function ShadowCatcher() {
  return (
    <mesh rotation-x={-Math.PI / 2} position={[(CHAPTERS.length - 1) * SPACING / 2, -CARD_H / 2 - 0.12, 0]} receiveShadow>
      <planeGeometry args={[CHAPTERS.length * SPACING + 20, 12]} />
      <shadowMaterial opacity={0.18} />
    </mesh>
  )
}

export default function HistoryScene({ current, onSelect }) {
  return (
    <>
      <hemisphereLight args={['#fff8ec', '#d8c2a0', 1.1]} />
      <directionalLight position={[4, 2, 5]} intensity={0.35} color="#ffe7d6" />
      <DeskLamp current={current} />
      <CameraRig current={current} />
      <ShadowCatcher />
      {CHAPTERS.map((ch, i) => (
        <PaperCard key={ch.year} chapter={ch} index={i} total={CHAPTERS.length} isCurrent={i === current} onSelect={onSelect} />
      ))}
    </>
  )
}
