// Quiet section backgrounds built from the hero ideas. They draw on a transparent canvas
// behind the content and keep to the edges, so text stays readable.
// `ink`: light page; solid, faint marks in the deeper channel colours instead of added light.
import { CHANNELS, CHANNELS_INK } from './channels'
import { glow, type Draw } from './herolab/samples'

export type Ambient = 'fibres' | 'converge' | 'spectrum' | 'fringes' | 'rays' | 'prism' | 'constellation' | 'rings'

const TAU = Math.PI * 2
const fract = (x: number) => x - Math.floor(x)
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

function dot(c: CanvasRenderingContext2D, ink: boolean, x: number, y: number, r: number, color: string, a = 1) {
  if (!ink) return glow(c, x, y, r, color, a)
  c.globalAlpha = a * 0.55
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, Math.max(1.5, r * 0.22), 0, TAU)
  c.fill()
  c.globalAlpha = 1
}

function begin(c: CanvasRenderingContext2D, w: number, h: number, ink: boolean) {
  c.clearRect(0, 0, w, h)
  c.globalCompositeOperation = ink ? 'source-over' : 'lighter'
  return ink ? CHANNELS_INK : CHANNELS
}

// Fibres along the lower edge with pulses; `converge` bends them into one point on the right.
function fibres(converge: boolean) {
  return (ink: boolean): Draw =>
    (c, w, h, t) => {
      const col = begin(c, w, h, ink)
      const n = 6
      for (let i = 0; i < n; i++) {
        const y0 = h * (0.62 + i * 0.065)
        const yAt = (x: number) => {
          const k = x / w
          const base = converge ? lerp(y0, h * 0.8, Math.pow(k, 1.6)) : y0
          return base + Math.sin(k * 5 + i + t * 0.4) * h * 0.012
        }
        c.strokeStyle = col[i]
        c.globalAlpha = ink ? 0.22 : 0.18
        c.lineWidth = 1.2
        c.beginPath()
        for (let x = 0; x <= w; x += 8) x === 0 ? c.moveTo(x, yAt(x)) : c.lineTo(x, yAt(x))
        c.stroke()
        c.globalAlpha = 1
        for (let j = 0; j < 3; j++) {
          const x = fract(j / 3 + t * (0.035 + i * 0.006) + i * 0.17) * w
          dot(c, ink, x, yAt(x), 16, col[i], 0.7)
        }
      }
      if (converge) dot(c, ink, w * 0.995, h * 0.8, 40, '#ffffff', ink ? 0 : 0.5)
    }
}

// The spectrum line along the bottom: one breathing peak per channel.
const spectrum =
  (ink: boolean): Draw =>
  (c, w, h, t) => {
    const col = begin(c, w, h, ink)
    const base = h - 2
    const amp = Math.min(140, h * 0.22)
    const px = (i: number) => lerp(w * 0.06, w * 0.94, i / 7)
    const y = (x: number) => {
      let v = 0.05 + 0.02 * Math.sin(x * 0.05 + t * 3)
      for (let i = 0; i < 8; i++) v += (0.7 + 0.3 * Math.sin(t * 0.8 + i)) * Math.exp(-(((x - px(i)) / (w * 0.012)) ** 2))
      return base - v * amp
    }
    c.globalCompositeOperation = 'source-over'
    for (let i = 0; i < 8; i++) {
      const g = c.createLinearGradient(0, base - amp, 0, base)
      g.addColorStop(0, col[i] + (ink ? '33' : '55'))
      g.addColorStop(1, col[i] + '00')
      c.fillStyle = g
      c.beginPath()
      c.moveTo(px(i) - w * 0.03, base)
      for (let x = px(i) - w * 0.03; x <= px(i) + w * 0.03; x += 3) c.lineTo(x, y(x))
      c.lineTo(px(i) + w * 0.03, base)
      c.fill()
    }
    c.strokeStyle = ink ? 'rgba(13,22,38,0.25)' : 'rgba(232,238,248,0.3)'
    c.lineWidth = 1
    c.beginPath()
    for (let x = 0; x <= w; x += 3) x === 0 ? c.moveTo(x, y(x)) : c.lineTo(x, y(x))
    c.stroke()
  }

// Interference ripples from two points beyond the right edge.
const fringes = (ink: boolean): Draw => {
  const GW = 96
  const GH = 54
  const off = document.createElement('canvas')
  off.width = GW
  off.height = GH
  const o = off.getContext('2d')!
  const img = o.createImageData(GW, GH)
  return (c, w, h, t) => {
    begin(c, w, h, ink)
    const d = img.data
    const s1 = [GW * 1.05, GH * 0.35]
    const s2 = [GW * 1.05, GH * 0.65]
    for (let yy = 0; yy < GH; yy++)
      for (let xx = 0; xx < GW; xx++) {
        const r1 = Math.hypot(xx - s1[0], yy - s1[1])
        const r2 = Math.hypot(xx - s2[0], yy - s2[1])
        const a = Math.cos(r1 * 0.9 - t * 2.5) + Math.cos(r2 * 0.9 - t * 2.5)
        const v = ((a * a) / 4) * Math.max(0, (xx / GW - 0.35) / 0.65)
        const i = (yy * GW + xx) * 4
        if (ink) {
          d[i] = 29
          d[i + 1] = 78
          d[i + 2] = 216
          d[i + 3] = 60 * v
        } else {
          d[i] = 60
          d[i + 1] = 190
          d[i + 2] = 240
          d[i + 3] = 110 * v
        }
      }
    o.putImageData(img, 0, 0)
    c.globalCompositeOperation = 'source-over'
    c.drawImage(off, 0, 0, w, h)
  }
}

// Rays bouncing in a band along the bottom, as in the fibre core.
const rays =
  (ink: boolean): Draw =>
  (c, w, h, t) => {
    const col = begin(c, w, h, ink)
    const top = h * 0.72
    const bot = h * 0.96
    c.strokeStyle = ink ? 'rgba(13,22,38,0.12)' : 'rgba(160,210,255,0.14)'
    c.beginPath()
    c.moveTo(0, top)
    c.lineTo(w, top)
    c.moveTo(0, bot)
    c.lineTo(w, bot)
    c.stroke()
    const H = bot - top
    ;[0.18, -0.26, 0.12].forEach((s, r) => {
      const fold = (raw: number) => {
        const m = ((raw % (2 * H)) + 2 * H) % (2 * H)
        return top + (m < H ? m : 2 * H - m)
      }
      const head = fract(t * (0.05 + r * 0.015) + r * 0.3) * (w + 300) - 150
      const yAt = (x: number) => fold(r * 0.3 * H + s * x)
      c.strokeStyle = [col[4], col[2], col[7]][r]
      c.lineWidth = 1.5
      for (let x = head - 260; x < head; x += 6) {
        c.globalAlpha = Math.max(0, 1 - (head - x) / 260) * (ink ? 0.45 : 0.55)
        c.beginPath()
        c.moveTo(x, yAt(x))
        c.lineTo(x + 6, yAt(x + 6))
        c.stroke()
      }
      c.globalAlpha = 1
      dot(c, ink, head, yAt(head), 18, [col[4], col[2], col[7]][r])
    })
  }

// A prism in the top-right corner, its fan of colours reaching down and left.
const prism =
  (ink: boolean): Draw =>
  (c, w, h, t) => {
    const col = begin(c, w, h, ink)
    const cx = w * 0.93
    const cy = Math.min(h * 0.16, 120)
    const s = Math.min(90, w * 0.08)
    c.globalAlpha = ink ? 0.5 : 0.35
    c.strokeStyle = ink ? '#0d1626' : '#d2ebff'
    c.lineWidth = 1.2
    c.beginPath()
    c.moveTo(cx, cy - s * 0.58)
    c.lineTo(cx - s * 0.5, cy + s * 0.29)
    c.lineTo(cx + s * 0.5, cy + s * 0.29)
    c.closePath()
    c.stroke()
    c.globalAlpha = 1
    col.forEach((color, i) => {
      const a = Math.PI * (0.62 + i * 0.03)
      const x2 = cx + Math.cos(a) * w * 0.9
      const y2 = cy + Math.sin(a) * w * 0.9
      const g = c.createLinearGradient(cx, cy, x2, y2)
      g.addColorStop(0, color + (ink ? '66' : '88'))
      g.addColorStop(0.5, color + '00')
      c.strokeStyle = g
      c.lineWidth = 1.5
      c.beginPath()
      c.moveTo(cx, cy)
      c.lineTo(x2, y2)
      c.stroke()
      const k = fract(t * 0.06 + i * 0.11) * 0.45
      dot(c, ink, lerp(cx, x2, k), lerp(cy, y2, k), 14, color, 1 - k * 2)
    })
  }

// A 16QAM constellation on the right edge; the current symbol moves.
const constellation = (ink: boolean): Draw => {
  let cur = 5
  let next = 0
  return (c, w, h, t) => {
    const col = begin(c, w, h, ink)
    const u = Math.min(h * 0.07, 34)
    const ox = w - u * 5
    const oy = h * 0.5
    if (t > next) {
      cur = Math.floor(Math.random() * 16)
      next = t + 0.6
    }
    let k = 0
    for (const i of [-3, -1, 1, 3])
      for (const q of [-3, -1, 1, 3]) {
        const on = k === cur
        dot(c, ink, ox + i * u, oy - q * u, on ? u * 0.9 : u * 0.35, on ? col[2] : col[5], on ? 1 : 0.5)
        k++
      }
  }
}

// Fibre layer rings in the bottom-right corner, moving outward like the dive.
const rings =
  (ink: boolean): Draw =>
  (c, w, h, t) => {
    const col = begin(c, w, h, ink)
    const cx = w
    const cy = h
    for (let i = 0; i < 9; i++) {
      const k = fract(i / 9 + t * 0.03)
      const r = k * Math.max(w, h) * 0.55
      c.strokeStyle = ink ? `rgba(29,78,216,${0.22 * (1 - k)})` : `rgba(125,211,252,${0.3 * (1 - k)})`
      c.lineWidth = 1.2
      c.beginPath()
      c.arc(cx, cy, r, Math.PI, Math.PI * 1.5)
      c.stroke()
      const a = Math.PI * (1.05 + ((i * 0.37) % 0.4))
      dot(c, ink, cx + Math.cos(a) * r, cy + Math.sin(a) * r, 14, col[i % 8], 1 - k)
    }
  }

export const AMBIENT: Record<Ambient, (ink: boolean) => Draw> = {
  fibres: fibres(false),
  converge: fibres(true),
  spectrum,
  fringes,
  rays,
  prism,
  constellation,
  rings,
}
