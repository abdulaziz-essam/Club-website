import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Cursor from './components/Cursor'
import Home from './pages/Home'
import HistoryPage from './pages/HistoryPage'
import CityPage from './pages/CityPage'
import JourneyPage from './pages/JourneyPage'
import SketchDefs from './sketch/SketchDefs'
import { useSketchify } from './hooks/useSketchify'
import './index.css'
import './sketch/sketch.css'

export default function App() {
  // the whole site is hand-drawn: sketchy borders everywhere + chalk dust theme
  useSketchify()
  useEffect(() => {
    document.body.classList.add('sketch-site')
    return () => document.body.classList.remove('sketch-site')
  }, [])

  return (
    <BrowserRouter>
      <SketchDefs />
      <Cursor />
      <Routes>
        <Route path="/" element={<CityPage />} />
        <Route path="/welcome" element={<Home />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/journey" element={<JourneyPage />} />
        <Route path="/city" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
