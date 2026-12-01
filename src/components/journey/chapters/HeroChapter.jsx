import SketchFrame from '../../../sketch/SketchFrame'
import { ScribbleUnderline, ScrollArrow } from '../ui/Doodles'

export default function HeroChapter({ onNext }) {
  return (
    <div className="j-hero">
      <p className="j-hand j-hero__pre">Vortex FC presents</p>
      <h1 className="j-hero__title">
        From a patch of grass<br />to <em>87,000</em> voices
      </h1>
      <ScribbleUnderline width={340} />
      <p className="j-hero__sub">
        Thirty years of Vortex FC, sketched on the coach's chalkboard.
        Scroll to play the move: the ball travels with you.
      </p>
      <SketchFrame as="button" type="button" shape="ellipse" className="j-btn j-btn--ellipse" padding={2} onClick={onNext}>
        Kick off
      </SketchFrame>
      <ScrollArrow />
    </div>
  )
}
