import { useNavigate } from 'react-router-dom'
import SketchFrame from '../../../sketch/SketchFrame'
import SketchButton from '../../../sketch/SketchButton'
import { CHALK, GOLD } from '../../../sketch/chalkPalette'
import { TICKETS } from '../../../data/journey'
import ChapterPanel from '../ui/ChapterPanel'

const CARD = { stroke: CHALK, strokeWidth: 2, roughness: 2 }
const BEST_CARD = { stroke: GOLD, strokeWidth: 3, roughness: 2 }

function TicketCard({ ticket, index }) {
  return (
    <SketchFrame className={`j-ticket ${ticket.best ? 'is-best' : ''}`} delay={index * 0.15} options={ticket.best ? BEST_CARD : CARD}>
      {ticket.best && <span className="j-ticket__tag j-hand">best value!</span>}
      <h3>{ticket.name}</h3>
      <p className="j-ticket__price">{ticket.price}</p>
      <ul>{ticket.perks.map(p => <li key={p}>{p}</li>)}</ul>
    </SketchFrame>
  )
}

export default function TicketsChapter() {
  const navigate = useNavigate()
  return (
    <ChapterPanel number={6} kicker="Tickets" title="Be in the stands" side="right">
      <div className="j-tickets">
        {TICKETS.map((t, i) => <TicketCard key={t.name} ticket={t} index={i} />)}
      </div>
      <SketchButton variant="red" onClick={() => navigate('/')}>Book at the ticket office →</SketchButton>
    </ChapterPanel>
  )
}
