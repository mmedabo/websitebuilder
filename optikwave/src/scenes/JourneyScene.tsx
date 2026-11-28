import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { CHANNELS } from '../channels'
import { glowMaterial, label, pointScale, pointsGeometry } from './glow'
import { GLOW, INK, PaletteCtx, usePalette } from './palette'

// A DWDM link laid out left to right. One unit is about one metre of rack, not of fibre.
const V = (x: number, y = 0, z = 0) => new THREE.Vector3(x, y, z)
const lane = (i: number) => (i - 3.5) * 0.32
const X = { client: -4.4, tx: 2, mux: 6, boost: 9, olpA: 10.6, amp: 16, olpB: 21.4, roadm: 24, ocm: 27, pre: 29.4, demux: 31, rx: 33.4, far: 37.2 }
const PROTECT_Y = -1.4
const DROP = 2 // the channel the ROADM drops and adds again

function polyline(points: THREE.Vector3[]) {
  const path = new THREE.CurvePath<THREE.Vector3>()
  for (let i = 1; i < points.length; i++) path.add(new THREE.LineCurve3(points[i - 1], points[i]))
  return path
}

function span(protect: boolean) {
  if (!protect) return [V(X.olpA), V(X.amp), V(X.olpB)]
  return [V(X.olpA), V(X.olpA + 0.6, PROTECT_Y, 0.3), V(X.olpB - 0.6, PROTECT_Y, 0.3), V(X.olpB)]
}

// Each path is one channel's route. The last path is the channel the ROADM adds.
function routes(protect: boolean) {
  const out: { color: number; path: THREE.CurvePath<THREE.Vector3> }[] = []
  for (let i = 0; i < CHANNELS.length; i++) {
    const y = lane(i)
    const head = [V(X.client + 0.4, y), V(X.tx - 0.4, y), V(X.tx + 0.4, y), V(X.mux - 0.4, y * 0.15), V(X.mux), V(X.boost), ...span(protect)]
    const tail =
      i === DROP
        ? [V(X.roadm), V(X.roadm, -2.2), V(X.roadm + 1.4, -2.2)]
        : [V(X.roadm), V(X.ocm), V(X.pre), V(X.demux), V(X.demux + 0.4, y * 0.15), V(X.rx - 0.4, y), V(X.rx + 0.4, y), V(X.far - 0.4, y)]
    out.push({ color: i, path: polyline([...head, ...tail]) })
  }
  const y = lane(DROP)
  out.push({
    color: DROP,
    path: polyline([V(X.roadm - 1.4, 2.2), V(X.roadm, 2.2), V(X.roadm), V(X.ocm), V(X.pre), V(X.demux), V(X.demux + 0.4, y * 0.15), V(X.rx - 0.4, y), V(X.rx + 0.4, y), V(X.far - 0.4, y)]),
  })
  return out
}

// Where the camera looks for each stage: [x, distance].
const FOCUS: [number, number][] = [
  [-2.2, 7.5],
  [2.2, 6.5],
  [5.6, 6.5],
  [8.8, 6],
  [16, 11.5],
  [24, 7.5],
  [27, 6.5],
  [32.6, 8],
]
const OVERVIEW: [number, number] = [16, 27]

type Device = { stage: number; pos: THREE.Vector3; size: [number, number, number]; name?: string; labelY?: number }
const DEVICES: Device[] = [
  { stage: 0, pos: V(X.client, 0), size: [0.7, 3, 1], name: 'CLIENT' },
  ...CHANNELS.map((_, i): Device => ({ stage: 1, pos: V(X.tx, lane(i)), size: [0.8, 0.2, 0.6], name: i === 7 ? 'TRANSPONDER' : undefined })),
  { stage: 2, pos: V(X.mux), size: [0.5, 2.9, 0.9], name: 'MUX' },
  { stage: 3, pos: V(X.boost), size: [0.9, 0.55, 0.8], name: 'BOOSTER', labelY: 0.6 },
  { stage: 4, pos: V(X.olpA, -0.7), size: [0.45, 2, 0.8], name: 'OLP', labelY: 1.3 },
  { stage: 4, pos: V(X.amp), size: [0.9, 0.5, 0.7], name: 'LINE AMP', labelY: 0.6 },
  { stage: 4, pos: V(13, 1.2), size: [0.7, 0.4, 0.5], name: 'OTDR', labelY: 0.5 },
  { stage: 4, pos: V(X.olpB, -0.7), size: [0.45, 2, 0.8], name: 'OLP', labelY: 1.3 },
  { stage: 5, pos: V(X.roadm), size: [1.1, 1.1, 1.1], name: 'ROADM', labelY: 0.9 },
  { stage: 5, pos: V(X.roadm + 1.8, -2.2), size: [0.7, 0.35, 0.5], name: 'DROP', labelY: 0.45 },
  { stage: 5, pos: V(X.roadm - 1.8, 2.2), size: [0.7, 0.35, 0.5], name: 'ADD', labelY: 0.45 },
  { stage: 6, pos: V(X.ocm, 1.3), size: [0.8, 0.4, 0.5], name: 'OCM', labelY: -0.45 },
  { stage: 7, pos: V(X.pre), size: [0.8, 0.5, 0.7], name: 'PRE-AMP', labelY: 0.6 },
  { stage: 7, pos: V(X.demux), size: [0.5, 2.9, 0.9], name: 'DEMUX' },
  ...CHANNELS.map((_, i): Device => ({ stage: 7, pos: V(X.rx, lane(i)), size: [0.8, 0.2, 0.6], name: i === 7 ? 'TRANSPONDER' : undefined })),
  { stage: 7, pos: V(X.far, 0), size: [0.7, 3, 1], name: 'CLIENT' },
]


function Devices({ stage }: { stage: number }) {
  const pal = usePalette()
  const [ACTIVE, IDLE, LIT, BLACK] = useMemo(() => [pal.active, pal.idle, pal.glow, '#000000'].map((c) => new THREE.Color(c)), [pal])
  const items = useMemo(
    () =>
      DEVICES.map((d) => {
        const geo = new THREE.BoxGeometry(...d.size)
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: IDLE, transparent: true }))
        const body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: pal.body, metalness: pal.ink ? 0.1 : 0.5, roughness: pal.ink ? 0.8 : 0.45, transparent: true, opacity: 0.92 }))
        const g = new THREE.Group()
        g.position.copy(d.pos)
        g.add(body, edges)
        if (d.name) {
          const s = label(d.name, pal.label)
          s.position.set(0, d.labelY ?? d.size[1] / 2 + 0.3, 0)
          g.add(s)
        }
        return { d, g, edges, body }
      }),
    [pal, IDLE],
  )
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 6)
    for (const { d, edges, body } of items) {
      const on = d.stage === stage
      ;(edges.material as THREE.LineBasicMaterial).color.lerp(on ? ACTIVE : IDLE, k)
      ;(body.material as THREE.MeshStandardMaterial).emissive.lerp(on ? LIT : BLACK, k)
    }
  })
  return (
    <>
      {items.map(({ g }, i) => (
        <primitive key={i} object={g} />
      ))}
    </>
  )
}

function Fibres({ cut }: { cut: boolean }) {
  const pal = usePalette()
  const lines = useMemo(() => {
    const mat = (color: string, opacity: number) => new THREE.LineBasicMaterial({ color, transparent: true, opacity })
    const all = [...routes(false), ...routes(true)].map(({ path, color }) => {
      const g = new THREE.BufferGeometry().setFromPoints(path.getSpacedPoints(400))
      return new THREE.Line(g, mat(pal.channels[color], pal.ink ? 0.3 : 0.12))
    })
    return all
  }, [])
  const working = useRef<THREE.Mesh>(null)
  const standby = useRef<THREE.Mesh>(null)
  const gap = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    const k = 1 - Math.exp(-dt * 5)
    const w = working.current?.material as THREE.MeshBasicMaterial | undefined
    const s = standby.current?.material as THREE.MeshBasicMaterial | undefined
    if (w) w.opacity += ((cut ? 0.1 : 0.55) - w.opacity) * k
    if (s) s.opacity += ((cut ? 0.55 : 0.14) - s.opacity) * k
    if (gap.current) gap.current.visible = cut
  })
  return (
    <>
      {lines.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
      <mesh ref={working} position={[(X.olpA + X.olpB) / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.05, 0.05, X.olpB - X.olpA, 12]} />
        <meshBasicMaterial color={pal.fibre} transparent opacity={0.55} />
      </mesh>
      <mesh ref={standby} position={[(X.olpA + X.olpB) / 2, PROTECT_Y, 0.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.04, 0.04, X.olpB - X.olpA - 1.2, 12]} />
        <meshBasicMaterial color={pal.fibre} transparent opacity={0.14} />
      </mesh>
      <mesh ref={gap} position={[13.9, 0, 0]} visible={false}>
        <sphereGeometry args={[0.22, 16, 16]} />
        <meshBasicMaterial color={pal.cut} transparent opacity={0.8} />
      </mesh>
    </>
  )
}

const PER_PATH = 14

function Pulses({ cut }: { cut: boolean }) {
  const { camera, size, viewport } = useThree()
  const working = useMemo(() => routes(false), [])
  const protect = useMemo(() => routes(true), [])
  const count = working.length * PER_PATH
  const geometry = useMemo(() => pointsGeometry(count), [count])
  const pal = usePalette()
  const material = useMemo(() => glowMaterial(pal.ink ? 0.26 : 0.42, pal.ink), [pal])
  const colors = useMemo(() => pal.channels.map((c) => new THREE.Color(c)), [pal])
  const grey = useMemo(() => new THREE.Color(pal.grey), [pal])
  const time = useRef(4)
  const p = new THREE.Vector3()
  useEffect(() => () => {
    geometry.dispose()
    material.dispose()
  }, [geometry, material])

  useFrame((_, dt) => {
    time.current += Math.min(dt, 0.05)
    const set = cut ? protect : working
    const pos = geometry.attributes.position as THREE.BufferAttribute
    const col = geometry.attributes.aColor as THREE.BufferAttribute
    const scl = geometry.attributes.aScale as THREE.BufferAttribute
    set.forEach(({ path, color }, r) => {
      const len = path.getLength()
      for (let j = 0; j < PER_PATH; j++) {
        const k = r * PER_PATH + j
        const u = (((j + r * 0.37) / PER_PATH + (time.current * 2.2) / len) % 1 + 1) % 1
        path.getPointAt(u, p)
        pos.setXYZ(k, p.x, p.y, p.z)
        // Grey "client" light before the transponder and after the far one.
        const coloured = p.x > X.tx && p.x < X.rx
        const c = coloured ? colors[color] : grey
        col.setXYZ(k, c.r, c.g, c.b)
        // After an amplifier the pulses are brighter; they fade along the span.
        let s = 0.85
        if (p.x > X.boost && p.x < X.olpB) s = 1.35 - ((p.x - X.boost) / (X.olpB - X.boost)) * 0.6
        if (p.x > X.amp && p.x < X.olpB) s = 1.3 - ((p.x - X.amp) / (X.olpB - X.amp)) * 0.45
        if (p.x > X.pre && p.x < X.demux) s = 1.25
        scl.setX(k, s)
      }
    })
    pos.needsUpdate = col.needsUpdate = scl.needsUpdate = true
    material.uniforms.uScale.value = pointScale(camera, size.height, viewport.dpr)
  })
  return <points geometry={geometry} material={material} frustumCulled={false} />
}

// The OCM view above the fibre: one bar per channel.
function Spectrum({ weak }: { weak: number | null }) {
  const pal = usePalette()
  const bars = useRef<(THREE.Mesh | null)[]>([])
  useFrame((_, dt) => {
    bars.current.forEach((b, i) => {
      if (!b) return
      const h = weak === i ? 0.35 : 1
      b.scale.y += (h - b.scale.y) * (1 - Math.exp(-dt * 6))
      b.position.y = 2.1 + b.scale.y * 0.4
    })
  })
  return (
    <group position={[X.ocm, 0, 0]}>
      {CHANNELS.map((c, i) => (
        <mesh key={c} ref={(m) => void (bars.current[i] = m)} position={[(i - 3.5) * 0.2, 2.5, 0]}>
          <boxGeometry args={[0.12, 0.8, 0.12]} />
          <meshBasicMaterial color={pal.channels[i]} transparent opacity={0.85} />
        </mesh>
      ))}
      <mesh position={[0, 0.65, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 1.3, 6]} />
        <meshBasicMaterial color={pal.fibre} transparent opacity={0.5} />
      </mesh>
    </group>
  )
}

function Rig({ stage }: { stage: number }) {
  const { camera, size } = useThree()
  const look = useRef(new THREE.Vector3(OVERVIEW[0], 0, 0))
  useFrame((_, dt) => {
    const [x, d] = stage >= 0 ? FOCUS[stage] : OVERVIEW
    // Narrow canvases need more distance to fit the same width.
    const fit = Math.min(Math.max(1.6 / (size.width / size.height), 1), 2)
    const k = 1 - Math.exp(-dt * 2.2)
    camera.position.x += (x - 1.4 - camera.position.x) * k
    camera.position.y += ((stage >= 0 ? 1.8 : 6) - camera.position.y) * k
    camera.position.z += (d * fit - camera.position.z) * k
    look.current.x += (x - look.current.x) * k
    look.current.y += ((stage === 6 ? 0.8 : 0) - look.current.y) * k
    camera.lookAt(look.current)
  })
  return null
}

export type JourneyState = { stage: number; cut: boolean; weak: number | null }

// Shown only when motion is allowed; reduced motion gets the flat diagram instead.
export default function JourneyScene({ state, active, ink = false }: { state: JourneyState; active: boolean; ink?: boolean }) {
  return (
    <Canvas
      className="journey-canvas"
      aria-hidden="true"
      dpr={[1, 2]}
      camera={{ position: [OVERVIEW[0] - 1.4, 6, OVERVIEW[1]], fov: 38 }}
      frameloop={active ? 'always' : 'never'}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 8, 6]} intensity={1.2} />
      <PaletteCtx.Provider value={ink ? INK : GLOW}>
      <Rig stage={state.stage} />
      <Fibres cut={state.cut} />
      <Devices stage={state.stage} />
      <Spectrum weak={state.weak} />
      <Pulses cut={state.cut} />
      </PaletteCtx.Provider>
    </Canvas>
  )
}
