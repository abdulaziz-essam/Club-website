import { pitchTexture, PITCH } from '../../../sketch/chalkTextures'
import { useCanvasTexture } from '../../../hooks/useCanvasTexture'

/** The pitch: one plane carrying the Rough.js chalkboard texture. */
export default function ChalkPitch() {
  const map = useCanvasTexture(pitchTexture)
  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[PITCH.length + PITCH.margin * 2, PITCH.width + PITCH.margin * 2]} />
      <meshBasicMaterial map={map} />
    </mesh>
  )
}
