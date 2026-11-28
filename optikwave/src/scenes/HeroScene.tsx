import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, type RefObject } from 'react'
import * as THREE from 'three'
import { CHANNELS } from '../channels'
import { glowMaterial, pointScale, pointsGeometry } from './glow'
import { GLOW, INK, PaletteCtx, usePalette } from './palette'

const { damp } = THREE.MathUtils
const PER_CHANNEL = 18
const MUX = new THREE.Vector3(1, 0, 0)

// Eight coloured channels come in on their own paths, meet in a MUX and share one fibre.
function channelCurve(i: number) {
  const y = (i - 3.5) * 0.62
  const z = Math.sin(i * 1.7) * 1.1
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(-13, y * 1.15, z),
    new THREE.Vector3(-7, y, z * 0.9),
    new THREE.Vector3(-2.2, y * 0.42, z * 0.35),
    MUX.clone(),
    new THREE.Vector3(4.5, 0.25, 0),
    new THREE.Vector3(8.5, -0.25, -0.4),
    new THREE.Vector3(13, 0.3, -1.2),
    new THREE.Vector3(18, 0, -2.5),
  ])
}

function Streams({ animate, pointer }: { animate: boolean; pointer: RefObject<{ x: number; y: number }> }) {
  const { camera, size, viewport } = useThree()
  const pal = usePalette()
  const curves = useMemo(() => CHANNELS.map((_, i) => channelCurve(i)), [])
  const material = useMemo(() => glowMaterial(pal.ink ? 0.24 : 0.55, pal.ink), [pal])
  const geometry = useMemo(() => pointsGeometry(CHANNELS.length * PER_CHANNEL), [])
  const lines = useMemo(
    () =>
      curves.map((c, i) => {
        const g = new THREE.BufferGeometry().setFromPoints(c.getPoints(160))
        const m = new THREE.LineBasicMaterial({ color: pal.channels[i], transparent: true, opacity: pal.lineOpacity })
        return new THREE.Line(g, m)
      }),
    [curves, pal],
  )
  const phases = useMemo(() => Array.from({ length: CHANNELS.length * PER_CHANNEL }, (_, k) => (k * 0.618034) % 1), [])
  const colors = useMemo(() => pal.channels.map((c) => new THREE.Color(c)), [pal])
  const time = useRef(3)
  const p = new THREE.Vector3()
  const look = useRef(new THREE.Vector3())

  useEffect(() => () => {
    material.dispose()
    geometry.dispose()
    lines.forEach((l) => {
      l.geometry.dispose()
      ;(l.material as THREE.Material).dispose()
    })
  }, [material, geometry, lines])

  useFrame((_, dt) => {
    if (animate) time.current += Math.min(dt, 0.05)
    const t = time.current
    const pos = geometry.attributes.position as THREE.BufferAttribute
    const col = geometry.attributes.aColor as THREE.BufferAttribute
    const scl = geometry.attributes.aScale as THREE.BufferAttribute
    for (let i = 0; i < CHANNELS.length; i++) {
      for (let j = 0; j < PER_CHANNEL; j++) {
        const k = i * PER_CHANNEL + j
        const u = (phases[k] + t * 0.045) % 1
        curves[i].getPointAt(u, p)
        pos.setXYZ(k, p.x, p.y, p.z)
        col.setXYZ(k, colors[i].r, colors[i].g, colors[i].b)
        // Pulses swell a little as they pass through the MUX.
        const nearMux = Math.exp(-((p.x - MUX.x) ** 2) / 2)
        scl.setX(k, 0.7 + nearMux * 0.9 + ((k * 7) % 5) * 0.08)
      }
    }
    pos.needsUpdate = col.needsUpdate = scl.needsUpdate = true
    material.uniforms.uScale.value = pointScale(camera, size.height, viewport.dpr)

    // Wide screens keep the copy on the left: look past the MUX so it sits right of centre.
    const wide = size.width / size.height > 1.15
    const tx = wide ? -3.2 : 0.5
    const m = pointer.current ?? { x: 0, y: 0 }
    camera.position.x = damp(camera.position.x, tx + 1.5 + m.x * 1.2, 2.5, dt)
    camera.position.y = damp(camera.position.y, (wide ? 0.6 : 2.2) + m.y * 0.8, 2.5, dt)
    camera.position.z = damp(camera.position.z, wide ? 11 : 15, 2.5, dt)
    look.current.set(tx, wide ? 0 : 1.2, 0)
    camera.lookAt(look.current)
  })

  return (
    <group>
      {lines.map((l, i) => (
        <primitive key={i} object={l} />
      ))}
      <points geometry={geometry} material={material} frustumCulled={false} />
      <mesh position={MUX} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.55, 0.012, 8, 64]} />
        <meshBasicMaterial color={pal.ring} transparent opacity={0.6} />
      </mesh>
      <mesh position={MUX} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.85, 0.006, 8, 64]} />
        <meshBasicMaterial color={pal.ring} transparent opacity={0.25} />
      </mesh>
    </group>
  )
}

function Dust() {
  const pal = usePalette()
  const geometry = useMemo(() => {
    const n = 260
    const a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      a[i * 3] = (Math.sin(i * 12.9898) * 43758.5453) % 1 * 40 - 10
      a[i * 3 + 1] = (Math.sin(i * 78.233) * 12345.678) % 1 * 14
      a[i * 3 + 2] = -4 - ((Math.sin(i * 3.71) * 9876.5) % 1 + 1) * 8
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(a, 3))
    return g
  }, [])
  return (
    <points geometry={geometry}>
      <pointsMaterial color={pal.dust} size={0.035} transparent opacity={0.55} sizeAttenuation />
    </points>
  )
}

export default function HeroScene({ active, animate, ink = false }: { active: boolean; animate: boolean; ink?: boolean }) {
  const pointer = useRef({ x: 0, y: 0 })
  useEffect(() => {
    if (!animate) return
    const on = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / innerWidth - 0.5) * 2
      pointer.current.y = -(e.clientY / innerHeight - 0.5) * 2
    }
    addEventListener('pointermove', on, { passive: true })
    return () => removeEventListener('pointermove', on)
  }, [animate])
  return (
    <Canvas
      className="hero-canvas"
      aria-hidden="true"
      dpr={[1, 2]}
      camera={{ position: [-1.7, 0.6, 11], fov: 40 }}
      frameloop={active && animate ? 'always' : 'demand'}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <PaletteCtx.Provider value={ink ? INK : GLOW}>
        <Dust />
        <Streams animate={animate} pointer={pointer} />
      </PaletteCtx.Provider>
    </Canvas>
  )
}
