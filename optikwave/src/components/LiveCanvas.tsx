import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks'
import type { Draw, Pointer } from '../herolab/samples'

// A canvas that runs one sketch. It animates only while on screen and while `running`;
// with reduced motion it shows one still frame at `stillAt` seconds.
export default function LiveCanvas({
  make,
  label,
  className,
  running = true,
  stillAt = 2.2,
}: {
  make: () => Draw
  label: string
  className?: string
  running?: boolean
  stillAt?: number
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const reduced = useReducedMotion()
  useEffect(() => {
    const cv = ref.current!
    const c = cv.getContext('2d')!
    const draw = make()
    const p: Pointer = { x: 0.5, y: 0.5, active: false }
    let w = 0
    let h = 0
    let raf = 0
    let on = true
    // Time stops while paused, so a sketch resumes where it was.
    let t = 0
    let last = performance.now()
    const still = reduced || !running
    const size = () => {
      const r = cv.getBoundingClientRect()
      const dpr = Math.min(devicePixelRatio || 1, 2)
      w = r.width
      h = r.height
      cv.width = Math.max(1, Math.round(w * dpr))
      cv.height = Math.max(1, Math.round(h * dpr))
      c.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const frame = () => {
      const now = performance.now()
      if (!still) t += Math.min((now - last) / 1000, 0.1)
      last = now
      draw(c, w, h, reduced ? stillAt : t, p)
      if (!still && on) raf = requestAnimationFrame(frame)
    }
    size()
    const ro = new ResizeObserver(() => {
      size()
      if (still) frame()
    })
    ro.observe(cv)
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting
      cancelAnimationFrame(raf)
      last = performance.now()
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
  }, [make, reduced, running, stillAt])
  return <canvas ref={ref} className={className} role="img" aria-label={label} />
}
