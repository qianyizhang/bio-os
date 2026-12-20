import {
  T,
  V,
  group,
  mesh,
  ell,
  grid,
  tissue,
  light,
  curve,
  world,
  shot,
  tau,
  sin,
  cos,
  ease,
  span,
} from '../../../journeys/source/metabolism/art.js'
import { flow, disc } from '../../../journeys/source/metabolism/blood.js'
import { oxygen, egg } from '../art/matter.js'
import { factor } from '../art/strand.js'
import { strata, soil } from './land.js'
import { producers, split, sinks, skyView, shore } from './ocean.js'

function opportunity(root) {
  const membranes = group(root)
  ell(
    membranes,
    tissue('#b07cdf', { rim: 0.64, texture: 3, opacity: 0.45 }),
    [-2.16, 0, 0],
    1.83,
    1.52,
    1.25,
  )
  ell(
    membranes,
    tissue('#46bcbc', { rim: 0.64, texture: 4, opacity: 0.39 }),
    [2.16, 0, 0],
    1.83,
    1.52,
    1.25,
  )
  const machine = []
  for (let i = 0; i < 4; i++) {
    const component = factor(root, i % 2 ? '#47b8ae' : '#92d6e6', i + 1)
    component.position.set(1.01 + i * 0.64, 0.42 * sin(i * 1.89), 0.09)
    component.scale.setScalar(0.39)
    machine.push(component)
  }
  const target = factor(root, '#c792ea', 2)
  target.position.set(-2.16, 0.04, 0.4)
  const spot = light(root, '#f7918a', 2.86, [-2.14, 0.09, 0.97])
  const transfer = ell(root, '#fff18d', V(), 0.123)
  light(transfer, '#ffdd7f', 9)
  const pairs = Array.from({ length: 8 }, () => oxygen(root, 0.122))
  return (t, { settings }) => {
    membranes.visible = settings.anatomy
    for (const [i, g] of pairs.entries()) {
      const angle = (i * tau) / 8
      const e = ease(t, 2 + i * 0.7, 13 + i)
      g.position.set(3.39 * cos(angle), sin(angle) * (3.18 - e * 2.16), 1.1)
      g.rotation.z = angle - 0.19 * t
    }
    const u = ease(t, 28, 39)
    pairs[0].position.lerp(V(3.04, -0.23, 0.41), u)
    spot.material.opacity = span(t, 9, 14, 20, 29) * 0.82
    const k = Math.min(2, Math.floor(u * 3))
    transfer.position
      .copy(machine[k].position)
      .lerp(machine[k + 1].position, u * 3 - k)
      .add(V(0, 0, 0.51))
    transfer.visible = t >= 22 && t < 40
    return {
      ...shot(t, [
        [0, [0, 0, 0], 11.54, 0.13, 0.18],
        [9, [-0.2, 0, 0.12], 10.38, -0.15, 0.14],
        [16, [-2.12, 0.09, 0.38], 5.94, -0.1, 0.14],
        [22, [1.1, 0, 0.22], 8.24, 0.03, 0.02],
        [31, [2.08, 0, 0], 6.89, 0.09, 0.13],
        [39, [2.49, 0.03, 0.03], 6.09, -0.17, 0.18],
        [44, [0, 0, 0], 11.1, 0.19, 0.19],
        [54, [0, 0, 0], 12.37, -0.11, 0.05],
      ]),
      tint: '#272543',
      marks: { oxygen: pairs[0], sensitive: target, chain: machine[2] },
      strip: 'Two modern strategies · schematic comparison',
    }
  }
}

function inheritance(root) {
  const z = egg(root)
  return (t, { settings }) => {
    z.cortex.visible = settings.anatomy
    return {
      ...shot(t, [
        [0, [0, 0, 0], 9.49, 0.11, 0.17],
        [8, [0, 0.11, 0.36], 6.35, 0.24, 0.07],
        [14, [0, 0, 0.22], 8.22, -0.23, 0.1],
        [20, [0, 0, 0], 11.33, 0, 0],
      ]),
      tint: '#433042',
      marks: { inherited: z.g },
      strip: 'Mammalian example · two pronuclei',
    }
  }
}

export function breath(root) {
  const air = group(root)
  const sheet = (u, v) => 0.37 * sin(u * 7.41 + 0.47) + 0.137 * cos(u * 17.2 - v * 1.4) + 0.23 * v
  for (let j = 0; j < 2; j++)
    mesh(
      air,
      grid(128, 20, (u, v) => [(u - 0.5) * 22, sheet(u, v) - j * 0.25, (v - 0.5) * 3]),
      tissue(j ? '#be6860' : '#ecbda2', { side: T.DoubleSide, texture: 4, soft: true }),
    )
  for (let j = 0; j < 20; j++) {
    const u = j / 19
    ell(
      air,
      tissue('#a05375', { texture: 6, soft: true }),
      [(u - 0.5) * 22, sheet(u, 0.6) - 0.12, 0.29],
      0.39,
      0.178,
      0.19,
    )
  }
  const background = group(root)
  for (let i = 0; i < 9; i++) {
    const theta = i * 0.74
    ell(
      background,
      tissue('#c68877', { texture: 3, soft: true, rim: 0.38 }),
      [5.3 * cos(theta), 4.32 * sin(theta) + 4.91, -4.21],
      2.36,
      2.24,
      1.59,
    )
  }
  mesh(
    air,
    grid(110, 18, (u, v) => [(u - 0.5) * 22, sheet(u, v) - 3.27, (v - 0.5) * 3]),
    tissue('#9f3b46', { side: T.DoubleSide, texture: 5 }),
  )
  const main = mesh(root, disc, tissue('#e13448', { rim: 0.61, texture: 1.46, soft: true }))
  const other = flow(
    root,
    curve([-11, -1.73, -1.04], [0, -1.59, -1.23], [11, -1.39, -1.4]),
    0.67,
    6,
    26,
  )
  const path = curve(
    [-4.85, 5.4, 0.67],
    [-1.61, 4.1, 0.51],
    [0.29, 2.31, 0.91],
    [-0.13, 0.75, 1.12],
    [0, -0.87, 1.08],
    [0.21, -1.52, 0.71],
  )
  const gas = oxygen(root, 0.17)
  const halo = light(gas, '#fff5a9', 6.7)
  const origin = V(-1.03, 0.14, 0.81)
  return (t, { settings }) => {
    background.visible = settings.anatomy
    const k = ease(t, 3, 34)
    const x = -4.39 + 4.52 * ease(t, 6, 35) + 8.89 * ease(t, 34, 56)
    main.position.set(x, -1.7 + 0.17 * sin(x), 0.31)
    main.rotation.set(0.52 + 0.22 * sin(x * 0.8), 0.14 * x, -0.13 * cos(x))
    other(settings.activity ? t : 0)
    gas.position.copy(path.getPointAt(k))
    gas.position.lerp(world(main, V(0.09, 0.28, 0.63)), ease(t, 29, 35))
    gas.rotation.z = t * 0.47
    halo.material.opacity = 0.57 + 0.13 * sin(1.73 * t)
    const pose = shot(t, [
      [0, [0, 1.46, 0], 14.6, 0.13, 0.14],
      [10, [-1.62, 1.79, 0.19], 10.11, -0.13, 0.09],
      [20, [-0.11, 1.81, 0.27], 9.01, 0.13, 0.14],
      [28, [0.06, -0.12, 0.71], 6.83, -0.14, 0.08],
      [37, [0.86, -1.18, 0.11], 6.89, 0.22, 0.29],
      [46, [4.84, -1.14, 0.08], 7.27, -0.11, 0.22],
      [56, [4.86, 0.43, 0], 16.13, 0.11, 0.18],
    ])
    pose.target.lerp(gas.position, 0.56 * span(t, 3, 12, 23, 31))
    if (t > 34 && t < 53) pose.target.lerp(main.position, span(t, 34, 38, 45, 53) * 0.81)
    return {
      ...pose,
      backdrop: background,
      tint: '#412137',
      marks: { lung: t < 41 ? origin : V(4.37, 0.46, 0.43), blood: main, oxygen: gas },
      strip: 'Air above · blood below · O₂ enlarged',
    }
  }
}
export const builders = {
  earth: skyView(true, true),
  shore,
  producers,
  split,
  sinks,
  air: strata,
  ancient: skyView(true, false),
  opportunity,
  soil,
  inheritance,
  modern: skyView(false, false),
  breath,
}
