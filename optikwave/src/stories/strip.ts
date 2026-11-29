// "Strip the fibre": the scroll position `p` (0..1) peels the layers back one by one;
// at the end the bare core lights up and its light fans out into the eight channels.
// Layer sizes are the usual single-mode figures, drawn not to scale.
import { CHANNELS } from '../channels'
import { glow } from '../herolab/samples'

const TAU = Math.PI * 2
const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const seg = (p: number, a: number, b: number) => (b <= a ? (p >= b ? 1 : 0) : Math.min(1, Math.max(0, (p - a) / (b - a))))
const ease = (k: number) => k * k * (3 - 2 * k)

type Layer = { r: number; from: string; mid: string; to: string; name: string; peel: [number, number]; end: [number, number] }
const LAYERS: Layer[] = [
  { r: 0.17, from: '#7a5f00', mid: '#ffd60a', to: '#9a7a00', name: 'Jacket · 900 µm', peel: [0.08, 0.32], end: [0.9, 0.2] },
  { r: 0.115, from: '#8e97a3', mid: '#f4f6f9', to: '#9ea7b3', name: 'Coating · 250 µm', peel: [0.32, 0.55], end: [0.9, 0.36] },
  { r: 0.075, from: 'rgba(110,170,240,0.25)', mid: 'rgba(205,232,255,0.55)', to: 'rgba(110,170,240,0.25)', name: 'Cladding · 125 µm', peel: [0.55, 0.75], end: [0.9, 0.52] },
  { r: 0.022, from: '#5fb8e8', mid: '#eefaff', to: '#5fb8e8', name: 'Core · 9 µm', peel: [1, 1], end: [0.66, 0.66] },
]

function cylinder(c: CanvasRenderingContext2D, x1: number, cy: number, r: number, L: Layer) {
  const g = c.createLinearGradient(0, cy - r, 0, cy + r)
  g.addColorStop(0, L.from)
  g.addColorStop(0.35, L.mid)
  g.addColorStop(0.55, L.mid)
  g.addColorStop(1, L.to)
  c.fillStyle = g
  c.fillRect(-4, cy - r, x1 + 4, r * 2)
  // A thin specular line along the top, as on a glossy cable.
  c.fillStyle = 'rgba(255,255,255,0.35)'
  c.fillRect(-4, cy - r * 0.62, x1 + 4, Math.max(1, r * 0.06))
  // The cut face.
  const f = c.createRadialGradient(x1, cy, 0, x1, cy, r)
  f.addColorStop(0, L.mid)
  f.addColorStop(1, L.to)
  c.fillStyle = f
  c.beginPath()
  c.ellipse(x1, cy, r * 0.3, r, 0, 0, TAU)
  c.fill()
  c.strokeStyle = 'rgba(255,255,255,0.4)'
  c.lineWidth = 1
  c.stroke()
}

export function drawStrip(c: CanvasRenderingContext2D, w: number, h: number, t: number, p: number) {
  c.globalCompositeOperation = 'source-over'
  c.fillStyle = '#05070d'
  c.fillRect(0, 0, w, h)
  const cy = h * 0.5
  const R = Math.min(h, w * 0.7)
  // Where each layer ends: it slides back to the left as it is peeled.
  const ends = LAYERS.map((L) => lerp(L.end[0], L.end[1], ease(seg(p, L.peel[0], L.peel[1]))) * w)
  LAYERS.forEach((L, i) => {
    cylinder(c, ends[i], cy, L.r * R, L)
    // The peeled part curls away above the cable while it comes off.
    const k = seg(p, L.peel[0], L.peel[1])
    if (k > 0 && k < 1 && i < 3) {
      const x = ends[i]
      c.fillStyle = L.mid
      c.globalAlpha = 0.85 * (1 - k)
      c.beginPath()
      c.moveTo(x, cy - L.r * R)
      c.quadraticCurveTo(x + R * 0.18, cy - L.r * R - R * 0.05, x + R * 0.22 * (1 - k) + R * 0.08, cy - L.r * R - R * 0.22)
      c.lineTo(x + R * 0.2 * (1 - k) + R * 0.08, cy - L.r * R - R * 0.18)
      c.quadraticCurveTo(x + R * 0.12, cy - L.r * R, x, cy - L.r * R + R * 0.02)
      c.fill()
      c.globalAlpha = 1
    }
  })
  // Labels appear as each layer is exposed.
  LAYERS.forEach((L, i) => {
    const show = i === 0 ? 1 : seg(p, LAYERS[i - 1].peel[0], LAYERS[i - 1].peel[1])
    if (show <= 0) return
    const x = ends[i]
    const ly = cy + L.r * R
    c.globalAlpha = show
    c.strokeStyle = 'rgba(200,214,236,0.4)'
    c.beginPath()
    c.moveTo(x, ly)
    c.lineTo(x, cy + R * 0.24 + i * R * 0.05)
    c.lineTo(x + 8, cy + R * 0.24 + i * R * 0.05)
    c.stroke()
    c.fillStyle = 'rgba(220,230,245,0.9)'
    c.font = `500 ${Math.max(11, Math.min(15, h * 0.026))}px Inter, system-ui, sans-serif`
    const tw = c.measureText(L.name).width
    const right = x + 12 + tw < w - 8
    c.textAlign = right ? 'left' : 'right'
    c.fillText(L.name, right ? x + 12 : x - 12, cy + R * 0.24 + i * R * 0.05 + 4)
    c.textAlign = 'left'
    c.globalAlpha = 1
  })
  // Light in the core: dim at first, bright once the core is bare, then the fan of colours.
  const coreEnd = ends[3]
  const lit = 0.25 + 0.75 * seg(p, 0.6, 0.82)
  c.globalCompositeOperation = 'lighter'
  for (let i = 0; i < 14; i++) {
    const x = ((i / 14 + t * 0.12) % 1) * coreEnd
    if (x < ends[2] - 4 && p < 0.55) continue
    glow(c, x, cy, LAYERS[3].r * R * 2.2, CHANNELS[i % 8], lit * (x > ends[1] ? 1 : 0.35))
  }
  const fan = ease(seg(p, 0.8, 1))
  if (fan > 0) {
    CHANNELS.forEach((col, i) => {
      const a = (-0.3 + i * (0.6 / 7)) * fan
      const len = (w - coreEnd) * fan
      const x2 = coreEnd + Math.cos(a) * len
      const y2 = cy + Math.sin(a) * len
      const g = c.createLinearGradient(coreEnd, cy, x2, y2)
      g.addColorStop(0, col)
      g.addColorStop(1, col + '00')
      c.strokeStyle = g
      c.lineWidth = 2.5
      c.beginPath()
      c.moveTo(coreEnd, cy)
      c.lineTo(x2, y2)
      c.stroke()
      const k = (t * 0.6 + i * 0.13) % 1
      glow(c, lerp(coreEnd, x2, k), lerp(cy, y2, k), h * 0.03, col, fan)
    })
    glow(c, coreEnd, cy, h * 0.12, '#ffffff', 0.6 * fan)
  }
  c.globalCompositeOperation = 'source-over'
}
