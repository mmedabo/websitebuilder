import Backdrop from '../components/Backdrop'
import { useState } from 'react'
import { BAND_GHZ, formatCapacity, muxes, plan, rates } from '../content'
import { CHANNELS } from '../channels'

export default function Planner() {
  const [rate, setRate] = useState<string>('400')
  const [mux, setMux] = useState<number>(96)
  const p = plan(rate, mux)
  const slots = Math.floor(BAND_GHZ / 50) // draw the band in 50 GHz slots
  const per = p.rate.gridGHz / 50
  return (
    <section id="planner" className="section planner">
      <Backdrop kind="spectrum" />
      <div className="wrap planner-grid">
        <div>
          <p className="eyebrow">Capacity planner</p>
          <h2 className="h2">How much can one fibre carry?</h2>
          <p className="lead">Pick a line rate and a MUX. The planner fills the 191.3–196.1 THz band.</p>
          <fieldset className="seg">
            <legend>Line rate per wavelength</legend>
            {rates.map((r) => (
              <label key={r.id}>
                <input type="radio" name="rate" value={r.id} checked={rate === r.id} onChange={() => setRate(r.id)} />
                <span>
                  {r.label}
                  <small>{r.gridGHz} GHz grid</small>
                </span>
              </label>
            ))}
          </fieldset>
          <fieldset className="seg">
            <legend>MUX / DEMUX</legend>
            {muxes.map((m) => (
              <label key={m}>
                <input type="radio" name="mux" value={m} checked={mux === m} onChange={() => setMux(m)} />
                <span>OMD{m}</span>
              </label>
            ))}
          </fieldset>
        </div>
        <div className="planner-out" aria-live="polite">
          <p className="sum">
            <span>
              <strong>{p.channels}</strong> channels
            </span>
            <span aria-hidden="true">×</span>
            <span>
              <strong>{p.rate.label}</strong> each
            </span>
          </p>
          <p className="total">
            <strong data-testid="capacity">{formatCapacity(p.totalGbps)}</strong> per fibre, each direction
          </p>
          <div className="band" aria-hidden="true">
            {Array.from({ length: slots }, (_, i) => {
              const ch = Math.floor(i / per)
              const used = i % per === 0 && ch < p.channels
              const inUse = ch < p.channels
              return <i key={i} className={inUse ? 'on' : ''} style={inUse ? { background: `var(--ch${ch % CHANNELS.length})`, opacity: used ? 1 : 0.55 } : undefined} />
            })}
          </div>
          <p className="band-axis" aria-hidden="true">
            <span>191.3 THz</span>
            <span>196.1 THz</span>
          </p>
          <p className="limit">
            {p.limitedBy === 'mux'
              ? `Limited by the MUX: OMD${mux} has ${mux} channel ports.`
              : `Limited by the band: at ${p.rate.gridGHz} GHz spacing, 4.8 THz holds ${p.fit} channels.`}{' '}
            Boards: {p.rate.board}.
          </p>
          <p className="fine">
            Theoretical maximum from the brochure figures. A real design depends on distance, amplifiers and fibre type. Ask OptikWave engineering for a link
            design.
          </p>
          <a className="btn btn-small" href={`mailto:sales@optikwave.com?subject=${encodeURIComponent(`Link design: ${p.channels} × ${p.rate.label}, OMD${mux}`)}`}>
            Ask for this link design
          </a>
        </div>
      </div>
    </section>
  )
}
