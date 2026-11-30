import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts'
import './styles.css'
import './v2/v2.css'
import { BASE, company, img, notABroker, proofPoints } from './content'
import { useHashScroll, useReducedMotion, useRevealAll } from './hooks'
import { Contact, Insights, Partners, Solutions, Why } from './sections/Company'
import { DesignPick, Footer } from './sections/Chrome'
import Journey from './sections/Journey'
import Planner from './sections/Planner'
import { Boards, Converters, Platform } from './sections/Platform'
import { startFlow } from './v2/flow'

// Design 2: the same content and visuals as Design 1, in a different frame: one fixed
// background that travels from a globe into a fibre bundle as you scroll, a progress rail,
// glass panels and a glowing type style. Dark or light, with a photo or a drawn globe.

const NAV = [
  ['journey', 'How it works'],
  ['platform', 'UTP series'],
  ['planner', 'Capacity'],
  ['solutions', 'Solutions'],
  ['contact', 'Contact'],
] as const

// Section labels on the rail.
const RAIL: [string, string][] = [
  ['top', 'Light'],
  ['promise', 'Promise'],
  ['journey', 'Journey'],
  ['platform', 'UTP'],
  ['boards', 'Boards'],
  ['planner', 'Capacity'],
  ['converters', 'Converters'],
  ['solutions', 'Solutions'],
  ['why', 'Why'],
  ['partners', 'Partners'],
  ['insights', 'News'],
  ['contact', 'Connect'],
]

// Look (dark or light) and globe (photo or drawn) are set before the first paint by the
// script in v2/index.html, from ?look= / ?globe= or the saved choice.
type Look = 'dark' | 'light'
type Globe = 'photo' | 'drawn'
const html = document.documentElement
function useSetting<T extends string>(key: 'look' | 'globe', storage: string, fallback: T) {
  const [v, setV] = useState<T>(() => (html.dataset[key] as T) || fallback)
  const set = (next: T) => {
    html.dataset[key] = next
    if (key === 'look') html.dataset.theme = next === 'light' ? 'screens' : 'dark'
    if (new URLSearchParams(location.search).get('embed') !== '1')
      try {
        localStorage.setItem(storage, next)
      } catch {
        // Private mode: the choice lasts for this page only.
      }
    const u = new URL(location.href)
    u.searchParams.set(key, next)
    history.replaceState(history.state, '', u)
    setV(next)
  }
  return [v, set] as const
}

function Flow({ look, globe }: { look: Look; globe: Globe }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => startFlow(ref.current!, reduced, { light: look === 'light', photo: globe === 'photo' }), [reduced, look, globe])
  return (
    <>
      {globe === 'photo' && (
        <div className="globe-photo" aria-hidden="true">
          <img src={img('globe-photo')} srcSet={`${img('globe-photo-960')} 960w, ${img('globe-photo')} 1920w, ${img('globe-photo-3840')} 3840w`} sizes="100vw" alt="" />
        </div>
      )}
      <canvas ref={ref} id="flow" aria-hidden="true" />
      {/* Past the hero, a veil between the moving light and the content keeps text readable. */}
      <div className="v2-veil" aria-hidden="true" />
    </>
  )
}

// The progress rail: a glowing line that fills as you scroll, one node per section.
function Rail() {
  const [prog, setProg] = useState(0)
  const [marks, setMarks] = useState<{ id: string; label: string; at: number }[]>([])
  useEffect(() => {
    let raf = 0
    const place = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight)
      setMarks(
        RAIL.flatMap(([id, label]) => {
          const el = document.getElementById(id)
          if (!el) return []
          const top = el.getBoundingClientRect().top + scrollY
          return [{ id, label, at: Math.min(1, Math.max(0, (top + el.offsetHeight * 0.3 - innerHeight * 0.4) / max)) }]
        }),
      )
    }
    const read = () => {
      raf = 0
      setProg(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight))
    }
    const on = () => void (raf ||= requestAnimationFrame(read))
    place()
    read()
    const t = setTimeout(place, 800)
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', place)
    addEventListener('load', place)
    return () => {
      clearTimeout(t)
      removeEventListener('scroll', on)
      removeEventListener('resize', place)
      removeEventListener('load', place)
    }
  }, [])
  const active = marks.reduce((a, m, i) => (m.at <= prog + 0.02 ? i : a), 0)
  return (
    <nav className="rail" aria-label="Sections">
      <i className="rail-fill" style={{ height: `${prog * 100}%` }} />
      <i className="rail-head" style={{ top: `${prog * 100}%` }} />
      {marks.map((m, i) => (
        <a key={m.id} href={`#${m.id}`} aria-label={m.label} className={i === active ? 'rail-node is-on' : 'rail-node'} style={{ top: `${m.at * 100}%` }} aria-current={i === active ? 'true' : undefined}>
          <span>{m.label}</span>
        </a>
      ))}
    </nav>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  // Past the top, the header gets a solid bar so the menu stays readable over the content.
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(scrollY > 24)
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return (
    <header className={scrolled ? 'v2-head is-scrolled' : 'v2-head'}>
      <a className="brand" href={`${BASE}v2/`}>
        <img src={img('logo-mark')} alt="" width="30" height="30" />
        <img className="brand-word" src={img('logo-word')} alt="OptikWave" width="112" height="15" />
      </a>
      <nav id="v2-nav" className={open ? 'v2-nav is-open' : 'v2-nav'} aria-label="Main">
        {NAV.map(([id, text]) => (
          <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
            {text}
          </a>
        ))}
        <a href={`${BASE}datasheet/`}>Datasheets</a>
      </nav>
      <div className="v2-end">
        <DesignPick current={2} />
        <a className="v2-btn" href="#contact">
          Talk to sales
        </a>
        <button className="nav-toggle" aria-expanded={open} aria-controls="v2-nav" onClick={() => setOpen(!open)}>
          <span className="sr-only">Menu</span>
          <span aria-hidden="true" className="burger" />
        </button>
      </div>
    </header>
  )
}

function Hero() {
  const [a, b, c] = company.headline
  return (
    <section id="top" className="v2-hero">
      <div className="wrap">
        <p className="v2-eyebrow">Powering global connectivity with light</p>
        <h1>
          {a} <em>{b}</em> {c}
        </h1>
        <p className="v2-lead">{company.lead}</p>
        <p className="v2-cta">
          <a className="v2-btn is-solid" href="#journey">
            Follow the light
          </a>
          <a className="v2-btn" href={`${BASE}datasheet/`}>
            Datasheets
          </a>
        </p>
        <p className="v2-hint" aria-hidden="true">
          Scroll to travel the fibre
        </p>
      </div>
    </section>
  )
}

// "Not a parts broker": the site's own promise, with the three proof points.
function Promise() {
  return (
    <section id="promise" className="section v2-promise">
      <div className="wrap">
        <p className="eyebrow">Our promise</p>
        <h2 className="h2">Not a parts broker</h2>
        <p className="lead">{notABroker[0]}</p>
        <p className="lead">{notABroker[1]}</p>
        <ul className="v2-proof">
          {proofPoints.map((p) => (
            <li key={p.value} className="v2-glass reveal">
              <strong>{p.value}</strong>
              <span>{p.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function DesignSwitch({ look, setLook, globe, setGlobe }: { look: Look; setLook: (l: Look) => void; globe: Globe; setGlobe: (g: Globe) => void }) {
  // On phones the choices fold into one button, so they never cover the content.
  const [open, setOpen] = useState(false)
  return (
    <div className={open ? 'design-switch is-open' : 'design-switch'}>
      <button className="ds-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        Options
      </button>
      <div className="ds-group" role="radiogroup" aria-label="Background">
        {(['dark', 'light'] as const).map((l) => (
          <button key={l} role="radio" aria-checked={look === l} onClick={() => setLook(l)}>
            {l === 'dark' ? 'Dark' : 'Light'}
          </button>
        ))}
      </div>
      <div className="ds-group" role="radiogroup" aria-label="Hero globe">
        {(['photo', 'drawn'] as const).map((g) => (
          <button key={g} role="radio" aria-checked={globe === g} onClick={() => setGlobe(g)}>
            {g === 'photo' ? 'Photo globe' : 'Drawn globe'}
          </button>
        ))}
      </div>
    </div>
  )
}

function App() {
  useRevealAll()
  useHashScroll()
  const [look, setLook] = useSetting<Look>('look', 'ow-v2-look', 'dark')
  const [globe, setGlobe] = useSetting<Globe>('globe', 'ow-v2-globe', 'photo')
  return (
    <>
      <Flow look={look} globe={globe} />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header />
      <Rail />
      <main id="main">
        <Hero />
        <Promise />
        <Journey />
        <Platform />
        <Boards />
        <Planner />
        <Converters />
        <Solutions />
        <Why />
        <Partners />
        <Insights />
        <Contact />
      </main>
      <Footer />
      <DesignSwitch look={look} setLook={setLook} globe={globe} setGlobe={setGlobe} />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
