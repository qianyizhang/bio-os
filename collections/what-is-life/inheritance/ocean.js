import {
  T,
  V,
  group,
  mesh,
  instances,
  bead,
  tissue,
  ell,
  grid,
  light,
  shot,
  ease,
  span,
  appear,
  sin,
  cos,
  PI,
  tau,
  seed,
  loop,
  mint,
} from '../../../journeys/source/metabolism/art.js'
import { earth as globe, stars } from '../art/planet/globe.js'
import { oxygen, waterSplit } from '../art/matter.js'
import { cyanobacterium } from '../clock/actors.js'

export function skyView(early, arrival) {
  return (root) => {
    const body = globe(root, early)
    const field = stars(root)
    return (t, { settings }) => {
      field.visible = settings.activity
      body.pose((early ? -0.86 : -1.97) + 0.088 * t, t, settings)
      const pose = arrival
        ? shot(t, [
            [0, [0, 0, 0], 11.24, -0.31, 0.22],
            [13, [0, 0, 0], 7.68, 0.22, 0.19],
            [30, [0, 0, 0.16], 8.06, -0.09, 0.23],
            [37, [0, 0.13, 0.81], 6.47, -0.32, 0.08],
            [43, [0, 0.07, 2.31], 2.53, -0.09, 0.05],
          ])
        : shot(t, [
            [0, [0, 0, 0.13], 8.28, -0.2, 0.18],
            [16, [0, 0, 0.19], 7.91, 0.21, 0.12],
            [32, [0, 0, 0], 10.43, 0.08, 0.24],
          ])
      return {
        ...pose,
        marks: { earth: V(-0.34, 0.16, 2.46), air: V(-1.93, 1.18, 1.19) },
        strip: early
          ? 'Early Earth · imagined geography'
          : 'Present-day coastlines · Natural Earth',
        dust: false,
        tint: '#081324',
      }
    }
  }
}

// The water, particles and source share one world-space boundary. The studies
// change the extent of consumption, never the supply pattern or camera.
function pool(root) {
  const field = group(root)
  mesh(
    field,
    grid(72, 38, (u, v) => [
      17 * (u - 0.5),
      -2.47 + 0.24 * sin(u * 12 + v * 3) + 0.07 * sin(u * 42 - v * 4),
      7 * (v - 0.48),
    ]),
    tissue('#635043', { texture: 3, soft: true, side: T.DoubleSide }),
  )
  const ripple = grid(73, 29)
  mesh(
    field,
    ripple,
    tissue('#42b4be', { shine: 82, side: T.DoubleSide, opacity: 0.36, rim: 0.82 }),
  )
  const pebbles = instances(
    field,
    new T.IcosahedronGeometry(1, 1),
    240,
    tissue('#d2bd9f', { texture: 3, soft: true }),
  )
  const rng = seed(2894)
  for (let i = 0; i < 240; i++) {
    const x = (rng() - 0.5) * 16,
      y = (rng() - 0.5) * 6
    pebbles.addAt(
      [x, -2.43 + 0.22 * sin((x / 17 + 0.5) * 12 + (y / 7 + 0.48) * 3), y],
      ['#bc724d', '#8a6c52', '#896d5c', '#44776c'][i % 4],
      0.09 + 0.49 * rng(),
      0.15 + 0.21 * rng(),
      0.19 + 0.28 * rng(),
      [0.11, rng() * tau, 0.43 * rng()],
    )
  }
  pebbles.flush()
  const rays = group(field)
  for (let j = 0; j < 14; j++) {
    const k = (j - 7) * 1.59
    mesh(
      rays,
      grid(1, 1, (u, v) => [
        k + u * (0.16 + 0.55 * v) + v * 3.5,
        -3 + 8 * v,
        -1.69 + 0.38 * sin(j),
      ]),
      new T.MeshBasicMaterial({
        color: '#adf6dc',
        side: T.DoubleSide,
        opacity: 0.032,
        transparent: true,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    )
  }
  const cloud = instances(field, bead, 270, tissue('#92caca', { opacity: 0.63 }))
  const dust = Array.from({ length: 270 }, () => [
    rng() * 16 - 8,
    rng(),
    rng() * 5 - 2.5,
    0.008 + 0.019 * rng(),
  ])
  return (t, { settings, reduce }) => {
    field.visible = settings.anatomy
    const time = settings.activity && !reduce ? t : 0
    cloud.count = 0
    for (const [x, u, z, r] of dust)
      cloud.addAt(
        [x + 0.26 * sin(z + time * 0.41), 4.36 * loop(u + 0.013 * time) - 2.21, z],
        '#aaece9',
        r,
      )
    cloud.flush()
    ripple.reshape((u, v) => [
      (u - 0.5) * 18,
      2.47 + 0.074 * sin(28 * u + v * 3 + time) + 0.081 * cos(16 * v + 7 * u - time * 0.5),
      7 * (v - 0.5),
    ])
    rays.rotation.z = 0.034 * sin(time * 0.39)
  }
}

export function shore(root) {
  const update = pool(root)
  const cells = instances(
    root,
    new T.CapsuleGeometry(0.22, 0.54, 6, 12),
    49,
    tissue('#74c59b', { texture: 5 }),
  )
  const rng = seed(814)
  for (let j = 0; j < 49; j++) {
    cells.addAt(
      [rng() * 5 - 2.5, -1.96 + 0.51 * rng(), (rng() - 0.5) * 2],
      j % 2 ? mint : '#3b9682',
      0.32,
      0.28,
      0.33,
      [0.11, rng() * 1.21, PI * 0.5 + 0.59 * sin(j)],
    )
  }
  cells.flush()
  light(root, mint, 7, [0, -1.46, 0], 0.33)
  return (t, state) => {
    update(t, state)
    return {
      ...shot(t, [
        [0, [0, 0, 0], 13, -0.15, 0.23],
        [7, [0, -0.59, 0], 8.32, 0.15, 0.07],
        [12, [0.23, -1.71, 0.52], 4.2, -0.13, 0.14],
      ]),
      tint: '#10586a',
      marks: { pocket: V(0.13, -1.56, 0.57) },
      strip: 'An oxygen oasis? · schematic water column',
    }
  }
}
export function producers(root) {
  const cell = cyanobacterium(root)
  const update = pool(root)
  return (t, state) => {
    update(t, state)
    cell.pose(0.15, 1)
    cell.g.rotation.z = 0.19
    return {
      ...shot(t, [
        [0, [0, 0, 0], 8.42, -0.31, 0.07],
        [8, [0, 0, 0], 7.47, 0.24, 0.25],
        [15, [0.09, 0.81, 0.49], 4.21, -0.06, 0.11],
        [19, [0, 0.86, 0.62], 2.15, 0.05, 0.05],
      ]),
      marks: { microbe: V(0.17, 0.82, 0.41) },
      strip: 'A modern cyanobacterium',
      tint: '#1b4858',
    }
  }
}
export function split(root) {
  const cluster = waterSplit(root)
  const halo = light(root, '#fff7b3', 11, [-2.27, 2, 0], 0.51)
  const sea = pool(root)
  return (t, state) => {
    sea(t, state)
    const u = ease(t, 6, 22)
    cluster.pose(u)
    halo.material.opacity = 0.31 + 0.6 * span(t, 6, 11, 16, 22)
    cluster.g.position.y = 0.38 * ease(t, 25, 37)
    return {
      ...shot(t, [
        [0, [0, 0, 0], 8.93, -0.27, 0.13],
        [9, [0, 0.18, 0.16], 7.19, 0.16, 0.17],
        [20, [0, 0.33, 0.09], 6.16, 0.03, 0.14],
        [37, [0, 0.29, 0], 11, -0.18, 0.09],
      ]),
      tint: '#164252',
      marks: { water: cluster.water, oxygen: cluster.g },
      strip: t < 11 ? 'Water · oxygen shown in red' : 'O₂ · intermediate reactions omitted',
    }
  }
}
export function sinks(root) {
  const update = pool(root)
  const rng = seed(379)
  const set = Array.from({ length: 16 }, (_, i) => {
    const rock = mesh(root, new T.DodecahedronGeometry(0.18), tissue('#c8522d', { texture: 3.4 }))
    const dust = ell(root, tissue('#f4b44c', { glow: 0.27 }), V(), 0.14)
    return {
      x: i === 0 ? 0.41 : (rng() - 0.5) * 8,
      z: i ? 0.4 + 1.18 * rng() : 0.71,
      k: i * 0.079,
      rock,
      dust,
      pair: oxygen(root, 0.135),
    }
  })
  const bed = instances(
    root,
    new T.DodecahedronGeometry(0.13),
    78,
    tissue('#c75928', { texture: 7 }),
  )
  for (let j = 0; j < 78; j++)
    bed.addAt(
      [rng() * 9 - 4.5, -1.98 + rng() * 0.13, rng() * 1.8],
      '#ed7a4e',
      rng() + 0.42,
      rng(),
      rng() + 0.43,
      [0.6, 0.2, j * 0.6],
    )
  bed.flush()
  return (t, state) => {
    update(t, state)
    const { experiment, variant } = state
    const keep = experiment ? variant : ease(t, 37, 47)
    bed.count = Math.floor(78 * ease(t, 23, 39))
    for (const [i, o] of set.entries()) {
      const phase = loop(Math.max(0, t - 5) / 17 + o.k)
      const supply = ease(t, 5, 11)
      const consume = i % 3 === 1 ? 1 : 1 - keep
      const hit = ease(phase, 0.33, 0.43) * consume * supply
      const skip = ease(phase, 0.38, 0.71) * (1 - consume)
      const visible = span(phase, 0, 0.08, 0.91, 1)
      o.pair.position.set(
        o.x - 1.1 * (1 - ease(phase, 0.05, 0.36)) + 0.25 * sin(o.k * 12 + phase * tau),
        1.94 * (1 - ease(phase, 0.02, 0.37)) + 0.38 + skip * 1.05,
        o.z,
      )
      appear(o.pair, supply * visible * (1 - hit), 0.136)
      o.dust.position.set(o.x + 0.11 * cos(phase * tau), -0.29 + 0.62 * ease(phase, 0, 0.36), o.z)
      appear(o.dust, consume * (1 - hit), 0.146)
      o.rock.position.set(o.x, 0.34 - 2.31 * ease(phase, 0.43, 0.82), o.z)
      o.rock.rotation.y = phase * tau
      appear(o.rock, hit * visible, 0.93)
    }
    const chosen = set.find((o) => o.pair.visible && o.pair.scale.x > 0.11 && Math.abs(o.x) < 2.43)
    return {
      ...shot(t, [
        [0, [0, 0.15, 0.54], 9.13, 0.18, 0.12],
        [10, [0.19, 0.52, 0.59], 8.53, -0.12, 0.04],
        [22, [0, -0.54, 0.63], 8.24, 0.14, 0.13],
        [32, [0.14, -0.06, 0.21], 10.87, 0.11, 0.06],
        [44, [0, 0.14, 0.27], 12.54, -0.11, 0.14],
        [62, [0, 0.21, 0], 13.21, 0.18, 0.08],
      ]),
      marks: {
        iron: set.find((o) => o.dust.visible && Math.abs(o.x) < 2)?.dust || set[0].dust,
        oxygen: chosen?.pair || V(-1, 1.45, 0.73),
        solid: V(0, -1.97, 0.73),
        sink: V(0.2, 0.38, 0.67),
        pocket: V(0, 1.41, 0.66),
      },
      tint: '#125367',
      strip: keep > 0.52 ? 'Local accumulation' : 'Source and sink · qualitative',
    }
  }
}
