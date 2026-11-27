import type { Diagram, Sheet } from '../datasheets'

// Product diagrams drawn from the data, so they change when the data changes.
export default function SheetDiagram({ sheet }: { sheet: Sheet }) {
  const d = sheet.diagram
  if (d.kind === 'chassis') return <Chassis d={d} name={sheet.name} />
  if (d.kind === 'ports') return <Ports d={d} name={sheet.name} />
  return <Boards />
}

function Chassis({ d, name }: { d: Extract<Diagram, { kind: 'chassis' }>; name: string }) {
  const W = 442
  const H = d.u * 44
  const total = d.slots + (d.extra ?? 0)
  // 1U and 2U chassis take horizontal cards in two columns; the 5U takes vertical cards.
  const vertical = d.u === 5
  const cols = vertical ? total : 2
  const rows = vertical ? 1 : total / 2
  const x0 = 46
  const cw = (W - x0 - 6) / cols
  const ch = (H - 8) / rows
  const front = d.airflow === 'front-rear'
  return (
    <figure className="sd">
      <svg viewBox={`0 0 ${W + 220} ${Math.max(H, 120) + 40}`} role="img" aria-label={`${name}: ${total} slot positions, ${front ? 'front to rear' : 'left to right'} airflow`}>
        <g transform="translate(0 20)">
          <text x="0" y="-6" className="sd-cap">Front view (schematic)</text>
          <rect x="0" y="0" width={W} height={H} rx="3" className="sd-box" />
          <rect x="4" y="4" width={x0 - 8} height={H - 8} rx="2" className="sd-psu" />
          <text x={x0 / 2} y={H / 2 + 3} textAnchor="middle" className="sd-small">
            PWR
          </text>
          {Array.from({ length: total }, (_, i) => {
            const c = vertical ? i : i % 2
            const r = vertical ? 0 : Math.floor(i / 2)
            const opt = i >= d.slots
            return (
              <g key={i}>
                <rect x={x0 + c * cw + 2} y={4 + r * ch + 1} width={cw - 4} height={ch - 2} rx="2" className={opt ? 'sd-slot is-opt' : 'sd-slot'} />
                <text x={x0 + c * cw + cw / 2} y={4 + r * ch + ch / 2 + 3} textAnchor="middle" className="sd-small">
                  {i + 1}
                </text>
              </g>
            )
          })}
        </g>
        {/* Top view with the airflow. */}
        <g transform={`translate(${W + 40} 20)`}>
          <text x="0" y="-6" className="sd-cap">Top view: airflow</text>
          <rect x="0" y="0" width="150" height="100" rx="3" className="sd-box" />
          <text x="75" y="114" textAnchor="middle" className="sd-small">
            front
          </text>
          {front
            ? [35, 75, 115].map((x) => <path key={x} d={`M${x} 92 V14`} className="sd-air" markerEnd="url(#sd-arrow)" />)
            : [30, 50, 70].map((y) => <path key={y} d={`M10 ${y} H138`} className="sd-air" markerEnd="url(#sd-arrow)" />)}
        </g>
        <defs>
          <marker id="sd-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" className="sd-arrowhead" />
          </marker>
        </defs>
      </svg>
      <figcaption>
        {d.extra ? `${d.slots} slots, up to ${total} by power supply (dashed). ` : `${d.slots} service slots. `}
        {front ? 'Front-to-rear airflow suits hot and cold aisles.' : 'Left-right ventilation.'} Slot layout is schematic.
      </figcaption>
    </figure>
  )
}

function Ports({ d, name }: { d: Extract<Diagram, { kind: 'ports' }>; name: string }) {
  const ins = d.ports.filter((p) => p.side === 'in')
  const outs = d.ports.filter((p) => p.side === 'out')
  const H = Math.max(ins.length, outs.length) * 56 + 20
  const y = (i: number, n: number) => H / 2 + (i - (n - 1) / 2) * 56
  const portY = (id: string) => {
    const i = ins.findIndex((p) => p.id === id)
    if (i >= 0) return y(i, ins.length)
    return y(outs.findIndex((p) => p.id === id), outs.length)
  }
  const byPort = d.modes.every((m) => d.ports.some((p) => p.id === m.from))
  return (
    <figure className="sd">
      <svg viewBox={`0 0 640 ${H + 10}`} role="img" aria-label={`${name}: ${d.modes.map((m) => m.name).join(', ')}`}>
        <rect x="230" y="6" width="180" height={H - 2} rx="6" className="sd-box" />
        <text x="320" y="28" textAnchor="middle" className="sd-name">
          {name}
        </text>
        {ins.map((p, i) => (
          <g key={p.id}>
            <rect x="196" y={y(i, ins.length) - 12} width="34" height="24" rx="3" className="sd-port" />
            <text x="213" y={y(i, ins.length) + 4} textAnchor="middle" className="sd-small">
              {p.id.replace('Port ', 'P')}
            </text>
            <text x="186" y={y(i, ins.length) + 4} textAnchor="end" className="sd-label">
              {p.type}
            </text>
          </g>
        ))}
        {outs.map((p, i) => (
          <g key={p.id}>
            <rect x="410" y={y(i, outs.length) - 12} width="34" height="24" rx="3" className="sd-port" />
            <text x="427" y={y(i, outs.length) + 4} textAnchor="middle" className="sd-small">
              {p.id.replace('Port ', 'P')}
            </text>
            <text x="454" y={y(i, outs.length) + 4} className="sd-label">
              {p.type}
            </text>
          </g>
        ))}
        {byPort &&
          d.modes.map((m, i) => (
            <path key={m.name} d={`M230 ${portY(m.from)} C300 ${portY(m.from)} 340 ${portY(m.to)} 410 ${portY(m.to)}`} className={`sd-path is-${i}`} />
          ))}
      </svg>
      <figcaption>
        {byPort ? (
          <ul className="sd-modes">
            {d.modes.map((m, i) => (
              <li key={m.name}>
                <i className={`sd-key is-${i}`} aria-hidden="true" />
                {m.name}: {m.from} → {m.to}
              </li>
            ))}
          </ul>
        ) : (
          <ul className="sd-modes">
            {d.modes.map((m) => (
              <li key={m.name}>
                <span className="sd-from">{m.from}</span> → <span className="sd-to">{m.to}</span>
              </li>
            ))}
          </ul>
        )}
      </figcaption>
    </figure>
  )
}

// Line rate against channel grid, from the slide 8 board classes.
function Boards() {
  const bars = [
    { rate: '200G', grid: '50 GHz', w: 50, boards: 'T4DH / T2DH · M2H10DH · M20DH' },
    { rate: '400G', grid: '100 GHz', w: 100, boards: 'T2QQH · T4QH · T3QQH-Q' },
    { rate: '800G', grid: '100 GHz', w: 100, boards: 'T4QEH · T8EH' },
  ]
  return (
    <figure className="sd">
      <svg viewBox="0 0 640 150" role="img" aria-label="Coherent boards by line rate and channel grid">
        {bars.map((b, i) => (
          <g key={b.rate} transform={`translate(0 ${i * 46 + 8})`}>
            <text x="0" y="20" className="sd-name">
              {b.rate}
            </text>
            <rect x="60" y="4" width={b.w * 1.4} height="22" rx="2" className={`sd-grid is-${i}`} />
            <text x={66 + b.w * 1.4} y="20" className="sd-small">
              {b.grid} slot
            </text>
            <text x="270" y="20" className="sd-label">
              {b.boards}
            </text>
          </g>
        ))}
      </svg>
      <figcaption>Each wavelength takes one slot of the ITU-T G.694.1 grid. A wider slot carries a faster line.</figcaption>
    </figure>
  )
}
