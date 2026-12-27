import {
  T,
  V,
  group,
  mesh,
  ell,
  bead,
  instances,
  tissue,
  grid,
  curve,
  light,
  world,
  shot,
  seed,
  sin,
  cos,
  mint,
  sky,
  PI,
  tau,
  ease,
  mix,
  span,
  appear,
  loop,
} from '../../../journeys/source/metabolism/art.js'
import { fold } from '../../../journeys/source/assets/prepared/mitochondrion.mjs'
import { mitochondrion } from '../../../journeys/source/shared/mitochondrion.js'
import { bilayer } from '../../../journeys/source/metabolism/membrane.js'
import { carrier } from '../../../journeys/source/metabolism/molecules.js'
import { ion, pool, nucleotide } from '../art/energy.js'
import { respiratoryChain } from './machines.js'

export function problem(root) {
  const model = nucleotide(root, 6.4)
  return (t, { settings, reduce }) => {
    const gap = ease(t, 6, 11)
    const ambient = settings.activity && !reduce ? t : 0
    model.pose(V(-1.4 * gap, 0, 0), V(2.43 * gap, 1.2 * gap, 0), 0.16 + 0.08 * sin(ambient * 0.33))
    return {
      ...shot(t, [
        [0, [0, 0, 0], 6.02, -0.37, 0.27],
        [7, [0, 0, 0], 5.89, 0.19, 0.11],
        [13, [0.05, 0.4, 0], 8.89, -0.07, 0.07],
        [26, [0.06, 0.4, 0], 10.13, 0.18, 0.12],
      ]),
      marks: { atp: model.g, adp: model.g, phosphate: model.phosphate },
      tint: '#34284d',
      strip: t < 8 ? 'ATP · three phosphates' : 'ADP + inorganic phosphate',
    }
  }
}
export function arrival(root) {
  const mito = mitochondrion(root)
  const lip = group(mito.g, ...fold(6, 0.5, 0))
  const mark = light(lip, '#ffcd82', 1.15, V(), 0.58)
  return (t, { settings }) => {
    mark.visible = settings.anatomy
    mark.material.opacity = 0.55 * ease(t, 7, 11)
    return {
      ...shot(t, [
        [0, [0, 0, 0], 8.91, -0.48, 0.22],
        [8, [0, 0, 0], 7.94, 0.13, 0.03],
        [15, [0, -0.12, 0], 6.8, 0.19, 0.23],
        [20, [0, -0.07, 0], 3.34, 0.24, 0.19],
      ]),
      marks: { organelle: mito.g, inner: lip },
      strip: 'A crista · schematic cutaway',
      tint: '#382331',
    }
  }
}

// A magnified fold. The central blue region opens downward into the space
// between the membranes. The matrix lies along the outer edge of this U.
export function sides(root) {
  const g = group(root)
  const path = curve(
    [-5, -1.54, 0],
    [-2, -1.54, 0],
    [-0.85, -1.31, 0],
    [-0.83, 0.16, 0],
    [-0.91, 1.14, 0],
    [-0.57, 1.89, 0],
    [0, 2, 0],
    [0.68, 1.71, 0],
    [0.79, 0.35, 0],
    [0.57, -1.37, 0],
    [2, -1.54, 0],
    [5, -1.54, 0],
  )
  const samples = Array.from({ length: 161 }, (_, i) => path.getPointAt(i / 160))
  const normals = Array.from({ length: 161 }, (_, i) => {
    const d = path.getTangentAt(i / 160)
    return V(-d.y, d.x, 0)
  })
  for (const sign of [-1, 1]) {
    mesh(
      g,
      grid(160, 16, (u, v, i) =>
        samples[i]
          .clone()
          .addScaledVector(normals[i], sign * 0.097 + 0.083 * sin(u * 37) * v)
          .add(V(0, 0, -v * 2)),
      ),
      tissue(sign > 0 ? '#c76247' : '#893a40', { side: T.DoubleSide, texture: 3.55, soft: true }),
    )
  }
  mesh(
    g,
    grid(160, 6, (u, v, i) => samples[i].clone().addScaledVector(normals[i], 0.097 * (2 * v - 1))),
    tissue('#feaa7a', { side: T.DoubleSide }),
  )
  const outer = bilayer(g, {
    wide: 11,
    half: 0.116,
    y: -2.89,
    z: -0.98,
    deep: 2.1,
    color: '#b45a41',
    inner: '#ab6349',
  })
  const matrix = group(g, 1.49, 0.29, 0),
    space = group(g, -0.03, 0.71, 0),
    inner = group(g, 0.78, 0.51, 0)
  const dots = instances(g, bead, 110)
  const flow = curve(
    [-3.4, -2, 0],
    [0, -2.05, 0],
    [0.08, -1.02, 0],
    [-0.074, 0.04, 0],
    [0, 1.43, 0],
  )
  return (t, { settings, reduce }) => {
    const s = settings.activity && !reduce ? t : 0
    outer.g.visible = settings.anatomy
    dots.count = 0
    for (let i = 0; i < 35; i++) {
      const a = i * 2.399
      const p = flow.getPointAt(loop(i / 35 + s * 0.042))
      p.x += 0.28 * cos(a)
      p.y += 0.14 * sin(a)
      dots.addAt(p, '#69baff', 0.072 * ease(t, 13, 20))
      for (const k of [-1, 1])
        dots.addAt(
          [
            k * (1.31 + (i % 6) * 0.49 + 0.085 * sin(a + s)),
            (i % 7) * 0.59 - 1 + 0.09 * cos(a + s),
            -0.43 + 0.45 * sin(a),
          ],
          mint,
          0.069 * ease(t, 5, 10),
        )
    }
    dots.flush()
    const angle = ease(t, 29, 38)
    g.rotation.z = angle * PI * 0.5
    const pose = shot(t, [
      [0, [0, 0, 0], 7.45, 0.15, 0.23],
      [9, [0.54, 0.48, 0], 6.39, -0.22, 0.09],
      [19, [0, -0.19, 0], 8.1, 0.13, 0.07],
      [28, [0.06, -0.01, 0], 8.06, 0.18, 0.13],
      [38, [-0.41, 0.77, 0], 2.28, 0, 0.11],
    ])
    if (t > 28) pose.target.lerp(world(inner), angle)
    return {
      ...pose,
      marks: { matrix, space, inner },
      tint: '#382338',
      strip: t < 15 ? 'Mint · matrix' : 'Blue · space inside a fold',
    }
  }
}

export function partition(root) {
  bilayer(root, {
    wide: 13,
    half: 0.62,
    deep: 3.2,
    z: -1.62,
    color: '#df805b',
    inner: '#90495f',
  })
  const dots = instances(root, bead, 50)
  for (let i = 0; i < 25; i++)
    for (const k of [1, -1])
      dots.addAt(
        [((i % 10) - 4.5) * 0.97, k * (1.13 + (i % 3) * 0.39), -0.15 + 0.2 * cos(i)],
        k === 1 ? mint : '#79bafd',
        0.075,
      )
  dots.flush()
  return (t) => ({
    ...shot(t, [
      [0, [0, 0, 0], 6.52, 0.02, 0.24],
      [8, [0, 0, 0], 8.11, 0.24, 0.1],
    ]),
    marks: { matrix: V(0, 1.54, 0) },
    strip: 'Matrix above · intermembrane space below',
    tint: '#2f3048',
  })
}

export function electrons(root) {
  const rig = respiratoryChain(root)
  const steps = [
    [0, 0],
    [9, 0.044],
    [17, 0.35],
    [26, 0.54],
    [35, 0.69],
    [44, 0.92],
    [52, 1],
    [61, 1],
  ]
  return (t, { settings }) => {
    const k = steps.findLastIndex(([time]) => time < t)
    const i = Math.max(0, k)
    const [a, u] = steps[i],
      [b, v] = steps[i + 1]
    const travel = mix(u, v, ease(t, a, b))
    rig.pose(travel)
    rig.membrane.visible = settings.anatomy
    const focus = world(rig.points.electron)
    const pose = shot(t, [
      [0, [-6.6, 2, 1], 14.39, -0.26, 0.21],
      [8, [-8.1, 4, 2.5], 9.65, -0.28, 0.03],
      [16, [-4.2, 1, 1.4], 9.18, 0.15, 0.11],
      [24, [-1.19, 0.5, 1.37], 10.43, 0.25, 0.19],
      [31, [1.71, 0.21, 0.48], 10.64, -0.17, 0.18],
      [35, [2.33, -1.72, 1.36], 8.52, -0.18, -0.21],
      [42, [6.5, -1.8, 1.17], 7.88, 0.21, -0.11],
      [47, [8, -0.54, 0.78], 9.31, 0.24, 0.13],
      [55, [8, 0.2, 0.84], 8.78, -0.27, 0.12],
      [61, [7.53, 0.2, 0.52], 11.5, -0.26, 0.13],
    ])
    pose.target.lerp(focus, 0.57 * span(t, 6, 10, 20, 29) + 0.41 * span(t, 34, 38, 44, 50))
    return {
      ...pose,
      marks: rig.points,
      tint: '#1f3149',
      strip: t < 21 ? 'NADH → I → Q' : t < 36 ? 'Q → III' : 'III → cytochrome c → IV → oxygen',
    }
  }
}
export function gradient(root) {
  const rig = respiratoryChain(root)
  const cloud = pool(root, 25, 4.4, 174)
  const moving = [-7.6, 1.87, 8.18].map((x) => ({ x, g: ion(root, 0.242) }))
  return (t, { settings }) => {
    rig.pose(0.76, 1)
    rig.membrane.visible = settings.anatomy
    const contrast = ease(t, 4, 31)
    cloud(settings.activity ? t : 0, contrast)
    for (const [i, { x, g }] of moving.entries()) {
      const n = i === 0 ? 0 : 17 + i * 1.1
      const u = loop(Math.max(0, t - n) / 9)
      const y = mix(3.24, -3.68, ease(u, 0.11, 0.89))
      g.position.set(x + 0.28 * sin(u * tau), y, 3.86)
      appear(g, i && t < n ? 0 : t < 4 && i === 0 ? 1 : span(u, 0, 0.08, 0.9, 1), 0.26)
    }
    return {
      ...shot(t, [
        [0, [-7.4, 2.63, 2.8], 8.36, 0.06, 0.12],
        [8, [-7.21, 0.05, 2.15], 12.46, -0.22, 0.19],
        [15, [-6.43, 0, 2.32], 13.49, 0.18, 0.07],
        [20, [4, 0, 1.38], 17.47, 0.04, 0.12],
        [28, [4.81, 0.26, 0.44], 18.74, 0.18, 0.19],
        [35, [0.06, 0, 0], 26.4, -0.19, 0.12],
        [42, [-1.31, -1.19, 1.31], 17.78, 0.09, 0.08],
        [51, [-0.62, -1.78, 1.1], 11.36, -0.1, 0.07],
      ]),
      marks: {
        ...rig.points,
        proton: t < 19 ? moving[0].g : moving[1].g,
        difference: V(1.33, -2.52, 3.61),
      },
      tint: '#29264b',
      strip: 'Matrix above · H⁺ moves down in this view',
    }
  }
}
export function spend(root) {
  const pump = carrier(root, sky, 1.69)
  const membrane = bilayer(root, { wide: 21, half: 1.06, deep: 3.84, slots: [[0, 1.71]], z: -1.74 })
  const symbol = nucleotide(root, 3.32)
  const cargo = ell(root, tissue('#e177a6', { glow: 0.16 }), V(), 0.262)
  const pool = instances(root, bead, 30)
  const rng = seed(612)
  for (let i = 0; i < 30; i++)
    pool.addAt([(rng() - 0.5) * 16, -2.8 - rng() * 1.9, -rng() * 1.1], '#e98bbc', 0.156)
  pool.flush()
  return (t, { settings }) => {
    const capture = ease(t, 8, 18),
      down = ease(t, 30, 38),
      closed = ease(t, 19, 25),
      open = ease(t, 26, 32)
    membrane.g.visible = pool.visible = settings.anatomy
    pump.pose(1 - closed, open)
    cargo.position.set(0.07, 3.7 * (1 - capture) - 4.2 * down, 0)
    const dock = span(t, 11, 21, 34, 42)
    symbol.pose(
      V(-2.81 + dock * 0.88, 3.14 - dock * 1.51, 0.71),
      V(0.76, 1.13, 0).multiplyScalar(ease(t, 28, 41)),
      0.22,
    )
    return {
      ...shot(t, [
        [0, [-2.48, 3.1, 0.65], 5.35, 0.14, 0.3],
        [10, [-0.4, 1.26, 0], 11.42, -0.21, 0.14],
        [22, [-0.57, 1.35, 0.23], 8.88, 0.22, 0.13],
        [32, [0, -0.89, 0], 10.36, -0.11, -0.08],
        [39, [0, 0, 0], 14, 0.07, 0.16],
        [48, [-1.8, 3.26, 0.12], 6.73, -0.19, 0.12],
      ]),
      marks: { pump: pump.g, atp: symbol.g, adp: symbol.g },
      strip: 'Another membrane · cargo shown in pink',
      tint: '#1c3d4e',
    }
  }
}
