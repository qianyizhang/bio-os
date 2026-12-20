import {
  T,
  V,
  mesh,
  group,
  instances,
  bead,
  tissue,
  ring,
  grid,
  world,
  shot,
  seed,
  ease,
  mix,
  sin,
  cos,
  PI,
  tau,
  span,
  appear,
  gold,
  coral,
  violet,
} from '../../../journeys/source/metabolism/art.js'
import { brainCell } from '../river/cells.js'
import { factor } from '../art/strand.js'
import { sweep } from '../art/body.js'

export function axon(root) {
  const soma = brainCell(root)
  soma.g.position.set(-4.13, 0.39, 0)
  soma.g.scale.setScalar(0.91)
  const line = (x) => V(x, 0.41 * sin(1.07 * x) + 0.066 * cos(4 * x), 0.16 * sin(x * 1.47))
  const coat = tissue('#4a8bae', { texture: 5, soft: true, rim: 0.6, opacity: 0.67 })
  const surface = (x, a, r) => line(x).add(V(0, r * cos(a), r * sin(a)))
  const lead = mesh(
    root,
    grid(22, 64, (u, v) => surface(mix(-4.28, -1.86, v), u * tau, 0.192)),
    coat,
  )
  lead.renderOrder = 3
  const pieces = Array.from({ length: 12 }, (_, i) => {
    const geo = grid(21, 15)
    mesh(root, geo, coat).renderOrder = 3
    const a = -1.86 + i * 0.592
    const drift = V(0.028 * sin(i * 9), 0.37 * cos(1.48 * i), 0.27 * sin(i * 2))
    return { geo, i, a, drift }
  })
  const damage = ring(root, coral, line(-1.86), 0.497, 0.044)
  const coenzyme = instances(root, bead, 123, tissue('#ffba5c', { glow: 0.47 }))
  const rng = seed(8217)
  const pool = Array.from({ length: 123 }, () => [-1.68 + 6.78 * rng(), rng() * tau, rng()])
  const enzyme = factor(root, violet, 7)
  enzyme.scale.setScalar(0.377)
  enzyme.position.copy(line(1.93)).add(V(0, 0.16, 0.46))
  return (t, { settings }) => {
    const sever = ease(t, 9.8, 14.12),
      fall = ease(t, 30.28, 39.31),
      breakup = ease(t, 40, 49)
    lead.visible = settings.anatomy
    damage.visible = t >= 9 && t < 18.6
    damage.scale.setScalar(0.61 + 0.21 * sin(t * 4.77))
    appear(enzyme, span(t, 17.81, 21.11, 37.16, 39.09), 0.369)
    enzyme.rotation.set(0.25 * t, 0.27 * t, 0.19)
    for (const { geo, i, a, drift } of pieces) {
      const u = ease(t, 39 + i * 0.32, 45.19 + i * 0.32)
      const gap = i === 0 ? 0.32 * sever : 0.08 * u
      geo.reshape((q, f) => {
        const x = mix(a + gap, a + 0.592 - 0.079 * u, f)
        const rounded = Math.pow(Math.max(0, sin(PI * f)), 0.34)
        const strength = i === 0 && f < 0.5 ? sever : u
        const radius = 0.192 * mix(1, rounded * 1.16, strength)
        return surface(x, q * tau, radius).addScaledVector(drift, u)
      })
    }
    coenzyme.count = 0
    for (const [x, a, q] of pool) {
      const value = x + 0.036 * sin(t * 0.91 + q * 10)
      const pose = surface(value, a + 0.28 * sin(t * 0.52), 0.146)
      if (pose.x < -1.56 && sever > 0.5) continue
      coenzyme.addAt(pose, gold, 0.043 * (1 - ease(fall, q * 0.67, q * 0.67 + 0.25)))
    }
    coenzyme.flush()
    const focus = t < 18 ? line(-1.56) : line(1.81)
    return {
      ...shot(t, [
        [0, [-3.41, 0.04, 0], 7.92, 0.13, 0.16],
        [8, [0.03, 0.11, 0], 13.81, -0.23, 0.19],
        [14, [-1.59, -0.28, 0.1], 4.93, 0.19, 0.13],
        [21, [1.84, 0.34, 0.11], 3.69, 0.2, 0.13],
        [32, [2.11, 0.33, 0.13], 2.79, -0.14, 0.21],
        [39, [1.8, 0.2, 0], 4.46, 0.08, 0.11],
        [45, [1.45, 0.02, 0], 7.99, 0.11, 0.19],
        [50, [-0.67, 0, 0], 12.46, -0.11, 0.09],
        [59, [-2.43, 0.04, 0.13], 10.63, -0.34, 0.21],
      ]),
      marks: { axon: focus, soma: soma.core, sarm: enzyme, nad: line(2.32) },
      strip: breakup ? 'Distal segment · fate of soma unknown' : 'Local view · NAD⁺ enlarged',
      tint: '#132f47',
    }
  }
}

export function whole(root) {
  const hand = group(root)
  const material = tissue('#528f9e', { texture: 6, rim: 0.63, soft: true, shine: 13 })
  sweep(
    hand,
    material,
    [
      [0, -4.11, 0, 0.78, 0.42],
      [0, -2.73, 0, 1.04, 0.55],
      [0, -1.24, 0, 1.92, 0.58],
      [0, -0.52, 0, 2.11, 0.48],
      [0, -0.13, 0, 1.96, 0.41],
      [0, 0.21, 0, 1.38, 0.14],
      [0, 0.24, 0, 0.07, 0.056],
    ],
    { sides: 58, steps: 62 },
  )
  const fingers = Array.from({ length: 5 }, (_, i) => {
    const a = (i - 2) * 0.312,
      h = [2.14, 2.87, 3.15, 2.82, 2.32][i]
    const path = (v) =>
      V((i - 2) * 0.85 + h * v * sin(a), -0.381 + h * v * cos(a), 0.18 * sin(i * 1.61) * v)
    sweep(
      hand,
      material,
      [
        [0, 0.416],
        [0.15, 0.41],
        [0.53, 0.378],
        [0.85, 0.336],
        [0.95, 0.247],
        [1, 0.057],
      ].map(([u, r]) => [...path(u).toArray(), r, r * 0.89]),
    )
    return { path }
  })
  const web = group(hand)
  const sites = []
  const rng = seed(7247)
  const sheets = []
  for (let j = 0; j < 4; j++) {
    const at = (u, v) => {
      const f = 0.91 * v
      return fingers[j]
        .path(f)
        .lerp(fingers[j + 1].path(f), u)
        .add(V(0, 0.14 * sin(PI * u) * v, 0.19 - 0.27 * v))
    }
    const grid = mesh(
      web,
      new T.PlaneGeometry(1, 1, 32, 22),
      tissue('#8b5a6b', { soft: true, rim: 0.25, side: T.DoubleSide }),
    )
    sheets.push({ at, grid })
    for (let i = 0; i < 320; i++) {
      const row = i % 22,
        col = Math.floor(i / 22)
      const v = (row + rng() * 0.61) / 22
      const u = (col + rng() * 0.74) / 15
      const p = at(u, v)
      if (u < 0.18 || u > 0.82) continue
      p.z += 0.073 + 0.18 * rng()
      sites.push({ p, v, d: rng() * 0.11, r: 0.058 + 0.051 * rng() })
    }
  }
  const dots = instances(web, bead, sites.length, tissue('#ffc7a9', { rim: 0.48, texture: 5 }))
  return (t, { settings }) => {
    const clear = ease(t, 9.1, 34.26)
    for (const { grid, at } of sheets) {
      const attr = grid.geometry.attributes.position
      const uv = grid.geometry.attributes.uv
      grid.visible = clear < 1 && settings.anatomy
      if (!grid.visible) continue
      for (let j = 0; j < uv.count; j++) {
        const p = at(uv.getX(j), uv.getY(j) * (1 - clear))
        attr.setXYZ(j, p.x, p.y, p.z)
      }
      attr.needsUpdate = true
      grid.geometry.computeVertexNormals()
      grid.geometry.boundingSphere = null
    }
    dots.count = 0
    for (const { p, v, r, d } of sites) {
      const u = 1 - ease(clear, 1 - v - 0.086, 1 - v + d)
      if (u > 0.001) dots.addAt(p, clear + v > 0.79 ? '#ffa667' : '#ca756b', r * u)
    }
    dots.flush()
    hand.rotation.z = -0.42 + 0.31 * ease(t, 3, 46)
    hand.rotation.y = 0.33 * sin(t * 0.18)
    return {
      ...shot(t, [
        [0, [0, -0.37, 0], 10.96, 0.16, 0.17],
        [12, [0.06, 0.53, 0], 8.81, 0.26, 0.14],
        [20, [0.34, 0.78, 0.13], 6.29, -0.17, 0.07],
        [31, [0, 0.19, 0], 9.53, 0.14, 0.18],
        [41, [0, -0.32, 0], 11.48, 0.34, 0.18],
        [51, [0, -0.14, 0], 12.26, 0.03, 0.13],
      ]),
      marks: { tissue: hand, web: world(hand, [0.72, 1.46 * (1 - clear), 0.15]) },
      strip: 'Limb plate · regression between digits',
      tint: '#22314b',
    }
  }
}
