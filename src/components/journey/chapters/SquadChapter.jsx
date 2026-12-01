import SketchFrame from '../../../sketch/SketchFrame'
import { CHALK } from '../../../sketch/chalkPalette'
import { SQUAD } from '../../../data/journey'
import ChapterPanel from '../ui/ChapterPanel'
import StatBar from '../ui/StatBar'

const CARD = { stroke: CHALK, strokeWidth: 1.8, roughness: 2 }

function PlayerCard({ player, index }) {
  return (
    <SketchFrame className="j-card" delay={index * 0.1} options={CARD}>
      <div className="j-card__head">
        <span className="j-card__no">{player.no}</span>
        <div>
          <h3>{player.name}</h3>
          <span className="j-card__pos">{player.pos}</span>
        </div>
      </div>
      {Object.entries(player.stats).map(([label, value], j) => (
        <StatBar key={label} label={label} value={value} delay={0.3 + j * 0.15} />
      ))}
    </SketchFrame>
  )
}

export default function SquadChapter() {
  return (
    <ChapterPanel number={4} kicker="The squad" title="Six names to know" side="right">
      <div className="j-squad">
        {SQUAD.map((p, i) => <PlayerCard key={p.no} player={p} index={i} />)}
      </div>
    </ChapterPanel>
  )
}
