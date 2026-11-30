import { StoryNode, StoryRack } from '../stories/parts'
import type { StoriesMode } from '../stories/mode'
import Backdrop from '../components/Backdrop'
import { useState } from 'react'
import { BASE, boards, converterCommon, converters, img, lines, utpFeatures, utpServices, type Board } from '../content'

// The chassis appear as the Five chassis scroll story: the rack grows from 1U to 5U.
// `stories` = 'all' (from ?stories=all) adds Build the node above it.
export function Platform({ stories = null }: { stories?: StoriesMode }) {
  return (
    <section id="platform" className="section platform">
      <Backdrop kind="fibres" />
      <div className="wrap">
        <p className="eyebrow">Universal Transport Platform</p>
        <h2 className="h2">UTP series: optical and electrical boards in one chassis</h2>
        <p className="lead">UTP1800 for coherent transport up to 800G. UTP1200 for access, aggregation, protection and amplification.</p>
        <ul className="features">
          {utpFeatures.map((f) => (
            <li key={f.title}>
              <strong>{f.title}</strong>
              <span>{f.text}</span>
            </li>
          ))}
        </ul>
        {stories === 'all' && <StoryNode />}

        <StoryRack />

        <div className="services-table">
          <h3 className="h3">Client services on one platform</h3>
          <table>
            <tbody>
              {utpServices.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

const LAYERS = ['All', 'Coherent', 'Optical layer'] as const

export function Boards() {
  const [layer, setLayer] = useState<(typeof LAYERS)[number]>('All')
  const list = boards.filter((b) => layer === 'All' || b.layer === layer)
  return (
    <section id="boards" className="section boards">
      <Backdrop kind="constellation" />
      <div className="wrap">
        <p className="eyebrow">Service boards</p>
        <h2 className="h2">Pick the boards, build the node</h2>
        <div className="filter" role="group" aria-label="Board type">
          {LAYERS.map((l) => (
            <button key={l} aria-pressed={layer === l} onClick={() => setLayer(l)}>
              {l}
              <span className="count">{l === 'All' ? boards.length : boards.filter((b) => b.layer === l).length}</span>
            </button>
          ))}
        </div>
        <ul className="board-grid" aria-live="polite">
          {list.map((b) => (
            <BoardCard key={b.name} b={b} />
          ))}
        </ul>
        <p className="fine">Board list from the UTP brochure v1.3. Grid: ITU-T G.694.1.</p>
        <a className="btn btn-ghost btn-small" href={`${BASE}datasheet/boards/`}>
          Open the service boards datasheet
        </a>
      </div>
    </section>
  )
}

function BoardCard({ b }: { b: Board }) {
  return (
    <li className="board">
      <div className="plate">{b.img ? <img src={img(b.img)} alt="" loading="lazy" /> : <span className="plate-name">{b.name}</span>}</div>
      <div className="board-body">
        <h3>{b.name}</h3>
        <p className="chips">
          <span>{b.layer}</span>
          {b.rate && <span>{b.rate}</span>}
          {b.grid && <span>{b.grid}</span>}
          {b.roadmap && <span className="chip-soon">{b.roadmap}</span>}
        </p>
        <p>{b.text}</p>
      </div>
    </li>
  )
}

export function Converters() {
  return (
    <section id="converters" className="section converters">
      <Backdrop kind="rays" />
      <div className="wrap">
        <p className="eyebrow">Media converters</p>
        <h2 className="h2">Copper to fibre, grey to colour</h2>
        <p className="lead">Small, fan-less units for the last mile and for extending fibre that is already in the ground.</p>
        <ul className="mc-grid">
          {converters.map((m) => (
            <li key={m.id} className="mc">
              <img src={img(m.id)} alt={`${m.name} media converter`} loading="lazy" width="900" height="900" />
              <h3>{m.name}</h3>
              <p className="mc-kind">{m.kind}</p>
              <p>{m.text}</p>
              <ul className="ticks">
                {m.specs.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              <a className="more" href={`${BASE}datasheet/${m.id}/`}>
                {m.name} datasheet
              </a>
            </li>
          ))}
        </ul>
        <p className="chips chips-wide">
          {converterCommon.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </p>
        <h3 className="h3 also">Also in the catalogue</h3>
        <ul className="lines">
          {lines.map((l) => (
            <li key={l.name}>
              <strong>{l.name}</strong>
              <span>{l.text}</span>
              <a href="#contact">Ask sales for current models</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
