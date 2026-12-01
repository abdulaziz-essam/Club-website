import { useNavigate } from 'react-router-dom'
import SketchFrame from '../../../sketch/SketchFrame'
import SketchButton from '../../../sketch/SketchButton'
import { CHALK, CLUB_RED } from '../../../sketch/chalkPalette'
import { CHAPTERS } from '../../../data/chapters'
import ChapterPanel from '../ui/ChapterPanel'

export default function StoryChapter() {
  const navigate = useNavigate()
  return (
    <ChapterPanel number={2} kicker="Our story" title="Thirty years in six chapters" side="right">
      <ol className="j-timeline">
        {CHAPTERS.map((c, i) => (
          <li key={c.year} className="j-timeline__item">
            <SketchFrame shape="ellipse" className="j-year" padding={2} delay={i * 0.12}
              options={{ stroke: i % 2 ? CHALK : CLUB_RED, strokeWidth: 2 }}>
              {c.year}
            </SketchFrame>
            <div>
              <h3>{c.era}</h3>
              <p className="j-hand">{c.short}</p>
            </div>
          </li>
        ))}
      </ol>
      <SketchButton onClick={() => navigate('/history')}>Walk through the full history →</SketchButton>
    </ChapterPanel>
  )
}
