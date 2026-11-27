import { lazy, Suspense, useState } from 'react'
import { company, proofPoints } from '../content'
import { useInView, useReducedMotion, webglSupported } from '../hooks'

const HeroScene = lazy(() => import('../scenes/HeroScene'))

export default function Hero() {
  const [gl] = useState(webglSupported)
  const reduced = useReducedMotion()
  const [ref, inView] = useInView<HTMLElement>()
  return (
    <section id="top" className="hero" ref={ref}>
      <div className="hero-bg" aria-hidden="true" />
      {gl && (
        <Suspense fallback={null}>
          <HeroScene active={inView} animate={!reduced} />
        </Suspense>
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
