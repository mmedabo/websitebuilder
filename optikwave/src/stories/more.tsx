import { useMemo, useRef } from 'react'
import { CHANNELS } from '../channels'
import LiveCanvas from '../components/LiveCanvas'
import { formatCapacity, img, plan } from '../content'
import { glow } from '../herolab/samples'
import { ease, seg, Story } from './parts'

// Stories 4–6: the same scroll technique on the media converters, the DWDM idea and the planner.

const TAU = Math.PI * 2
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

// A canvas whose drawing reads the latest scroll position from a ref.
function ScrollCanvas({ p, draw, label }: { p: number; draw: (c: CanvasRenderingContext2D, w: number, h: number, t: number, p: number) => void; label: string }) {
  const pRef = useRef(p)
  pRef.current = p
  const make = useMemo(() => () => (c: CanvasRenderingContext2D, w: number, h: number, t: number) => draw(c, w, h, t, pRef.current), [draw])
  return <LiveCanvas make={make} label={label} className="strip-canvas" />
}

// ------------------------------------------------------------------ 4. Copper to fibre (MC-C101)
const photo = (() => {
  let im: HTMLImageElement | null = null
  return () => {
    if (!im) {
      im = new Image()
      im.src = img('mc-c101')
    }
    return im
  }
})()

function drawCopper(c: CanvasRenderingContext2D, w: number, h: number, t: number, p: number) {
  c.globalCompositeOperation = 'source-over'
  c.fillStyle = '#05070d'
  c.fillRect(0, 0, w, h)
  const cy = h * 0.52
  const s = Math.min(w * 0.34, h * 0.62)
  const bx = w / 2 - s / 2
  const by = cy - s / 2
  // The converter.
  const im = photo()
  c.save()
  c.beginPath()
  c.roundRect(bx, by, s, s, 10)
  c.clip()
  if (im.complete && im.naturalWidth) c.drawImage(im, bx, by, s, s)
  else {
    c.fillStyle = '#abd7fc'
    c.fillRect(bx, by, s, s)
  }
  c.restore()
  // Copper cable from the left (grey jacket, RJ45 plug).
  const inK = ease(seg(p, 0.08, 0.3))
  const plugX = lerp(-s * 0.3, bx - 4, inK)
  c.fillStyle = '#8a929e'
  c.fillRect(-10, cy - 7, plugX + 10, 14)
  c.fillStyle = '#d8dde4'
  c.fillRect(plugX - s * 0.12, cy - 13, s * 0.12, 26)
  // Electrical pulses: a square wave riding the copper.
  const elec = seg(p, 0.3, 0.5)
  if (elec > 0) {
    c.strokeStyle = `rgba(232,238,248,${0.85 * elec})`
    c.lineWidth = 2
    c.beginPath()
    for (let x = 0; x < plugX - s * 0.12; x += 2) {
      const y = cy - 22 + (Math.sin((x * 0.06 - t * 6) * Math.PI) > 0 ? -10 : 0)
      x === 0 ? c.moveTo(x, y) : c.lineTo(x, y)
    }
    c.stroke()
  }
  // Fibre cable to the right (yellow jacket, LC connector).
  const outK = ease(seg(p, 0.15, 0.38))
  const lcX = lerp(w + s * 0.3, bx + s + 4, outK)
  c.fillStyle = '#e0b400'
  c.fillRect(lcX + s * 0.1, cy - 5, w - lcX, 10)
  c.fillStyle = '#2f6fff'
  c.fillRect(lcX, cy - 10, s * 0.1, 20)
  // Link LED, then light on the fibre.
  const link = seg(p, 0.45, 0.55)
  if (link > 0) {
    c.globalCompositeOperation = 'lighter'
    const blink = p > 0.55 ? 0.6 + 0.4 * Math.sin(t * 12) : link
    glow(c, bx + s * 0.78, by + s * 0.7, s * 0.05, '#5be37d', blink)
  }
  const light = seg(p, 0.58, 0.8)
  if (light > 0) {
    c.globalCompositeOperation = 'lighter'
    for (let i = 0; i < 10; i++) {
      const k = (i / 10 + t * 0.35) % 1
      const x = lerp(lcX + s * 0.1, w + 20, k)
      if ((x - lcX) / (w - lcX) > light) continue
      glow(c, x, cy, s * 0.06, CHANNELS[4], 0.9)
    }
  }
  c.globalCompositeOperation = 'source-over'
  c.fillStyle = 'rgba(200,214,236,0.8)'
  c.font = `500 ${Math.max(11, Math.min(14, h * 0.025))}px Inter, system-ui, sans-serif`
  c.textAlign = 'center'
  if (inK > 0.9) c.fillText('TX · copper', (bx - 4) / 2, cy + s * 0.32)
  if (outK > 0.9) c.fillText('FX · fibre', (bx + s + w) / 2, cy + s * 0.32)
  c.textAlign = 'left'
}

export function StoryCopper() {
  return (
    <Story
      id="copper-to-fibre"
      no="4"
      title="Copper to fibre"
      height={360}
      steps={[
        { at: 0, title: 'MC-C101', text: 'Media converter 10/100BASE-TX to 100Base-FX.' },
        { at: 0.08, title: 'Copper in', text: 'Short-distance twisted-pair electrical signals arrive on the TX port.' },
        { at: 0.45, title: 'Link up', text: 'LINK/ACT · Green · ON: Fiber port link is up; Blink: Active.', still: 0.6 },
        { at: 0.6, title: 'Fibre out', text: 'Long-distance optical signals leave on the FX port, for the last mile of fibre.', still: 0.85 },
      ]}
    >
      {(p) => <ScrollCanvas p={p} draw={drawCopper} label="MC-C101: a copper cable in, a fibre out" />}
    </Story>
  )
}

// ------------------------------------------------------------------ 5. Many wavelengths, one fibre
function drawWavelengths(c: CanvasRenderingContext2D, w: number, h: number, t: number, p: number) {
  c.globalCompositeOperation = 'source-over'
  c.fillStyle = '#05070d'
  c.fillRect(0, 0, w, h)
  const cy = h * 0.5
  const mx = w * 0.36
  const px = w * 0.74
  const appear = ease(seg(p, 0.02, 0.25))
  const merge = ease(seg(p, 0.25, 0.45))
  const carry = seg(p, 0.45, 0.7)
  const split = ease(seg(p, 0.7, 0.95))
  c.globalCompositeOperation = 'lighter'
  // Eight services, each on its own wavelength; they bend into the MUX as you scroll.
  CHANNELS.forEach((col, i) => {
    const y0 = h * 0.14 + (i / 7) * h * 0.72
    c.strokeStyle = col
    c.globalAlpha = appear * 0.9
    c.lineWidth = 1.8
    c.beginPath()
    for (let x = 0; x <= mx * appear; x += 2) {
      const k = x / mx
      const base = lerp(y0, lerp(y0, cy, k * k), merge)
      const y = base + Math.sin((x / (14 + i * 3)) * TAU - t * 5) * h * 0.02 * (1 - k * merge)
      x === 0 ? c.moveTo(x, y) : c.lineTo(x, y)
    }
    c.stroke()
  })
  c.globalAlpha = 1
  if (merge > 0) {
    c.strokeStyle = `rgba(154,216,255,${merge})`
    c.lineWidth = 1.5
    c.beginPath()
    c.ellipse(mx, cy, h * 0.03, h * 0.12, 0, 0, TAU)
    c.stroke()
  }
  // One fibre: photons of every wavelength.
  if (carry > 0) {
    const end = lerp(mx, px, carry)
    c.strokeStyle = 'rgba(90,169,255,0.35)'
    c.beginPath()
    c.moveTo(mx, cy)
    c.lineTo(end, cy)
    c.stroke()
    for (let i = 0; i < 24; i++) {
      const x = mx + ((i / 24 + t * 0.25) % 1) * (px - mx)
      if (x > end) continue
      glow(c, x, cy, h * 0.03, CHANNELS[i % 8], 0.95)
    }
  }
  // The prism splits them again.
  if (split > 0) {
    c.globalCompositeOperation = 'source-over'
    const s = h * 0.18
    c.strokeStyle = `rgba(210,235,255,${0.7 * split})`
    c.fillStyle = `rgba(180,220,255,${0.08 * split})`
    c.beginPath()
    c.moveTo(px, cy - s * 0.6)
    c.lineTo(px - s * 0.5, cy + s * 0.3)
    c.lineTo(px + s * 0.5, cy + s * 0.3)
    c.closePath()
    c.fill()
    c.stroke()
    c.globalCompositeOperation = 'lighter'
    CHANNELS.forEach((col, i) => {
      const a = (-0.35 + i * 0.1) * split
      const len = (w - px) * split
      const x2 = px + Math.cos(a) * len
      const y2 = cy + Math.sin(a) * len
      c.strokeStyle = col
      c.lineWidth = 2
      c.beginPath()
      c.moveTo(px, cy)
      c.lineTo(x2, y2)
      c.stroke()
      const k = (t * 0.5 + i * 0.12) % 1
      glow(c, lerp(px, x2, k), lerp(cy, y2, k), h * 0.025, col)
    })
  }
  c.globalCompositeOperation = 'source-over'
}

export function StoryWavelengths() {
  return (
    <Story
      id="many-wavelengths"
      no="5"
      title="Many wavelengths, one fibre"
      height={360}
      steps={[
        { at: 0, title: 'Eight services', text: 'A transponder gives each service its own wavelength on the ITU-T G.694.1 grid.', still: 0.24 },
        { at: 0.25, title: 'Into the MUX', text: 'The OMD combines the wavelengths onto a single fibre.', still: 0.45 },
        { at: 0.45, title: 'One fibre', text: 'Every wavelength travels together, each in its own slot of the spectrum.', still: 0.68 },
        { at: 0.7, title: 'Separate and deliver', text: 'At the far end the DEMUX splits the wavelengths apart again.', still: 1 },
      ]}
    >
      {(p) => <ScrollCanvas p={p} draw={drawWavelengths} label="Eight wavelengths combine onto one fibre and split again" />}
    </Story>
  )
}

// ------------------------------------------------------------------ 6. Fill the band
// Brochure figures: 200G on the 50 GHz grid, 400G and 800G on 100 GHz, in 191.3–196.1 THz.
const STAGES = [
  { from: 0.04, to: 0.36, rate: '200', mux: 96 },
  { from: 0.42, to: 0.6, rate: '400', mux: 48 },
  { from: 0.66, to: 0.9, rate: '800', mux: 96 },
] as const

function FillBand({ p }: { p: number }) {
  const idx = p < STAGES[1].from ? 0 : p < STAGES[2].from ? 1 : 2
  const st = STAGES[idx]
  const pl = plan(st.rate, st.mux)
  const k = ease(seg(p, st.from, st.to))
  const channels = idx === 0 ? Math.round(pl.channels * k) : pl.channels
  // For 400G and 800G the 50 GHz slots pair up; 800G lights each pair brighter.
  const shownGbps = idx === 2 ? lerp(plan('400', 48).totalGbps, pl.totalGbps, k) : channels * pl.rate.gbps
  const per = pl.rate.gridGHz / 50
  const slots = 96
  return (
    <div className="band-story">
      <p className="band-total">
        <strong>{formatCapacity(Math.round(shownGbps / 100) * 100)}</strong>
        <span>
          {channels} × {idx === 2 ? (k > 0.5 ? '800G' : '400G') : pl.rate.label} · {pl.rate.gridGHz} GHz grid
        </span>
      </p>
      <svg className="band-svg" viewBox={`0 0 ${slots * 10} 120`} role="img" aria-label={`${channels} channels in the C-band`}>
        {Array.from({ length: slots }, (_, i) => {
          const ch = Math.floor(i / per)
          const on = idx === 0 ? i < channels : ch < channels
          const bright = idx === 2 ? 0.7 + 0.3 * k : idx === 1 ? 0.7 : 0.85
          return <rect key={i} x={i * 10 + 1} y={on ? 120 - 100 * bright : 116} width={per === 2 && i % 2 === 0 ? 9 : 8} height={on ? 100 * bright : 4} rx="1.5" style={{ fill: on ? `var(--ch${ch % 8})` : 'rgb(148 180 230 / 0.2)' }} />
        })}
      </svg>
      <p className="band-axis">
        <span>191.3 THz</span>
        <span>196.1 THz</span>
      </p>
      <p className="band-note">Theoretical maximum from the brochure figures.</p>
    </div>
  )
}

export function StoryBand() {
  return (
    <Story
      id="fill-the-band"
      no="6"
      title="Fill the band"
      height={360}
      steps={[
        { at: 0, title: '4.8 THz of spectrum', text: 'The UTP series works across 191.3–196.1 THz.', still: 0 },
        { at: 0.04, title: '96 × 200G', text: '200G boards on the 50 GHz grid, up to 96 channels with OMD96.', still: 0.38 },
        { at: 0.42, title: '48 × 400G', text: '400G boards use the 100 GHz grid: half the channels, twice the rate.', still: 0.62 },
        { at: 0.66, title: '48 × 800G', text: '800G on the same grid doubles the capacity again.', still: 1 },
      ]}
    >
      {(p) => <FillBand p={p} />}
    </Story>
  )
}
