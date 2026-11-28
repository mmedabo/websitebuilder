import { StrictMode, useCallback, useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts'
import './styles.css'
import { contentNeeds, findings } from './audit-data'
import LinkDiagram from './components/LinkDiagram'
import ThemeSwitch from './components/ThemeSwitch'
import { BASE, boards, chassis, company, formatCapacity, img, plan, proofPoints } from './content'
import { useReducedMotion } from './hooks'

type Slide = { kicker: string; title: string; body: ReactNode }

function Steps() {
  const reduced = useReducedMotion()
  const [stage, setStage] = useState(reduced ? -1 : 0)
  useEffect(() => {
    if (reduced) return
    const t = setInterval(() => setStage((s) => (s + 1) % 8), 1600)
    return () => clearInterval(t)
  }, [reduced])
  return <LinkDiagram stage={stage} cut={stage === 4} title="The DWDM link the concept walks through, one stage at a time." />
}

const top = findings.filter((f) => f.level === 'Fix first')
const big = plan('800', 96)

const slides: Slide[] = [
  {
    kicker: 'Website concept · November 2026',
    title: 'Show the light',
    body: (
      <>
        <p className="lead">A new optikwave.com that explains open optical transport by following one wavelength through a DWDM link.</p>
        <p className="muted">Prepared for the OptikWave CEO, CTO and sales team.</p>
        <img className="deck-render" src={img('utp-render-b')} alt="UTP chassis render" />
      </>
    ),
  },
  {
    kicker: 'Where we start',
    title: 'Strong content, held back by the site',
    body: (
      <>
        <p className="lead">The brochure and the solution pages are detailed. The website does not show them well yet.</p>
        <ul className="deck-list">
          {top.map((f) => (
            <li key={f.page}>
              <strong>{f.page}.</strong> {f.seen}
            </li>
          ))}
        </ul>
        <a href={`${BASE}audit/`}>Full review: {findings.length} findings, with the page for each</a>
      </>
    ),
  },
  {
    kicker: 'The idea',
    title: 'Follow one wavelength',
    body: (
      <>
        <p className="lead">
          The home page walks through a DWDM link in 3D: client, transponder, MUX, amplifier, fibre span, ROADM, monitor, receiver. Each stop names the OptikWave
          board that does the job.
        </p>
        <Steps />
        <p className="fine">
          Idea from the signal-flow walk-through in{' '}
          <a href="https://youtu.be/w0EwmlwxwpY">“DWDM Signal Flow in 3D”</a> by OpticsTrans on YouTube. The concept builds its own scene; it uses no footage.
        </p>
      </>
    ),
  },
  {
    kicker: 'For the CEO',
    title: 'A vendor, not a parts broker',
    body: (
      <>
        <p className="lead">The first screen says who OptikWave is in one line, then proves it.</p>
        <blockquote className="deck-quote">{company.headline.join(' ')}</blockquote>
        <ul className="deck-stats">
          {proofPoints.map((p) => (
            <li key={p.value}>
              <strong>{p.value}</strong>
              <span>{p.label}</span>
            </li>
          ))}
        </ul>
        <p className="muted">Singapore head office, 24/7 local support and regional inventory move from the About page to the home page.</p>
      </>
    ),
  },
  {
    kicker: 'For the CTO',
    title: 'Real specs, on the page',
    body: (
      <ul className="deck-cols">
        <li>
          <strong>{chassis.length} chassis</strong>
          <span>UTP1800 1U/2U and UTP1200 1U/2U/5U, with slots, size, power and environment from brochure v1.3.</span>
        </li>
        <li>
          <strong>{boards.length} boards</strong>
          <span>Coherent 200G to 800G and the optical layer: OMD, EDFA, ROADM, OLP, OCM, OTDR. Filter by type.</span>
        </li>
        <li>
          <strong>{formatCapacity(big.totalGbps)}</strong>
          <span>
            The capacity planner: {big.channels} × {big.rate.label} at {big.rate.gridGHz} GHz in 191.3–196.1 THz. Labelled as a theoretical maximum.
          </span>
        </li>
        <li>
          <strong>Built to load fast</strong>
          <span>The 3D scenes load after the text. Without WebGL, or with reduced motion, a flat diagram takes their place.</span>
        </li>
      </ul>
    ),
  },
  {
    kicker: 'Datasheets',
    title: 'One web datasheet per product',
    body: (
      <>
        <p className="lead">Today the Datasheet page has one 25 MB PowerPoint file. The concept has ten web datasheets that print to a short A4 PDF (two or three pages).</p>
        <ul className="deck-cols">
          <li>
            <strong>Same words as the source</strong>
            <span>Every label and value is copied from the brochure or the product page, and each sheet names its source.</span>
          </li>
          <li>
            <strong>Diagrams from the data</strong>
            <span>Slot map and airflow for each chassis, port paths for each converter, reach per optic, and where the product sits in the link.</span>
          </li>
          <li>
            <strong>Find, compare, search</strong>
            <span>A chassis finder, a side-by-side compare that marks differences, and a search across every spec.</span>
          </li>
          <li>
            <strong>Review notes</strong>
            <span>Yellow tags mark values to confirm, for example the “AP-MC G101” model code on the MC-X101 page.</span>
          </li>
        </ul>
        <a href={`${BASE}datasheet/`}>Open the datasheets</a>
      </>
    ),
  },
  {
    kicker: 'For sales',
    title: 'Every page ends in a conversation',
    body: (
      <ul className="deck-cols">
        <li>
          <strong>Planner to enquiry</strong>
          <span>“Ask for this link design” opens an email to sales with the channels, rate and MUX already in the subject.</span>
        </li>
        <li>
          <strong>Partner program</strong>
          <span>Apply, onboard, sell: the three steps and four benefits from the partners page, with one button to apply.</span>
        </li>
        <li>
          <strong>No dead ends</strong>
          <span>Empty categories become “Also in the catalogue” with a route to sales. No placeholder forms.</span>
        </li>
        <li>
          <strong>Solutions with parts</strong>
          <span>Each of the six solutions lists the OptikWave products it is built with.</span>
        </li>
      </ul>
    ),
  },
  {
    kicker: 'Before go-live',
    title: 'What we need from you',
    body: (
      <ul className="deck-list">
        {contentNeeds.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
    ),
  },
  {
    kicker: 'Next',
    title: 'See it working',
    body: (
      <>
        <p className="lead">Open the concept and scroll the journey. Cut the fibre in step 05. Try the planner.</p>
        <p className="deck-actions">
          <a className="btn" href={BASE}>
            Open the concept site
          </a>
          <a className="btn btn-ghost" href={`${BASE}audit/`}>
            Read the site review
          </a>
        </p>
        <p className="muted">
          {company.email} · {company.phone}
        </p>
      </>
    ),
  },
]

const fromHash = () => Math.min(Math.max(Number(location.hash.slice(1)) || 1, 1), slides.length) - 1

function Deck() {
  const [i, setI] = useState(fromHash)
  const go = useCallback((n: number) => {
    const k = Math.min(Math.max(n, 0), slides.length - 1)
    setI(k)
    history.replaceState(null, '', `#${k + 1}`)
  }, [])
  // A changed address (a link, or a typed #n) moves to that slide.
  useEffect(() => {
    const onHash = () => setI(fromHash())
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) go(i + 1)
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) go(i - 1)
      else if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(slides.length - 1)
      else return
      e.preventDefault()
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [i, go])
  const s = slides[i]
  return (
    <div className="deck">
      <header className="deck-head">
        <a className="brand" href={BASE}>
          <img src={img('logo-mark')} alt="" width="30" height="30" />
          <img className="brand-word" src={img('logo-word')} alt="OptikWave concept home" width="112" height="15" />
        </a>
        <ThemeSwitch inline />
        <span className="concept-tag">Concept</span>
      </header>
      <main className="slide" key={i} aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>
        <p className="eyebrow">{s.kicker}</p>
        <h1 className="deck-title">{s.title}</h1>
        <div className="slide-body">{s.body}</div>
      </main>
      <nav className="deck-nav" aria-label="Slides">
        <button className="btn btn-small btn-ghost" onClick={() => go(i - 1)} disabled={i === 0}>
          Previous
        </button>
        <span className="deck-count" aria-live="polite">
          {i + 1} / {slides.length}
        </span>
        <button className="btn btn-small" onClick={() => go(i + 1)} disabled={i === slides.length - 1}>
          Next
        </button>
      </nav>
      <div className="deck-progress" aria-hidden="true">
        <i style={{ width: `${((i + 1) / slides.length) * 100}%` }} />
      </div>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Deck />
  </StrictMode>,
)
