/**
 * HistoryPage.jsx  (/history) — the Hall of History, in paper craft.
 *  - PaperBackdrop: cut-paper stands, sun, clouds and bunting (SVG)
 *  - HistoryScene: one paper shadow box per chapter (layers drawn in
 *    components/history/chapterDioramas.js), lit by a warm desk lamp
 *  - HistoryHud: ribbon title, paper arrows, era tag and dots
 * The page opts out of the site's chalk sketch style (data-sketch="off").
 */

import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { CHAPTERS } from '../data/chapters'
import { useChapterNav } from '../hooks/useChapterNav'
import PaperBackdrop from '../components/history/PaperBackdrop'
import HistoryScene from '../components/history/HistoryScene'
import HistoryHud from '../components/history/HistoryHud'
import '../components/history/history.css'

export default function HistoryPage() {
  const { current, goTo, swipe } = useChapterNav(CHAPTERS.length)

  return (
    <div className="ph-root" data-sketch="off" {...swipe}>
      <PaperBackdrop />

      <Canvas
        className="ph-canvas"
        shadows
        flat
        dpr={[1, 2]}
        camera={{ position: [0, 1.6, 13], fov: 55, near: 0.1, far: 80 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <HistoryScene current={current} onSelect={goTo} />
        </Suspense>
      </Canvas>

      <HistoryHud current={current} onGo={goTo} />
    </div>
  )
}
