import { StrictMode, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts'
import './styles.css'
import LiveCanvas from './components/LiveCanvas'
import ThemeSwitch from './components/ThemeSwitch'
import { BASE, img } from './content'
import { sheetById } from './datasheets'
import { useReducedMotion } from './hooks'
import { drawStrip } from './stories/strip'

// Scroll stories: the scene is pinned while its section scrolls, and the scroll position
// drives it, forwards and backwards. The idea comes from scroll-scrubbed product pages;
// the content is OptikWave's own hardware, brochure wording and general fibre background.

const clamp = (x: number) => Math.min(1, Math.max(0, x))
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
const ease = (k: number) => k * k * (3 - 2 * k)

// Progress through a tall section: 0 when its top reaches the top of the screen, 1 at its end.
function useProgress<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [p, setP] = useState(0)
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      setP(clamp(-r.top / Math.max(1, r.height - innerHeight)))
    }
    const on = () => void (raf ||= requestAnimationFrame(read))
    read()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => {
      removeEventListener('scroll', on)
      removeEventListener('resize', on)
      cancelAnimationFrame(raf)
    }
  }, [])
  return [ref, p] as const
}

// `still`: the moment shown for this step with reduced motion (default: just after `at`).
type Step = { at: number; title: string; text: string; still?: number }

// The shell: a tall section with a pinned stage and the step text for the current position.
function Story({ id, no, title, steps, height, children }: { id: string; no: string; title: string; steps: Step[]; height: number; children: (p: number) => ReactNode }) {
  const reduced = useReducedMotion()
  const [ref, p] = useProgress<HTMLElement>()
  if (reduced)
    // Reduced motion: no pinning; each step is a still with its text.
    return (
      <section id={id} className="story is-still" aria-labelledby={`${id}-h`}>
        <header className="wrap story-head">
          <p className="label">Story {no}</p>
          <h2 id={`${id}-h`} className="h2">
            {title}
          </h2>
        </header>
        <ol className="wrap story-stills">
          {steps.map((s) => (
            <li key={s.title}>
              <div className="story-stage screen">{children(s.still ?? Math.min(1, s.at + 0.1))}</div>
              <h3 className="h3">{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    )
  const cur = steps.reduce((a, s, i) => (p >= s.at ? i : a), 0)
  return (
    <section id={id} ref={ref} className="story" style={{ height: `${height}vh` }} aria-labelledby={`${id}-h`} data-step={cur}>
      <div className="story-pin">
        <div className="story-stage screen">{children(p)}</div>
        <div className="story-text">
          <p className="label">Story {no}</p>
          <h2 id={`${id}-h`} className="h3">
            {title}
          </h2>
          <div className="story-steps" aria-live="polite">
            {steps.map((s, i) => (
              <div key={s.title} className={i === cur ? 'story-step is-on' : 'story-step'} aria-hidden={i !== cur}>
                <p className="story-step-title">{s.title}</p>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
          <div className="story-bar" aria-hidden="true">
            <i style={{ transform: `scaleX(${p})` }} />
          </div>
        </div>
      </div>
    </section>
  )
}

// ------------------------------------------------------------------ 1. Build the node
const BOARDS = [
  { img: 'board-t4qeh', name: 'T4QEH', text: '4 × 400GE → 2 × 800G 16QAM', x: -1, y: -1 },
  { img: 'board-omd', name: 'OMD40 / 48 / 96', text: '40-, 48- and 96-channel MUX / DEMUX options', x: 1, y: -1 },
  { img: 'board-edfa', name: 'OA · EDFA', text: 'C-band booster and pre-amplifier for terminal sites', x: -1, y: 1 },
  { img: 'board-olp', name: 'OLP · 1S / 2S', text: 'Single- or dual-channel optical line protection', x: 1, y: 1 },
]
const OUT = (i: number) => 0.14 + i * 0.13 // when board i starts to slide out
function BuildNode({ p }: { p: number }) {
  const back = ease(seg(p, 0.74, 0.9))
  const outs = BOARDS.map((_, i) => ease(seg(p, OUT(i), OUT(i) + 0.1)) * (1 - back))
  const open = Math.max(...outs)
  const done = seg(p, 0.9, 1)
  return (
    <div className="node">
      <img
        className="node-chassis"
        src={img('utp1800-2u')}
        alt="UTP1800-2U chassis, front"
        style={{ opacity: 1 - open * 0.55, transform: `scale(${1 - open * 0.08})`, filter: `drop-shadow(0 0 ${done * 40}px rgb(125 211 252 / ${done * 0.8}))` }}
      />
      {BOARDS.map((b, i) => {
        const k = outs[i]
        const style: CSSProperties = {
          opacity: k,
          transform: `translate(calc(-50% + ${b.x * k * 29}cqw), calc(-50% + ${b.y * k * 30}cqh)) scale(${0.35 + 0.65 * k})`,
        }
        return (
          <figure key={b.name} className="node-board" style={style}>
            <span className="node-plate">
              <img src={img(b.img)} alt="" />
            </span>
            <figcaption>
              <strong>{b.name}</strong>
              {b.text}
            </figcaption>
          </figure>
        )
      })}
    </div>
  )
}

// ------------------------------------------------------------------ 2. Strip the fibre
function StripFibre({ p }: { p: number }) {
  const pRef = useRef(p)
  pRef.current = p
  const make = useMemo(() => () => (c: CanvasRenderingContext2D, w: number, h: number, t: number) => drawStrip(c, w, h, t, pRef.current), [])
  return <LiveCanvas make={make} label="A fibre cable with its layers peeled back" className="strip-canvas" />
}

// ------------------------------------------------------------------ 3. Five chassis
const RACK = ['utp1800-1u', 'utp1800-2u', 'utp1200-1u', 'utp1200-2u', 'utp1200-5u'].map((id) => sheetById(id)!)
const UNITS = [1, 2, 1, 2, 5]
function FiveChassis({ p }: { p: number }) {
  const x = p * (RACK.length - 1) // 0..4, continuous
  const i = Math.min(RACK.length - 2, Math.floor(x))
  const f = ease(x - i)
  const u = UNITS[i] + (UNITS[i + 1] - UNITS[i]) * f
  const shown = f < 0.5 ? i : i + 1
  const s = RACK[shown]
  return (
    <div className="rack">
      <div className="rack-frame" aria-hidden="true">
        {Array.from({ length: 6 }, (_, k) => (
          <span key={k} className="rack-u" style={{ bottom: `${(k / 6) * 100}%` }}>
            {k + 1}U
          </span>
        ))}
        <div className="rack-slot" style={{ height: `${(u / 6) * 100}%` }}>
          {RACK.map((r, k) => (
            <img key={r.id} src={img(r.img)} alt="" style={{ opacity: k === i ? 1 - f : k === i + 1 ? f : 0 }} />
          ))}
        </div>
      </div>
      <div className="rack-card">
        <p className="rack-family">{s.family}</p>
        <p className="rack-name">{s.name}</p>
        <p className="rack-tag">{s.tagline}</p>
        <dl>
          {s.figures.slice(0, 3).map((g) => (
            <div key={g.label}>
              <dt>{g.label}</dt>
              <dd>{g.value}</dd>
            </div>
          ))}
        </dl>
        <a href={`${BASE}datasheet/${s.id}/`}>{s.name} datasheet</a>
      </div>
    </div>
  )
}

function Page() {
  return (
    <div className="ds-page stories">
      <header className="ds-bar wrap">
        <a className="brand" href={BASE}>
          <img src={img('logo-mark')} alt="" width="30" height="30" />
          <img className="brand-word" src={img('logo-word')} alt="OptikWave concept home" width="112" height="15" />
        </a>
        <nav aria-label="Concept pages">
          <a href={`${BASE}hero-lab/`}>Hero ideas</a>
          <span className="concept-tag">Concept</span>
        </nav>
      </header>
      <main>
        <header className="wrap story-intro">
          <p className="label">Scroll stories</p>
          <h1 className="h2">Scroll, and the hardware tells its own story</h1>
          <p className="lead">
            Three samples of scroll-driven storytelling. The scene stays in place and your scroll plays it, forwards and backwards. Product images and wording
            come from the OptikWave brochure; the fibre layers are general background.
          </p>
        </header>
        <Story
          id="build-the-node"
          no="1"
          title="Build the node"
          height={420}
          steps={[
            { at: 0, title: 'UTP1800-2U', text: 'Higher density with controller redundancy. Eight service slots.' },
            { at: OUT(0), title: 'T4QEH', text: '4 × 400GE → 2 × 800G 16QAM.' },
            { at: OUT(1), title: 'OMD40 / 48 / 96', text: '40-, 48- and 96-channel MUX / DEMUX options.' },
            { at: OUT(2), title: 'OA · EDFA', text: 'EDFA options combine C-band booster and pre-amplifier functions for terminal sites.' },
            { at: OUT(3), title: 'OLP · 1S / 2S', text: 'Single- or dual-channel optical line protection.' },
            { at: 0.82, title: 'One chassis', text: 'Optical & electrical boards convergence within a single chassis.', still: 1 },
          ]}
        >
          {(p) => <BuildNode p={p} />}
        </Story>
        <Story
          id="strip-the-fibre"
          no="2"
          title="Strip the fibre"
          height={380}
          steps={[
            { at: 0, title: 'A fibre cable', text: 'The yellow jacket marks single-mode fibre, the kind used for long distances.' },
            { at: 0.08, title: 'Jacket off', text: 'The jacket protects the fibre during installation.' },
            { at: 0.32, title: 'Coating off', text: 'The coating keeps moisture and scratches away from the glass.' },
            { at: 0.55, title: 'Cladding', text: 'Glass with a slightly lower refractive index. It keeps the light inside the core.' },
            { at: 0.8, title: 'The core', text: 'Nine micrometres of glass. With DWDM it carries many wavelengths at once.' },
          ]}
        >
          {(p) => <StripFibre p={p} />}
        </Story>
        <Story
          id="five-chassis"
          no="3"
          title="Five chassis options. One service architecture."
          height={400}
          steps={RACK.map((r, k) => ({ at: Math.max(0, (k - 0.5) / (RACK.length - 1)), title: r.name, text: r.tagline, still: k / (RACK.length - 1) }))}
        >
          {(p) => <FiveChassis p={p} />}
        </Story>
        <p className="wrap fine story-end">
          Sketches to compare with the hero concepts. In the full site, one story could follow the hero or replace a section.
        </p>
      </main>
      <ThemeSwitch />
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Page />
  </StrictMode>,
)
