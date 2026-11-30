// Three hero concepts, each built from several of the ten sketches.
// A concept lays its sketches out on one canvas and plays them as a short story.
import { CHANNELS } from '../channels'
import { glow, labels, SAMPLES, type Draw, type Pointer } from './samples'

export type Concept = { id: string; no: number; title: string; short: string; line: string; ideas: number[]; make: () => Draw }
export const CONCEPT_SECONDS = 12

const sketch = (id: string) => SAMPLES.find((s) => s.id === id)!.make()

// An offscreen layer, for cross-fades and overlays.
function buffer() {
  const cv = document.createElement('canvas')
  const ctx = cv.getContext('2d')!
  return (main: CanvasRenderingContext2D, w: number, h: number) => {
    const dpr = main.getTransform().a || 1
    const W = Math.max(1, Math.round(w * dpr))
    const H = Math.max(1, Math.round(h * dpr))
    if (cv.width !== W || cv.height !== H) {
      cv.width = W
      cv.height = H
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    return { cv, ctx }
  }
}

// Draw one sketch into a rectangle of the canvas; the pointer is mapped into it.
function region(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, draw: Draw, t: number, p: Pointer) {
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.translate(x, y)
  const W = c.canvas.width / (c.getTransform().a || 1)
  const H = c.canvas.height / (c.getTransform().a || 1)
  const px = (p.x * W - x) / w
  const py = (p.y * H - y) / h
  draw(c, w, h, t, { x: px, y: py, active: p.active && px >= 0 && px <= 1 && py >= 0 && py <= 1 })
  c.restore()
}

// 1 · Inside the fibre: the layers, then light bouncing in the core, then the dive.
function insideTheFibre(): Draw {
  const steps = [
    { draw: sketch('layers'), from: 0, to: 4.2 },
    { draw: sketch('tir'), from: 4.2, to: 7.6 },
    { draw: sketch('dive'), from: 7.6, to: CONCEPT_SECONDS },
  ]
  const buf = buffer()
  const FADE = 0.7
  return (c, w, h, t, p) => {
    const T = t % CONCEPT_SECONDS
    const i = steps.findIndex((s) => T < s.to)
    const cur = steps[i < 0 ? steps.length - 1 : i]
    cur.draw(c, w, h, T - cur.from, p)
    // Fade the next step in during the last moments of this one.
    const next = steps[i + 1]
    if (next && T > cur.to - FADE) {
      const { cv, ctx } = buf(c, w, h)
      next.draw(ctx, w, h, 0, p)
      c.globalCompositeOperation = 'source-over'
      c.globalAlpha = (T - (cur.to - FADE)) / FADE
      c.drawImage(cv, 0, 0, w, h)
      c.globalAlpha = 1
    }
  }
}

// 2 · Many wavelengths, one fibre: combine, carry, split, measure.
function manyWavelengths(): Draw {
  const waves = sketch('waves')
  const prism = sketch('prism')
  const spectrum = sketch('spectrum')
  const fringes = sketch('fringes')
  const buf = buffer()
  return (c, w, h, t, p) => {
    const top = h * 0.72
    region(c, 0, 0, w * 0.56, top, waves, t, p)
    region(c, w * 0.56, 0, w * 0.44, top, prism, t, p)
    region(c, 0, top, w, h - top, spectrum, t, p)
    // The fringes as a faint texture over everything.
    const { cv, ctx } = buf(c, w, h)
    fringes(ctx, w, h, t, p)
    c.globalCompositeOperation = 'lighter'
    c.globalAlpha = 0.1
    c.drawImage(cv, 0, 0, w, h)
    c.globalAlpha = 1
    c.globalCompositeOperation = 'source-over'
    c.strokeStyle = 'rgba(148,180,230,0.18)'
    c.beginPath()
    c.moveTo(w * 0.56, h * 0.08)
    c.lineTo(w * 0.56, top - h * 0.04)
    c.moveTo(w * 0.04, top)
    c.lineTo(w * 0.96, top)
    c.stroke()
  }
}

// 3 · Coherent light carries data: bits on a symbol, a mirror that steers a wavelength, and glow.
function carriesData(): Draw {
  const qam = sketch('qam')
  const mirror = sketch('mirror')
  return (c, w, h, t, p) => {
    region(c, 0, 0, w * 0.5, h, qam, t, p)
    region(c, w * 0.5, 0, w * 0.5, h, mirror, t, p)
    // Flares travelling along the seam between the two views.
    c.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 4; i++) {
      const k = (t * 0.12 + i / 4) % 1
      glow(c, w * 0.5, h * k, h * 0.07, CHANNELS[(i * 2 + 1) % 8], 0.7)
    }
    const st = c.createLinearGradient(w * 0.5 - h * 0.4, 0, w * 0.5 + h * 0.4, 0)
    st.addColorStop(0, 'rgba(125,211,252,0)')
    st.addColorStop(0.5, `rgba(220,245,255,${0.35 + 0.25 * Math.sin(t * 2)})`)
    st.addColorStop(1, 'rgba(125,211,252,0)')
    c.fillStyle = st
    c.fillRect(w * 0.5 - h * 0.4, h * 0.5 - 1.5, h * 0.8, 3)
    c.globalCompositeOperation = 'source-over'
  }
}

// Small labels, no captions, while a concept draws; then back to the tile defaults.
const quiet = (make: () => Draw) => (): Draw => {
  const draw = make()
  return (c, w, h, t, p) => {
    labels.max = 14
    labels.captions = false
    try {
      draw(c, w, h, t, p)
    } finally {
      labels.max = 99
      labels.captions = true
    }
  }
}

export const CONCEPTS: Concept[] = [
  { id: 'fibre', no: 1, title: 'Inside the fibre', short: 'Fibre', line: 'What fibre is, and why the light stays in it.', ideas: [1, 2, 10], make: quiet(insideTheFibre) },
  { id: 'wavelengths', no: 2, title: 'Many wavelengths, one fibre', short: 'λ Wavelengths', line: 'Combine, carry, split and measure: DWDM end to end.', ideas: [3, 4, 8, 5], make: quiet(manyWavelengths) },
  { id: 'coherent', no: 3, title: 'Coherent light carries data', short: 'Coherent', line: 'Four bits on every 16QAM symbol, and a ROADM mirror that steers a wavelength.', ideas: [7, 9, 6], make: quiet(carriesData) },
]
