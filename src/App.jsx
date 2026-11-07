import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Cursor from './components/Cursor'
import Home from './pages/Home'
import HistoryPage from './pages/HistoryPage'
import CityPage from './pages/CityPage'
import './index.css'

export default function App() {
  return (
    <BrowserRouter>
      <Cursor />
      <Routes>
        <Route path="/" element={<CityPage />} />
        <Route path="/welcome" element={<Home />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/city" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
