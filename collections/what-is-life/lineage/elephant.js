import {
  T,
  V,
  mesh,
  ell,
  group,
  tube,
  instances,
  rod,
  bead,
  tissue,
  grid,
  light,
  shot,
  seed,
  mix,
  sin,
  cos,
  PI,
  loop,
  span,
} from '../../../journeys/source/metabolism/art.js'
import { sweep, shadow } from '../art/body.js'

function tusk(root, side) {
  sweep(root, tissue('#e9cf9b', { rim: 0.28 }), [
    [0.36, -0.28, 0.28 * side, 0.141],
    [0.81, -0.51, 0.39 * side, 0.129],
    [1.36, -0.64, 0.515 * side, 0.094],
    [1.84, -0.58, 0.58 * side, 0.059],
    [2.07, -0.47, 0.61 * side, 0.028],
    [2.19, -0.36, 0.61 * side, 0.002],
  ])
}
function ear(parent, d, calf) {
  const hinge = group(parent, -0.15, 0.56, d * 0.48)
  const surface = (u, v) => {
    const a = mix(0.28, PI * 1.48, v),
      len = sin(v * PI)
    const x = -u * (1.19 + 0.26 * sin(a)) * Math.pow(Math.max(0, len), 0.34) - 0.08 * v
    const y = 0.21 * u + 0.37 * u * sin(a) - v * (calf ? 1.29 : 1.72)
    const z = d * (0.31 * u + 0.29 * sin(PI * u) + 0.26 * sin(v * PI) + 0.055 * sin(11 * a) * u * u)
    // Roll the leading edge into the cheek and cup the free edge over the shoulder.
    const fold = sin(v * PI) * sin(PI * u)
    return V(x + 0.13 * fold, y - 0.1 * fold, z + d * (0.13 * fold - 0.085 * u ** 5))
  }
  const skin = tissue('#7c7180', {
    side: T.DoubleSide,
    shine: 8,
    rim: 0.31,
    texture: 12,
    soft: true,
  })
  mesh(hinge, grid(56, 58, surface), skin)
  tube(
    hinge,
    '#8b7780',
    Array.from({ length: 60 }, (_, i) => surface(1, i / 59)),
    0.024,
    86,
    6,
  )
  for (let i = 0; i < 11; i++) {
    const v = 0.14 + i * 0.067
    tube(
      hinge,
      '#706273',
      Array.from({ length: 12 }, (_, k) => surface((0.83 * k) / 12, v + 0.059 * sin(k * 0.38))),
      0.009,
      21,
      5,
    )
  }
  return hinge
}
function nose(root, m, calf) {
  const rows = (t) => {
    const curl = 0.5 + 0.5 * sin(t * 0.49),
      s = 0.13 * sin(0.79 * t)
    return [
      [0.41, 0.39, 0, 0.32, 0.48],
      [0.71, 0.13, 0, 0.32, 0.39],
      [0.87, -0.31, 0, 0.28, 0.31],
      [0.921, -0.81, s * 0.25, 0.25, 0.26],
      [1.02 + s, -1.36, s * 0.57, 0.212, 0.22],
      [1.12 + 0.15 * curl, -1.87, s, 0.177, 0.18],
      [1.19 + 0.39 * curl, -2.44 + 0.36 * curl, s * 1.3, 0.139],
      [1.39 + 0.59 * curl, -2.83 + curl * 0.64, s * 2, 0.128],
      [1.72 + 0.36 * curl, -2.79 + curl, 0.19 * sin(0.41 * t), 0.101],
      [1.84 + 0.04 * curl, -2.64 + 1.12 * curl, 0.21 * sin(0.41 * t), 0.089],
    ]
  }
  const trunk = sweep(root, m, rows(0), {
    steps: 142,
    sides: 24,
    skin: (a, v) => 1 + 0.036 * sin(v * 294 + 0.5 * cos(2 * a)) + 0.017 * cos(5 * a),
  })
  const shaft = group(root)
  const end = group(root)
  ell(end, m, V(), 0.101, 0.109, 0.102)
  for (const d of [-1, 1]) {
    ell(end, m, [d * 0.071, 0.088, 0], 0.027, 0.073, 0.053)
    ell(end, '#443438', [0, 0.081, 0.041 * d], 0.048, 0.026, 0.026)
  }
  function pose(t) {
    const next = rows(t)
    if (calf) for (let i = 3; i < next.length; i++) next[i][1] *= 0.81
    trunk.pose(next)
    shaft.position.fromArray(next[4])
    const [x, y, z] = next.at(-1),
      [u, v] = next.at(-2)
    end.position.set(x, y, z)
    end.rotation.z = Math.atan2(y - v, x - u) - PI / 2
  }
  return { shaft, pose }
}
export function elephant(root, calf = false) {
  const g = group(root),
    torso = group(g, 0, 2.81, 0)
  const skin = tissue(calf ? '#a49492' : '#857f89', {
    soft: true,
    texture: 11,
    shine: 7,
    rim: 0.23,
  })
  const wrinkles = (a, v) =>
    1 + 0.008 * cos(v * 93 + 0.83 * sin(5 * a)) + 0.012 * sin(a * 6 + v * 28)
  sweep(
    torso,
    skin,
    [
      [-2.47, 0.1, 0, 0.005],
      [-2.24, 0.03, 0, 0.79, 0.69],
      [-1.76, -0.07, 0, 1.23, 0.94],
      [-1.23, -0.08, 0, 1.39, 1.04],
      [-0.6, -0.14, 0, 1.421, 1.06],
      [0.13, -0.13, 0, 1.384, 1.01],
      [0.81, -0.05, 0, 1.31, 0.94],
      [1.34, 0.13, 0, 1.29, 0.896],
      [1.81, 0.21, 0, 0.97, 0.72],
      [2.29, 0.21, 0, 0.76, 0.65],
      [2.4, 0.28, 0, 0.04],
    ],
    { sides: 48, steps: 104, skin: wrinkles },
  )
  const head = group(g, 2.13, 3.16, 0)
  head.scale.setScalar(calf ? 1.084 : 1)
  ell(head, skin, [0, 0.12, 0], 0.868, 1.053, 0.824)
  ell(head, skin, [0.15, -0.27, 0], 0.76, 0.699, 0.766)
  ell(head, skin, [0.36, 0.44, 0], 0.56, 0.598, 0.564)
  const ears = []
  const blink = []
  const earRig = group(head)
  for (const d of [-1, 1]) {
    const eye = group(head, 0.51, 0.032, d * 0.65)
    eye.rotation.y = 0.54 * d
    ell(eye, skin, [0, 0.056, 0], 0.19, 0.123, 0.082)
    ell(eye, skin, [0, -0.047, 0], 0.149, 0.078, 0.07)
    const lid = group(eye, 0.022, 0, 0.072 * d)
    ell(lid, '#352627', V(), 0.076, 0.038, 0.024)
    ell(lid, '#14121a', [0.009, 0, d * 0.015], 0.032, 0.031, 0.014)
    ell(lid, '#d9c9ac', [0.017, 0.009, d * 0.028], 0.007)
    tube(eye, skin, [[-0.092, 0, 0.068 * d], [0.02, 0.046, 0.084 * d], [0.112, 0, 0.065 * d]], 0.017)
    blink.push(lid)
    ears.push({ d, o: ear(earRig, d, calf) })
    if (!calf) tusk(head, d)
    for (let k = 0; k < 2; k++) {
      const rear = k === 0,
        x = rear ? -1.54 : 1.23,
        z = d * 0.591
      const dx = (rear ? -0.25 : 0.19) * d
      // Shoulder, elbow or knee, ankle and a broad weight-bearing pad.
      sweep(
        g,
        skin,
        [
          [x, 3.28, z, 0.21],
          [x, 2.77, z, 0.598, 0.432],
          [x, 2.07, z, 0.547, 0.411],
          [x + (rear ? 0.18 : -0.069), 1.54, z, 0.409, 0.36],
          [x + dx * 0.62, 1.04, z, 0.32, 0.329],
          [x + dx, 0.49, z, 0.301, 0.312],
          [x + dx, 0.22, z, 0.353, 0.342],
          [x + dx, 0.078, z, 0.34, 0.31],
          [x + dx, 0.027, z, 0.224, 0.231],
        ],
        { steps: 54, skin: wrinkles },
      )
      ell(g, skin, [x + dx + 0.043, 0.127, z], 0.398, 0.152, 0.361)
      for (let j = -1; j <= 1; j++)
        ell(
          g,
          '#b09c8c',
          [x + dx + 0.386 - 0.051 * Math.abs(j), 0.091, z + j * 0.18],
          0.081,
          0.086,
          0.089,
        )
      shadow(g, x + dx, z, 1.68, 1.38, 0.8)
    }
  }
  const tail = group(g, -2.24, 3.19, 0)
  tube(
    tail,
    skin,
    [
      [0, 0, 0],
      [-0.29, -0.51, 0],
      [-0.43, -1.17, 0],
      [-0.4, -1.94, 0.21],
    ],
    0.061,
  )
  ell(tail, '#493d4e', [-0.4, -2.04, 0.21], 0.087, 0.273, 0.105)
  shadow(g, 0, 0, 8.76, 4.46, 0.76)
  const trunk = nose(head, skin, calf)
  function pose(t) {
    const time = t + (calf ? 3 : 0)
    torso.scale.y = 1 + 0.01 * sin(time * 2.12)
    head.rotation.z = 0.014 + 0.045 * sin(time * 0.62)
    head.rotation.y = -0.042 - 0.081 * sin(time * 0.32)
    tail.rotation.x = 0.33 * sin(time * 1.26)
    trunk.pose(time)
    for (const { d, o } of ears)
      o.rotation.y = d * (0.18 + 0.21 * sin(time * 1.45) + 0.06 * sin(time * 2))
    for (const o of blink) o.scale.y = 1 - 0.96 * span(loop(time / 6.5), 0.86, 0.883, 0.89, 0.92)
  }
  return { g, head, ears: earRig, trunk: trunk.shaft, pose }
}

function prairie(root) {
  const rng = seed(9765)
  const floor = mesh(
    root,
    new T.PlaneGeometry(80, 80),
    tissue('#6b5041', { texture: 6, shine: 1, rim: 0.026 }),
  )
  floor.rotation.x = -PI / 2
  const blades = instances(root, rod, 6200, tissue('#fff4db', { shine: 4 }))
  for (let j = 0; j < 1360; j++) {
    const x = (rng() - 0.5) * 44,
      z = rng() * 19 - 15
    if (Math.abs(x) < 4.9 && z > -2.24) continue
    for (let k = 0; k < 4; k++)
      blades.stick(
        [x, 0.005, z],
        [x + rng() * 0.24 - 0.12, 0.1 + 0.28 * rng(), z + rng() * 0.16],
        0.014,
        k % 2 ? '#be9053' : '#856b4d',
      )
  }
  blades.flush()
  const clouds = instances(root, bead, 86)
  for (let i = 0; i < 86; i++)
    clouds.addAt(
      [rng() * 48 - 24, -0.87, -14 - rng() * 5],
      '#443947',
      2 + rng() * 3,
      1.44 + rng() * 1.74,
      2,
    )
  clouds.flush()
}
export function opening(root) {
  const adult = elephant(root),
    young = elephant(root, true)
  const field = group(root)
  prairie(field)
  adult.g.position.set(-0.81, 0.031, -0.52)
  young.g.position.set(0.71, 0.016, 1.46)
  young.g.scale.setScalar(0.419)
  young.g.rotation.y = -0.09
  light(field, '#f5924a', 27, [-4.17, 2.6, -8.52], 0.65)
  return (t, { settings }) => {
    adult.pose(t)
    young.pose(t)
    field.visible = settings.anatomy
    return {
      ...shot(t, [
        [0, [0, 2.1, 0], 9.18, 0.18, 0.19],
        [12, [1.63, 2.82, 0.23], 6.53, 0.49, 0.18],
        [21, [2.06, 2.77, 0.39], 5.74, 0.71, 0.13],
        [32, [0.14, 2.02, 0], 8.81, 0.34, 0.14],
        [43, [0.96, 1.11, 1.19], 5.23, 0.18, 0.09],
        [54, [1.47, 1.14, 1.34], 4.14, 0.49, 0.13],
      ]),
      marks: {
        elephant: adult.head,
        calf: young.head,
        trunk: adult.trunk,
      },
      // Leave the calf's face clear during the adult trunk close-up.
      labelRow: t >= 9 && t < 30 ? 0.48 : undefined,
      strip: 'African elephant · parent and calf',
      dust: false,
      tint: '#794735',
    }
  }
}
