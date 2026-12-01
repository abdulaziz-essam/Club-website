/**
 * paperTextures — turns the chapter dioramas and story text into textures.
 *  - dioramaTextures(i): one transparent texture per paper layer
 *  - dioramaImageURL(i): all layers flattened into one picture (with paper shadows)
 *  - labelTexture(chapter): the paper story card under the shadow box
 * Used by the Hall of History and by the museum in the 3D city.
 */

import { createPaper, makeCanvas, toTexture, ellipsePoints } from '../../papercraft/paperKit'
import { CREAM, INK } from '../../papercraft/paperFigures'
import { DIORAMAS, LAYER_W, LAYER_H } from './chapterDioramas'

const layerCache = []

/** The layer canvases of a diorama, drawn once and shared. */
export function dioramaCanvases(index) {
  layerCache[index] ??= DIORAMAS[index].map((draw, layer) => {
    const [canvas, ctx] = makeCanvas(LAYER_W, LAYER_H)
    draw(createPaper(ctx, 1000 + index * 10 + layer), LAYER_W, LAYER_H)
    return canvas
  })
  return layerCache[index]
}

/** Fresh textures (callers own and dispose them). */
export function dioramaTextures(index) {
  return dioramaCanvases(index).map(toTexture)
}

const imageCache = []

/** The diorama flattened into one image: each layer casts a soft shadow on the ones behind. */
export function dioramaImageURL(index) {
  if (imageCache[index]) return imageCache[index]
  const [canvas, ctx] = makeCanvas(LAYER_W, LAYER_H)
  dioramaCanvases(index).forEach((layer, i) => {
    ctx.save()
    if (i > 0) {
      ctx.shadowColor = 'rgba(40,20,10,0.45)'
      ctx.shadowBlur = 10 + i * 4
      ctx.shadowOffsetX = 3 + i
      ctx.shadowOffsetY = 5 + i * 2
    }
    ctx.drawImage(layer, 0, 0)
    ctx.restore()
  })
  imageCache[index] = canvas.toDataURL('image/png')
  return imageCache[index]
}

export const LABEL_W = 640
export const LABEL_H = 460

function wrap(ctx, text, maxWidth) {
  const lines = []
  let line = ''
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else line = test
  }
  if (line) lines.push(line)
  return lines
}

export function labelTexture(chapter) {
  const W = LABEL_W
  const H = LABEL_H
  const [canvas, ctx] = makeCanvas(W, H)
  const p = createPaper(ctx, chapter.year * 7)
  const accent = chapter.color

  p.rect(0, 0, W, H, '#f7f0e3', { lift: 0, edge: false, rough: 0 })

  // the year, cut from coloured paper
  p.text(chapter.year, W / 2, 64, { font: "96px 'Permanent Marker'", color: accent, lift: 2 })
  p.text(chapter.era.toUpperCase(), W / 2, 128, { font: "30px 'Permanent Marker'", color: INK, lift: 0.6 })

  // stitched divider
  ctx.save()
  ctx.strokeStyle = accent
  ctx.lineWidth = 2.5
  ctx.setLineDash([10, 8])
  ctx.beginPath()
  ctx.moveTo(70, 156)
  ctx.lineTo(W - 70, 156)
  ctx.stroke()
  ctx.restore()

  p.text(chapter.player, W / 2, 186, { font: "28px 'Permanent Marker'", color: INK, lift: 0.4 })
  p.text(chapter.role, W / 2, 216, { font: "26px 'Patrick Hand'", color: accent, lift: 0.2 })

  ctx.font = "23px 'Patrick Hand'"
  wrap(ctx, chapter.text, W * 0.84).slice(0, 4).forEach((line, i) => {
    p.text(line, W / 2, 256 + i * 29, { font: "23px 'Patrick Hand'", color: 'rgba(43,26,28,0.85)', lift: 0 })
  })

  // stat tag with a punched hole and string
  ctx.font = "24px 'Patrick Hand'"
  const tw = ctx.measureText(chapter.stat).width + 70
  const tx = (W - tw) / 2
  const ty = 392
  p.piece([[tx, ty], [tx + tw - 22, ty], [tx + tw, ty + 22], [tx + tw - 22, ty + 44], [tx, ty + 44]], accent, { lift: 1.6 })
  p.cut(ellipsePoints(tx + tw - 22, ty + 22, 5, 5, { n: 12 }))
  p.text(chapter.stat, tx + (tw - 26) / 2, ty + 23, { font: "24px 'Patrick Hand'", color: CREAM, lift: 0.3 })

  return toTexture(canvas)
}
