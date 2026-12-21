import {
  V,
  mesh,
  ell,
  group,
  bar,
  tube,
  instances,
  rod,
  cube,
  tissue,
  world,
  shot,
  seed,
  ease,
  sin,
  cos,
  PI,
  tau,
  loop,
  span,
} from '../../../journeys/source/metabolism/art.js'
import { sweep } from '../art/body.js'
import { caption } from '../art/caption.js'

function twig(root) {
  const rng = seed(94)
  sweep(root, tissue('#7e5639', { texture: 16, shine: 4 }), [
    [-6.5, -2.81, -0.3, 0.194],
    [-3.49, -2.31, 0, 0.144],
    [-1.22, -1.88, 0, 0.12],
    [1.29, -1.85, 0.027, 0.083],
    [4.94, -2.29, -0.13, 0.041],
  ])
  const needles = instances(root, rod, 1200)
  for (let j = 0; j < 19; j++) {
    const side = j % 2 ? 1 : -1
    const base = V(side * (1.28 + rng() * 3.71), -1.73 - rng() * 0.4, -0.13)
    const tip = base.clone().add(V(side * 1.56, 1.04 + 0.85 * rng(), -1.73 * rng()))
    bar(root, '#5f4d32', base, tip, 0.045)
    for (let k = 0; k < 42; k++) {
      const start = base.clone().lerp(tip, rng())
      const a = rng() * tau
      const end = start
        .clone()
        .add(V(0.81 * side + 0.63 * sin(a), 0.78 + 0.49 * cos(a), 0.71 * sin(a)))
      needles.stick(start, end, 0.017, k % 2 ? '#5a8141' : '#447247')
    }
  }
  needles.flush()
}

export function pineCone(root) {
  const g = group(root)
  g.position.set(1.87, -0.13, 0.07)
  const layer = group(g)
  ell(layer, tissue('#743c26', { texture: 9 }), V(), 0.66, 1.77, 0.66)
  const rng = seed(146)
  Array.from({ length: 110 }, (_, i) => {
    const a = i * 2.39996,
      h = i / 109
    const y = h * 2.89 - 1.61,
      r = 0.58 * Math.pow(sin(PI * (0.061 + 0.9 * h)), 0.39)
    if (cos(a) < -0.54 && y > -0.36 && y < 0.78) return
    const p = group(layer, r * cos(a), y, r * sin(a))
    p.rotation.y = -a
    const scale = mesh(
      p,
      cube,
      tissue(rng() > 0.47 ? '#b47643' : '#97603d', { texture: 9, soft: true, rim: 0.23, shine: 6 }),
    )
    scale.scale.set(0.636, 0.23, 0.438)
    scale.position.set(0.196, 0.206, 0)
    scale.rotation.z = 0.65 + 0.33 * h
    ell(p, '#cf9157', [0.393, 0.373, 0], 0.14, 0.104, 0.176)
    p.scale.setScalar(0.21 + 1.02 * Math.pow(Math.max(0, sin(h * PI)), 0.41))
  })
  const hinge = group(g, -0.27, 0.02, 0.15)
  const focus = mesh(hinge, cube, tissue('#ddb055', { texture: 5, rim: 0.36, shine: 11 }))
  focus.scale.set(1.031, 0.174, 0.44)
  focus.position.set(-0.46, 0.03, 0)
  ell(hinge, '#f0c66d', [-0.935, 0.087, 0], 0.137, 0.129, 0.223)
  const grain = ell(g, tissue('#d5d886', { rim: 0.47 }), [-0.689, 0.212, 0.206], 0.161, 0.26, 0.114)
  grain.rotation.z = 0.4
  function pose(v) {
    hinge.rotation.z = -0.34 - 0.53 * v
    grain.position.x = -0.689 - 0.11 * v
    grain.position.z = 0.206 + 0.26 * v
  }
  return { g, layer, hinge, seed: grain, focus, pose }
}
export function crossbill(root) {
  const g = group(root),
    wings = group(g)
  const coat = tissue('#bb4832', { texture: 9, soft: true, rim: 0.36, shine: 8 })
  const face = tissue('#cd6140', { texture: 8, soft: true, rim: 0.34, shine: 8 })
  const back = ell(g, coat, [-1.72, -0.441, 0], 1.38, 0.81, 0.72)
  back.rotation.z = 0.61
  ell(g, face, [-1.14, -0.29, 0], 0.738, 0.71, 0.63)
  for (const d of [-1, 1]) {
    const w = group(wings, -1.91, -0.61, d * 0.494)
    w.rotation.z = 0.53
    ell(w, tissue('#513840', { soft: true, texture: 8 }), V(), 1.081, 0.526, 0.294)
    for (let j = 0; j < 8; j++) {
      const p = ell(
        w,
        j % 2 ? '#392e36' : '#533944',
        [-0.64 - 0.06 * j, 0.071 * j - 0.273, 0.155 * d],
        1.01,
        0.139,
        0.068,
      )
      p.rotation.z = 0.04 * j - 0.13
    }
    for (let j = 0; j < 11; j++) {
      const p = ell(
        w,
        j % 3 ? '#74493f' : '#8a4740',
        [-0.16 + 0.13 * (j % 4), j * 0.066 - 0.32, d * 0.244],
        0.459,
        0.145,
        0.117,
      )
      p.rotation.z = -0.16
    }
    for (let k = 0; k < 4; k++)
      ell(
        wings,
        '#44363d',
        [-3.26, -1.35, d * (0.053 + 0.082 * k)],
        1.23,
        0.094,
        0.073,
      ).rotation.z = 0.37
    tube(
      g,
      '#705544',
      [
        [-1.49, -0.97, d * 0.23],
        [-1.71, -1.32, d * 0.17],
        [-1.44, -1.76, d * 0.11],
      ],
      0.052,
      18,
      6,
    )
    for (let i = 0; i < 3; i++) {
      const x = -1.45 + (i - 1) * 0.087 - 0.39 * (d < 0 ? 1 : 0)
      tube(
        g,
        '#5b463e',
        [
          [-1.44, -1.73, d * 0.11],
          [x, -1.81, d * 0.17],
          [x + 0.081, -1.99, d * 0.23],
          [x + 0.017, -2.07, d * 0.13],
        ],
        0.031,
        16,
        5,
      )
    }
  }
  const head = group(g, -0.57, 0.461, 0.01)
  ell(head, face, [0, 0, 0], 0.76, 0.706, 0.633)
  ell(head, coat, [-0.03, 0.28, -0.02], 0.674, 0.47, 0.591)
  for (const d of [-1, 1]) {
    ell(head, '#77372c', [0.093, 0.21, d * 0.55], 0.199, 0.172, 0.087)
    ell(head, '#251e24', [0.116, 0.229, d * 0.599], 0.126)
    ell(head, '#fef8eb', [0.14, 0.272, d * 0.711], 0.027)
  }
  const upper = group(head, 0.49, 0.009, 0),
    lower = group(head, 0.49, -0.083, 0)
  const bill = tissue('#59473e', { texture: 9, shine: 24, rim: 0.28 })
  sweep(upper, bill, [
    [-0.16, 0.049, 0, 0.23, 0.267],
    [0.23, 0.054, 0, 0.19, 0.21],
    [0.49, 0.009, -0.021, 0.157, 0.129],
    [0.693, -0.081, -0.08, 0.093, 0.081],
    [0.86, -0.266, -0.106, 0.018, 0.019],
  ])
  sweep(lower, tissue('#8c7663', { texture: 8, shine: 17 }), [
    [-0.19, -0.047, 0, 0.19, 0.24],
    [0.173, -0.094, 0.01, 0.12, 0.174],
    [0.49, -0.161, 0.033, 0.098, 0.114],
    [0.69, -0.111, 0.091, 0.069, 0.076],
    [0.821, 0.034, 0.126, 0.013, 0.021],
  ])
  function pose(u, v, t, hinge) {
    head.position.set(-1.01 + 0.638 * u, 0.61 - 0.17 * u + 0.11 * v, 0.162)
    head.rotation.z = -0.041 + 0.163 * v
    head.rotation.y = 0.11 * (1 - u)
    lower.rotation.z = -0.24 * span(u, 0, 0.63, 2, 3) + 0.286 * v
    // The closing lower tip rides just under the same point on the scale.
    // Solve the final stroke in the bird’s frame, including when it withdraws.
    const contact = g.worldToLocal(world(hinge, [-0.91, -0.072, 0.062]))
    const tip = g.worldToLocal(world(lower, [0.821, 0.034, 0.126]))
    head.position.addScaledVector(contact.sub(tip), ease(u, 0.54, 1))
    back.scale.y = 0.816 + 0.014 * cos(1.9 * t)
  }
  return { g, head, upper, lower, wings, pose }
}

export function limits(root) {
  const cone = pineCone(root),
    bird = crossbill(root)
  const plant = group(root)
  twig(plant)
  return (t, { settings }) => {
    const u = loop(t / 13.86) * 13.86
    const approach = span(u, 0.48, 4.46, 10.84, 13.73)
    const open = span(u, 4.83, 7.64, 9.87, 12.11)
    cone.pose(open)
    bird.pose(approach, open, t, cone.hinge)
    plant.visible = bird.wings.visible = settings.anatomy
    const pose = shot(t, [
      [0, [-0.71, -0.26, 0], 10.39, -0.17, 0.12],
      [9, [-0.57, -0.22, 0.09], 8.59, 0.09, 0.21],
      [18, [0.43, 0.34, 0.18], 4.44, 0.33, 0.18],
      [24, [0.56, 0.26, 0.16], 3.52, 0.11, 0.24],
      [34, [0.27, 0.23, 0.12], 5.97, -0.21, 0.13],
      [46, [-0.62, -0.33, 0.08], 10.82, 0.29, 0.21],
      [58, [0.33, 0.27, 0.12], 5.81, 0.12, 0.08],
      [68, [-0.52, -0.17, 0], 9.47, -0.17, 0.16],
    ])
    return {
      ...pose,
      marks: {
        bird: bird.head,
        bill: world(bird.upper, [0.53, 0.07, 0.11]),
        cone: cone.focus,
        seed: cone.seed,
      },
      strip: 'Crossbill and lodgepole pine · enlarged cone',
      dust: false,
      tint: '#203927',
    }
  }
}
export function worlds(root) {
  const plant = group(root)
  twig(plant)
  const cone = pineCone(root)
  const animal = crossbill(root)
  const raider = group(root, 3.63, -0.36, 0.51)
  const fur = tissue('#9f562f', { texture: 14, soft: true, shine: 9 })
  ell(raider, fur, [0.17, -0.21, 0.01], 0.579, 0.931, 0.482).rotation.z = -0.49
  ell(raider, '#cd9f74', [-0.03, -0.24, 0.091], 0.423, 0.724, 0.443).rotation.z = -0.38
  const head = group(raider, -0.33, 0.5, 0.11)
  ell(head, fur, V(), 0.453, 0.462, 0.416)
  ell(head, fur, [-0.253, -0.071, 0.04], 0.336, 0.269, 0.309)
  ell(head, '#2e2831', [-0.58, -0.077, 0.069], 0.069)
  for (const d of [-1, 1]) {
    ell(head, '#783e2b', [0.16, 0.39, 0.207 * d], 0.118, 0.236, 0.104).rotation.z = -0.18
    ell(head, '#312630', [-0.19, 0.059, d * 0.347], 0.088)
    ell(head, '#f9e8c9', [-0.238, 0.104, d * 0.411], 0.019)
    ell(raider, fur, [0.29, -0.78, d * 0.28], 0.453, 0.397, 0.209)
    ell(raider, fur, [0.036, -1.16, d * 0.29], 0.431, 0.119, 0.121)
    tube(
      raider,
      fur,
      [
        [-0.18, 0.07, d * 0.31],
        [-0.27, -0.31, d * 0.44],
        [-0.71, -0.18, d * 0.32],
      ],
      0.121,
      28,
      8,
    )
  }
  sweep(
    raider,
    fur,
    [
      [0.39, -0.97, 0, 0.169],
      [0.87, -0.76, -0.09, 0.176],
      [1.13, -0.14, -0.23, 0.33],
      [1.11, 0.78, -0.31, 0.46],
      [0.68, 1.36, -0.26, 0.47],
      [0.12, 1.47, -0.33, 0.36],
      [-0.31, 1.23, -0.34, 0.153],
      [-0.44, 1.09, -0.31, 0.034],
    ],
    { steps: 71, sides: 18, skin: (a, v) => 1 + 0.066 * sin(v * 94 + 4 * a) },
  )
  const label = caption(root, 'Squirrels present', [1.01, 2.21, 0], 0.44, '#eed2a4')
  const absent = caption(root, 'Squirrels absent', [0.27, 2.21, 0], 0.44, '#a5e4bd')
  return (t, { settings, experiment, variant }) => {
    const f = experiment ? variant : span(t, 9, 15, 39, 46)
    const u = loop(t / 12)
    const lift = span(u, 0.2, 0.56, 0.72, 1) * (1 - f)
    cone.pose(lift)
    animal.g.position.x = -1.19 * f
    animal.pose(1 - f, lift, t, cone.hinge)
    plant.visible = settings.anatomy
    raider.visible = label.visible = f > 0.08
    absent.visible = f <= 0.08
    raider.scale.setScalar(0.001 + f * 1.08)
    head.rotation.z = 0.12 * sin(t * 2)
    return {
      ...shot(t, [
        [0, [0.01, -0.08, 0.31], 11.84, -0.16, 0.14],
        [16, [0.16, -0.11, 0.03], 14.89, 0.13, 0.11],
        [27, [1.61, 0.07, 0.29], 10.71, 0.21, 0.23],
        [40, [0.66, 0.11, 0.21], 14.18, -0.11, 0.14],
        [52, [-0.29, 0, 0], 11.26, -0.27, 0.17],
        [62, [0.01, 0.18, 0.17], 10.71, 0.04, 0.11],
      ]),
      marks: { bird: animal.head, cone: cone.focus, squirrel: head },
      strip: 'Compare places · community context',
      dust: false,
      tint: '#233b2a',
    }
  }
}
