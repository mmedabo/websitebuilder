import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './fonts'
import './styles.css'
import ThemeSwitch from './components/ThemeSwitch'
import { BASE, img } from './content'
import { useReducedMotion } from './hooks'
import { CONCEPTS } from './herolab/concepts'
import { SAMPLES, type Pointer, type Sample } from './herolab/samples'
import LiveCanvas from './components/LiveCanvas'

// One live canvas. It runs only while on screen; with reduced motion it shows one still frame.
function Live({ sample, big = false }: { sample: Sample; big?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const cv = ref.current!
    const c = cv.getContext('2d')!
    const draw = sample.make()
    const p: Pointer = { x: 0.5, y: 0.5, active: false }
    let w = 0
    let h = 0
    let raf = 0
    let on = true
    const t0 = performance.now()
    const size = () => {
      const r = cv.getBoundingClientRect()
      const dpr = Math.min(devicePixelRatio || 1, 2)
      w = r.width
      h = r.height
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const frame = () => {
      draw(c, w, h, reduced ? 2.2 : (performance.now() - t0) / 1000, p)
      if (!reduced && on) raf = requestAnimationFrame(frame)
    }
    size()
    const ro = new ResizeObserver(() => {
      size()
      if (reduced) frame()
    })
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting
      cancelAnimationFrame(raf)
      if (on) frame()
    })
    io.observe(cv)
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect()
      p.x = (e.clientX - r.left) / r.width
      p.y = (e.clientY - r.top) / r.height
      p.active = true
    }
    const leave = () => void (p.active = false)
    cv.addEventListener('pointermove', move)
    cv.addEventListener('pointerleave', leave)
    frame()
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      cv.removeEventListener('pointermove', move)
      cv.removeEventListener('pointerleave', leave)
    }
  }, [sample, reduced])
  return <canvas ref={ref} className={big ? 'lab-canvas is-big' : 'lab-canvas'} role="img" aria-label={`${sample.title}: ${sample.line}`} />
}

function Lab() {
  const [open, setOpen] = useState<Sample | null>(null)
  const dlg = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open) dlg.current?.showModal()
    else dlg.current?.close()
  }, [open])
  return (
    <div className="ds-page">
      <header className="ds-bar wrap">
        <a className="brand" href={BASE}>
          <img src={img('logo-mark')} alt="" width="30" height="30" />
          <img className="brand-word" src={img('logo-word')} alt="OptikWave concept home" width="112" height="15" />
        </a>
        <span className="concept-tag">Concept</span>
      </header>
      <main className="wrap lab">
        <p className="label">Hero ideas</p>
        <h1 className="h2">Ten ideas for the hero, side by side</h1>
        <p className="lead">
          Each tile is a small live sketch of one idea. The final hero would combine the chosen ones in one 3D scene. Tiles marked “In the recommended
          mix” make up the proposal “From photon to petabit”.
        </p>
        <h2 className="h3 lab-sub">Three concepts</h2>
        <p className="lab-line">The ten ideas grouped into three stories. On the home page they take turns in the hero.</p>
        <ol className="concept-grid">
          {CONCEPTS.map((c) => (
            <li key={c.id} id={`concept-${c.id}`} className="lab-tile">
              <LiveCanvas make={c.make} label={`${c.title}: ${c.line}`} className="lab-canvas" />
              <div className="lab-cap">
                <p className="lab-title">
                  <span className="lab-no">{c.no}</span>
                  {c.title}
                </p>
                <p className="lab-line">{c.line}</p>
                <p className="chips">
                  <span>Ideas {c.ideas.map((n) => String(n).padStart(2, '0')).join(' + ')}</span>
                </p>
                <a className="btn btn-ghost btn-small" href={`${BASE}?hero=${c.no}`}>
                  See it in the hero
                </a>
              </div>
            </li>
          ))}
        </ol>
        <h2 className="h3 lab-sub">The ten ideas</h2>
        <ol className="lab-grid">
          {SAMPLES.map((s, i) => (
            <li key={s.id} id={`idea-${s.id}`} className="lab-tile">
              <Live sample={s} />
              <div className="lab-cap">
                <p className="lab-title">
                  <span className="lab-no">{String(i + 1).padStart(2, '0')}</span>
                  {s.title}
                </p>
                <p className="lab-line">{s.line}</p>
                <p className="chips">
                  {s.mix && <span className="chip-mix">In the recommended mix</span>}
                  {s.hint && <span>{s.hint}</span>}
                </p>
                <button className="btn btn-ghost btn-small" onClick={() => setOpen(s)}>
                  View large
                </button>
              </div>
            </li>
          ))}
        </ol>
        <p className="lab-more">
          <a className="btn btn-small" href={`${BASE}scroll-stories/`}>
            See the scroll stories
          </a>
        </p>
        <p className="fine">Sketches in Canvas 2D, to compare ideas. The real hero would be built in three.js like the current one.</p>
      </main>
      <ThemeSwitch />
      <dialog ref={dlg} className="lab-dialog" aria-label={open?.title} onClose={() => setOpen(null)}>
        {open && (
          <>
            <div className="lab-dialog-bar">
              <p className="lab-title">{open.title}</p>
              <button className="btn btn-small" onClick={() => setOpen(null)}>
                Close
              </button>
            </div>
            <Live sample={open} big />
            <p className="lab-line">{open.line}</p>
          </>
        )}
      </dialog>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Lab />
  </StrictMode>,
)
