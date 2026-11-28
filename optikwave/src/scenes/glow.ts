import * as THREE from 'three'


// Soft additive dots: one point per light pulse. With `ink`, solid dots with a soft
// edge in normal blending, for a light background.
export function glowMaterial(size: number, ink = false) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: ink ? THREE.NormalBlending : THREE.AdditiveBlending,
    defines: ink ? { INK: '' } : {},
    uniforms: { uSize: { value: size }, uScale: { value: 400 } },
    vertexShader: /* glsl */ `
      attribute vec3 aColor;
      attribute float aScale;
      uniform float uSize;
      uniform float uScale;
      varying vec3 vColor;
      void main() {
        vColor = aColor;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = uSize * aScale * uScale / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;
      void main() {
        float r = length(gl_PointCoord - 0.5) * 2.0;
        #ifdef INK
          float a = smoothstep(0.55, 0.35, r);
          gl_FragColor = vec4(vColor, a);
        #else
          float a = smoothstep(1.0, 0.0, r);
          a *= a;
          float core = smoothstep(0.3, 0.0, r);
          gl_FragColor = vec4(vColor * a + vec3(core * 0.7), a);
        #endif
      }`,
  })
}

// Pixel scale so a point of size 1 is about one world unit tall.
export function pointScale(camera: THREE.Camera, heightPx: number, dpr: number) {
  return ((camera as THREE.PerspectiveCamera).projectionMatrix.elements[5] * heightPx * dpr) / 2
}

export function pointsGeometry(count: number) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
  g.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
  g.setAttribute('aScale', new THREE.BufferAttribute(new Float32Array(count).fill(1), 1))
  return g
}

// A small text sprite for in-scene labels.
export function label(text: string, color = '#9fb6d8') {
  const c = document.createElement('canvas')
  const ctx = c.getContext('2d')!
  const font = '600 44px "JetBrains Mono", ui-monospace, monospace'
  ctx.font = font
  const w = Math.ceil(ctx.measureText(text).width) + 24
  c.width = w
  c.height = 64
  ctx.font = font
  ctx.fillStyle = color
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 12, 34)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))
  const h = 0.26
  s.scale.set((h * w) / 64, h, 1)
  return s
}
