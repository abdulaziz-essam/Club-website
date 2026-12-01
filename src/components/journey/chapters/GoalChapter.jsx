import { useNavigate } from 'react-router-dom'
import SketchFrame from '../../../sketch/SketchFrame'
import SketchButton from '../../../sketch/SketchButton'
import { CLUB_RED } from '../../../sketch/chalkPalette'

const SCRIBBLE = { stroke: CLUB_RED, strokeWidth: 5, roughness: 2.6 }

export default function GoalChapter({ onReplay }) {
  const navigate = useNavigate()
  return (
    <div className="j-goal">
      <SketchFrame shape="ellipse" className="j-goal__word" padding={6} options={SCRIBBLE}>
        GOAL!
      </SketchFrame>
      <p className="j-hand j-goal__sub">That's the Vortex way. Now come and see it for real.</p>
      <div className="j-goal__actions">
        <SketchButton variant="red" onClick={() => navigate('/')}>Explore the 3D city</SketchButton>
        <SketchButton onClick={() => navigate('/history')}>Visit the museum</SketchButton>
        <SketchButton onClick={onReplay}>↑ Replay the move</SketchButton>
      </div>
    </div>
  )
}
