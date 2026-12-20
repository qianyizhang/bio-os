import {
  T,
  V,
  mesh,
  ell,
  group,
  tube,
  curve,
  point,
  instances,
  bead,
  tissue,
  ring,
  grid,
  light,
  shot,
  seed,
  ease,
  sin,
  cos,
  PI,
  tau,
  loop,
  span,
  appear,
  gold,
  sky,
  coral,
} from '../../../journeys/source/metabolism/art.js'
import { order, isolation } from './chambers.js'
import { planet, photon } from './sky.js'
import { leaf, blade, lightScene, excite, split } from './leaf.js'
import { gas, carbon, fix, food, respire } from './carbon.js'
import { oxygen } from '../art/matter.js'
import { hepatocyte } from '../river/cells.js'

export function heat(root) {
  const plant = leaf(root),
    cell = hepatocyte(root)
  plant.g.scale.setScalar(0.406)
  plant.g.position.set(-2.34, -0.49, 0.21)
  plant.g.rotation.z = 0.68
  cell.g.scale.setScalar(0.47)
  cell.g.position.set(2.14, -0.61, 0.21)
  const air = gas(root, 0.71)
  air.g.position.set(0, 2.02, 0.21)
  const carbon = ell(root, tissue(sky, { glow: 1 }), V(), 0.162)
  light(carbon, sky, 10)
  const loopPath = new T.CatmullRomCurve3(
    [
      V(0, 2.02, 0.24),
      V(-2.12, 1.62, 0.36),
      V(-2.44, -0.37, 0.39),
      V(-1.39, -1.92, 0.29),
      V(0.05, -2.2, 0.23),
      V(2.2, -0.48, 0.83),
      V(2.14, 1.38, 0.4),
    ],
    true,
  )
  const heatPath = curve(
    [-4, 4.5, 0.22],
    [-2.34, -0.42, 0.54],
    [-1.36, -1.92, 0.39],
    [0, -2.24, 0.24],
    [2.25, -0.46, 0.86],
    [3.83, 2.52, 0.46],
    [4.59, 5, 0.22],
  )
  const trace = mesh(
    root,
    new T.TubeGeometry(loopPath, 132, 0.021, 6, true),
    tissue('#33aacd', { glow: 0.27 }),
  )
  const open = mesh(root, new T.TubeGeometry(heatPath, 110, 0.021, 6), tissue(gold, { glow: 0.48 }))
  const glow = instances(root, bead, 96, tissue('#ffffff', { glow: 0.92 }))
  const red = Array.from({ length: 5 }, () =>
    ring(root, tissue('#ff6746', { opacity: 0.41, glow: 0.62 }), [2.14, -0.61, 0.39], 1, 0.027),
  )
  return (t, { experiment, variant, settings }) => {
    const energy = experiment ? variant === 1 : t >= 20
    const f = loop(0.088 * t)
    carbon.position.copy(point(loopPath, f))
    carbon.visible = trace.visible = !energy
    open.visible = energy
    cell.surroundings.visible = plant.veins.visible = settings.anatomy
    glow.count = 0
    if (energy)
      for (let i = 0; i < 96; i++) {
        const u = loop(t * 0.119 + i / 96)
        glow.addAt(point(heatPath, u), u > 0.688 ? coral : gold, 0.044 * (i % 8 ? 1 : 2.92))
      }
    glow.flush()
    red.forEach((r, i) => {
      const u = loop(i / 5 + 0.28 * t)
      appear(r, energy ? u : 0, 2.98)
      r.material.opacity = 0.7 * (1 - u)
    })
    return {
      ...shot(t, [
        [0, [0, 0.28, 0], 9.73, -0.18, 0.19],
        [12, [0, 0.17, 0], 9.23, 0.13, 0.03],
        [24, [0.07, 0.21, 0], 10.38, -0.07, 0.23],
        [37, [0.66, 0.11, 0], 10.11, 0.17, 0.24],
        [53, [0, 0.31, 0], 13.32, -0.13, 0.12],
      ]),
      marks: { carbon, leaf: plant.g, heat: V(2.91, 0.4, 0.75) },
      strip: energy ? 'Energy · a flow through the system' : 'Matter · a possible cycle',
      tint: energy ? '#412031' : '#142f46',
    }
  }
}

function chimney(root, x, y, z, h, size, seedId) {
  const g = group(root, x, y, z)
  const rock = tissue('#705558', { texture: 5, shine: 11, side: T.DoubleSide, soft: true })
  const rng = seed(seedId),
    ridges = instances(g, bead, 220)
  for (let j = 0; j < 200; j++) {
    const a = rng() * tau,
      v = rng(),
      r = size * (1.12 - 0.71 * v)
    ridges.addAt(
      [r * cos(a), v * h, r * sin(a)],
      rng() > 0.81 ? '#ae7545' : '#4b4144',
      r * (0.06 + 0.24 * rng()),
      r * (0.1 + 0.38 * rng()),
      r * (0.1 + 0.34 * rng()),
    )
  }
  ridges.flush()
  mesh(
    g,
    grid(64, 46, (u, v) => {
      const a = u * tau
      const r =
        size *
        (1.23 - 0.83 * v) *
        (0.97 +
          0.12 * sin(a * 6 + v * 5) +
          0.09 * cos(13 * a + 7 * v) +
          0.08 * sin(v * 61 + 2 * cos(a * 3)))
      return [r * cos(a), h * v + 0.17 * v * sin(a * 6), r * sin(a)]
    }),
    rock,
  )
  const cap = ell(g, '#2d2028', [0, h - 0.04, 0], size * 0.402, 0.1, size * 0.4)
  const plume = instances(g, bead, 154, tissue('#46647a', { opacity: 0.13, rim: 0.05 }))
  const items = Array.from({ length: 154 }, () => [rng(), rng() * tau, rng()])
  return {
    cap,
    pose(t, active) {
      plume.count = 0
      items.forEach(([w, a, d]) => {
        const u = loop(0.177 * t + w),
          r = size * (0.14 + 0.64 * u)
        plume.addAt(
          [
            r * cos(a) + u * (1.31 + 0.29 * sin(u * 6 + t)),
            h + u * 4.3,
            r * sin(a) + 0.23 * sin(t * 0.8 + w * 4),
          ],
          d > 0.7 ? '#607184' : '#20262e',
          size * (0.14 + 0.45 * u) * span(u, 0, 0.08, 0.69, 1),
        )
      })
      plume.visible = active
      plume.flush()
    },
  }
}
export function geology(root) {
  const ground = mesh(
    root,
    grid(72, 56, (u, v) => {
      const x = u * 28 - 14,
        z = v * 15 - 11
      return [x, -2.38 + 0.17 * cos(0.67 * x + z * 1.74) + 0.11 * sin(z + 4 * x), z]
    }),
    tissue('#37405b', { side: T.DoubleSide, texture: 5, shine: 3 }),
  )
  const cones = [
    chimney(root, 0, -2.68, 0, 3.66, 1.36, 25),
    chimney(root, -1.6, -2.61, 0.26, 2.62, 0.77, 37),
    chimney(root, 2.49, -2.54, -1.51, 1.99, 0.67, 71),
    chimney(root, 2.78, -2.4, -5.8, 4.1, 1.2, 19),
  ]
  const animals = group(root)
  const rng = seed(552)
  for (let i = 0; i < 47; i++) {
    const a = rng() * 3.5,
      r = 1.2 + 1.89 * rng()
    const p = group(animals, r * cos(a), -2.55, r * sin(a))
    p.rotation.z = 0.23 * (rng() - 0.5)
    const h = 0.53 + rng() * 0.95
    tube(
      p,
      '#e2d4c0',
      [
        [0, 0, 0],
        [0.085, h * 0.52, 0.03],
        [0, h, 0],
      ],
      0.058,
      12,
      6,
    )
    ell(p, '#db4c3b', [0, h, 0], 0.104, 0.19, 0.091)
  }
  const specks = instances(root, bead, 160)
  for (let i = 0; i < 160; i++)
    specks.addAt([(rng() - 0.5) * 16, rng() * 8 - 2, rng() * 6 - 3], '#89d6e7', rng() * 0.028)
  specks.flush()
  light(root, '#4c8fe5', 10, [0, 2, -3], 0.13)
  return (t, { settings }) => {
    for (const item of cones) item.pose(t, settings.activity)
    animals.visible = ground.visible = settings.anatomy
    specks.position.y = 0.42 * sin(t * 0.71)
    return {
      ...shot(t, [
        [0, [0, 0.24, 0], 11.06, 0.53, 0.24],
        [7, [0, 0.064, 0], 8.26, 0.03, 0.19],
        [13, [0, 0.53, 0], 6.4, -0.51, 0.19],
        [19, [0, 1.02, 0], 3.61, -0.65, 0.45],
      ]),
      marks: { vent: cones[0].cap },
      strip: 'Deep-sea vent · artificial illumination',
      tint: '#0b2131',
    }
  }
}
export function sulfide(root) {
  const producer = group(root)
  const shell = mesh(
    producer,
    new T.CapsuleGeometry(0.96, 2.01, 10, 36),
    tissue('#29856f', { rim: 0.76, opacity: 0.55, texture: 4, soft: true }),
  )
  shell.rotation.z = PI / 2
  shell.renderOrder = 5
  const rng = seed(219)
  const grains = instances(producer, bead, 175)
  for (let k = 0; k < 175; k++) {
    const x = rng() * 2.67 - 1.33,
      y = rng() * 1.34 - 0.67
    grains.addAt([x, y, 0.32 * sin(k)], k % 4 ? '#40b6a0' : gold, 0.026 + rng() ** 5 * 0.153)
  }
  grains.flush()
  const gas1 = gas(root, 0.55),
    gas2 = oxygen(root, 0.176)
  const sulfur = group(root)
  ell(sulfur, gold, V(), 0.247)
  for (const d of [-1, 1]) ell(sulfur, '#ddddea', [d * 0.23, 0.26, 0], 0.136)
  const points = instances(root, bead, 42, tissue('#bc8965', { glow: 0.59 }))
  return (t, { settings }) => {
    producer.rotation.set(0.23 * sin(t * 0.39), -0.12 + 0.31 * sin(t * 0.29), 0.19)
    shell.visible = settings.anatomy
    const intake = ease(t, 6.4, 16.4)
    gas1.g.position.set(-0.51, 2.46 - 2.13 * intake, 0.43)
    gas1.g.rotation.z = 0.33 * sin(t * 0.52)
    gas1.ends.forEach((o) => appear(o, 1 - ease(t, 12, 16), 0.32))
    sulfur.position.set(-2.92 + 0.89 * ease(t, 0, 8.7), -1.24, 0.41)
    gas2.position.set(2.26, 1.62 - 0.51 * ease(t, 17, 24), 0.33)
    gas2.rotation.z = 0.23 + 0.58 * sin(t * 0.67)
    points.count = 0
    for (let k = 0; k < 42; k++) {
      const u = loop(0.24 * t + k / 42)
      const p = sulfur.position.clone().lerp(gas2.position, u)
      p.y += 0.46 * sin(u * tau)
      p.z += 0.27 * sin(u * 6.21)
      points.addAt(p, gold, 0.04 * (k % 8 ? 1 : 2.7))
    }
    points.flush()
    return {
      ...shot(t, [
        [0, [0, 0, 0], 9.7, -0.31, 0.24],
        [10, [-0.26, 0.52, 0], 7.79, 0.12, 0.17],
        [17, [-0.32, 0.38, 0], 6.23, 0.19, 0.24],
        [24, [0.68, 0.31, 0], 7.9, 0.28, 0.18],
        [37, [0, 0.21, 0], 9.98, -0.4, 0.17],
      ]),
      marks: { producer, sulfur, oxygen: gas2, carbon: gas1.g },
      strip: 'Sulfide + oxygen · CO₂ fixation',
      tint: '#142946',
    }
  }
}
export const builders = {
  order,
  isolation,
  planet,
  photon,
  blade,
  light: lightScene,
  excite,
  split,
  carbon,
  fix,
  food,
  respire,
  heat,
  geology,
  sulfide,
}
