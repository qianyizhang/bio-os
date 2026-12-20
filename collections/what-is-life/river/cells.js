import {
  T,
  V,
  mesh,
  ell,
  bead,
  orb,
  bar,
  group,
  instances,
  tissue,
  grid,
  tube,
  light,
  world,
  curve,
  seed,
  sin,
  cos,
  PI,
  tau,
  ease,
  shot,
  span,
  mix,
  loop,
  appear,
  ring,
  gold,
  mint,
} from '../../../journeys/source/metabolism/art.js'
import { mitochondrion } from '../../../journeys/source/shared/mitochondrion.js'

// The slightly polygonal cut edge, teal sheets and warm organelles distinguish
// the hepatocyte on every return. The section is constructed in cell space.
function rim(parent, points, width, material) {
  return mesh(
    parent,
    new T.TubeGeometry(new T.CatmullRomCurve3(points, true), points.length * 2, width, 8, true),
    material,
  )
}
function pointOnEnvelope(u, v) {
  const a = u * tau
  const b = 1.08 + v * (PI - 1.08)
  const k =
    (1 + 0.048 * sin(a * 6 + 0.3) + 0.08 * cos(3 * a + 0.2) + 0.017 * sin(11 * a - 3 * b)) * sin(b)
  return V(
    2.22 * k * cos(a),
    2.07 * k * sin(a),
    1.73 * cos(b) + 0.098 * sin(4 * a) * sin(b) + 0.09 * k,
  )
}
function nucleus(parent, scale = 1) {
  const g = group(parent)
  g.scale.setScalar(scale)
  const rng = seed(762)
  const shell = ell(
    g,
    tissue('#b19bef', { texture: 5, soft: true, rim: 1.13, opacity: 0.42 }),
    [0, 0, 0],
    0.96,
    0.94,
    0.88,
  )
  shell.renderOrder = 3
  ell(g, tissue('#321f61', { texture: 3, shine: 11 }), [0, 0, -0.106], 0.879, 0.853, 0.723)
  ell(
    g,
    tissue('#ffabbb', { soft: true, texture: 11, glow: 0.082 }),
    [-0.29, 0.08, 0.5],
    0.283,
    0.24,
    0.21,
  )
  const pores = instances(g, new T.TorusGeometry(1, 0.28, 6, 12), 100)
  const z = V(0, 0, 1)
  for (let i = 0; i < 100; i++) {
    const a = i * 2.39996,
      h = 1 - (2 * (i + 0.5)) / 100
    const n = V(Math.sqrt(1 - h * h) * cos(a), Math.sqrt(1 - h * h) * sin(a), h)
    pores.addAt(
      n.clone().multiply(V(0.964, 0.941, 0.884)),
      '#c9c0f8',
      0.032,
      0.032,
      0.032,
      new T.Quaternion().setFromUnitVectors(z, n),
    )
  }
  pores.flush()
  for (let j = 0; j < 6; j++) {
    const path = Array.from({ length: 37 }, (_, i) => {
      const a = i * 0.12 + j * 1.63
      const d = 0.43 + 0.3 * rng()
      const x = cos(a) * d,
        y = sin(a) * d
      return [x, y, 0.78 * Math.sqrt(1 - x * x - y * y) + rng() * 0.05 - 0.055]
    })
    tube(g, j % 2 ? '#aa74c9' : '#8373d6', path, 0.018, 110, 6)
  }
  return g
}
export function hepatocyte(parent) {
  const g = group(parent),
    surroundings = group(g)
  const rng = seed(8904)
  const color = '#299d96'
  mesh(
    surroundings,
    grid(112, 56, pointOnEnvelope),
    tissue(color, { side: T.DoubleSide, texture: 5, soft: true, shine: 19, rim: 0.62 }),
  )
  const edge = Array.from({ length: 108 }, (_, i) => pointOnEnvelope(i / 108, 0))
  const lip = rim(surroundings, edge, 0.055, tissue('#76e8cf', { texture: 7, rim: 0.6 }))
  rim(
    surroundings,
    edge.map((p) =>
      p
        .clone()
        .multiply(V(0.98, 0.98, 1))
        .add(V(0, 0, -0.07)),
    ),
    0.036,
    '#278273',
  )
  const core = nucleus(g, 0.91)
  core.position.set(-0.22, 0.06, 0.2)
  const rough = group(surroundings)
  const dots = instances(rough, bead, 900)
  for (const sign of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const shape = (u, v) => {
        const a = (sign === 1 ? 0.52 : 3.79) + u * 1.96 + 0.048 * sin(v * 4 + 3 * u)
        const r = 0.98 + 0.117 * j + 0.08 * sin(3 * a + v) + 0.026 * sin(11 * a + v * 5)
        return V(
          r * cos(a),
          r * sin(a),
          -0.58 + 1.0 * v + 0.091 * sin(7 * a + j * 0.34) + 0.045 * sin(11 * a + v),
        )
      }
      mesh(
        rough,
        grid(64, 9, shape),
        tissue(sign === 1 ? '#357fa6' : '#427c96', { side: T.DoubleSide, texture: 8, rim: 0.52 }),
      )
      tube(
        rough,
        '#83cfda',
        Array.from({ length: 49 }, (_, i) => shape(i / 48, 1)),
        0.023,
        66,
        6,
      )
      for (let n = 0; n < 28; n++) dots.addAt(shape(rng(), 0.91 + 0.12 * rng()), '#efcedd', 0.022)
    }
  }
  const organelles = []
  for (const [x, y, z, a, s] of [
    [1.27, -0.33, 0.51, 1.06, 0.19],
    [1.18, 0.77, 0.48, -0.9, 0.141],
    [-1.43, 0.26, 0.38, 1.43, 0.149],
    [-1.18, -0.79, 0.67, 0.69, 0.168],
    [-0.75, 1.24, 0.47, 0.45, 0.14],
    [0.61, -1.15, 0.54, 0.29, 0.13],
    [-0.08, -1.51, 0.38, -0.24, 0.13],
  ]) {
    const o = mitochondrion(g).g
    o.position.set(x, y, z)
    o.rotation.set(-0.1, 0.1, a)
    o.scale.setScalar(s)
    organelles.push(o)
  }
  // Stacked curved cisternae with a trail of small vesicles.
  for (let j = 0; j < 5; j++) {
    const cisterna = Array.from({ length: 15 }, (_, i) => {
      const u = i / 14
      return [
        0.71 + 0.13 * sin(u * PI) + 0.089 * j,
        -0.57 + u * 1.2 + 0.04 * cos(8 * u + j * 0.8),
        0.04 + 0.123 * sin(u * 5),
      ]
    })
    tube(surroundings, '#d29a66', cisterna, 0.046, 32)
  }
  for (let i = 0; i < 430; i++) {
    const a = rng() * tau,
      d = 0.87 + rng() * 0.98
    const r = 0.011 + 0.049 * rng() ** 3
    dots.addAt(
      [d * cos(a), d * sin(a), rng() * 0.98 - 0.36],
      ['#fab080', '#72bbd1', '#daedbc', '#ffb06c'][i % 4],
      r,
    )
  }
  dots.flush()
  const lumen = instances(surroundings, bead, 48, tissue('#f2bc8f', { rim: 0.8, opacity: 0.44 }))
  for (let i = 0; i < 48; i++) {
    const p = pointOnEnvelope(rng(), rng() * 0.2)
    lumen.addAt(p.clone().multiplyScalar(0.83), '#ffc68b', 0.035 + rng() * 0.116)
  }
  lumen.flush()
  const points = instances(surroundings, bead, 380, tissue('#4cbaba', { rim: 0.63 }))
  const up = V(0, 1, 0)
  for (let i = 0; i < 380; i++) {
    const p = pointOnEnvelope(0.32 + 0.18 * rng(), 0.07 + 0.25 * rng())
    const n = p.clone().normalize()
    points.addAt(
      p.addScaledVector(n, 0.08),
      '#bcf2d5',
      0.018,
      0.08 + 0.09 * rng(),
      0.018,
      new T.Quaternion().setFromUnitVectors(up, n),
    )
  }
  points.flush()
  const glow = light(g, '#65ffd7', 6.9, [0, 0, -1.2], 0.24)
  // Retract a display section in the cell's own frame. Carry the illuminated
  // rim with the moving edge instead of fading the entire cell transparent.
  const cap = mesh(
    surroundings,
    grid(112, 28),
    tissue(color, { side: T.DoubleSide, texture: 5, soft: true, rim: 0.68 }),
  )
  const arc = mesh(surroundings, grid(112, 8), tissue('#99f6ce', { rim: 0.9, glow: 0.1 }))
  let last
  function section(open) {
    if (last === open) return
    last = open
    cap.visible = open < 1
    lip.visible = open === 1
    arc.visible = open > 0 && open < 1
    if (!cap.visible) return
    const cover = (1.08 * open - 1.08) / (PI - 1.08)
    cap.geometry.reshape((u, v) => pointOnEnvelope(u, (1 - v) * cover))
    if (arc.visible)
      arc.geometry.reshape((u, v) => {
        const p = pointOnEnvelope(u, cover)
        const edge = V(cos(u * tau), sin(u * tau), 0).multiplyScalar(0.052 * cos(v * tau))
        edge.z = 0.052 * sin(v * tau)
        return p.add(edge)
      })
  }
  section(1)
  return { g, core, lip, organelles, surroundings, glow, rough, section }
}

function brainCell(parent) {
  const g = group(parent),
    rng = seed(812),
    coat = tissue('#517daa', { texture: 7, soft: true, rim: 0.85 })
  ell(g, coat, V(), 0.61, 0.5, 0.33)
  const n = nucleus(g, 0.315)
  n.position.z = 0.16
  function branch(origin, a, width, length, depth) {
    const points = [origin]
    for (let k = 1; k <= 7; k++) {
      const v = a + 0.33 * sin(k * 1.93 + a) + rng() * 0.3 - 0.15
      points.push(
        points
          .at(-1)
          .clone()
          .addScaledVector(V(cos(v), sin(v), 0.1 * (rng() - 0.5)), length / 7),
      )
    }
    const line = curve(...points)
    mesh(
      g,
      grid(8, 25, (u, v) => {
        const axis = line.getTangent(v),
          offset = V(-axis.y, axis.x, 0).normalize()
        return line
          .getPoint(v)
          .addScaledVector(offset, width * cos(u * tau) * (1 - 0.79 * v))
          .addScaledVector(V(0, 0, 1), width * sin(u * tau) * (1 - 0.79 * v))
      }),
      coat,
    )
    if (depth > 0)
      for (const dir of [-1, 1])
        branch(
          points[dir < 0 ? 5 : 7],
          a + dir * (0.43 + 0.39 * rng()),
          width * 0.43,
          length * (0.55 + 0.28 * rng()),
          depth - 1,
        )
    else ell(g, '#70c9eb', points.at(-1), width * 1.26)
  }
  for (let i = 0; i < 7; i++) branch(V(), (i * tau) / 7 + 0.16, 0.165, 0.99 + 0.28 * rng(), 2)
  return { g, core: n }
}
function heartCell(parent) {
  const g = group(parent),
    core = nucleus(g, 0.36)
  core.position.z = 0.24
  const striae = instances(g, bead, 920)
  for (let row = -7; row <= 7; row++) {
    const pos = (u) => {
      const x = 4.12 * (u - 0.5)
      return V(
        x,
        row * 0.098 + 0.05 * cos(x * 2) + Math.sign(row - 0.01) * ease(Math.abs(x), 1, 2.1) * 0.31,
        0.02 + 0.052 * cos(row),
      )
    }
    const path = Array.from({ length: 26 }, (_, i) => pos(i / 25))
    tube(g, row % 2 ? '#d57265' : '#bc574e', path, 0.081, 38, 8)
    for (let j = 0; j < 38; j++)
      striae.addAt(
        pos(j / 37).add(V(0, 0, 0.065)),
        j % 3 ? '#ff9f83' : '#8a3a51',
        0.024,
        0.08,
        0.029,
      )
  }
  striae.flush()
  return { g, core }
}
export function fibroblast(parent) {
  const g = group(parent),
    core = nucleus(g, 0.353)
  core.scale.x *= 1.28
  core.position.z = 0.15
  mesh(
    g,
    grid(44, 63, (u, v) => {
      const x = 4.8 * (v - 0.5),
        a = u * tau,
        d = 0.017 + 0.58 * Math.pow(sin(PI * v), 4) + 0.057 * sin(4 * PI * v) ** 2
      return [x, 0.2 * sin(x * 2) + d * cos(a), 0.5 * d * sin(a)]
    }),
    tissue('#e39645', { side: T.DoubleSide, texture: 4, soft: true }),
  )
  for (const sign of [-1, 1])
    for (let i = 0; i < 6; i++) {
      tube(
        g,
        '#ecc382',
        Array.from({ length: 17 }, (_, j) => {
          const x = sign * (0.38 + j * 0.126)
          return [
            x,
            0.2 * sin(2 * x) + (i - 2.5) * (0.12 + 0.014 * sin(6 * x)),
            0.13 - 0.06 * x * x,
          ]
        }),
        0.012,
        25,
        6,
      )
    }
  return { g, core }
}

export function genome(root) {
  const cell = hepatocyte(root),
    n = brainCell(root),
    m = heartCell(root),
    f = fibroblast(root)
  cell.g.position.set(-3, 2.25, 0)
  n.g.position.set(3, 2.25, 0)
  m.g.position.set(3, -2.25, 0)
  f.g.position.set(-3, -2.25, 0)
  f.g.rotation.z = 0.37
  m.g.rotation.z = -0.2
  const signals = [cell, n, m, f].map((o) => light(o.core, '#c7baff', 4.6, [0, 0, 1.11]))
  return (t, { settings, reduce }) => {
    const drift = settings.activity && !reduce ? sin(0.71 * t) : 0
    for (const l of signals) l.material.opacity = span(t, 39, 42, 48, 51) * (0.61 + 0.08 * drift)
    cell.section(reduce ? 1 : 0.38 + 0.62 * ease(t, 0, 7))
    n.g.position.z = -9 * (1 - span(t, 12, 17, 49, 54))
    f.g.position.z = -10 * (1 - span(t, 28, 34, 49, 54))
    m.g.position.z = -10 * (1 - span(t, 21, 26, 49, 54))
    m.g.scale.x = 1 - 0.065 * Math.pow(Math.max(0, drift), 2)
    cell.surroundings.visible = settings.anatomy
    const view = shot(t, [
      [0, [-3, 2.25, 0.25], 6.95, -0.24, 0.19],
      [7, [-3, 2.25, 0], 6.54, -0.05, 0.07],
      [12, [-3.2, 2.27, 0.62], 3.82, 0.21, 0.16],
      [16, [-0.3, 2.15, 0], 12, 0.02, 0.03],
      [20, [3, 2.25, 0], 7.4, 0.18, 0.03],
      [24, [3, 2.25, 0], 7.2, -0.14, -0.12],
      [25, [3, 0, 0], 10.8, -0.09, 0.04],
      [29, [3, -2.25, 0], 6.47, 0.09, 0.33],
      [32, [3, -2.25, 0], 6.86, -0.13, 0.15],
      [33, [0, -2.25, 0], 12, 0, 0],
      [36, [-3, -2.25, 0], 6.7, -0.14, 0.24],
      [39, [-3, -2.25, 0], 6.68, 0.19, 0.15],
      [42, [0, 0, 0], 14.8, -0.06, 0.02],
      [48, [0, 0, 0], 14.3, 0.06, 0.03],
      [52, [-3, 2.25, 0], 7.54, 0.22, 0.11],
      [58, [-3.28, 2.31, 0.53], 2.39, -0.12, 0.13],
    ])
    return {
      ...view,
      marks: {
        liver: cell.g,
        nucleus: cell.core,
        neuron: n.core,
        muscle: m.core,
        fibroblast: f.core,
      },
      tint: '#0f4143',
      strip:
        t < 15
          ? 'Human liver · section'
          : t < 50
            ? 'Four cell types · sizes adjusted'
            : 'Return to one nucleus',
    }
  }
}

export function river(root) {
  const model = hepatocyte(root)
  const field = group(root)
  // Distant neighbors use their exterior only. A continuous rim of tissue
  // remains behind the subject when the viewer orbits at the closing scale.
  const rand = seed(486)
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4,
      r = i < 5 ? 5.1 : 7.5
    const g = group(field, r * cos(a), r * sin(a), -2 - rand() * 3)
    mesh(
      g,
      grid(54, 27, pointOnEnvelope),
      tissue(i % 2 ? '#20565d' : '#184650', { side: T.DoubleSide, texture: 3, soft: true }),
    )
    ell(g, '#403965', V(), 0.95)
    g.rotation.set(0.3 * rand(), 0.5 * rand(), a)
  }
  const drift = instances(root, bead, 190, tissue('#fff7ea', { glow: 0.32 }))
  const sites = Array.from({ length: 190 }, () => [rand() * tau, rand(), rand(), rand()])
  return (t, { settings, reduce }) => {
    const clock = settings.activity && !reduce ? t : 0
    field.visible = settings.anatomy
    drift.count = 0
    for (const [a, h, b, k] of sites) {
      const u = loop(clock * 0.042 + h),
        rad = 1.14 + b * 0.53
      const angle = a + 0.49 * u
      drift.addAt(
        [rad * cos(angle), rad * sin(angle), 0.39 + 0.14 * cos(u * tau + a)],
        k < 0.43 ? '#ffd477' : '#80ffdb',
        0.011 + 0.021 * sin(PI * u),
      )
    }
    drift.flush()
    const pose = shot(t, [
      [0, [0, 0, 0], 7.42, 0.18, 0.1],
      [8, [-0.19, 0.1, 0.17], 6.1, -0.2, 0.25],
      [13, [-0.21, 0.06, 0.3], 3.4, -0.29, 0.05],
      [17, [0.52, 0.02, 0.41], 4.66, 0, 0.09],
      [22, [1.23, -0.27, 0.59], 2.6, 0.25, 0.1],
      [29, [0.21, 0, 0], 7.06, 0.02, 0.21],
      [36, [0, 0, 0], 7.4, -0.24, 0.2],
      [44, [0, 0, 0], 14.3, 0.07, 0.02],
    ])
    return {
      ...pose,
      tint: '#0c4846',
      backdrop: field,
      marks: { liver: model.g, nucleus: model.core, organelle: model.organelles[0] },
      strip: 'Human hepatocyte · schematic section',
    }
  }
}
