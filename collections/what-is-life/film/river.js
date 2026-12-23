import {
  T,
  V,
  mesh,
  grid,
  stain,
  instances,
  rod,
  bead,
  tissue,
  sin,
  cos,
  loop,
  mix,
  ease,
  seed,
  light,
  span,
  tube,
  group,
} from '../../../journeys/source/metabolism/art.js'
import { track } from './lens.js'
import water from './water.glsl'

const bend = (x) => -1.92 * sin(0.61 * x - 0.18) + 0.23 * sin(1.17 * x + 1.3) + 0.22 * cos(0.32 * x)
const width = (x) => 1.04 + 0.23 * cos(1.32 * x - 0.4) + 0.16 * sin(0.78 * x)
function riverPoint(x, side) {
  const y = bend(x) + width(x) * side
  return V(x, y, 0.029 * cos(3 * y + 1.23 * x) + 0.016 * sin(10 * x + 6 * y))
}

// Low, folded ground above the water line. The gold contour nearest the
// current has a single missing stretch. Watch where the current goes.
function bank(root, side) {
  const base = new T.Color('#0c2833'),
    high = new T.Color('#377069')
  const land = grid(
    382,
    156,
    (u, v) => {
      const x = 32 * u - 16
      const d = 15 * v * v
      const p = riverPoint(x, side * (1 + 0.016 * cos(8 * x) + 0.011 * sin(16 * x) - 0.015))
      const y = p.y + side * d
      const q =
        0.38 * sin(0.82 * x + 0.74 * y) +
        0.34 * cos(1.32 * x - 0.47 * y) +
        0.21 * cos(3.09 * x + 1.85 * y)
      const z =
        -0.08 +
        0.44 * ease(d, 0, 0.35) +
        0.48 * ease(d, 0.33, 2.47) +
        ease(d, 0.08, 1.68) *
          (0.66 * q + 0.043 * sin(6.41 * x + 3.2 * y + 5 * q) + 0.014 * sin(9 * x - 4 * y + 3 * q))
      return [x, y, z]
    },
    side < 0,
  )
  stain(land, (u, v) =>
    base
      .clone()
      .lerp(high, 0.17 + 0.45 * (0.5 + 0.5 * sin(28 * u - 5 * v)) + 0.13 * cos(91 * u + 37 * v)),
  )
  const terrain = tissue('#ffffff', {
    vertexColors: true,
    side: T.DoubleSide,
    rim: 0.04,
    soft: true,
    texture: 6.2,
    shine: 10,
    specular: 0x0d1a18,
  })
  const sculpt = terrain.onBeforeCompile
  terrain.customProgramCacheKey = () => 'river-slope'
  terrain.onBeforeCompile = (s) => {
    sculpt(s)
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      float h=surfacePos.z*6.4;
      float ridge=abs(fract(h+.5)-.5);
      float lineWidth=fwidth(h);
      float contour=1.-smoothstep(.022,.028+lineWidth,ridge);
      outgoingLight+=vec3(.052,.064,.049)*contour*(1.-smoothstep(.125,.52,lineWidth));
      outgoingLight+=vec3(.125,.088,.035)*(1.-smoothstep(.08,.41,abs(surfacePos.z-.11)));
      #include <opaque_fragment>
    `,
    )
  }
  mesh(root, land, terrain)
  const glint = tissue('#f8c270', { glow: 0.39, rim: 0.26, shine: 14 })
  const stretches =
    side === 1
      ? [
          [-15, -1.55],
          [1.55, 15],
        ]
      : [[-15, 15]]
  for (const [a, b] of stretches) {
    const path = Array.from({ length: 238 }, (_, i) => {
      const p = riverPoint(mix(a, b, i / 237), side * 0.986)
      p.z = 0.096
      return p
    })
    tube(root, glint, path, 0.017, 400, 5)
  }
}

function swift(root) {
  const random = seed(633)
  const drops = Array.from({ length: 214 }, (_, i) => ({
    x: random() * 26 - 13,
    y: random() * 1.82 - 0.91,
    speed: 1.34 + random() * 1.19,
    w: 0.008 + random() * 0.012,
    warm: i % 8 === 0,
  }))
  const trails = instances(root, rod, 214 * 5, tissue('#ffffff', { glow: 0.06, rim: 0.08 }))
  const heads = instances(root, bead, 214, tissue('#ffffff', { glow: 0.18, rim: 0.14 }))
  return (t) => {
    trails.count = heads.count = 0
    for (const { x, y, speed, w, warm } of drops) {
      const u = loop((x + speed * (t - 86) * (1 - 0.48 * y * y)) / 26) * 26 - 13
      const q = y + 0.035 * cos(u * 2.05 + y * 1.6 + t)
      const color = warm ? '#ffce5c' : '#9aeadd'
      const p = riverPoint(u, q)
      p.z += 0.032
      const r = warm ? w * 1.9 : w * 0.83
      heads.addAt(p, color, r * 1.21)
      for (let j = 1; j <= 5; j++) {
        const a = u - 0.084 * j
        const b = riverPoint(a, y + 0.035 * cos(a * 2.05 + y * 1.6 + t))
        b.z += 0.032
        trails.stick(p, b, r * (6 - j) * 0.134, color)
        p.copy(b)
      }
    }
    trails.flush()
    heads.flush()
  }
}

function mend(root) {
  const line = Array.from({ length: 101 }, (_, i) => {
    const p = riverPoint(mix(-1.56, 1.56, i / 100), 0.986)
    p.z = 0.097
    return p
  })
  const gold = tissue('#ffc351', { glow: 1.13 })
  const repair = tube(root, gold, line, 0.042, 100, 8)
  const dust = instances(root, bead, 65, gold)
  const tip = light(root, '#ffb432', 2.18, [0, 0, 0], 0)
  return (t) => {
    const f = ease(t, 103.2, 108.7)
    repair.geometry.setDrawRange(0, 48 * Math.floor(100 * f))
    tip.position.copy(line[Math.floor(f * 100)])
    tip.material.opacity = span(t, 102.4, 103.5, 108.9, 110.3)
    dust.count = 0
    for (let i = 0; i < 65; i++) {
      const arrival = 103.2 + (5.5 * i) / 64
      const u = ease(t, arrival - 2, arrival)
      if (u <= 0 || u >= 1) continue
      const end = mix(-1.56, 1.56, ease(arrival, 103.2, 108.7))
      const p = riverPoint(end - 3.76 * (1 - u), mix(0.28 + 0.23 * cos(2.7 * i), 0.986, u))
      p.z += 0.087
      dust.addAt(p, '#ffce68', 0.039 * sin(Math.PI * u))
    }
    dust.flush()
  }
}

export function river(root) {
  const landscape = group(root)
  bank(landscape, 1)
  bank(landscape, -1)
  const clock = { value: 0 }
  mesh(
    landscape,
    grid(298, 32, (u, v) => riverPoint(32 * u - 16, 2.11 * v - 1.055)),
    new T.ShaderMaterial({
      uniforms: { clock },
      side: T.DoubleSide,
      vertexShader: `
        varying vec2 st;
        void main(){
          st=vec2(position.x,uv.y);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: water,
    }),
  )
  const flow = swift(landscape),
    heal = mend(landscape)
  light(landscape, '#fdc76f', 11, [-4.78, 4.31, 1.6], 0.26)
  return (t, steady) => {
    flow(t)
    heal(t)
    clock.value = t - 85
    const pose = track(steady ? 97 : t, [
      [84.5, [-0.6, 0.14, 0], 9.32, 0.08, -0.12, 0.33, 1.18],
      [96, [0, 0.1, 0], 8.38, -0.04, -0.28, 0.157, 1.16],
      [110.5, [0.26, 0.56, 0], 6.56, 0.11, -0.42, 0.026, 1.13],
    ])
    return { ...pose, aperture: 0.52, background: '#082d3a' }
  }
}
