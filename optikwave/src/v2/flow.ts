// Design 2 background: one fixed canvas behind the whole page.
// 1. Behind the hero: a dotted Earth with network arcs, Singapore as the hub, light on the arcs.
// 2. Scrolling past the hero "dives" in: the globe grows and fades, and a bundle of optical
//    fibres flows across the page with photons travelling through it toward the viewer.
// Scroll speed pushes the photons. Reduced motion: frames follow the scroll only.
import { CHANNELS, CHANNELS_INK } from '../channels'
import { glow } from '../herolab/samples'

const TAU = Math.PI * 2
const D2R = Math.PI / 180
type V3 = [number, number, number]

const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return k * k * (3 - 2 * k)
}
const ll = (lat: number, lon: number): V3 => [Math.cos(lat * D2R) * Math.sin(lon * D2R), Math.sin(lat * D2R), Math.cos(lat * D2R) * Math.cos(lon * D2R)]

// Cities on the network; index 0 is Singapore, the hub.
const CITIES: [number, number][] = [
  [1.35, 103.8], [3.14, 101.7], [-6.2, 106.8], [13.75, 100.5], [22.3, 114.2], [31.2, 121.5], [35.7, 139.7], [-33.9, 151.2],
  [19.1, 72.9], [25.2, 55.3], [50.1, 8.7], [51.5, -0.1], [40.7, -74], [37.8, -122.4], [-23.5, -46.6], [-26.2, 28], [14.6, 121],
]
const LINKS: [number, number][] = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [0, 9], [0, 16], [4, 6], [6, 13], [13, 12], [12, 11], [11, 10], [10, 9], [9, 8], [9, 15], [15, 14], [14, 12], [5, 6], [7, 6], [16, 4],
]

function slerp(a: V3, b: V3, t: number, lift: number): V3 {
  const d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))
  const om = Math.acos(d)
  const s = Math.sin(om) || 1e-6
  const k1 = Math.sin((1 - t) * om) / s
  const k2 = Math.sin(t * om) / s
  const r = 1 + lift * Math.sin(Math.PI * t) * Math.min(1, om)
  return [(k1 * a[0] + k2 * b[0]) * r, (k1 * a[1] + k2 * b[1]) * r, (k1 * a[2] + k2 * b[2]) * r]
}

function rot(p: V3, yaw: number, pitch: number): V3 {
  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const x = p[0] * cy + p[2] * sy
  const z = -p[0] * sy + p[2] * cy
  const cp = Math.cos(pitch)
  const sp = Math.sin(pitch)
  return [x, p[1] * cp - z * sp, p[1] * sp + z * cp]
}

// `light`: a light page, so marks are drawn as solid ink instead of added light.
// `photo`: the hero shows the photo globe (an <img> under the canvas), so the drawn globe is skipped.
export function startFlow(cv: HTMLCanvasElement, reduced: boolean, opts: { light: boolean; photo: boolean }) {
  const c = cv.getContext('2d')!
  const LIGHT = opts.light
  const ADD: GlobalCompositeOperation = LIGHT ? 'source-over' : 'lighter'
  // A point of light: a glow on dark, a solid dot on light.
  const mark = (x: number, y: number, r: number, col: string, a: number) => {
    if (!LIGHT) return glow(c, x, y, r, col, a)
    c.globalAlpha = Math.max(0, Math.min(1, a)) * 0.85
    c.fillStyle = col
    c.beginPath()
    c.arc(x, y, Math.max(1.5, r * 0.32), 0, TAU)
    c.fill()
    c.globalAlpha = 1
  }
  const ink = (col: string) => (LIGHT ? CHANNELS_INK[CHANNELS.indexOf(col)] ?? col : col)
  let W = 0
  let H = 0
  // Phones draw at device-independent resolution: the background is soft light, not detail.
  let small = false
  const size = () => {
    W = innerWidth
    H = innerHeight
    small = W < 700
    const dpr = Math.min(devicePixelRatio || 1, small ? 1 : 1.5)
    cv.width = Math.round(W * dpr)
    cv.height = Math.round(H * dpr)
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  size()

  // Globe data.
  const P = CITIES.map(([a, b]) => ll(a, b))
  const ARCS = LINKS.map(([a, b], i) => ({
    pts: Array.from({ length: 57 }, (_, k) => slerp(P[a], P[b], k / 56, 0.22)),
    ph: (i * 0.37) % 1,
    sp: 0.06 + ((i * 7) % 5) * 0.012,
    col: ink(CHANNELS[i % CHANNELS.length]),
  }))
  const DOTS: V3[] = []
  for (let i = 0; i < 1300; i++) {
    const y = 1 - (2 * (i + 0.5)) / 1300
    const r = Math.sqrt(1 - y * y)
    const th = i * 2.399963
    DOTS.push([Math.cos(th) * r, y, Math.sin(th) * r])
  }
  const GRAT: V3[][] = []
  for (let la = -60; la <= 60; la += 30) GRAT.push(Array.from({ length: 61 }, (_, k) => ll(la, k * 6)))
  for (let lo = 0; lo < 360; lo += 30) GRAT.push(Array.from({ length: 31 }, (_, k) => ll(-90 + k * 6, lo)))

  // Fibre bundle: strands from a vanishing point up right, fanning down toward the viewer.
  const PAL = LIGHT ? ['#0a6fb8', '#0a84ff', '#1d4ed8', '#0891b2', '#2563eb'] : ['#3de0ff', '#00a5ff', '#1e6eff', '#5ee0ff', '#78ebff']
  const STRANDS = Array.from({ length: 30 }, (_, i) => {
    const f = i / 29
    return {
      f,
      jx: Math.sin(i * 12.9) * 0.5,
      b1: 0.24 + Math.sin(i * 3.1) * 0.03,
      b2: -0.15 + Math.cos(i * 5.7) * 0.03,
      col: PAL[i % PAL.length],
      w: 0.5 + ((i * 37) % 11) / 10,
      a: 0.45 + ((i * 13) % 10) / 20,
      ph: Array.from({ length: 6 + (i % 4) }, (_, k) => ({ u: (k / (6 + (i % 4)) + i * 0.13) % 1, col: ink(CHANNELS[(i + k) % 8]) })),
      sp: 0.7 + ((i * 17) % 7) / 10,
    }
  })
  const SS = Array.from({ length: 49 }, (_, j) => Math.pow(j / 48, 1.5))
  type Pt = [number, number]
  const bez = (V: Pt, C1: Pt, C2: Pt, E: Pt, u: number): Pt => {
    const m = 1 - u
    const a = m * m * m
    const b = 3 * m * m * u
    const d = 3 * m * u * u
    const e = u * u * u
    return [a * V[0] + b * C1[0] + d * C2[0] + e * E[0], a * V[1] + b * C1[1] + d * C2[1] + e * E[1]]
  }

  let sy = scrollY
  let prevSy = sy
  let lastDive = -1
  let target = scrollY
  let vel = 0
  let last = 0
  let raf = 0
  let t = 0
  const onScroll = () => {
    target = scrollY
    if (reduced) draw(0)
  }

  function drawGlobe(dive: number) {
    if (opts.photo) return
    const R = Math.min(W * 0.55, H * 0.62) * (1 + dive * 1.1)
    const cx = W > 900 ? W * 0.68 : W * 0.55
    const cy = H * 0.5
    const yaw = -1.85 + t * 0.03 + sy * 0.0004
    const pitch = -0.18
    const alpha = 1 - dive
    if (alpha <= 0.01) return
    // Atmosphere.
    const g = c.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.25)
    g.addColorStop(0, LIGHT ? `rgba(10,111,184,${0.12 * alpha})` : `rgba(0,150,255,${0.18 * alpha})`)
    g.addColorStop(1, 'rgba(0,150,255,0)')
    c.fillStyle = g
    c.beginPath()
    c.arc(cx, cy, R * 1.25, 0, TAU)
    c.fill()
    // The globe's body: deep blue, lit from the upper left, with a thin rim of light.
    const body = c.createRadialGradient(cx - R * 0.35, cy - R * 0.35, R * 0.1, cx, cy, R)
    body.addColorStop(0, LIGHT ? `rgba(240,247,253,${0.9 * alpha})` : `rgba(10,61,102,${0.75 * alpha})`)
    body.addColorStop(0.7, LIGHT ? `rgba(214,231,246,${0.92 * alpha})` : `rgba(4,16,28,${0.85 * alpha})`)
    body.addColorStop(1, LIGHT ? `rgba(190,215,238,${0.95 * alpha})` : `rgba(1,5,10,${0.9 * alpha})`)
    c.fillStyle = body
    c.beginPath()
    c.arc(cx, cy, R, 0, TAU)
    c.fill()
    c.strokeStyle = LIGHT ? `rgba(10,111,184,${0.4 * alpha})` : `rgba(94,224,255,${0.35 * alpha})`
    c.lineWidth = 1.5
    c.stroke()
    // Dotted sphere: front dots brighter.
    for (const d of DOTS) {
      const p = rot(d, yaw, pitch)
      if (p[2] < -0.1) continue
      const s = 0.35 + p[2] * 0.65
      c.fillStyle = LIGHT ? `rgba(10,80,150,${0.55 * s * alpha})` : `rgba(94,224,255,${0.8 * s * alpha})`
      c.fillRect(cx + p[0] * R, cy - p[1] * R, 1.3 + s, 1.3 + s)
    }
    // Graticule.
    c.strokeStyle = LIGHT ? `rgba(10,90,160,${0.14 * alpha})` : `rgba(0,180,255,${0.12 * alpha})`
    c.lineWidth = 1
    for (const line of GRAT) {
      c.beginPath()
      let pen = false
      for (const q of line) {
        const p = rot(q, yaw, pitch)
        if (p[2] < 0) {
          pen = false
          continue
        }
        pen ? c.lineTo(cx + p[0] * R, cy - p[1] * R) : c.moveTo(cx + p[0] * R, cy - p[1] * R)
        pen = true
      }
      c.stroke()
    }
    // Network arcs and the light travelling on them.
    c.globalCompositeOperation = ADD
    for (const a of ARCS) {
      c.strokeStyle = LIGHT ? `rgba(10,90,180,${0.45 * alpha})` : `rgba(0,180,255,${0.35 * alpha})`
      c.lineWidth = 1.1
      c.beginPath()
      let pen = false
      for (const q of a.pts) {
        const p = rot(q, yaw, pitch)
        if (p[2] < -0.05) {
          pen = false
          continue
        }
        pen ? c.lineTo(cx + p[0] * R, cy - p[1] * R) : c.moveTo(cx + p[0] * R, cy - p[1] * R)
        pen = true
      }
      c.stroke()
      const k = (a.ph + t * a.sp) % 1
      const p = rot(a.pts[Math.floor(k * 56)], yaw, pitch)
      if (p[2] > 0) {
        mark(cx + p[0] * R, cy - p[1] * R, 9, a.col, alpha)
      }
    }
    // City nodes; the hub pulses.
    P.forEach((q, i) => {
      const p = rot(q, yaw, pitch)
      if (p[2] < 0) return
      const x = cx + p[0] * R
      const y = cy - p[1] * R
      const r = i === 0 ? 5 + Math.sin(t * 3) * 1.5 : 2.4
      c.fillStyle = i === 0 ? (LIGHT ? `rgba(202,138,4,${alpha})` : `rgba(255,214,10,${alpha})`) : LIGHT ? `rgba(11,58,102,${0.9 * alpha})` : `rgba(232,246,255,${0.9 * alpha})`
      c.beginPath()
      c.arc(x, y, r, 0, TAU)
      c.fill()
    })
    c.globalCompositeOperation = 'source-over'
  }

  // The strands change slowly (sway, scroll), so they are drawn into a cached layer and refreshed
  // only when they have moved enough; the photons are drawn on every frame.
  const rib = document.createElement('canvas')
  const rc = rib.getContext('2d')!
  const GEO = STRANDS.map(() => ({ V: [0, 0] as Pt, C1: [0, 0] as Pt, C2: [0, 0] as Pt, E: [0, 0] as Pt }))
  let ribKey = ''
  function paintStrands(F: number, sway: number, sc: number) {
    const dpr = c.getTransform().a || 1
    if (rib.width !== cv.width || rib.height !== cv.height) {
      rib.width = cv.width
      rib.height = cv.height
    }
    rc.setTransform(dpr, 0, 0, dpr, 0, 0)
    rc.clearRect(0, 0, W, H)
    rc.globalCompositeOperation = ADD
    STRANDS.forEach((s, i) => {
      const V: Pt = [(0.9 + s.jx * 0.012) * W, 0.06 * H]
      const E: Pt = [(-0.1 + s.f * 0.3) * W, (0.6 + Math.pow(s.f, 1.3) * 0.65) * H]
      const dx = E[0] - V[0]
      const dy = E[1] - V[1]
      const len = Math.hypot(dx, dy)
      const px = -dy / len
      const py = dx / len
      const C1: Pt = [V[0] + dx * 0.32 + px * len * (s.b1 + sway), V[1] + dy * 0.32 + py * len * (s.b1 + sway)]
      const C2: Pt = [V[0] + dx * 0.72 + px * len * (s.b2 - sway * 0.6), V[1] + dy * 0.72 + py * len * (s.b2 - sway * 0.6)]
      GEO[i] = { V, C1, C2, E }
      const pts = SS.map((u) => bez(V, C1, C2, E, u))
      // The strand: a tapered ribbon, wider toward the viewer, drawn as glow + body + core.
      for (let pass = small ? 1 : 0; pass < 3; pass++) {
        const k = pass === 0 ? 2.6 : pass === 1 ? 1 : 0.34
        const al = (pass === 0 ? 0.14 : pass === 1 ? 0.5 : 0.7) * s.a * F * (LIGHT ? 0.55 : 1)
        const left: Pt[] = []
        const right: Pt[] = []
        pts.forEach((q, j) => {
          const a0 = pts[Math.max(0, j - 1)]
          const a1 = pts[Math.min(pts.length - 1, j + 1)]
          const tx = a1[0] - a0[0]
          const ty = a1[1] - a0[1]
          const tl = Math.hypot(tx, ty) || 1
          const hw = (1.1 + 8.5 * SS[j] * SS[j]) * s.w * sc * k
          left.push([q[0] - (ty / tl) * hw, q[1] + (tx / tl) * hw])
          right.push([q[0] + (ty / tl) * hw, q[1] - (tx / tl) * hw])
        })
        rc.beginPath()
        rc.moveTo(left[0][0], left[0][1])
        left.forEach((q) => rc.lineTo(q[0], q[1]))
        for (let j = right.length - 1; j >= 0; j--) rc.lineTo(right[j][0], right[j][1])
        rc.closePath()
        const g = rc.createLinearGradient(V[0], V[1], E[0], E[1])
        const col = pass === 2 ? (LIGHT ? '#0b3a66' : '#d8f6ff') : s.col
        g.addColorStop(0, col + '00')
        g.addColorStop(0.3, col + Math.round(al * 0.7 * 255).toString(16).padStart(2, '0'))
        g.addColorStop(0.8, col + Math.round(al * 255).toString(16).padStart(2, '0'))
        g.addColorStop(1, col + '00')
        rc.fillStyle = g
        rc.fill()
      }
    })
  }

  function drawBundle(F: number, prog: number, dt: number) {
    if (F <= 0.01) return
    const sc = Math.min(W, H) / 900
    const sway = Math.sin(t * 0.25 + prog * 5) * 0.03 + Math.sin(prog * TAU) * 0.04
    // Refresh the strands when sway or brightness has moved by a visible step.
    const key = `${W}x${H}:${Math.round(sway * 400)}:${Math.round(F * 40)}`
    if (key !== ribKey) {
      ribKey = key
      paintStrands(F, sway, sc)
    }
    c.save()
    c.setTransform(1, 0, 0, 1, 0, 0)
    c.globalCompositeOperation = ADD
    c.drawImage(rib, 0, 0)
    c.restore()
    c.globalCompositeOperation = ADD
    // Photons: each a wavelength, growing into bokeh as it nears the viewer.
    STRANDS.forEach((s, i) => {
      const { V, C1, C2, E } = GEO[i]
      for (const ph of s.ph) {
        ph.u += (reduced ? 0 : 0.00016 * dt * s.sp) + vel * 0.0008 * s.sp
        ph.u = ((ph.u % 1) + 1) % 1
        const u = ph.u
        const q = bez(V, C1, C2, E, Math.pow(u, 1.5))
        const r = (0.7 + 6.5 * Math.pow(u, 2.4)) * sc
        const fade = Math.min(1, u * 6) * (1 - Math.max(0, u - 0.94) * 16) * F
        if (fade <= 0) continue
        mark(q[0], q[1], r * 2.6 + 2, ph.col, 0.95 * fade)
      }
    })
    c.globalCompositeOperation = 'source-over'
  }

  function draw(dt: number) {
    sy += (target - sy) * (reduced ? 1 : 0.12)
    vel += (sy - prevSy - vel) * 0.16
    prevSy = sy
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight)
    const dive = smooth(0, innerHeight * 0.95, sy)
    if (Math.abs(dive - lastDive) > 0.004) {
      lastDive = dive
      document.documentElement.style.setProperty('--dive', dive.toFixed(3))
    }
    // Bright as you dive in, then calmer behind the content; calmer still on phones.
    const calm = 1 - smooth(innerHeight * 0.55, innerHeight * 1.25, sy) * (W < 700 ? 0.62 : 0.45)
    c.clearRect(0, 0, W, H)
    drawGlobe(dive)
    drawBundle(dive * calm, sy / max, dt)
  }

  // If drawing is slow on this device, draw every second frame (30 fps) to keep the page responsive.
  let cost = 0
  let skip = false
  function frame(now: number) {
    raf = requestAnimationFrame(frame)
    if (skip && cost > 10) {
      skip = false
      return
    }
    skip = true
    const dt = last ? Math.min(50, now - last) : 16
    last = now
    t += dt / 1000
    const s0 = performance.now()
    draw(dt)
    cost = cost * 0.9 + (performance.now() - s0) * 0.1
  }
  const onVisible = () => {
    cancelAnimationFrame(raf)
    if (!document.hidden && !reduced) {
      last = 0
      raf = requestAnimationFrame(frame)
    }
  }
  const onResize = () => {
    size()
    draw(0)
  }
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', onResize)
  document.addEventListener('visibilitychange', onVisible)
  if (reduced) draw(0)
  else raf = requestAnimationFrame(frame)
  return () => {
    cancelAnimationFrame(raf)
    removeEventListener('scroll', onScroll)
    removeEventListener('resize', onResize)
    document.removeEventListener('visibilitychange', onVisible)
  }
}
