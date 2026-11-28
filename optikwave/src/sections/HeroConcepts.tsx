import { useEffect, useState } from 'react'
import LiveCanvas from '../components/LiveCanvas'
import { useReducedMotion } from '../hooks'
import { CONCEPT_SECONDS, CONCEPTS } from '../herolab/concepts'

// The hero screen plays the three concepts in turn. A tab picks one; Pause stops the turn.
// `pinned` (from ?hero=1|2|3) starts on one concept and does not turn.
export default function HeroConcepts({ pinned, active, onOriginal }: { pinned: number | null; active: boolean; onOriginal: () => void }) {
  const reduced = useReducedMotion()
  const [i, setI] = useState(pinned ?? 0)
  const [paused, setPaused] = useState(pinned !== null)
  const turning = !paused && !reduced && active

  useEffect(() => {
    if (!turning) return
    const id = setTimeout(() => setI((n) => (n + 1) % CONCEPTS.length), CONCEPT_SECONDS * 1000)
    return () => clearTimeout(id)
  }, [turning, i])

  const pick = (n: number) => {
    setI(n)
    setPaused(true)
    const u = new URL(location.href)
    u.searchParams.set('hero', String(n + 1))
    history.replaceState(history.state, '', u)
  }
  const c = CONCEPTS[i]
  return (
    <>
      <div className="hero-screen screen" aria-hidden="true">
        <LiveCanvas key={c.id} make={c.make} label={c.title} className="concept-canvas" running={active} stillAt={2.2} />
      </div>
      <div className="hero-concepts screen" role="group" aria-label="Hero concepts">
        <div className="concept-tabs">
          {CONCEPTS.map((x, n) => (
            <button key={x.id} aria-pressed={n === i} onClick={() => pick(n)} title={x.line}>
              <span className="concept-no">{x.no}</span>
              <span className="concept-name">{x.short}</span>
              {n === i && turning && <i className="concept-progress" style={{ animationDuration: `${CONCEPT_SECONDS}s` }} />}
            </button>
          ))}
        </div>
        <div className="concept-actions">
          {!reduced && (
            <button onClick={() => setPaused(!paused)} aria-pressed={paused}>
              {paused ? 'Play' : 'Pause'}
            </button>
          )}
          <button onClick={onOriginal}>Original 3D</button>
        </div>
        <p className="concept-caption" aria-live="polite">
          {c.no} · {c.title}: {c.line}
        </p>
      </div>
    </>
  )
}
