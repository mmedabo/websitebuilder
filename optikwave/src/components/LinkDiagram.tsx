import { CHANNELS } from '../channels'

// Flat version of the journey: used without WebGL, with reduced motion, and in the deck.
const W = 1000
const H = 240
const MID = 110
const lane = (i: number) => MID + (i - 3.5) * 11

type Box = { stage: number; x: number; y: number; w: number; h: number; label: string }
const BOXES: Box[] = [
  { stage: 0, x: 10, y: MID - 50, w: 34, h: 100, label: 'Client' },
  { stage: 1, x: 90, y: MID - 50, w: 46, h: 100, label: 'Transponder' },
  { stage: 2, x: 190, y: MID - 50, w: 22, h: 100, label: 'MUX' },
  { stage: 3, x: 250, y: MID - 14, w: 40, h: 28, label: 'Booster' },
  { stage: 4, x: 320, y: MID - 14, w: 18, h: 74, label: 'OLP' },
  { stage: 4, x: 430, y: MID - 14, w: 40, h: 28, label: 'Line amp' },
  { stage: 4, x: 562, y: MID - 14, w: 18, h: 74, label: 'OLP' },
  { stage: 5, x: 620, y: MID - 22, w: 44, h: 44, label: 'ROADM' },
  { stage: 6, x: 720, y: MID - 70, w: 40, h: 24, label: 'OCM' },
  { stage: 7, x: 790, y: MID - 14, w: 40, h: 28, label: 'Pre-amp' },
  { stage: 7, x: 852, y: MID - 50, w: 22, h: 100, label: 'DEMUX' },
  { stage: 7, x: 954, y: MID - 50, w: 34, h: 100, label: 'Client' },
]

export default function LinkDiagram({ stage = -1, cut = false, title }: { stage?: number; cut?: boolean; title: string }) {
  return (
    <svg className="link-diagram" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={title}>
      <title>{title}</title>
      {/* Coloured lanes from the transponders into the MUX, and out of the DEMUX. */}
      {CHANNELS.map((c, i) => (
        <g key={c} style={{ stroke: `var(--ch${i})` }} strokeWidth="2" fill="none" opacity="0.9">
          <path d={`M44 ${lane(i)} H90`} stroke="#9fb0c8" />
          <path d={`M136 ${lane(i)} L190 ${MID + (i - 3.5) * 2}`} />
          <path d={`M874 ${MID + (i - 3.5) * 2} L954 ${lane(i)}`} />
        </g>
      ))}
      {/* The shared fibre, with the standby fibre under the span. */}
      <path d={`M212 ${MID} H320`} className="ld-fibre" />
      <path d={`M338 ${MID} H562`} className={`ld-fibre ${cut ? 'is-cut' : ''}`} />
      <path d={`M338 ${MID + 46} H562`} className={`ld-fibre is-standby ${cut ? 'is-live' : ''}`} />
      <path d={`M580 ${MID} H852`} className="ld-fibre" />
      {cut && <circle cx="380" cy={MID} r="7" className="ld-cut" />}
      <path d={`M642 ${MID + 22} V${MID + 80} H700`} style={{ stroke: 'var(--ch2)' }} strokeWidth="2" fill="none" />
      <path d={`M584 ${MID - 80} H642 V${MID - 22}`} style={{ stroke: 'var(--ch2)' }} strokeWidth="2" fill="none" />
      <path d={`M740 ${MID - 46} V${MID}`} className="ld-tap" />
      {BOXES.map((b, i) => (
        <g key={i} className={`ld-box ${b.stage === stage ? 'is-active' : ''}`}>
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="4" />
          <text x={b.x + b.w / 2} y={b.stage === 6 ? b.y - 8 : b.y + b.h + 16} textAnchor="middle">
            {b.label}
          </text>
        </g>
      ))}
      <text x="450" y={MID + 76} textAnchor="middle" className="ld-note">
        Standby fibre
      </text>
      <text x="700" y={MID + 96} textAnchor="end" className="ld-note">
        Drop
      </text>
      <text x="584" y={MID - 88} className="ld-note">
        Add
      </text>
    </svg>
  )
}
