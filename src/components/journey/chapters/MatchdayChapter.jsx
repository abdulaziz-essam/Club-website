import { SEASON, FIXTURES } from '../../../data/journey'
import ChapterPanel from '../ui/ChapterPanel'
import SeasonChart from '../ui/SeasonChart'

function FixtureList({ fixtures }) {
  return (
    <ul className="j-fixtures">
      {fixtures.map(f => (
        <li key={f.vs}>
          <span className="j-fixtures__date">{f.date}</span>
          <span className="j-fixtures__vs">{f.vs}</span>
          <span className={`j-fixtures__where ${f.where === 'Home' ? 'is-home' : ''}`}>{f.where} · {f.time}</span>
        </li>
      ))}
    </ul>
  )
}

export default function MatchdayChapter() {
  return (
    <ChapterPanel number={5} kicker="Matchday at the Vortex Arena" title="Season 25/26 so far" side="left">
      <div className="j-arena">
        <SeasonChart data={SEASON} />
        <div>
          <p className="j-hand j-arena__head">Next up</p>
          <FixtureList fixtures={FIXTURES} />
        </div>
      </div>
    </ChapterPanel>
  )
}
