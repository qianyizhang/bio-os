import {
  T,
  V,
  group,
  seed,
  sin,
  cos,
  ease,
  mix,
  clamp,
  span,
  tissue,
  grid,
  stain,
  PI,
  tau as TAU,
} from '../metabolism/art.js'
import { disc } from './geometry.js'
import { mesh, ball } from '../shared/shapes.js'
import { envelope } from '../shared/density.js'
import carrier from '../assets/prepared/transferrin.json'

// One membrane runs from the back of the macrophage over a scalloped
// leading lip and into the cup. Only its opening advances over the cargo.
export function phagocyte(parent) {
  const g = group(parent),
    sheet = grid(134, 100)
  const outside = new T.Color('#7766b3'),
    inside = new T.Color('#45356e'),
    rim = new T.Color('#cab7f3')
  const tint = new T.Color()
  stain(sheet, (u, v) => {
    const a = u * TAU
    const k = 0.89 + 0.18 * sin(3 * a + 13 * v) * sin(PI * v) + 0.1 * cos(8 * a - 7 * v) * sin(PI * v)
    return tint
      .copy(outside)
      .lerp(inside, ease(v, 0.475, 0.72))
      .multiplyScalar(k)
      .lerp(rim, 0.72 * Math.exp(-(((v - 0.497) / 0.046) ** 2)))
  })
  const cell = mesh(
    g,
    sheet,
    tissue('#ffffff', { vertexColors: true, texture: 3.15, soft: true, shine: 31, side: T.DoubleSide }),
  )
  cell.frustumCulled = false
  const full = sheet.index.count
  let last = -1
  function hand(f = 0) {
    if (last === f) return
    last = f
    // After closure the inner face is hidden behind the outer one.
    sheet.setDrawRange(0, f >= 1 ? full * 0.47 : full)
    const seal = ease(f, 0.14, 1)
    sheet.reshape((u, v) => {
      const a = TAU * u
      const fold = ease(v, 0.465, 0.535)
      const along = Math.min(1, v / 0.465, (1 - v) / 0.465)
      const ruffle =
        0.18 * sin(3 * a + 1.2) +
        0.11 * sin(6 * a + 0.5) +
        0.085 * cos(8 * a - 1.4) +
        0.043 * sin(13 * a)
      const edge = mix(1.48 + ruffle, PI, seal) + 0.08 * sin(PI * fold) * (1 - seal)
      const b = along * edge,
        radial = sin(b)
      const skirt =
        radial *
        radial *
        (0.18 * cos(a * 3 + b) + 0.094 * sin(5 * a + 0.74 * b) + 0.046 * cos(9 * a - b * 4))
      const thick = (1 - fold) * (0.56 - 0.29 * ease(b, 0.35, 1.57) + skirt)
      const r = radial * (1.37 + thick + 0.066 * sin(5 * a + 2 * b) * radial)
      const z = 1.32 - 1.37 * cos(b) - (1 - fold) * (1.97 * (1 - ease(b, 0.03, 1.52)) + 0.24 * cos(b))
      return [
        r * cos(a) - 0.29 * (1 - ease(b, 0, 1.4)) * (1 - fold) + 0.26 * seal * ease(b, 1.7, PI),
        r * sin(a) * (0.958 + 0.04 * sin(b)) + 0.08 * sin(2 * b),
        z + 0.086 * radial * sin(4 * a + 1.34 * b) + 0.06 * cos(a * 7 - 4 * b) * radial ** 2,
      ]
    })
  }
  hand()
  return { g, cell, hand }
}

// A thin coat stays with the expelled nucleus. The short neck attaches
// to the precursor's cut rim and tightens as the two surfaces draw apart.
export function exitCoat(body, nucleus) {
  const coat = grid(80, 56, (u, v) => {
    const a = TAU * u,
      b = PI * v
    const r = 2.25 * (1 + sin(b) * (0.032 * cos(4 * a + v * 3) + 0.033 * sin(3 * a + b)))
    return [r * sin(b) * cos(a), r * sin(b) * sin(a), r * cos(b)]
  })
  const packet = mesh(
    nucleus,
    coat,
    tissue('#ef998e', { shine: 32, texture: 3.2, opacity: 0.2, side: T.DoubleSide, rim: 1.33 }),
  )
  packet.renderOrder = 7
  const sleeve = grid(70, 42)
  const pink = new T.Color('#f36f5f'),
    honey = new T.Color('#ffd99f')
  // Fade the two broad ends into their host membranes.
  const uv = sleeve.attributes.uv
  const tones = new T.BufferAttribute(new Float32Array(uv.count * 4), 4)
  for (let i = 0; i < uv.count; i++) {
    const v = uv.getY(i)
    const c = pink.clone().lerp(honey, 0.92 * Math.exp(-(((v - 0.47) / 0.11) ** 2)))
    tones.setXYZW(i, c.r, c.g, c.b, span(v, 0, 0.31, 0.77, 1))
  }
  sleeve.setAttribute('color', tones)
  const collar = mesh(
    body,
    sleeve,
    tissue('#ffffff', { vertexColors: true, texture: 4, side: T.DoubleSide, opacity: 0.8 }),
  )
  collar.frustumCulled = false
  collar.renderOrder = 6
  const start = V(-2.99, 0.02, 1.39)
  return (t) => {
    packet.visible = t > 145
    packet.material.opacity = 0.23 * ease(t, 145, 152)
    const f = span(t, 148, 151, 161, 163)
    collar.visible = f > 0
    if (!collar.visible) return
    const close = ease(t, 155, 162)
    const end = start.clone().lerp(nucleus.position, ease(t, 154, 159) * 0.72)
    end.x = Math.min(end.x, start.x - 0.42)
    const axis = end.clone().sub(start).normalize()
    const side = V(0, 1, 0).cross(axis).normalize()
    const up = axis.clone().cross(side).normalize()
    collar.material.opacity = 0.86 * f
    sleeve.reshape((u, v) => {
      const a = TAU * u
      const r =
        (0.93 + 0.04 * sin(3 * a + v * 2) + 0.047 * cos(6 * a)) *
        (1 - 0.97 * close * sin(PI * v)) *
        (1 - 0.19 * v)
      return start
        .clone()
        .lerp(end, v)
        .addScaledVector(side, r * cos(a))
        .addScaledVector(up, r * sin(a))
    })
  }
}

// The slit is the gap between two curved banks. Their folded margins
// turn into the walls of the sinus at the same depth as the arriving disc.
export function sinus(parent) {
  const g = group(parent)
  const base = new T.Color('#834e7a'),
    lip = new T.Color('#e49091'),
    shade = new T.Color('#532e57')
  const paint = new T.Color()
  for (const sign of [-1, 1]) {
    const wall = grid(
      154,
      114,
      (u, v) => {
        const z = 11 * u - 7.1
        const angle = PI * clamp((v - 0.407) / 0.186)
        const h = 15.4 * Math.max(0, (Math.abs(v - 0.5) - 0.093) / 0.407)
        const waviness = 2.79 * z + 0.38 * sin(0.91 * h + sign) + 0.47 * cos(1.7 * z - sign)
        const delta = 0.041 * sin(2.05 * h + 0.68 * z) + 0.017 * cos(0.84 * h + 3.32 * z)
        // Round the near cut edge back into itself instead of leaving two
        // disconnected strips between the lip and the tissue above it.
        const thickness =
          (0.343 + 0.053 * cos(waviness) + delta) * Math.sqrt(Math.max(0, 1 - ease(u, 0.974, 1)))
        const x =
          1.92 -
          thickness * cos(angle) +
          0.14 * sin(0.81 * z + 0.63 * h) +
          0.042 * sin(2.3 * z + 0.42 * h)
        const y =
          0.17 + h + 0.44 * (1 - sin(angle)) + 0.052 * (1 - cos(1.68 * z)) + 0.025 * sin(0.64 * z)
        return [x, sign * y, z]
      },
      sign < 0,
    )
    stain(wall, (u, v) => {
      const z = 11 * u - 7.1
      const h = 15.4 * Math.max(0, (Math.abs(v - 0.5) - 0.093) / 0.407)
      const edge = 1 - ease(Math.abs(v - 0.5), 0, 0.126)
      const stripe =
        0.5 + 0.5 * cos(2.79 * z + 0.38 * sin(0.91 * h + sign) + 0.47 * cos(1.7 * z - sign))
      return paint
        .copy(base)
        .lerp(shade, 0.56 * (1 - stripe) ** 5)
        .lerp(lip, 0.85 * edge + 0.09 * stripe)
        .multiplyScalar(0.83 + 0.19 * sin(0.85 * h + z) + 0.13 * cos(3.2 * h - 1.1 * z))
    })
    mesh(
      g,
      wall,
      tissue('#ffffff', {
        soft: true,
        texture: 2.24,
        shine: 26,
        vertexColors: true,
        side: T.DoubleSide,
      }),
    )
  }
  // The red pulp recedes as a continuous field with a few circulating discs.
  const bed = grid(175, 126, (u, v) => {
    const x = 66 * (u - 0.5),
      y = 46 * (v - 0.5)
    return [x, y, -7.1 + 0.49 * cos(0.7 * x + sin(y)) + 0.35 * sin(0.61 * x - 1.18 * y)]
  })
  const backdrop = mesh(
    g,
    bed,
    tissue('#452338', {
      texture: 1.31,
      soft: true,
      shine: 6,
      specular: 0x0c0612,
      rim: 0.12,
      opacity: 0.83,
    }),
  )
  backdrop.renderOrder = -18
  const random = seed(427)
  for (const [x, y] of [
    [-7, 2],
    [-4, 5],
    [-4.7, -3.8],
    [0.5, 4],
    [0.15, -5.3],
    [5.1, 1.35],
    [6.8, -3.4],
  ]) {
    const other = disc(g, '#832539', 28)
    other.material.transparent = true
    other.material.opacity = 0.38
    other.material.depthWrite = false
    other.renderOrder = -16
    other.position.set(x, y, -4.45 + random())
    other.scale.setScalar(1.13 + 0.44 * random())
    other.rotation.set(0.28 + 1.08 * random(), 1.3 * random(), 4 * random())
  }
  return g
}

export function transferrin(parent) {
  const g = group(parent)
  const shell = envelope(g, carrier.surface, '#49b9c2', 0.056)
  const sites = carrier.sites.map((v) => V(...v).multiplyScalar(0.056))
  const other = ball(g, '#ffcc68', 0.12, sites[1])
  other.material.emissive.setHex(0x633916)
  for (const v of sites) {
    const ring = mesh(g, new T.TorusGeometry(0.237, 0.014, 12, 60), '#ffd086')
    ring.position.copy(v)
  }
  return {
    g,
    update(iron, t, k, steady) {
      const load = ease(t, 507, 513) * (1 - ease(t, 519, 526))
      const angle = steady ? 0 : 0.28 * sin(0.3 * (t - 506))
      g.rotation.set(0.18, angle, 0.27)
      g.visible = k > 0.001
      g.scale.setScalar(Math.max(0.0001, k))
      shell.material.opacity = 0.61
      const target = sites[0].clone().applyQuaternion(g.quaternion).multiplyScalar(k)
      iron.position.copy(target).lerp(V(-0.12, 1.3, 0.7), 1 - load)
      iron.position.y -= 1.3 * ease(t, 522, 529)
      iron.position.z += 0.68 * (1 - load)
      other.visible = k > 0.2
    },
  }
}
