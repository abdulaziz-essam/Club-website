/**
 * sketchify
 * ---------
 * Makes every CSS border on the page look hand-drawn, without touching the
 * components: it finds elements with a visible border, hides the real border
 * (border-image: transparent, so layout and the computed colour stay the
 * same) and draws a Rough.js version in an SVG overlay inside the element.
 *
 *  - Full borders → a sketchy rectangle, rounded rectangle or ellipse.
 *  - Single sides (dividers) → sketchy lines (dashed stays dashed).
 *  - Redraws when the element resizes or its class changes.
 *  - Buttons and links "boil" (redraw with new wobble) while hovered.
 *  - Opt out with data-sketch="off" on an element or any ancestor.
 *
 * startSketchify(root) returns a stop() function.
 */

import { sketch, toPaths, newSeed } from './sketchGenerator'

const SVG_NS = 'http://www.w3.org/2000/svg'
const ON_CLASS = 'sk-on'
const OVERLAY_CLASS = 'sk-overlay'
const SKIP_TAGS = new Set(['INPUT', 'TEXTAREA', 'SELECT', 'IMG', 'CANVAS', 'VIDEO', 'IFRAME', 'BR', 'HR', 'OPTION'])
const INTERACTIVE = 'button, a[href], [role="button"], [role="tab"]'
const SIDES = ['top', 'right', 'bottom', 'left']

/* ─── reading styles ────────────────────────────────────────── */

function alphaOf(color) {
  if (!color || color === 'transparent') return 0
  const m = color.match(/rgba?\(([^)]+)\)/)
  if (!m) return 1
  const parts = m[1].split(/[\s,/]+/).filter(Boolean)
  return parts.length > 3 ? parseFloat(parts[3]) : 1
}

function readBorder(el, cs) {
  const sides = SIDES.map(side => {
    const width = parseFloat(cs[`border-${side}-width`]) || 0
    const style = cs[`border-${side}-style`]
    const color = cs[`border-${side}-color`]
    const visible = width > 0 && style !== 'none' && style !== 'hidden' && alphaOf(color) > 0.02
    return { width, style, color, visible }
  })
  if (!sides.some(s => s.visible)) return null

  const w = el.offsetWidth
  const h = el.offsetHeight
  const r = cs.borderTopLeftRadius
  const radius = r.endsWith('%') ? (parseFloat(r) / 100) * Math.min(w, h) : parseFloat(r) || 0
  return { sides, radius, w, h }
}

/** Sketched lines need to read: lift very faint border colours to a minimum opacity. */
function visibleColor(color, min = 0.45) {
  const m = color.match(/rgba?\(([^)]+)\)/)
  if (!m) return color
  const [r, g, b, a = '1'] = m[1].split(/[\s,/]+/).filter(Boolean)
  return `rgba(${r}, ${g}, ${b}, ${Math.max(parseFloat(a), min)})`
}

const keyOf = b => `${b.w}x${b.h}|${b.radius}|${b.sides.map(s => `${s.visible ? 1 : 0}${s.color}${s.width}${s.style}`).join('|')}`

/* ─── drawing ───────────────────────────────────────────────── */

function roundedRectPath(x, y, w, h, r) {
  return `M${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} `
    + `Q${x + w},${y + h} ${x + w - r},${y + h} H${x + r} Q${x},${y + h} ${x},${y + h - r} `
    + `V${y + r} Q${x},${y} ${x + r},${y} Z`
}

function drawablesFor(border, seed) {
  const { sides, radius, w, h } = border
  const strokeOf = s => Math.min(4, Math.max(1.3, s.width * 1.35))
  const optsOf = s => ({
    stroke: visibleColor(s.color),
    strokeWidth: strokeOf(s),
    roughness: 1.35,
    bowing: 1,
    seed,
    strokeLineDash: s.style === 'dashed' ? [6, 5] : s.style === 'dotted' ? [2, 4] : undefined,
  })

  const all = sides.every(s => s.visible) && sides.every(s => s.color === sides[0].color)
  if (all) {
    const o = optsOf(sides[0])
    const i = o.strokeWidth / 2 + 0.5 // stay inside the box so overflow:hidden can't clip it
    const bw = w - i * 2
    const bh = h - i * 2
    if (bw < 2 || bh < 2) return []
    if (radius >= Math.min(w, h) / 2 - 1 && Math.abs(w - h) < 3) return [sketch.ellipse(w / 2, h / 2, bw, bh, o)]
    const r = Math.min(radius, bw / 2, bh / 2)
    if (r < 2) return [sketch.rectangle(i, i, bw, bh, o)]
    return [sketch.path(roundedRectPath(i, i, bw, bh, r), o)]
  }

  const out = []
  sides.forEach((s, idx) => {
    if (!s.visible) return
    const o = optsOf(s)
    const i = o.strokeWidth / 2
    const [x1, y1, x2, y2] = [
      [0, i, w, i],
      [w - i, 0, w - i, h],
      [0, h - i, w, h - i],
      [i, 0, i, h],
    ][idx]
    out.push(sketch.line(x1, y1, x2, y2, o))
  })
  return out
}

function renderOverlay(svg, border, seed, offsetLeft, offsetTop) {
  svg.setAttribute('width', border.w)
  svg.setAttribute('height', border.h)
  svg.style.left = `${-offsetLeft}px`
  svg.style.top = `${-offsetTop}px`
  const paths = drawablesFor(border, seed).flatMap(toPaths)
  svg.innerHTML = paths.map(p =>
    `<path d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill || 'none'}" stroke-linecap="round" stroke-linejoin="round"${p.strokeLineDash ? ` stroke-dasharray="${p.strokeLineDash.join(' ')}"` : ''}/>`,
  ).join('')
}

/* ─── engine ────────────────────────────────────────────────── */

export function startSketchify(root = document.body) {
  const tracked = new Map() // element → { svg, seed, key, boil }
  const pending = new Set()
  let frame = 0

  const resizeObserver = new ResizeObserver(entries => {
    entries.forEach(e => queue(e.target))
  })

  function untrack(el) {
    const t = tracked.get(el)
    if (!t) return
    clearInterval(t.boil)
    t.svg.remove()
    el.classList.remove(ON_CLASS)
    el.removeEventListener('mouseenter', t.onEnter)
    el.removeEventListener('mouseleave', t.onLeave)
    resizeObserver.unobserve(el)
    tracked.delete(el)
  }

  function skip(el) {
    if (!(el instanceof HTMLElement) || SKIP_TAGS.has(el.tagName)) return true
    if (el.closest('[data-sketch="off"]')) return true
    return false
  }

  function update(el, force = false) {
    if (!el.isConnected) { untrack(el); return }
    if (skip(el)) return
    const cs = getComputedStyle(el)
    const border = readBorder(el, cs)
    const scrolls = /(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1

    if (!border || scrolls || border.w === 0 || border.h === 0) {
      if (tracked.has(el) && (!border || scrolls)) untrack(el)
      return
    }

    let t = tracked.get(el)
    if (!t) {
      const svg = document.createElementNS(SVG_NS, 'svg')
      svg.setAttribute('class', OVERLAY_CLASS)
      svg.setAttribute('aria-hidden', 'true')
      t = { svg, seed: newSeed(), key: '', boil: null }
      if (cs.position === 'static') el.style.position = 'relative'
      if (el.matches(INTERACTIVE)) {
        t.onEnter = () => {
          clearInterval(t.boil)
          t.boil = setInterval(() => { t.seed = newSeed(); update(el, true) }, 150)
        }
        t.onLeave = () => {
          clearInterval(t.boil)
          requestAnimationFrame(() => update(el, true))
          setTimeout(() => update(el, true), 350) // after colour transitions finish
        }
        el.addEventListener('mouseenter', t.onEnter)
        el.addEventListener('mouseleave', t.onLeave)
      }
      tracked.set(el, t)
      el.classList.add(ON_CLASS)
      resizeObserver.observe(el)
    }
    if (t.svg.parentNode !== el) el.appendChild(t.svg) // React can wipe it when it rewrites text

    const key = keyOf(border)
    if (!force && key === t.key) return
    t.key = key
    renderOverlay(t.svg, border, t.seed, parseFloat(cs.borderLeftWidth) || 0, parseFloat(cs.borderTopWidth) || 0)
  }

  function queue(el) {
    pending.add(el)
    if (!frame) frame = requestAnimationFrame(flush)
  }

  function flush() {
    frame = 0
    const batch = [...pending]
    pending.clear()
    batch.forEach(el => update(el))
  }

  function queueTree(node) {
    if (!(node instanceof HTMLElement)) return
    queue(node)
    node.querySelectorAll('*').forEach(queue)
  }

  const mutationObserver = new MutationObserver(records => {
    for (const r of records) {
      if (r.type === 'attributes') {
        if (r.target instanceof Element && r.target.classList?.contains(OVERLAY_CLASS)) continue
        queue(r.target)
        for (const child of r.target.children ?? []) queue(child)
        continue
      }
      r.addedNodes.forEach(n => { if (!(n instanceof SVGElement)) queueTree(n) })
      r.removedNodes.forEach(n => {
        // our overlay was wiped (e.g. React replaced the text) → put it back
        if (n instanceof SVGElement && n.classList?.contains(OVERLAY_CLASS) && tracked.has(r.target)) queue(r.target)
        if (n instanceof HTMLElement) {
          if (tracked.has(n)) untrack(n)
          n.querySelectorAll?.(`.${ON_CLASS}`).forEach(untrack)
        }
      })
    }
  })

  queueTree(root)
  mutationObserver.observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] })

  return function stop() {
    mutationObserver.disconnect()
    resizeObserver.disconnect()
    cancelAnimationFrame(frame)
    ;[...tracked.keys()].forEach(untrack)
  }
}
