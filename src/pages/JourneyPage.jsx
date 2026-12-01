/**
 * JourneyPage.jsx  (/journey)
 * ---------------------------
 * The whole club as one scroll journey in a hand-drawn chalkboard style.
 *  - Background: JourneyScene (Three.js + Rough.js textures); the ball plays a
 *    passing move as you scroll and scores on the last chapter.
 *  - Foreground: seven chapters (components/journey/chapters) that sketch
 *    themselves in as they scroll into view.
 */

import { useScrollChapters } from '../hooks/useScrollChapters'
import { JOURNEY_STEPS } from '../data/journey'
import JourneyScene from '../components/journey/JourneyScene'
import JourneyHeader from '../components/journey/ui/JourneyHeader'
import JourneyRail from '../components/journey/ui/JourneyRail'
import HeroChapter from '../components/journey/chapters/HeroChapter'
import StoryChapter from '../components/journey/chapters/StoryChapter'
import TacticsChapter from '../components/journey/chapters/TacticsChapter'
import SquadChapter from '../components/journey/chapters/SquadChapter'
import MatchdayChapter from '../components/journey/chapters/MatchdayChapter'
import TicketsChapter from '../components/journey/chapters/TicketsChapter'
import GoalChapter from '../components/journey/chapters/GoalChapter'
import '../sketch/sketch.css'
import './JourneyPage.css'

/* step id → chapter component; `centered` chapters fill the screen instead of a side panel */
const CHAPTERS = {
  kickoff: { Component: HeroChapter, centered: true },
  story: { Component: StoryChapter },
  tactics: { Component: TacticsChapter },
  squad: { Component: SquadChapter },
  arena: { Component: MatchdayChapter },
  tickets: { Component: TicketsChapter },
  goal: { Component: GoalChapter, centered: true },
}

export default function JourneyPage() {
  const { scrollerRef, onScroll, registerChapter, progressRef, active, jumpTo } = useScrollChapters()

  return (
    <div className="journey">
      <div className="journey__scene" aria-hidden="true">
        <JourneyScene progressRef={progressRef} />
      </div>
      <div className="journey__vignette" aria-hidden="true" />

      <JourneyHeader onHome={() => jumpTo(0)} />
      <JourneyRail steps={JOURNEY_STEPS} active={active} onJump={jumpTo} />

      <main ref={scrollerRef} className="journey__scroll" onScroll={onScroll}>
        {JOURNEY_STEPS.map((step, i) => {
          const { Component, centered } = CHAPTERS[step.id]
          return (
            <section
              key={step.id}
              ref={registerChapter(i)}
              className={`j-section ${centered ? 'j-section--centered' : ''}`}
              aria-label={step.label}
            >
              <Component onNext={() => jumpTo(i + 1)} onReplay={() => jumpTo(0)} />
            </section>
          )
        })}
      </main>
    </div>
  )
}
