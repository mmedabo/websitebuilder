import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import LinkDiagram from '../components/LinkDiagram'
import { img, journey } from '../content'
import { useInView, useReducedMotion, webglSupported } from '../hooks'
import { useTheme } from '../theme'
import { CHANNELS } from '../channels'

const JourneyScene = lazy(() => import('../scenes/JourneyScene'))
const WEAK = 5

export default function Journey() {
  const [gl] = useState(webglSupported)
  const reduced = useReducedMotion()
  const [stage, setStage] = useState(-1)
  const [cut, setCut] = useState(false)
  const [weak, setWeak] = useState(false)
  const [ref, inView] = useInView<HTMLElement>('200px')
  const ink = useTheme() === 'ink'
  const steps = useRef<(HTMLLIElement | null)[]>([])

  // The step in the middle of the screen drives the scene.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setStage(Number((e.target as HTMLElement).dataset.stage))
      },
      // On phones the scene sticks over the top half, so read the step in the lower half.
      { rootMargin: matchMedia('(max-width: 900px)').matches ? '-65% 0px -25% 0px' : '-45% 0px -45% 0px' },
    )
    steps.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  const title = 'A DWDM link: client, transponder, MUX, booster, fibre span with protection, ROADM, channel monitor, pre-amplifier, DEMUX, client.'
  return (
    <section id="journey" className="section journey" ref={ref}>
      <div className="wrap">
        <p className="eyebrow">How it works</p>
        <h2 className="h2">Follow one wavelength from rack to rack</h2>
        <p className="lead">
          Scroll through a DWDM link. Each stop shows what happens to the light, and which OptikWave part does the job.
        </p>
      </div>
      <div className="wrap journey-grid">
        <div className="journey-stage screen">
          {gl && !reduced ? (
            <Suspense fallback={<LinkDiagram stage={stage} cut={cut} title={title} />}>
              <JourneyScene key={ink ? 'ink' : 'glow'} state={{ stage, cut, weak: weak ? WEAK : null }} active={inView} ink={ink} />
            </Suspense>
          ) : (
            <LinkDiagram stage={stage} cut={cut} title={title} />
          )}
          <ol className="journey-dots" aria-hidden="true">
            {journey.map((s, i) => (
              <li key={s.id} className={i === stage ? 'is-on' : ''} />
            ))}
          </ol>
        </div>
        <ol className="journey-steps">
          {journey.map((s, i) => (
            <li
              key={s.id}
              id={`step-${s.id}`}
              data-stage={i}
              ref={(el) => void (steps.current[i] = el)}
              className={`step ${i === stage ? 'is-active' : ''}`}
            >
              <span className="step-no">{s.step}</span>
              <h3 className="h3">{s.title}</h3>
              <p>{s.what}</p>
              {s.stat && (
                <p className="step-stat">
                  <strong>{s.stat.value}</strong> {s.stat.label}
                </p>
              )}
              <ul className="parts">
                {s.boards.map((b) => (
                  <li key={b.name}>
                    {b.img ? <img src={img(b.img)} alt="" width="56" height="56" loading="lazy" /> : <span className="part-dot" aria-hidden="true" />}
                    <span>
                      <strong>{b.name}</strong>
                      {b.note}
                    </span>
                  </li>
                ))}
              </ul>
              {s.id === 'span' && (
                <div className="demo">
                  <button className="btn btn-small" aria-pressed={cut} onClick={() => setCut(!cut)}>
                    {cut ? 'Repair the fibre' : 'Cut the working fibre'}
                  </button>
                  <p className="demo-status" aria-live="polite">
                    {cut ? 'The working fibre is cut. OLP moved the traffic to the standby fibre.' : 'Traffic runs on the working fibre.'}
                  </p>
                </div>
              )}
              {s.id === 'monitor' && (
                <div className="demo">
                  <button className="btn btn-small" aria-pressed={weak} onClick={() => setWeak(!weak)}>
                    {weak ? 'Restore the channel' : 'Show a weak channel'}
                  </button>
                  <Spectrum weak={weak ? WEAK : null} />
                  <p className="demo-status" aria-live="polite">
                    {weak ? `Channel ${WEAK + 1} is low. The OCM reports it, so the NMS sees it first.` : 'All eight channels are at the same level.'}
                  </p>
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>
      <p className="wrap fine">Each wavelength (λ) is drawn in its own colour. Real DWDM channels sit in the infrared C-band, 191.3–196.1 THz on the UTP series.</p>
    </section>
  )
}

// Flat OCM readout next to the step text. Illustration, not measured data.
function Spectrum({ weak }: { weak: number | null }) {
  return (
    <svg className="spectrum" viewBox="0 0 240 80" role="img" aria-label="Channel power, one bar per channel (illustration)">
      <line x1="0" y1="72" x2="240" y2="72" stroke="currentColor" opacity="0.3" />
      {CHANNELS.map((c, i) => {
        const h = weak === i ? 18 : 56
        return <rect key={c} x={12 + i * 28} y={72 - h} width="16" height={h} rx="2" style={{ fill: `var(--ch${i})` }} className="spectrum-bar" />
      })}
      <text x="0" y="10" className="ld-note">
        Power per channel
      </text>
    </svg>
  )
}
