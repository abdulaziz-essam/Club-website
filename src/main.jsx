import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { useGLTF } from '@react-three/drei'
import App from './App.jsx'
import './index.css'

// Point drei's GLB loader at the Draco WASM decoder
useGLTF.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/')

// Canvas textures (paper dioramas, shirts, museum signs) are drawn once, so
// wait until the handwriting fonts are really usable; give up after 4 s.
const HAND_FONTS = ["24px 'Permanent Marker'", "24px 'Patrick Hand'", "24px 'Caveat'"]

async function waitForFonts(timeoutMs = 4000) {
  const end = performance.now() + timeoutMs
  while (performance.now() < end) {
    await Promise.all(HAND_FONTS.map(f => document.fonts.load(f).catch(() => [])))
    if (HAND_FONTS.every(f => document.fonts.check(f))
      && [...document.fonts].some(f => f.family.includes('Permanent Marker') && f.status === 'loaded')) return
    await new Promise(r => setTimeout(r, 100))
  }
}

waitForFonts().then(() => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
