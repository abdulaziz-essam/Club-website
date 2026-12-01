/**
 * CityPage.jsx
 * ------------
 * The main route ("/"): the whole site lives inside the walkable Vortex FC city.
 * Store, Arena, Museum and Ticket Office open their content as panels in the
 * city (see CityHub / CityPanels) instead of separate pages.
 * A hand-drawn button links to the scroll journey (/journey).
 */

import { useNavigate } from 'react-router-dom'
import CityHub from '../components/CityHub'
import Navbar from '../components/Navbar'
import SketchFrame from '../sketch/SketchFrame'
import { CHALK, CLUB_RED_FILL } from '../sketch/chalkPalette'
import '../sketch/sketch.css'

export default function CityPage() {
  const navigate = useNavigate()
  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: '#0a0008', color: '#fff' }}>
      <Navbar hint="Pick a place on the map" />
      <CityHub />
      <SketchFrame
        as="button"
        type="button"
        onClick={() => navigate('/journey')}
        options={{ stroke: CHALK, fill: CLUB_RED_FILL, fillStyle: 'hachure', hachureGap: 5, fillWeight: 1.5 }}
        style={{
          position: 'fixed', top: 72, right: 40, zIndex: 60,
          padding: '9px 22px', fontFamily: "'Caveat', cursive", fontSize: 22, color: '#fff',
        }}
      >
        ✎ Take the journey
      </SketchFrame>
    </div>
  )
}
