/**
 * PaperCard — one chapter as a paper shadow box.
 *  - a cream paper frame with a window, an accent-coloured mat around it
 *  - inside: 4 cut-paper layers stacked in depth (real shadows + parallax);
 *    the current chapter "pops up" and its layers spread apart
 *  - below the window: the story label, a raised paper card
 */

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useCanvasTexture } from '../../hooks/useCanvasTexture'
import { dioramaTextures, labelTexture } from './paperTextures'

export const CARD_W = 2.9
export const CARD_H = 4.65
export const SPACING = 3.8

const MARGIN = 0.14
const WIN_W = CARD_W - MARGIN * 2
const WIN_H = 2.35
const WIN_Y = CARD_H / 2 - MARGIN - WIN_H / 2
const LABEL_H = CARD_H - MARGIN * 3 - WIN_H
const LABEL_Y = -CARD_H / 2 + MARGIN + LABEL_H / 2
const DEPTH = 0.34 // how deep the shadow box is
const FRAME_T = 0.03 // frame board thickness

const PAPER = '#f3e8d6'
const WALL = '#e4d5bd'

function frameGeometry(holeInset) {
  const outer = new THREE.Shape()
  outer.moveTo(-CARD_W / 2, -CARD_H / 2)
  outer.lineTo(CARD_W / 2, -CARD_H / 2)
  outer.lineTo(CARD_W / 2, CARD_H / 2)
  outer.lineTo(-CARD_W / 2, CARD_H / 2)
  outer.closePath()
  const w = WIN_W / 2 - holeInset
  const h = WIN_H / 2 - holeInset
  const hole = new THREE.Path()
  hole.moveTo(-w, WIN_Y - h)
  hole.lineTo(-w, WIN_Y + h)
  hole.lineTo(w, WIN_Y + h)
  hole.lineTo(w, WIN_Y - h)
  hole.closePath()
  outer.holes.push(hole)
  return new THREE.ExtrudeGeometry(outer, { depth: FRAME_T, bevelEnabled: false })
}

/** The four inner walls of the box, so the layers sit in a real paper tray. */
const WALLS = [
  { pos: [0, WIN_Y + WIN_H / 2, DEPTH / 2], rot: [Math.PI / 2, 0, 0], size: [WIN_W, DEPTH] },
  { pos: [0, WIN_Y - WIN_H / 2, DEPTH / 2], rot: [-Math.PI / 2, 0, 0], size: [WIN_W, DEPTH] },
  { pos: [-WIN_W / 2, WIN_Y, DEPTH / 2], rot: [0, Math.PI / 2, 0], size: [DEPTH, WIN_H] },
  { pos: [WIN_W / 2, WIN_Y, DEPTH / 2], rot: [0, -Math.PI / 2, 0], size: [DEPTH, WIN_H] },
]

function Layer({ texture, index, spreadRef }) {
  const ref = useRef()
  useFrame(() => {
    // back layer stays on the back wall; the others float forward
    if (ref.current) ref.current.position.z = 0.004 + (index / 4) * DEPTH * 0.92 * spreadRef.current
  })
  return (
    <mesh ref={ref} position={[0, WIN_Y, 0]} castShadow={index > 0} receiveShadow>
      <planeGeometry args={[WIN_W, WIN_H]} />
      <meshStandardMaterial map={texture} alphaTest={0.5} roughness={1} metalness={0} side={THREE.DoubleSide} />
    </mesh>
  )
}

export default function PaperCard({ chapter, index, isCurrent, onSelect, total }) {
  const group = useRef()
  const spread = useRef(0.35)
  const layers = useCanvasTexture(() => dioramaTextures(index))
  const label = useCanvasTexture(() => labelTexture(chapter))
  const frame = useMemo(() => frameGeometry(0), [])
  const mat = useMemo(() => frameGeometry(0.05), [])

  useFrame(({ clock }) => {
    const g = group.current
    if (!g) return
    const t = clock.elapsedTime
    g.position.y = Math.sin(t * 0.36 + index * 1.2) * 0.04
    const tiltY = isCurrent ? 0 : index < total / 2 ? 0.26 : -0.26
    g.rotation.y += (tiltY - g.rotation.y) * 0.055
    const s = isCurrent ? 1 : 0.72
    g.scale.x += (s - g.scale.x) * 0.06
    g.scale.y += (s - g.scale.y) * 0.06
    spread.current += ((isCurrent ? 1 : 0.35) - spread.current) * 0.05 // pop-up!
  })

  const select = e => {
    e.stopPropagation()
    if (!isCurrent) onSelect(index)
  }

  return (
    <group position={[index * SPACING, 0, 0]}>
      <group ref={group}>
        {/* back board */}
        <mesh position={[0, 0, -0.002]} receiveShadow onClick={select}>
          <planeGeometry args={[CARD_W, CARD_H]} />
          <meshStandardMaterial color={WALL} roughness={1} side={THREE.DoubleSide} />
        </mesh>

        {WALLS.map((w, i) => (
          <mesh key={i} position={w.pos} rotation={w.rot} receiveShadow>
            <planeGeometry args={w.size} />
            <meshStandardMaterial color={WALL} roughness={1} />
          </mesh>
        ))}

        {layers.map((tex, i) => <Layer key={i} texture={tex} index={i} spreadRef={spread} />)}

        {/* coloured mat, then the cream front frame */}
        <mesh geometry={mat} position={[0, 0, DEPTH - FRAME_T - 0.004]} castShadow receiveShadow>
          <meshStandardMaterial color={chapter.color} roughness={1} />
        </mesh>
        <mesh geometry={frame} position={[0, 0, DEPTH]} castShadow receiveShadow onClick={select}>
          <meshStandardMaterial color={PAPER} roughness={1} />
        </mesh>

        {/* story label, a raised card on the frame */}
        <mesh position={[0, LABEL_Y, DEPTH + FRAME_T + 0.02]} castShadow receiveShadow onClick={select}>
          <boxGeometry args={[WIN_W, LABEL_H, 0.012]} />
          <meshStandardMaterial attach="material-0" color={PAPER} roughness={1} />
          <meshStandardMaterial attach="material-1" color={PAPER} roughness={1} />
          <meshStandardMaterial attach="material-2" color={PAPER} roughness={1} />
          <meshStandardMaterial attach="material-3" color={PAPER} roughness={1} />
          <meshStandardMaterial attach="material-4" map={label} roughness={1} />
          <meshStandardMaterial attach="material-5" color={PAPER} roughness={1} />
        </mesh>
      </group>
    </group>
  )
}
