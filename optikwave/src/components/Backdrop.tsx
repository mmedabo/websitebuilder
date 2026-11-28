import { useMemo } from 'react'
import { AMBIENT, type Ambient } from '../ambient'
import { useTheme } from '../theme'
import LiveCanvas from './LiveCanvas'

// A quiet moving background for a section. Light options draw in ink; "Effects off" hides it.
export default function Backdrop({ kind }: { kind: Ambient }) {
  const ink = useTheme() !== 'dark'
  const make = useMemo(() => () => AMBIENT[kind](ink), [kind, ink])
  return (
    <div className="backdrop" aria-hidden="true" data-kind={kind}>
      <LiveCanvas make={make} label="" className="backdrop-canvas" stillAt={4} />
    </div>
  )
}
