import {
  T,
  V,
  mesh,
  ell,
  group,
  tube,
  instances,
  bead,
  tissue,
  grid,
  light,
  world,
  shot,
  seed,
  ease,
  mix,
  sin,
  cos,
  PI,
  tau,
  loop,
  span,
  appear,
  gold,
  mint,
  violet,
} from '../../../journeys/source/metabolism/art.js'
import { mitochondrion } from '../../../journeys/source/shared/mitochondrion.js'
import { factor } from '../art/strand.js'
import { boundary } from './proteins.js'

// The external contour and concentration marks share one radius. The gold
// dots represent a single solute. Motion is a diagram of an imbalance.
function roundCell(root, color = '#4d98be') {
  const g = group(root)
  const skin = ell(
    g,
    tissue(color, { texture: 5, opacity: 0.26, rim: 0.97, soft: true }),
    V(),
    2.38,
  )
  skin.renderOrder = 4
  const n = ell(g, tissue('#9a73bb', { rim: 0.39, soft: true, texture: 6 }), [0.08, 0.08, 0], 0.91)
  ell(n, '#754fa0', [0.21, 0.23, 0.82], 0.28)
  const organelle = mitochondrion(g).g
  organelle.position.set(1.29, 0.07, 0.51)
  organelle.rotation.z = 1.06
  organelle.scale.setScalar(0.24)
  const specks = instances(g, bead, 441)
  const rng = seed(2486)
  for (let i = 0; i < 441; i++) {
    const u = i * 2.4,
      h = 2 * rng() - 1,
      r = Math.sqrt(1 - h * h)
    const p = V(r * cos(u), h, r * sin(u)).multiplyScalar(1.13 + 1.18 * rng())
    if (p.z > 0.32 && p.x > 0.04 && Math.abs(p.y) < 1) continue
    specks.addAt(p, ['#499bb8', '#5fbab3', '#a573ac'][i % 3], 0.027 + 0.097 * rng() ** 3)
  }
  specks.flush()
  return { g, skin, n, organelle, specks }
}
export function failure(root) {
  const model = roundCell(root)
  const ions = instances(root, bead, 150, tissue('#ffba58', { rim: 0.41, glow: 0.46 }))
  const rng = seed(867)
  const path = Array.from({ length: 150 }, (_, i) => [
    2.4 * i,
    rng() * 0.61 + 2.64,
    rng() * 0.83 + 1.11,
    rng(),
    rng(),
  ])
  return (t, { settings }) => {
    model.skin.visible = settings.anatomy
    const slack = ease(t, 17, 34)
    const radius = 1 + 0.106 * slack
    model.g.scale.setScalar(radius)
    model.g.rotation.y = 0.21 * sin(0.17 * t)
    ions.count = 0
    for (const [angle, out, inside, a, b] of path) {
      const travel = a < 0.094 ? 1 : a > 0.49 ? 0 : ease(slack, a - 0.09, a + 0.35)
      const r = mix(out, inside, travel) + 0.061 * sin(t * 0.93 + angle)
      ions.addAt(
        V(
          r * cos(angle + 0.09 * sin(t * 0.5 + b)),
          r * sin(angle + 0.09 * sin(t * 0.5 + b)),
          0.77 * (b - 0.5),
        ).multiplyScalar(radius),
        gold,
        0.061 * (1 - 0.73 * ease(t, 33, 43)),
      )
    }
    ions.flush()
    const pose = shot(t, [
      [0, [0, 0, 0], 10.06, -0.29, 0.26],
      [10, [0.11, 0, 0], 8.84, 0.13, 0.11],
      [21, [0.55, 0, 0], 8.96, -0.17, 0.18],
      [33, [0, 0, 0], 10.45, 0.24, 0.06],
      [45, [1.21, 0.05, 0.43], 4.76, 0.27, 0.09],
      [52, [1.26, 0.07, 0.51], 2.73, -0.07, 0.11],
    ])
    pose.target.lerp(world(model.organelle), ease(t, 35, 48))
    return {
      ...pose,
      marks: { cell: model.n, gradient: V(-2.43 * radius, 0.31, 0), organelle: model.organelle },
      strip: 'Loss of a gradient · one possible injury',
      tint: '#10374b',
    }
  }
}

export function removal(root) {
  const cutter = factor(root, mint, 7)
  const strands = Array.from({ length: 4 }, (_, i) => {
    const g = group(root, -2.1 + i * 1.38, 0, 0)
    const color = ['#8a6fc7', '#6472ba', '#b887c7', '#626999'][i]
    const pieces = [-1, 1].map((side) => {
      const h = group(g)
      for (let k = 0; k < 2; k++)
        tube(
          h,
          color,
          Array.from({ length: 66 }, (_, j) => {
            const a = k * PI + j * 0.29
            return [0.142 * cos(a), side * j * 0.047, 0.142 * sin(a)]
          }),
          0.089,
          134,
          6,
        )
      return { side, h }
    })
    return { g, pieces }
  })
  return (t, { settings }) => {
    const x = mix(-3.4, 3.41, ease(t, 0.42, 16.17))
    cutter.position.set(x, 0.17 * sin(t * 0.76), 0.39)
    cutter.rotation.set(0.17 * t, -0.53 * t, 0.13)
    for (const { g, pieces } of strands) {
      const cut = ease(x, g.position.x - 0.27, g.position.x + 0.68)
      for (const { side, h } of pieces) {
        h.position.set(-side * 0.19 * cut, side * (0.032 + cut * 0.73), -0.15 * cut)
        h.rotation.z = side * 0.11 * cut
        h.children[1].visible = settings.anatomy
      }
    }
    return {
      ...shot(t, [
        [0, [-1.31, 0.02, 0.01], 8.76, -0.32, 0.11],
        [8, [0.01, 0, 0], 9.11, 0.16, 0.24],
        [14, [1.43, 0.06, 0.16], 7.46, 0.27, 0.14],
        [19, [0.35, 0, 0], 12.86, -0.26, 0.23],
      ]),
      marks: { caspase: cutter },
      strip: 'Caspase · selected targets',
      tint: '#262441',
    }
  }
}
export function clearance(root) {
  const cell = roundCell(root, '#9271c3')
  cell.g.position.x = -1.14
  const fragments = Array.from({ length: 9 }, (_, i) => {
    const p = group(root)
    const r = 0.26 + 0.134 * (i % 3)
    const a = (tau * (i - 0.5)) / 9
    ell(
      p,
      tissue('#af86d4', { opacity: 0.56, rim: 0.56, texture: 3, soft: true }),
      V(),
      r,
    ).renderOrder = 4
    ell(p, '#8060a9', [0, 0, 0], r * 0.63)
    return { p, r, a, i }
  })
  const neighbor = group(root)
  const envelope = mesh(
    neighbor,
    grid(56, 38),
    tissue('#3f99ae', { texture: 4, opacity: 0.47, rim: 1.16, side: T.DoubleSide, soft: true }),
  )
  envelope.renderOrder = 6
  ell(neighbor, tissue('#327791', { rim: 0.42, texture: 3 }), [1.06, 0.2, 0], 0.838, 0.71, 0.69)
  const pit = ell(
    neighbor,
    tissue('#8cc8a3', { opacity: 0.28, rim: 0.89, soft: true }),
    [-0.74, 0, 0.21],
    1.17,
  )
  pit.renderOrder = 5
  return (t, { settings }) => {
    const shrink = ease(t, 1.89, 11.23),
      split = ease(t, 6.69, 14.62),
      eat = ease(t, 17.43, 29.77),
      clear = ease(t, 30.3, 36.82)
    cell.skin.visible = settings.anatomy
    cell.specks.visible = settings.anatomy
    appear(cell.g, (1 - 0.53 * shrink) * (1 - ease(t, 10, 16)))
    cell.g.rotation.y = t * 0.26
    for (const { p, a, i } of fragments) {
      const d = 0.536 + 1.48 * (1 - shrink) + 0.42 * split + 0.219 * sin(i * 4)
      p.position.set(-1.14 + d * cos(a), d * sin(a), 0.36 * sin(a * 3))
      p.position.lerp(V(-0.64 + 0.63 * cos(a), 0.63 * sin(a), 0.27 * cos(5 * a)), eat)
      appear(p, ease(t, 2.37 + 0.33 * i, 8 + 0.28 * i) * (1 - clear))
    }
    neighbor.position.x = mix(6.46, 0.46, eat)
    const open = span(t, 13.81, 23, 25.1, 31)
    envelope.geometry.reshape((u, v) => {
      const a = u * tau,
        b = PI * v,
        r = sin(b) * 2.14
      const lip = 1.48 * open * ease(v, 0.44, 0.87)
      return [2.29 * cos(b) - lip + 3.31 * open * ease(v, 0.811, 1), r * cos(a), r * sin(a)]
    })
    appear(pit, ease(t, 26.66, 31), 1.28)
    return {
      ...shot(t, [
        [0, [-1.13, 0, 0], 8.57, 0.16, 0.21],
        [9, [-1.11, 0, 0], 6.21, -0.14, 0.17],
        [15, [-1.01, 0, 0], 5.94, 0.21, 0.13],
        [22, [0.93, 0, 0.26], 9.92, -0.11, 0.21],
        [30, [0.06, 0, 0], 8.1, 0.26, 0.21],
        [37, [0.27, 0, 0], 8.93, -0.18, 0.18],
      ]),
      marks: {
        cell: cell.g,
        fragment: fragments[2].p,
        phagocyte: world(neighbor, [-1.19, 1.46, 0.41]),
      },
      strip: 'Apoptosis · prompt engulfment',
      tint: '#192d45',
    }
  }
}
export function necroptosis(root) {
  const membrane = boundary(root, true)
  const kinase = factor(root, violet, 2)
  const plate = group(root)
  const molecules = Array.from({ length: 5 }, (_, i) => {
    const g = group(plate)
    const protein = factor(g, i ? '#b48641' : '#eba946', 5)
    protein.scale.setScalar(0.91)
    const tag = ell(g, tissue(gold, { glow: 0.58 }), [-0.36, 0.54, 0], 0.177)
    light(tag, gold, 9)
    const a = (i * tau) / 5
    return { g, tag, i, a }
  })
  const ions = instances(root, bead, 106, tissue('#85d7f0', { glow: 0.38, rim: 0.63 }))
  const rng = seed(122)
  const pool = Array.from({ length: 106 }, () => [rng(), rng(), rng()])
  return (t, { settings }) => {
    const activate = ease(t, 8.59, 13.26),
      gather = ease(t, 16, 26.8),
      breakage = ease(t, 26, 36.39)
    membrane.pose(breakage)
    membrane.tails.visible = settings.anatomy
    kinase.position.set(-3 + 1.71 * span(t, 1, 9.25, 12.36, 17.49), 3.04, 0)
    kinase.rotation.set(0.19 * t, -0.37 * t, 0)
    for (const { g, tag, a, i } of molecules) {
      const start = i ? V(cos(a) * 4.16, 3.45 + sin(a) * 1.13, sin(a) * 2.31) : V(0.15, 2.58, 0.06)
      g.position.copy(start).lerp(V(1.24 * cos(a), 1.03, 1.24 * sin(a)), gather)
      g.rotation.y = a + t * 0.13
      appear(g, i ? ease(t, 11.46 + i * 0.58, 16.17 + i * 0.51) : 1, 0.83)
      appear(tag, i ? 1 : activate, 0.177)
    }
    ions.count = 0
    for (let [a, b, d] of pool) {
      const f = loop(0.147 * t + a)
      const u = breakage * f
      const x = 2.84 * (b - 0.5) * Math.pow(Math.abs(u - 0.57) * 2 + 0.49, 2)
      ions.addAt(
        [x, 0.91 - 5.73 * u + 1.76 * d, (d - 0.5) * 1.47],
        '#7bdcef',
        0.058 * span(f, 0, 0.14, 0.9, 1),
      )
    }
    ions.flush()
    return {
      ...shot(t, [
        [0, [-1.47, 2.42, 0], 8.78, -0.14, 0.17],
        [11, [-0.64, 2.88, 0], 5.43, 0.21, 0.08],
        [20, [0, 2.1, 0.11], 10.22, -0.22, 0.49],
        [28, [0, 0.5, 0], 7.93, 0.21, 0.63],
        [37, [0.13, 0.01, 0], 8.95, 0.33, 0.14],
        [49, [0.09, -0.21, 0], 10.11, -0.19, -0.41],
        [57, [0, 0, 0], 10.74, -0.23, 0.24],
      ]),
      marks: { kinase, effector: molecules[0].g, surface: V(1.96, 0.04, 1.22) },
      strip: 'Plasma membrane · cell interior above',
      tint: '#12364b',
    }
  }
}
