import { StrictMode, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts'
import './styles.css'
import ThemeSwitch from './components/ThemeSwitch'
import { BASE, img } from './content'

// Live previews of the four options for the scroll stories. Each preview is the real site
// with ?embed=1, scaled down; you can scroll inside it.
function Preview({ src, title }: { src: string; title: string }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current!
    const ro = new ResizeObserver(() => el.style.setProperty('--scale', String(el.clientWidth / 1440)))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const [path, hash] = src.split('#')
  const url = `${BASE}${path}${path.includes('?') ? '&' : '?'}embed=1${hash ? '#' + hash : ''}`
  return (
    <div className="proto-frame" ref={box}>
      <iframe src={url} title={title} />
    </div>
  )
}

const OPTIONS = [
  {
    no: 1,
    title: 'All three stories in the home page',
    text: 'Strip the fibre right after the hero; Build the node and Five chassis inside the UTP series section.',
    frames: [{ src: '?stories=all#strip-the-fibre', label: 'Home page with the stories' }],
    open: '?stories=all#strip-the-fibre',
  },
  {
    no: 2,
    title: 'Story 3 in the home page (now the standard)',
    text: 'Five chassis is the UTP series section of the home page: the rack grows from 1U to 5U as you scroll.',
    frames: [{ src: '#five-chassis', label: 'Home page with Five chassis' }],
    open: '#five-chassis',
  },
  {
    no: 3,
    title: 'Three more stories',
    text: 'Copper to fibre (MC-C101), Many wavelengths one fibre, and Fill the band (the capacity planner as a story).',
    frames: [{ src: 'scroll-stories/#copper-to-fibre', label: 'Stories 4 to 6' }],
    open: 'scroll-stories/#more-stories',
  },
  {
    no: 4,
    title: 'Three site versions',
    text: 'The same site three ways: the current dark site, light with dark screens, and light led by the stories.',
    frames: [
      { src: '?theme=dark', label: 'Dark' },
      { src: '?theme=screens', label: 'Light' },
      { src: '?theme=screens&stories=all#strip-the-fibre', label: 'Story-led' },
    ],
    open: '?theme=screens&stories=all',
  },
]

function Page() {
  return (
    <div className="ds-page">
      <header className="ds-bar wrap">
        <a className="brand" href={BASE}>
          <img src={img('logo-mark')} alt="" width="30" height="30" />
          <img className="brand-word" src={img('logo-word')} alt="OptikWave concept home" width="112" height="15" />
        </a>
        <nav aria-label="Concept pages">
          <a href={`${BASE}scroll-stories/`}>Scroll stories</a>
          <a href={`${BASE}photon-flow/`}>Photon flow</a>
          <span className="concept-tag">Concept</span>
        </nav>
      </header>
      <main className="wrap proto">
        <p className="label">Prototypes</p>
        <h1 className="h2">Four ways to use the scroll stories</h1>
        <p className="lead">Each preview is the live site, scaled down. Scroll inside a preview to play it, or open it full screen.</p>
        <ol className="proto-list">
          {OPTIONS.map((o) => (
            <li key={o.no} className="proto-card" id={`option-${o.no}`}>
              <div className="proto-head">
                <p className="lab-title">
                  <span className="lab-no">{o.no}</span>
                  {o.title}
                </p>
                <p className="lab-line">{o.text}</p>
                <a className="btn btn-small" href={`${BASE}${o.open}`}>
                  Open full screen
                </a>
              </div>
              <div className={o.frames.length > 1 ? 'proto-frames is-three' : 'proto-frames'}>
                {o.frames.map((f) => (
                  <figure key={f.src}>
                    <Preview src={f.src} title={`${o.title}: ${f.label}`} />
                    {o.frames.length > 1 && <figcaption>{f.label}</figcaption>}
                  </figure>
                ))}
              </div>
            </li>
          ))}
        </ol>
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
