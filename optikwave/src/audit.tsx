import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts'
import './styles.css'
import { contentNeeds, findings, strengths } from './audit-data'
import ThemeSwitch from './components/ThemeSwitch'
import { BASE, img } from './content'

const LEVELS = ['Fix first', 'Fix soon', 'Polish'] as const

function Audit() {
  return (
    <>
      <header className="doc-head wrap">
        <a className="brand" href={BASE}>
          <img src={img('logo-mark')} alt="" width="30" height="30" />
          <img className="brand-word" src={img('logo-word')} alt="OptikWave concept home" width="112" height="15" />
        </a>
        <a className="btn btn-small btn-ghost" href={`${BASE}present/`}>
          Presentation
        </a>
      </header>
      <main className="wrap doc">
        <p className="eyebrow">Review of the current site</p>
        <h1 className="h2">What a visitor sees on optikwave.com today</h1>
        <p className="lead">
          We read every page of optikwave.com in November 2026. This list names what a buyer or engineer sees, why it matters, and how the concept handles
          it. Most items are content fixes the team can make on the current site today.
        </p>
        <section className="doc-block">
          <h2 className="h3">What already works</h2>
          <ul className="ticks">
            {strengths.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
        {LEVELS.map((level) => (
          <section key={level} className="doc-block">
            <h2 className="h3">
              {level} <span className="count">{findings.filter((f) => f.level === level).length}</span>
            </h2>
            <ol className="findings">
              {findings
                .filter((f) => f.level === level)
                .map((f) => (
                  <li key={f.page + f.seen} className="finding">
                    <p className="chips">
                      <span>{f.area}</span>
                      <a href={f.url}>{f.page}</a>
                    </p>
                    <dl>
                      <dt>What we saw</dt>
                      <dd>{f.seen}</dd>
                      <dt>Why it matters</dt>
                      <dd>{f.impact}</dd>
                      <dt>In the concept</dt>
                      <dd>{f.concept}</dd>
                    </dl>
                  </li>
                ))}
            </ol>
          </section>
        ))}
        <section className="doc-block">
          <h2 className="h3">What we need from OptikWave</h2>
          <ul className="ticks">
            {contentNeeds.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
        <p className="fine">Design concept for discussion. Copies of the reviewed pages are kept with the concept source.</p>
      </main>
      <ThemeSwitch />
    </>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Audit />
  </StrictMode>,
)
