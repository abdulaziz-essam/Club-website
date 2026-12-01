import { useNavigate } from 'react-router-dom'
import SketchButton from '../../../sketch/SketchButton'

/** Fixed top bar: club logo (back to the start) and a way out to the city. */
export default function JourneyHeader({ onHome }) {
  const navigate = useNavigate()
  return (
    <header className="j-top">
      <button type="button" className="j-logo" onClick={onHome}>
        <span className="j-logo__badge">VFC</span>
        <span className="j-logo__name">VORTEX <small>the journey</small></span>
      </button>
      <SketchButton size="sm" onClick={() => navigate('/')}>Explore the city →</SketchButton>
    </header>
  )
}
