import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts'
import './styles.css'
import './photon-flow.css'
import { BASE, img, journey } from './content'
import { CHANNELS } from './channels'

// Design sample: one DWDM link that zooms to each stage as you scroll. Photon lines run from
// each board in the card to its place in the link. Ideas from the hosted.ai study:
// wires drawn between real DOM elements, focus mode, particles on Bezier paths.

// ---- The link drawing (world units) ------------------------------------------------------
const ROWS = CHANNELS.map((_, i) => 110 + i * 40) // one row per wavelength at each end
const RIB = CHANNELS.map((_, i) => 250 + (i - 3.5) * 4) // the same wavelengths side by side on one fibre
const DROP = 5 // the wavelength that the ROADM drops and adds

const head = (i: number) => `M 90 ${ROWS[i]} H 400 C 425 ${ROWS[i]} 425 ${RIB[i]} 450 ${RIB[i]}`
const tail = (i: number) => `H 1290 C 1315 ${RIB[i]} 1315 ${ROWS[i]} 1340 ${ROWS[i]} H 1550`
const PATHS = CHANNELS.flatMap((c, i) =>
  i === DROP
    ? [
        { c, d: `${head(i)} H 990 C 1010 ${RIB[i]} 1010 470 1010 492` },
        { c, d: `M 1050 492 C 1050 470 1050 ${RIB[i]} 1070 ${RIB[i]} ${tail(i)}` },
      ]
    : [{ c, d: `${head(i)} ${tail(i)}` }],
)

type Box = [number, number, number, number]
const OVERVIEW: Box = [0, 20, 1640, 500]

// Stages in scroll order. `view` is the zoom; `targets` are the drawing parts each board points to.
const STAGES: { id: string; view: Box; targets: string[] }[] = [
  { id: 'overview', view: OVERVIEW, targets: [] },
  { id: 'client', view: [0, 60, 420, 400], targets: ['client-a'] },
  { id: 'transponder', view: [20, 60, 470, 400], targets: ['tx-0', 'tx-1', 'tx-2', 'tx-3'] },
  { id: 'mux', view: [300, 60, 360, 400], targets: ['mux'] },
  { id: 'booster', view: [400, 120, 300, 260], targets: ['booster'] },
  { id: 'span', view: [540, 60, 480, 400], targets: ['lineamp', 'ra', 'otdr', 'olp-a'] },
  { id: 'roadm', view: [900, 100, 320, 430], targets: ['roadm', 'tff'] },
  { id: 'monitor', view: [1040, 30, 260, 300], targets: ['ocm', 'nms'] },
  { id: 'receive', view: [1150, 60, 490, 400], targets: ['preamp', 'demux'] },
  { id: 'end', view: OVERVIEW, targets: [] },
]

// Which stage each drawing part belongs to (for focus mode).
const PART_STAGE: Record<string, string> = {
  'client-a': 'client', 'client-b': 'receive',
  'tx-0': 'transponder', 'tx-1': 'transponder', 'tx-2': 'transponder', 'tx-3': 'transponder', 'tx-b': 'receive',
  mux: 'mux', demux: 'receive', booster: 'booster', preamp: 'receive',
  'olp-a': 'span', 'olp-b': 'span', standby: 'span', lineamp: 'span', ra: 'span', otdr: 'span', coil: 'span',
  roadm: 'roadm', tff: 'roadm', ocm: 'monitor', nms: 'monitor',
}

function Link({ active, hot }: { active: string; hot: string | null }) {
  const part = (id: string) => {
    const on = active === 'overview' || active === 'end' || PART_STAGE[id] === active
    return { 'data-id': id, className: `pf-part${on ? ' is-on' : ''}${hot === id ? ' is-hot' : ''}` }
  }
  const tx = journey.find((s) => s.id === 'transponder')!.boards
  const amp = (x: number) => `${x},214 ${x + 60},250 ${x},286`
  return (
    <>
      <defs>
        <linearGradient id="pf-fade" gradientUnits="userSpaceOnUse" x1="0" x2="1640" y1="0" y2="0">
          {/* Light fades along the fibre; each amplifier restores it. */}
          <stop offset={550 / 1640} stopColor="#fff" />
          <stop offset={760 / 1640} stopColor="#555" />
          <stop offset={820 / 1640} stopColor="#fff" />
          <stop offset={1180 / 1640} stopColor="#555" />
          <stop offset={1240 / 1640} stopColor="#fff" />
        </linearGradient>
        <mask id="pf-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="1640" height="520">
          <rect width="1640" height="520" fill="url(#pf-fade)" />
        </mask>
      </defs>

      <g className="pf-sites" aria-hidden="true">
        <text x="300" y="44">Terminal A</text>
        <text x="790" y="44">Line site</text>
        <text x="1030" y="44">ROADM node</text>
        <text x="1400" y="44">Terminal B</text>
      </g>

      <path {...part('standby')} className={`${part('standby').className} pf-standby`} d="M 630 262 C 655 262 650 340 680 340 H 860 C 885 340 880 262 890 262" />
      <text className="pf-small" x="760" y="358">standby fibre</text>

      <g className="pf-base">
        {PATHS.map((p, i) => <path key={i} d={p.d} stroke={p.c} />)}
      </g>
      <g className="pf-photons" mask="url(#pf-mask)">
        {PATHS.map((p, i) => <path key={i} d={p.d} stroke={p.c} style={{ animationDelay: `${-i * 0.23}s` }} />)}
      </g>

      {/* Client equipment */}
      <g {...part('client-a')}>
        {ROWS.map((y) => <rect key={y} x="30" y={y - 11} width="60" height="22" rx="3" />)}
        <text x="60" y="425">Client</text>
      </g>
      <g {...part('client-b')}>
        {ROWS.map((y) => <rect key={y} x="1550" y={y - 11} width="60" height="22" rx="3" />)}
        <text x="1580" y="425">Client</text>
      </g>

      {/* Transponders: one board for each two wavelengths */}
      {tx.map((b, k) => (
        <g key={b.name} {...part(`tx-${k}`)}>
          <rect x="150" y={ROWS[k * 2] - 15} width="100" height="70" rx="4" />
          <text x="200" y={ROWS[k * 2] + 24}>{b.name}</text>
        </g>
      ))}
      <g {...part('tx-b')}>
        {[0, 1, 2, 3].map((k) => <rect key={k} x="1390" y={ROWS[k * 2] - 15} width="100" height="70" rx="4" />)}
        <text x="1440" y="425">Transponders</text>
      </g>

      <g {...part('mux')}>
        <polygon points="400,90 450,225 450,275 400,410" />
        <text x="425" y="432">MUX</text>
      </g>
      <g {...part('demux')}>
        <polygon points="1290,225 1340,90 1340,410 1290,275" />
        <text x="1315" y="432">DEMUX</text>
      </g>

      <g {...part('booster')}>
        <polygon points={amp(490)} />
        <text x="520" y="310">EDFA</text>
      </g>
      <g {...part('olp-a')}>
        <rect x="580" y="228" width="50" height="44" rx="4" />
        <text x="605" y="300">OLP</text>
      </g>
      <g {...part('otdr')}>
        <line className="pf-tap" x1="680" y1="172" x2="680" y2="236" />
        <rect x="645" y="140" width="70" height="32" rx="4" />
        <text x="680" y="161">OTDR</text>
      </g>
      <g {...part('coil')}>
        {[704, 716, 728].map((x) => <ellipse key={x} cx={x} cy="250" rx="9" ry="24" />)}
      </g>
      <g {...part('lineamp')}>
        <polygon points={amp(760)} />
        <text x="790" y="310">Line amp</text>
      </g>
      <g {...part('ra')}>
        <line className="pf-tap" x1="860" y1="182" x2="860" y2="236" />
        <rect x="835" y="150" width="50" height="32" rx="4" />
        <text x="860" y="171">RA</text>
      </g>
      <g {...part('olp-b')}>
        <rect x="890" y="228" width="50" height="44" rx="4" />
        <text x="915" y="300">OLP</text>
      </g>

      <g {...part('roadm')}>
        <rect className="pf-glass" x="960" y="190" width="140" height="120" rx="6" />
        <text x="1030" y="210">ROADM</text>
      </g>
      <g {...part('tff')}>
        <rect x="985" y="420" width="90" height="30" rx="4" />
        <text x="1030" y="440">TFF</text>
      </g>
      <text className="pf-small" x="1008" y="512">drop</text>
      <text className="pf-small" x="1052" y="512">add</text>

      <g {...part('nms')}>
        <rect x="1100" y="60" width="60" height="30" rx="4" />
        <text x="1130" y="80">NMS</text>
        <line className="pf-tap" x1="1130" y1="90" x2="1130" y2="140" />
      </g>
      <g {...part('ocm')}>
        <line className="pf-tap" x1="1130" y1="172" x2="1130" y2="236" />
        <rect x="1100" y="140" width="60" height="32" rx="4" />
        <text x="1130" y="161">OCM</text>
      </g>
      <g {...part('preamp')}>
        <polygon points={amp(1180)} />
        <text x="1210" y="310">Pre-amp</text>
      </g>
    </>
  )
}

// ---- The cards -----------------------------------------------------------------------------
type Card = { id: string; step: string; title: string; what: string; boards: { name: string; note: string; img?: string }[]; stat?: { value: string; label: string } }
const CARDS: Card[] = [
  {
    id: 'overview',
    step: '00',
    title: 'One link, end to end',
    what: 'Client equipment at each end. Between them: transponders, a MUX, amplifiers, the fibre, a ROADM node, monitoring and a DEMUX. Scroll to follow the light.',
    boards: [],
  },
  ...journey,
  {
    id: 'end',
    step: '09',
    title: 'Every board has its place in the light path',
    what: 'This is a sample for the design. If you like it, it can replace the wavelength journey in Design 1 or Design 2.',
    boards: [],
  },
]

// ---- Photon lines ------------------------------------------------------------------------
type P = { u: number; c: string; j: number }
const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const bez = (a: number, b: number, c: number, d: number, t: number) => {
  const s = 1 - t
  return s * s * s * a + 3 * s * s * t * b + 3 * s * t * t * c + t * t * t * d
}

function Flow() {
  const svg = useRef<SVGSVGElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const [active, setActive] = useState(0)
  const [hot, setHot] = useState<string | null>(null)
  const hotRef = useRef<string | null>(null)
  hotRef.current = hot

  useEffect(() => {
    const cv = canvas.current!
    const ctx = cv.getContext('2d')!
    const root = svg.current!
    const cards = Array.from(list.current!.children) as HTMLElement[]
    const still = matchMedia('(prefers-reduced-motion: reduce)')
    const parts = new Map<string, P[]>()
    const due = new Map<string, number>()
    let dpr = 1
    let raf = 0
    let last = performance.now()
    let shown = -1

    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2)
      cv.width = Math.round(innerWidth * dpr)
      cv.height = Math.round(innerHeight * dpr)
    }
    size()

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const vh = innerHeight
      const stack = matchMedia('(max-width: 899px)').matches
      const sr = stage.current!.getBoundingClientRect()
      // The reading line: the middle of the screen, or of the part below the stage on phones.
      const v = stack ? sr.bottom + (vh - sr.bottom) / 2 : vh / 2
      const mids = cards.map((c) => {
        const r = c.getBoundingClientRect()
        return r.top + r.height / 2
      })
      let k = 0
      while (k < mids.length - 1 && mids[k + 1] <= v) k++
      const t = k < mids.length - 1 && v > mids[k] ? (v - mids[k]) / (mids[k + 1] - mids[k]) : 0
      // Rest while a card is near the reading line; move between cards.
      const e = still.matches ? Math.round(t) : smooth(clamp((t - 0.2) / 0.6))
      const a = STAGES[k].view
      const b = STAGES[Math.min(k + 1, STAGES.length - 1)].view
      root.setAttribute('viewBox', a.map((x, i) => (x + (b[i] - x) * e).toFixed(1)).join(' '))
      const on = e > 0.5 ? Math.min(k + 1, STAGES.length - 1) : k
      if (on !== shown) {
        shown = on
        setActive(on)
      }
      const w = clamp(1 - (Math.abs(v - mids[on]) - 0.08 * vh) / (0.3 * vh))

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, innerWidth, vh)
      let links = 0
      const seen = new Set<string>()
      if (w > 0) {
        const chips = cards[on].querySelectorAll<HTMLElement>('[data-target]')
        const kr = cards[on].getBoundingClientRect()
        chips.forEach((chip, n) => {
          const id = chip.dataset.target!
          const g = root.querySelector(`[data-id="${id}"]`)
          if (!g) return
          // Point at the part's own shape (not its labels or tap lines), if it has one.
          const shapes = g.querySelectorAll('rect, polygon')
          const tr = (shapes.length === 1 ? shapes[0] : g).getBoundingClientRect()
          // The line ends at the edge of the part that faces the cards, so its label stays clear.
          const x3 = stack ? tr.left + tr.width / 2 : tr.right
          const y3 = stack ? tr.bottom : tr.top + tr.height / 2
          if (x3 < sr.left || x3 > sr.right + 1 || y3 < sr.top || y3 > sr.bottom + 1) return
          const cr = chip.getBoundingClientRect()
          if (stack ? kr.bottom < sr.bottom + 40 : cr.bottom < 0 || cr.top > vh) return
          // A cubic curve from the board to the part. On phones it starts at the top of the card
          // (or the edge of the drawing), so it does not cross the card text.
          const x0 = stack ? kr.left + (kr.width * (n + 1)) / (chips.length + 1) : cr.left - 4
          const y0 = stack ? Math.max(kr.top - 2, sr.bottom + 2) : cr.top + cr.height / 2
          const L = stack ? Math.max(40, (y0 - y3) / 2) : Math.max(60, (x0 - x3) / 2)
          const [x1, y1, x2, y2] = stack ? [x0, y0 - L, x3, y3 + L] : [x0 - L, y0, x3 + L, y3]
          const key = `${on}:${id}`
          const dim = hotRef.current && hotRef.current !== id ? 0.25 : 1
          seen.add(key)
          links++

          ctx.globalCompositeOperation = 'source-over'
          ctx.globalAlpha = w * dim
          ctx.strokeStyle = hotRef.current === id ? 'rgb(125 211 252 / 0.75)' : 'rgb(125 211 252 / 0.22)'
          ctx.lineWidth = 1
          ctx.beginPath()
          ctx.moveTo(x0, y0)
          ctx.bezierCurveTo(x1, y1, x2, y2, x3, y3)
          ctx.stroke()
          const ring = 9 + (still.matches ? 0 : 3 * Math.sin(now / 300))
          ctx.beginPath()
          ctx.arc(x3, y3, ring, 0, Math.PI * 2)
          ctx.stroke()

          let ps = parts.get(key)
          if (!ps) {
            ps = still.matches ? CHANNELS.map((c, i) => ({ u: (i + 0.5) / CHANNELS.length, c, j: 0 })) : []
            parts.set(key, ps)
          }
          if (!still.matches) {
            let d = (due.get(key) ?? 0) - dt
            while (d <= 0) {
              ps.push({ u: 0, c: CHANNELS[(Math.random() * CHANNELS.length) | 0], j: (Math.random() - 0.5) * 10 })
              d += 0.12
            }
            due.set(key, d)
            for (const p of ps) p.u += dt * 0.6
            while (ps.length && ps[0].u >= 1) ps.shift()
          }
          ctx.globalCompositeOperation = 'lighter'
          for (const p of ps) {
            const s = Math.sin(Math.PI * p.u)
            const px = bez(x0, x1, x2, x3, p.u) + (stack ? p.j * s : 0)
            const py = bez(y0, y1, y2, y3, p.u) + (stack ? 0 : p.j * s)
            ctx.fillStyle = p.c
            ctx.globalAlpha = w * dim * 0.22 * (0.4 + s)
            ctx.beginPath()
            ctx.arc(px, py, 5, 0, Math.PI * 2)
            ctx.fill()
            ctx.globalAlpha = w * dim * Math.min(1, 0.4 + s)
            ctx.beginPath()
            ctx.arc(px, py, 1.8, 0, Math.PI * 2)
            ctx.fill()
          }
        })
      }
      for (const key of parts.keys()) if (!seen.has(key)) parts.delete(key)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      cv.dataset.links = String(links)
      raf = requestAnimationFrame(frame)
    }

    // Run only while the flow is on screen.
    const io = new IntersectionObserver(([en]) => {
      cancelAnimationFrame(raf)
      if (en.isIntersecting) {
        last = performance.now()
        raf = requestAnimationFrame(frame)
      } else {
        ctx.clearRect(0, 0, cv.width, cv.height)
        cv.dataset.links = '0'
      }
    })
    io.observe(list.current!.parentElement!)
    addEventListener('resize', size)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      removeEventListener('resize', size)
    }
  }, [])

  const id = STAGES[active].id
  const card = CARDS[active]
  return (
    <section className="pf-flow" aria-label="The link, stage by stage">
      <div className="pf-stage" ref={stage}>
        <svg
          ref={svg}
          viewBox={OVERVIEW.join(' ')}
          preserveAspectRatio="xMidYMid meet"
          data-active={id}
          role="img"
          aria-label="Drawing of one DWDM link: client equipment, transponders, MUX, EDFA booster, fibre with line amplifier, Raman amplifier, OTDR and line protection, a ROADM node with add and drop, a channel monitor with NMS, pre-amplifier, DEMUX, transponders and client equipment."
        >
          <Link active={id} hot={hot} />
        </svg>
        <p className="pf-now" aria-hidden="true">
          <span>{card.step}</span> {card.title}
        </p>
        <p className="pf-note">Colours stand for wavelengths. Real C-band light is infrared.</p>
      </div>
      <ol className="pf-cards" ref={list}>
        {CARDS.map((c, i) => (
          <li key={c.id} className={`pf-card${i === active ? ' is-on' : ''}`} data-stage={c.id}>
            <p className="pf-step">{c.step}</p>
            <h2>{c.title}</h2>
            <p>{c.what}</p>
            {c.boards.length > 0 && (
              <ul className="pf-boards">
                {c.boards.map((b, j) => {
                  const target = STAGES[i].targets[j]
                  return (
                    <li
                      key={b.name + j}
                      data-target={target}
                      onPointerEnter={() => setHot(target ?? null)}
                      onPointerLeave={() => setHot(null)}
                    >
                      {b.img && <img src={img(b.img)} alt="" width="72" height="48" loading="lazy" />}
                      <span>
                        <strong>{b.name}</strong>
                        {b.note}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
            {c.stat && (
              <p className="pf-stat">
                <strong>{c.stat.value}</strong> {c.stat.label}
              </p>
            )}
            {c.id === 'end' && (
              <p className="pf-links">
                <a className="btn" href={BASE}>Design 1</a>
                <a className="btn" href={`${BASE}v2/`}>Design 2</a>
              </p>
            )}
          </li>
        ))}
      </ol>
      <canvas ref={canvas} className="pf-lines" aria-hidden="true" />
    </section>
  )
}

function Page() {
  return (
    <div className="pf-page">
      <header className="ds-bar wrap">
        <a className="brand" href={BASE}>
          <img src={img('logo-mark')} alt="" width="30" height="30" />
          <img className="brand-word" src={img('logo-word')} alt="OptikWave concept home" width="112" height="15" />
        </a>
        <nav aria-label="Concept pages">
          <a href={BASE}>Design 1</a>
          <a href={`${BASE}v2/`}>Design 2</a>
          <a href={`${BASE}prototypes/`}>Prototypes</a>
          <span className="concept-tag">Sample</span>
        </nav>
      </header>
      <main>
        <div className="wrap pf-intro">
          <p className="label">Design sample · Photon flow</p>
          <h1 className="h2">Follow the light through one DWDM link</h1>
          <p className="lead">
            Scroll. The drawing zooms to each part of the link. Photon lines run from each OptikWave board in the card to
            its place in the link. Point at a board to light up its line.
          </p>
        </div>
        <Flow />
      </main>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
