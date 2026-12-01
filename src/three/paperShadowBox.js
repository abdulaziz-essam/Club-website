/**
 * paperShadowBox — a chapter's paper diorama as a framed shadow box for the
 * museum wall (plain three.js, no React). Same cut-paper layers as the Hall
 * of History, stacked in depth. The museum has no shadow-casting light, so
 * each layer gets a "paper shadow": its own silhouette in translucent black,
 * nudged down-right onto the layer behind.
 *
 *   const box = buildPaperShadowBox(index, chapter, width)
 *   box.group      → add to the scene (faces +z)
 *   box.height     → picture height in metres
 *   box.dispose()
 */

import * as THREE from 'three'
import { dioramaTextures, labelTexture, LABEL_W, LABEL_H } from '../components/history/paperTextures'
import { LAYER_W, LAYER_H } from '../components/history/chapterDioramas'

const PAPER = '#f3e8d6'
const WALL = '#e4d5bd'

export function buildPaperShadowBox(index, chapter, width = 4.2) {
  const group = new THREE.Group()
  const owned = [] // geometries/materials/textures to dispose
  const keep = x => (owned.push(x), x)

  const w = width
  const h = (w * LAYER_H) / LAYER_W
  const depth = w * 0.09
  const frame = w * 0.06
  const textures = dioramaTextures(index).map(keep)

  const wallMat = keep(new THREE.MeshStandardMaterial({ color: WALL, roughness: 1 }))
  const paperMat = keep(new THREE.MeshStandardMaterial({ color: PAPER, roughness: 1 }))
  const matMat = keep(new THREE.MeshStandardMaterial({ color: chapter.color, roughness: 1 }))
  const box = (bw, bh, bd, mat, x, y, z) => {
    const m = new THREE.Mesh(keep(new THREE.BoxGeometry(bw, bh, bd)), mat)
    m.position.set(x, y, z)
    group.add(m)
  }

  // tray: back board + four inner walls
  box(w + frame * 2, h + frame * 2, 0.02, wallMat, 0, 0, 0.01)
  box(w, 0.01, depth, wallMat, 0, h / 2, depth / 2)
  box(w, 0.01, depth, wallMat, 0, -h / 2, depth / 2)
  box(0.01, h, depth, wallMat, -w / 2, 0, depth / 2)
  box(0.01, h, depth, wallMat, w / 2, 0, depth / 2)

  // paper layers + their fake shadows
  const plane = keep(new THREE.PlaneGeometry(w, h))
  textures.forEach((tex, i) => {
    const z = 0.025 + (i / textures.length) * depth * 0.9
    if (i > 0) {
      const shadow = new THREE.Mesh(plane, keep(new THREE.MeshBasicMaterial({
        map: tex, color: '#000000', transparent: true, opacity: 0.28, depthWrite: false,
      })))
      shadow.position.set(w * 0.006 * i, -w * 0.01 * i, z - 0.006)
      group.add(shadow)
    }
    const layer = new THREE.Mesh(plane, keep(new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, roughness: 1 })))
    layer.position.set(0, 0, z)
    group.add(layer)
  })

  // coloured mat, then the cream frame on the front
  const rim = frame * 0.35
  box(w + rim * 2, rim, 0.02, matMat, 0, h / 2 + rim / 2 - 0.001, depth)
  box(w + rim * 2, rim, 0.02, matMat, 0, -h / 2 - rim / 2 + 0.001, depth)
  box(rim, h, 0.02, matMat, -w / 2 - rim / 2, 0, depth)
  box(rim, h, 0.02, matMat, w / 2 + rim / 2, 0, depth)
  const fw = frame
  box(w + fw * 2, fw, 0.05, paperMat, 0, h / 2 + fw / 2, depth + 0.02)
  box(w + fw * 2, fw, 0.05, paperMat, 0, -h / 2 - fw / 2, depth + 0.02)
  box(fw, h + fw * 2, 0.05, paperMat, -w / 2 - fw / 2, 0, depth + 0.02)
  box(fw, h + fw * 2, 0.05, paperMat, w / 2 + fw / 2, 0, depth + 0.02)

  return {
    group,
    height: h,
    depth: depth + 0.05,
    dispose: () => owned.forEach(o => o.dispose?.()),
  }
}

/** The paper story label (same card as the Hall of History) as a wall plaque. */
export function buildPaperPlaque(chapter, width = 2.1) {
  const tex = labelTexture(chapter)
  const h = (width * LABEL_H) / LABEL_W
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(width, h, 0.02),
    [
      ...Array(4).fill(null).map(() => new THREE.MeshStandardMaterial({ color: PAPER, roughness: 1 })),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 1 }),
      new THREE.MeshStandardMaterial({ color: PAPER, roughness: 1 }),
    ],
  )
  return { mesh, height: h }
}
