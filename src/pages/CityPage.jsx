/**
 * CityPage.jsx
 * ------------
 * The main route ("/"): the whole site lives inside the walkable Vortex FC city.
 * Store, Arena, Museum and Ticket Office open their content as panels in the
 * city (see CityHub / CityPanels) instead of separate pages.
 */

import CityHub from '../components/CityHub'
import Navbar from '../components/Navbar'

export default function CityPage() {
  return (
    <div style={{ width: '100vw', height: '100vh', overflow: 'hidden', background: '#0a0008', color: '#fff' }}>
      <Navbar hint="Pick a place on the map" />
      <CityHub />
    </div>
  )
}
