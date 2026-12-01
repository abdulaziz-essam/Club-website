import ChapterPanel from '../ui/ChapterPanel'
import TacticsBoard from '../tactics/TacticsBoard'

export default function TacticsChapter() {
  return (
    <ChapterPanel number={3} kicker="The tactics board" title="How we play" intro="Pick a shape. The coach draws the runs." side="left">
      <TacticsBoard />
    </ChapterPanel>
  )
}
