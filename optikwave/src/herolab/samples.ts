// Ten small hero sketches, one per idea. Plain Canvas 2D with additive blending:
// light adds up, so overlapping photons glow without a post-processing pass.
// Each `make()` returns a draw function that keeps its own state.
import { CHANNELS } from '../channels'

export type Pointer = { x: number; y: number; active: boolean } // 0..1 in the tile
export type Draw = (c: CanvasRenderingContext2D, w: number, h: number, t: number, p: Pointer) => void
export type Sample = { id: string; title: string; line: string; mix: boolean; hint?: string; make: () => Draw }

const BG = '#05070d'
const INK = 'rgba(200, 214, 236, 0.75)'
const TAU = Math.PI * 2

// One soft glow sprite per colour, drawn once and scaled.
const sprites = new Map<string, HTMLCanvasElement>()
function sprite(color: string) {
  let s = sprites.get(color)
  if (s) return s
  s = document.createElement('canvas')
  s.width = s.height = 64
  const g = s.getContext('2d')!
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)')
  r.addColorStop(0.12, color)
  r.addColorStop(0.4, color + '55')
  r.addColorStop(1, color + '00')
  g.fillStyle = r
  g.fillRect(0, 0, 64, 64)
  sprites.set(color, s)
  return s
}
export function glow(c: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, a = 1) {
  c.globalAlpha = a
  c.drawImage(sprite(color), x - r, y - r, r * 2, r * 2)
  c.globalAlpha = 1
}
function clear(c: CanvasRenderingContext2D, w: number, h: number) {
  c.globalCompositeOperation = 'source-over'
  c.fillStyle = BG
  c.fillRect(0, 0, w, h)
}
// Inside a concept the sketches are larger and share the screen: labels stay small and
// the one-line captions under each sketch are left out (the concept has its own).
export const labels = { max: 99, captions: true }
function caption(c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, align: CanvasTextAlign = 'left') {
  if (labels.captions) text(c, s, x, y, size, align)
}
function text(c: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, align: CanvasTextAlign = 'left', color = INK) {
  size = Math.min(size, labels.max)
  c.globalCompositeOperation = 'source-over'
  c.fillStyle = color
  c.font = `500 ${size}px Inter, system-ui, sans-serif`
  c.textAlign = align
  c.fillText(s, x, y)
}
const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const fract = (x: number) => x - Math.floor(x)

// ---------------------------------------------------------------- 1. fibre cutaway
function fibreLayers(): Draw {
  return (c, w, h, t) => {
    clear(c, w, h)
    const cy = h * 0.52
    const layers = [
      { r: 0.3, end: 0.3, fill: ['#8a6d00', '#ffd60a', '#a88600'], name: 'Jacket · 900 µm' },
      { r: 0.2, end: 0.43, fill: ['#9aa3ad', '#f2f4f7', '#a7afb9'], name: 'Coating · 250 µm' },
      { r: 0.14, end: 0.57, fill: ['rgba(120,180,255,0.18)', 'rgba(190,225,255,0.35)', 'rgba(120,180,255,0.18)'], name: 'Cladding · 125 µm' },
      { r: 0.035, end: 0.66, fill: ['#7dd3fc', '#e8f8ff', '#7dd3fc'], name: 'Core · 9 µm' },
    ]
    for (const L of layers) {
      const r = L.r * h
      const x1 = L.end * w
      const g = c.createLinearGradient(0, cy - r, 0, cy + r)
      g.addColorStop(0, L.fill[0])
      g.addColorStop(0.45, L.fill[1])
      g.addColorStop(1, L.fill[2])
      c.fillStyle = g
      c.fillRect(-2, cy - r, x1 + 2, r * 2)
      // The end face of the layer.
      c.beginPath()
      c.ellipse(x1, cy, r * 0.32, r, 0, 0, TAU)
      c.fillStyle = L.fill[0]
      c.fill()
      c.strokeStyle = 'rgba(255,255,255,0.35)'
      c.lineWidth = 1
      c.stroke()
    }
    // Light in the core, visible where the cladding is see-through; a cone where it leaves.
    c.globalCompositeOperation = 'lighter'
    const x0 = layers[1].end * w
    const x1 = layers[3].end * w
    for (let i = 0; i < 18; i++) {
      const k = fract(i / 18 + t * 0.12)
      const x = lerp(-0.1 * w, x1, k)
      if (x < x0) continue
      glow(c, x, cy, h * 0.05, CHANNELS[i % 8], 0.95)
    }
    const cone = c.createLinearGradient(x1, 0, w, 0)
    cone.addColorStop(0, 'rgba(125,211,252,0.55)')
    cone.addColorStop(1, 'rgba(125,211,252,0)')
    c.fillStyle = cone
    c.beginPath()
    c.moveTo(x1, cy - h * 0.02)
    c.lineTo(w, cy - h * 0.16)
    c.lineTo(w, cy + h * 0.16)
    c.lineTo(x1, cy + h * 0.02)
    c.fill()
    // Labels with leader lines.
    layers.forEach((L, i) => {
      const x = L.end * w
      const y = cy - L.r * h
      const ly = h * 0.1 + i * h * 0.075
      c.globalCompositeOperation = 'source-over'
      c.strokeStyle = 'rgba(200,214,236,0.35)'
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x, ly + 4)
      c.lineTo(x + 8, ly + 4)
      c.stroke()
      text(c, L.name, x + 12, ly + 8, Math.max(10, h * 0.04))
    })
    caption(c, 'Not to scale', w - 8, h - 8, Math.max(9, h * 0.034), 'right')
  }
}

// ---------------------------------------------------------------- 2. total internal reflection
function tir(): Draw {
  return (c, w, h, t) => {
    clear(c, w, h)
    const top = h * 0.32
    const bot = h * 0.68
    c.fillStyle = 'rgba(90,169,255,0.06)'
    c.fillRect(0, 0, w, top)
    c.fillRect(0, bot, w, h - bot)
    c.fillStyle = 'rgba(160,210,255,0.1)'
    c.fillRect(0, top, w, bot - top)
    c.strokeStyle = 'rgba(160,210,255,0.5)'
    c.beginPath()
    c.moveTo(0, top)
    c.lineTo(w, top)
    c.moveTo(0, bot)
    c.lineTo(w, bot)
    c.stroke()
    text(c, 'Cladding', 8, top - 8, Math.max(10, h * 0.04))
    text(c, 'Core', 8, top + h * 0.06, Math.max(10, h * 0.04))
    c.globalCompositeOperation = 'lighter'
    const H = bot - top
    const rays = [
      { s: 0.22, y0: 0.2, color: CHANNELS[4], speed: 0.16 },
      { s: -0.32, y0: 0.7, color: CHANNELS[2], speed: 0.13 },
      { s: 0.14, y0: 0.55, color: CHANNELS[7], speed: 0.19 },
    ]
    const fold = (raw: number) => {
      const m = ((raw % (2 * H)) + 2 * H) % (2 * H)
      return top + (m < H ? m : 2 * H - m)
    }
    for (const r of rays) {
      const head = fract(t * r.speed) * (w + 200) - 100
      const yAt = (x: number) => fold(r.y0 * H + r.s * x)
      c.lineWidth = 2
      for (let x = head - 160; x < head; x += 4) {
        c.strokeStyle = r.color
        c.globalAlpha = Math.max(0, 1 - (head - x) / 160) * 0.8
        c.beginPath()
        c.moveTo(x, yAt(x))
        c.lineTo(x + 4, yAt(x + 4))
        c.stroke()
      }
      c.globalAlpha = 1
      glow(c, head, yAt(head), h * 0.06, r.color)
      // Flashes where the ray bounced off the boundary.
      for (let n = -6; n < 12; n++) {
        const xb = (n * H - r.y0 * H) / r.s
        if (xb < head - 220 || xb > head) continue
        glow(c, xb, yAt(xb), h * 0.09, '#ffffff', 0.9 * (1 - (head - xb) / 220))
      }
    }
    // One ray that is too steep: it leaves the core.
    const k = fract(t * 0.2 + 0.4)
    const xs = w * 0.62
    const xe = lerp(xs - h * 0.3, xs, Math.min(k * 2, 1))
    c.strokeStyle = '#ff4d6d'
    c.lineWidth = 2
    c.beginPath()
    c.moveTo(xs - h * 0.3, bot)
    c.lineTo(xe, lerp(bot, top, Math.min(k * 2, 1)))
    if (k > 0.5) c.lineTo(lerp(xs, xs + h * 0.45, (k - 0.5) * 2), lerp(top, 0, (k - 0.5) * 2))
    c.globalAlpha = 0.7
    c.stroke()
    c.globalAlpha = 1
    text(c, 'Too steep: escapes', xs + 6, top - h * 0.12, Math.max(10, h * 0.04), 'left', '#ff8fa3')
    caption(c, 'Shallow rays bounce and stay in', w - 8, h - 10, Math.max(10, h * 0.04), 'right')
  }
}

// ---------------------------------------------------------------- 3. waves become photons
function wavesToPhotons(): Draw {
  return (c, w, h, t) => {
    clear(c, w, h)
    const mx = w * 0.48
    const my = h * 0.5
    c.globalCompositeOperation = 'lighter'
    CHANNELS.forEach((col, i) => {
      const y0 = h * 0.12 + (i / 7) * h * 0.76
      const lam = 16 + i * 4
      c.strokeStyle = col
      c.lineWidth = 1.6
      c.globalAlpha = 0.85
      c.beginPath()
      for (let x = 0; x <= mx; x += 2) {
        const k = x / mx
        const base = lerp(y0, my, k * k)
        const amp = h * 0.035 * (1 - k * 0.8)
        const y = base + Math.sin((x / lam) * TAU - t * 6) * amp
        if (x === 0) c.moveTo(x, y)
        else c.lineTo(x, y)
      }
      c.stroke()
    })
    c.globalAlpha = 1
    // The MUX ring.
    c.strokeStyle = 'rgba(154,216,255,0.7)'
    c.lineWidth = 1.5
    c.beginPath()
    c.ellipse(mx, my, h * 0.05, h * 0.16, 0, 0, TAU)
    c.stroke()
    // Photons with trails after the MUX.
    for (let i = 0; i < 24; i++) {
      const k = fract(i / 24 + t * 0.35)
      const x = lerp(mx, w + 20, k)
      const y = my + Math.sin(i * 2.1 + x * 0.02) * h * 0.02
      const col = CHANNELS[i % 8]
      const tail = c.createLinearGradient(x - w * 0.12, 0, x, 0)
      tail.addColorStop(0, col + '00')
      tail.addColorStop(1, col + 'cc')
      c.strokeStyle = tail
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(Math.max(mx, x - w * 0.12), y)
      c.lineTo(x, y)
      c.stroke()
      glow(c, x, y, h * 0.045, col)
    }
    caption(c, 'Wave', 8, h - 10, Math.max(10, h * 0.04))
    caption(c, 'Photon', w - 8, h - 10, Math.max(10, h * 0.04), 'right')
  }
}

// ---------------------------------------------------------------- 4. prism split
function prism(): Draw {
  return (c, w, h, t) => {
    clear(c, w, h)
    const cx = w * 0.42
    const cy = h * 0.55
    const s = h * 0.42
    const A = [cx, cy - s * 0.58]
    const B = [cx - s * 0.5, cy + s * 0.29]
    const C = [cx + s * 0.5, cy + s * 0.29]
    const inP = [lerp(A[0], B[0], 0.55), lerp(A[1], B[1], 0.55)]
    const outP = [lerp(A[0], C[0], 0.5), lerp(A[1], C[1], 0.5)]
    c.globalCompositeOperation = 'lighter'
    // White beam in, with moving dashes.
    c.lineCap = 'round'
    c.strokeStyle = 'rgba(255,255,255,0.9)'
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(0, cy + h * 0.12)
    c.lineTo(inP[0], inP[1])
    c.stroke()
    c.strokeStyle = 'rgba(255,255,255,0.35)'
    c.lineWidth = 4
    c.beginPath()
    c.moveTo(inP[0], inP[1])
    c.lineTo(outP[0], outP[1])
    c.stroke()
    // Dispersion: each colour leaves at its own angle.
    CHANNELS.forEach((col, i) => {
      const a = -0.32 + i * 0.075
      const x2 = w + 10
      const y2 = outP[1] + Math.tan(a) * (x2 - outP[0])
      c.strokeStyle = col
      c.lineWidth = 2
      c.globalAlpha = 0.8
      c.beginPath()
      c.moveTo(outP[0], outP[1])
      c.lineTo(x2, y2)
      c.stroke()
      c.globalAlpha = 1
      const k = fract(t * 0.5 + i * 0.13)
      glow(c, lerp(outP[0], x2, k), lerp(outP[1], y2, k), h * 0.04, col)
    })
    const k = fract(t * 0.5)
    glow(c, lerp(0, inP[0], k), lerp(cy + h * 0.12, inP[1], k), h * 0.05, '#ffffff')
    // Glass.
    c.globalCompositeOperation = 'source-over'
    const g = c.createLinearGradient(B[0], B[1], A[0], A[1])
    g.addColorStop(0, 'rgba(160,210,255,0.06)')
    g.addColorStop(1, 'rgba(200,235,255,0.2)')
    c.fillStyle = g
    c.strokeStyle = 'rgba(210,235,255,0.7)'
    c.lineWidth = 1.5
    c.beginPath()
    c.moveTo(A[0], A[1])
    c.lineTo(B[0], B[1])
    c.lineTo(C[0], C[1])
    c.closePath()
    c.fill()
    c.stroke()
    c.globalCompositeOperation = 'lighter'
    glow(c, A[0], A[1], h * 0.05, '#ffffff', 0.5 + 0.5 * Math.sin(t * 3))
    caption(c, 'One beam in, eight wavelengths out (DEMUX, ROADM)', w - 8, h - 10, Math.max(10, h * 0.04), 'right')
  }
}

// ---------------------------------------------------------------- 5. interference
function interference(): Draw {
  let img: ImageData | null = null
  let off: HTMLCanvasElement | null = null
  const GW = 160
  const GH = 90
  return (c, w, h, t) => {
    clear(c, w, h)
    if (!off) {
      off = document.createElement('canvas')
      off.width = GW
      off.height = GH
      img = off.getContext('2d')!.createImageData(GW, GH)
    }
    const s1 = [GW * 0.08, GH * 0.38]
    const s2 = [GW * 0.08, GH * 0.62]
    const k = 0.9
    const d = img!.data
    for (let y = 0; y < GH; y++)
      for (let x = 0; x < GW; x++) {
        const r1 = Math.hypot(x - s1[0], y - s1[1])
        const r2 = Math.hypot(x - s2[0], y - s2[1])
        const a = Math.cos(k * r1 - t * 5) + Math.cos(k * r2 - t * 5)
        const v = (a * a) / 4
        const i = (y * GW + x) * 4
        d[i] = 40 * v
        d[i + 1] = 190 * v
        d[i + 2] = 240 * v
        d[i + 3] = 255
      }
    off.getContext('2d')!.putImageData(img!, 0, 0)
    c.imageSmoothingEnabled = true
    c.drawImage(off, 0, 0, w * 0.82, h)
    // The screen: time-averaged fringes, the bright and dark bands an engineer measures.
    const sx = w * 0.84
    for (let y = 0; y < h; y += 2) {
      const gy = (y / h) * GH
      const dr = Math.hypot(GW * 0.82 - s1[0], gy - s1[1]) - Math.hypot(GW * 0.82 - s2[0], gy - s2[1])
      const v = Math.cos((k * dr) / 2) ** 2
      c.fillStyle = `rgba(125,211,252,${v})`
      c.fillRect(sx, y, w * 0.06, 2)
    }
    c.globalCompositeOperation = 'lighter'
    glow(c, (s1[0] / GW) * w * 0.82, (s1[1] / GH) * h, h * 0.06, '#7dd3fc')
    glow(c, (s2[0] / GW) * w * 0.82, (s2[1] / GH) * h, h * 0.06, '#7dd3fc')
    caption(c, 'Fringes', w - 8, h * 0.08, Math.max(10, h * 0.04), 'right')
    caption(c, 'Two beams meet: light adds and cancels', 8, h - 10, Math.max(10, h * 0.04))
  }
}

// ---------------------------------------------------------------- 6. glow and flare
function flare(): Draw {
  return (c, w, h, t) => {
    clear(c, w, h)
    const gx0 = w * 0.38
    const gx1 = w * 0.62
    const cy = h * 0.5
    // Glass block.
    c.fillStyle = 'rgba(160,210,255,0.08)'
    c.strokeStyle = 'rgba(200,230,255,0.45)'
    c.fillRect(gx0, h * 0.18, gx1 - gx0, h * 0.64)
    c.strokeRect(gx0, h * 0.18, gx1 - gx0, h * 0.64)
    c.globalCompositeOperation = 'lighter'
    // Photons slow down inside glass (n ≈ 1.47) and speed up again after it.
    const n = 1.47
    const L = gx0 + (gx1 - gx0) * n + (w - gx1)
    for (let i = 0; i < 14; i++) {
      const d = fract(i / 14 + t * 0.22) * L
      let x = d
      if (d > gx0) x = d < gx0 + (gx1 - gx0) * n ? gx0 + (d - gx0) / n : d - (gx1 - gx0) * (n - 1)
      const y = cy + ((i % 3) - 1) * h * 0.08
      const col = CHANNELS[(i * 3) % 8]
      glow(c, x, y, h * 0.1, col, 0.55)
      glow(c, x, y, h * 0.035, '#ffffff', 0.9)
    }
    // Anamorphic streak and ghosts where light enters the glass.
    const pulse = 0.6 + 0.4 * Math.sin(t * 4)
    const st = c.createLinearGradient(gx0 - w * 0.35, 0, gx0 + w * 0.35, 0)
    st.addColorStop(0, 'rgba(125,211,252,0)')
    st.addColorStop(0.5, `rgba(220,245,255,${0.95 * pulse})`)
    st.addColorStop(1, 'rgba(125,211,252,0)')
    c.fillStyle = st
    c.fillRect(gx0 - w * 0.4, cy - 2.5, w * 0.8, 5)
    c.fillRect(gx0 - w * 0.2, cy - 6, w * 0.4, 12)
    glow(c, gx0, cy, h * 0.22, '#7dd3fc', 0.8 * pulse)
    glow(c, gx0, cy, h * 0.07, '#ffffff', pulse)
    ;[0.25, 0.45, 0.7].forEach((k, i) => {
      c.strokeStyle = `rgba(${i ? '240,98,255' : '125,211,252'},${0.55 * pulse})`
      c.lineWidth = 2
      c.beginPath()
      c.arc(lerp(gx0, w * 0.85, k), lerp(cy, h * 0.25, k), h * (0.03 + i * 0.02), 0, TAU)
      c.stroke()
    })
    caption(c, 'Light slows in glass, flares at the surface', 8, h - 10, Math.max(10, h * 0.04))
  }
}

// ---------------------------------------------------------------- 7. 16QAM constellation
function qam(): Draw {
  const pts: { x: number; y: number }[] = []
  for (const i of [-3, -1, 1, 3]) for (const q of [-3, -1, 1, 3]) pts.push({ x: i, y: q })
  const gray = ['00', '01', '11', '10']
  const cloud: { x: number; y: number; a: number }[] = []
  let cur = 5
  let prev = 5
  let next = 0
  let symbols: number[] = []
  return (c, w, h, t) => {
    clear(c, w, h)
    const ox = w * 0.27
    const oy = h * 0.5
    const u = h * 0.095
    if (t > next) {
      prev = cur
      cur = Math.floor(Math.random() * 16)
      next = t + 0.35
      symbols = [cur, ...symbols].slice(0, 10)
    }
    c.strokeStyle = 'rgba(200,214,236,0.25)'
    c.beginPath()
    c.moveTo(ox - u * 4.5, oy)
    c.lineTo(ox + u * 4.5, oy)
    c.moveTo(ox, oy - u * 4.5)
    c.lineTo(ox, oy + u * 4.5)
    c.stroke()
    text(c, 'I', ox + u * 4.6, oy + 4, Math.max(10, h * 0.04))
    text(c, 'Q', ox + 4, oy - u * 4.5, Math.max(10, h * 0.04))
    // Noise clouds around each point build up and fade.
    const p = pts[cur]
    for (let i = 0; i < 6; i++) cloud.push({ x: p.x + (Math.random() - 0.5) * 0.5, y: p.y + (Math.random() - 0.5) * 0.5, a: 1 })
    c.globalCompositeOperation = 'lighter'
    for (const d of cloud) {
      d.a *= 0.985
      c.fillStyle = `rgba(125,211,252,${d.a * 0.5})`
      c.fillRect(ox + d.x * u - 1, oy - d.y * u - 1, 2, 2)
    }
    while (cloud.length > 900) cloud.shift()
    pts.forEach((q, i) => glow(c, ox + q.x * u, oy - q.y * u, u * (i === cur ? 0.9 : 0.35), i === cur ? '#ffd60a' : '#5aa9ff', i === cur ? 1 : 0.6))
    c.strokeStyle = 'rgba(255,214,10,0.6)'
    c.beginPath()
    c.moveTo(ox + pts[prev].x * u, oy - pts[prev].y * u)
    c.lineTo(ox + p.x * u, oy - p.y * u)
    c.stroke()
    // The carrier: amplitude and phase change with every symbol.
    const x0 = w * 0.55
    const x1 = w * 0.97
    const seg = (x1 - x0) / 10
    c.strokeStyle = '#7dd3fc'
    c.lineWidth = 1.6
    c.beginPath()
    symbols.forEach((sIdx, j) => {
      const s = pts[sIdx]
      const amp = (Math.hypot(s.x, s.y) / 4.25) * h * 0.14
      const ph = Math.atan2(s.y, s.x)
      for (let k = 0; k <= 12; k++) {
        const x = x0 + j * seg + (k / 12) * seg
        const y = h * 0.42 + Math.sin((k / 12) * TAU * 2 + ph) * amp
        if (j === 0 && k === 0) c.moveTo(x, y)
        else c.lineTo(x, y)
      }
    })
    c.stroke()
    const bits = gray[Math.floor(cur / 4)] + gray[cur % 4]
    text(c, `Symbol ${bits}`, x0, h * 0.75, Math.max(12, h * 0.06), 'left', '#ffd60a')
    caption(c, '16QAM: 4 bits per symbol, as on the 800G boards', w - 8, h - 10, Math.max(10, h * 0.04), 'right')
  }
}

// ---------------------------------------------------------------- 8. spectrum line
function spectrum(): Draw {
  const level = CHANNELS.map(() => 0.7)
  return (c, w, h, t) => {
    clear(c, w, h)
    const base = h * 0.82
    const x0 = w * 0.06
    const x1 = w * 0.94
    const peakX = (i: number) => lerp(x0 + w * 0.06, x1 - w * 0.06, i / 7)
    // Photons along the fibre at the top; each arrival lifts its channel's peak.
    c.globalCompositeOperation = 'lighter'
    c.strokeStyle = 'rgba(90,169,255,0.35)'
    c.beginPath()
    c.moveTo(0, h * 0.14)
    c.lineTo(w, h * 0.14)
    c.stroke()
    for (let i = 0; i < 16; i++) {
      const k = fract(i / 16 + t * 0.25)
      glow(c, k * w, h * 0.14, h * 0.04, CHANNELS[i % 8])
      if (k > 0.985) level[i % 8] = 1
    }
    for (let i = 0; i < 8; i++) level[i] = Math.max(0.55, level[i] - 0.006)
    // Noise floor plus one peak per channel.
    const y = (x: number) => {
      let v = 0.04 + 0.015 * Math.sin(x * 0.7 + t * 9) + 0.01 * Math.sin(x * 2.3 - t * 13)
      for (let i = 0; i < 8; i++) v += level[i] * Math.exp(-(((x - peakX(i)) / (w * 0.012)) ** 2))
      return base - v * h * 0.55
    }
    c.globalCompositeOperation = 'source-over'
    for (let i = 0; i < 8; i++) {
      const g = c.createLinearGradient(0, base - h * 0.55, 0, base)
      g.addColorStop(0, CHANNELS[i] + 'aa')
      g.addColorStop(1, CHANNELS[i] + '00')
      c.fillStyle = g
      c.beginPath()
      c.moveTo(peakX(i) - w * 0.035, base)
      for (let x = peakX(i) - w * 0.035; x <= peakX(i) + w * 0.035; x += 2) c.lineTo(x, y(x))
      c.lineTo(peakX(i) + w * 0.035, base)
      c.fill()
    }
    c.strokeStyle = '#e8eef8'
    c.lineWidth = 1.4
    c.beginPath()
    for (let x = x0; x <= x1; x += 2) {
      if (x === x0) c.moveTo(x, y(x))
      else c.lineTo(x, y(x))
    }
    c.stroke()
    c.strokeStyle = 'rgba(200,214,236,0.3)'
    c.beginPath()
    c.moveTo(x0, base)
    c.lineTo(x1, base)
    c.stroke()
    text(c, '191.3 THz', x0, base + h * 0.09, Math.max(10, h * 0.04))
    text(c, '196.1 THz', x1, base + h * 0.09, Math.max(10, h * 0.04), 'right')
  }
}

// ---------------------------------------------------------------- 9. pointer as a ROADM mirror
function mirror(): Draw {
  let sel = 2
  let tilt = 0
  return (c, w, h, t, p) => {
    clear(c, w, h)
    const target = p.active ? Math.min(7, Math.floor(p.y * 8)) : Math.floor(t / 1.6) % 8
    if (target !== sel && tilt < 0.05) sel = target
    tilt += ((target === sel ? 1 : 0) - tilt) * 0.12
    const gx = w * 0.26
    const mx = w * 0.62
    const cy = h * 0.55
    const lane = (i: number) => h * 0.25 + i * h * 0.075
    c.globalCompositeOperation = 'lighter'
    // Combined beam into the grating, then one lane per colour.
    c.strokeStyle = 'rgba(255,255,255,0.8)'
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(0, cy)
    c.lineTo(gx, cy)
    c.stroke()
    CHANNELS.forEach((col, i) => {
      const y = lane(i)
      c.strokeStyle = col
      c.lineWidth = 2
      c.globalAlpha = 0.85
      c.beginPath()
      c.moveTo(gx, cy)
      c.lineTo(mx, y)
      if (i === sel && tilt > 0.5) c.lineTo(lerp(mx, w * 0.9, 0.5), h * 0.06)
      else c.lineTo(w, y)
      c.stroke()
      c.globalAlpha = 1
      const k = fract(t * 0.6 + i * 0.1)
      if (i === sel && tilt > 0.5) {
        if (k < 0.5) glow(c, lerp(gx, mx, k * 2), lerp(cy, y, k * 2), h * 0.035, col)
        else glow(c, lerp(mx, lerp(mx, w * 0.9, 0.5), (k - 0.5) * 2), lerp(y, h * 0.06, (k - 0.5) * 2), h * 0.05, col)
      } else glow(c, k < 0.5 ? lerp(gx, mx, k * 2) : lerp(mx, w, (k - 0.5) * 2), k < 0.5 ? lerp(cy, y, k * 2) : y, h * 0.035, col)
    })
    // The mirror array: one small mirror per colour; the selected one tilts.
    c.globalCompositeOperation = 'source-over'
    CHANNELS.forEach((_, i) => {
      const a = i === sel ? tilt * -0.6 : 0
      const y = lane(i)
      c.strokeStyle = i === sel ? '#ffd60a' : 'rgba(200,214,236,0.5)'
      c.lineWidth = 3
      c.beginPath()
      c.moveTo(mx - Math.sin(a) * h * 0.03, y - Math.cos(a) * h * 0.03)
      c.lineTo(mx + Math.sin(a) * h * 0.03, y + Math.cos(a) * h * 0.03)
      c.stroke()
    })
    c.strokeStyle = 'rgba(210,235,255,0.6)'
    c.strokeRect(gx - 3, cy - h * 0.08, 6, h * 0.16)
    text(c, 'DROP', lerp(mx, w * 0.9, 0.5) + 8, h * 0.08, Math.max(10, h * 0.045), 'left', '#ffd60a')
    caption(c, p.active ? 'Move the pointer up and down' : 'Point here to pick the wavelength to drop', 8, h - 10, Math.max(10, h * 0.04))
  }
}

// ---------------------------------------------------------------- 10. dive into the fibre
function dive(): Draw {
  return (c, w, h, t) => {
    clear(c, w, h)
    const T = t % 8
    const cx = w / 2
    const cy = h / 2
    if (T < 2.5) {
      // Approach the end face: jacket, coating, cladding, core grow until the core fills the view.
      const z = Math.pow(T / 2.5, 3) * 30 + 1
      const rings: [number, string][] = [
        [0.3, '#ffd60a'],
        [0.2, '#e9edf2'],
        [0.14, 'rgba(160,210,255,0.35)'],
        [0.035, '#e8f8ff'],
      ]
      for (const [r, col] of rings) {
        c.fillStyle = col
        c.beginPath()
        c.arc(cx, cy, r * h * z, 0, TAU)
        c.fill()
      }
      c.globalCompositeOperation = 'lighter'
      glow(c, cx, cy, h * 0.05 * z, '#7dd3fc', 0.8)
    } else {
      // Inside the core: rings rush past, light bounces on the wall.
      const k = Math.min(1, (T - 2.5) / 0.6)
      c.fillStyle = `rgba(232,248,255,${1 - k})`
      c.fillRect(0, 0, w, h)
      c.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 14; i++) {
        const z = fract(i / 14 - t * 0.35) * 6 + 0.2
        const r = (h * 0.5) / z
        c.strokeStyle = `rgba(125,211,252,${Math.min(1, 1.2 / z) * 0.6})`
        c.lineWidth = Math.max(0.5, 3 / z)
        c.beginPath()
        c.arc(cx, cy, r, 0, TAU)
        c.stroke()
      }
      for (let i = 0; i < 8; i++) {
        const z = fract(i / 8 - t * 0.5) * 6 + 0.2
        const a = i * 2.4 + t
        const r = (h * 0.5) / z
        glow(c, cx + Math.cos(a) * r, cy + Math.sin(a) * r, h * 0.12 / z + 2, CHANNELS[i], Math.min(1, 1.5 / z))
      }
      glow(c, cx, cy, h * 0.08, '#ffffff', 0.7)
      if (T > 6) text(c, 'Follow one wavelength ↓', cx, h - 16, Math.max(12, h * 0.055), 'center', '#ffd60a')
    }
  }
}

export const SAMPLES: Sample[] = [
  { id: 'layers', title: 'Fibre cutaway with all its layers', line: 'Jacket, coating, cladding and core, with light in the core.', mix: true, make: fibreLayers },
  { id: 'tir', title: 'Total internal reflection', line: 'Rays bounce inside the core; a ray that is too steep escapes.', mix: false, make: tir },
  { id: 'waves', title: 'Waves that become photons', line: 'Eight wavelengths meet in the MUX and leave as pulses with trails.', mix: true, make: wavesToPhotons },
  { id: 'prism', title: 'Prism split', line: 'One beam in, eight wavelengths out: what the DEMUX and ROADM do.', mix: true, make: prism },
  { id: 'fringes', title: 'Interference fringes', line: 'Two beams meet, add and cancel: bright and dark bands.', mix: false, make: interference },
  { id: 'flare', title: 'Glow and lens flare', line: 'Photons glow, slow down in glass and flare at the surface.', mix: true, make: flare },
  { id: 'qam', title: '16QAM constellation', line: 'How the 800G boards put 4 bits on every symbol.', mix: false, make: qam },
  { id: 'spectrum', title: 'Live spectrum line', line: 'One peak per channel across 191.3–196.1 THz.', mix: true, make: spectrum },
  { id: 'mirror', title: 'The pointer as a ROADM mirror', line: 'Point to tilt a mirror and drop one wavelength.', mix: false, hint: 'Interactive', make: mirror },
  { id: 'dive', title: 'Dive into the fibre', line: 'From the end face into the core, then on to the walk-through.', mix: true, make: dive },
]
