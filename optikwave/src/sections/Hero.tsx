import { lazy, Suspense, useState } from 'react'
import { company, proofPoints } from '../content'
import { useInView, useReducedMotion, webglSupported } from '../hooks'
import { useTheme } from '../theme'
import HeroConcepts from './HeroConcepts'

const HeroScene = lazy(() => import('../scenes/HeroScene'))

export default function Hero() {
  const [gl] = useState(webglSupported)
  const reduced = useReducedMotion()
  const [ref, inView] = useInView<HTMLElement>()
  const theme = useTheme()
  // ?hero=1|2|3 pins a concept, ?hero=3d shows the original 3D hero; no value turns through the concepts.
  const [mode, setMode] = useState(() => new URLSearchParams(location.search).get('hero'))
  const setHero = (m: string | null) => {
    setMode(m)
    const u = new URL(location.href)
    if (m) u.searchParams.set('hero', m)
    else u.searchParams.delete('hero')
    history.replaceState(history.state, '', u)
  }
  const original = mode === '3d'
  const pinned = ['1', '2', '3'].includes(mode ?? '') ? Number(mode) - 1 : null
  return (
    <section id="top" className={original ? 'hero' : 'hero has-concepts'} ref={ref}>
      <div className="hero-bg" aria-hidden="true" />
      {original ? (
        // The screen frame is there in every case (options A and C show it); the 3D scene needs WebGL.
        <div className="hero-screen screen" aria-hidden="true">
          {gl && (
            <Suspense fallback={null}>
              <HeroScene key={theme === 'ink' ? 'ink' : 'glow'} active={inView} animate={!reduced} ink={theme === 'ink'} />
            </Suspense>
          )}
        </div>
      ) : (
        <HeroConcepts pinned={pinned} active={inView} onOriginal={() => setHero('3d')} />
      )}
      {original && (
        <button className="btn btn-small btn-ghost hero-back" onClick={() => setHero(null)}>
          Show the three concepts
        </button>
      )}
      <div className="wrap hero-inner">
        <p className="eyebrow">Singapore · open optical transport</p>
        <h1 className="hero-title">
          {company.headline.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h1>
        <p className="lead hero-lead">{company.lead}</p>
        <div className="hero-actions">
          <a className="btn" href="#journey">
            Follow the light
          </a>
          <a className="btn btn-ghost" href="#platform">
            Explore the UTP series
          </a>
        </div>
      </div>
      <ul className="wrap proof">
        {proofPoints.map((p) => (
          <li key={p.value}>
            <strong>{p.value}</strong>
            <span>{p.label}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
