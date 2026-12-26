import {
  V,
  mesh,
  ell,
  group,
  bar,
  tube,
  instances,
  T,
  grid,
  stain,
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
  const branch = [
    [-11, -2.81, -0.3, 0.194],
    [-3.49, -2.31, 0, 0.144],
    [-1.22, -1.88, 0, 0.12],
    [1.29, -1.85, 0.027, 0.083],
    [9, -2.84, -0.13, 0.041],
  ]
  sweep(root, tissue('#714429', { texture: 14, shine: 5, soft: true }), branch, {
    sides: 22,
    steps: 80,
    skin: (a, t) => 1 + 0.065 * sin(9 * a + t * 18),
  })
  const axis = new T.CatmullRomCurve3(
    branch.map(([x, y, z]) => V(x, y, z)),
    false,
    'catmullrom',
    0.44,
  )
  const needle = new T.CylinderGeometry(0.055, 1, 1, 5)
  const needles = instances(root, needle, 1200)
  for (let j = 0; j < 19; j++) {
    const side = j % 2 ? 1 : -1
    const base = axis.getPoint(side === 1 ? 0.75 + 0.14 * rng() : 0.15 + 0.25 * rng())
    const tip = base.clone().add(V(side * 1.56, 1.04 + 0.85 * rng(), -1.73 * rng()))
    bar(root, '#5f4d32', base, tip, 0.045)
    for (let k = 0; k < 42; k++) {
      const start = base.clone().lerp(tip, rng())
      const a = rng() * tau
      const end = start
        .clone()
        .add(V(0.81 * side + 0.63 * sin(a), 0.78 + 0.49 * cos(a), 0.71 * sin(a)))
      needles.stick(start, end, 0.022, k % 2 ? '#6c994a' : '#397459')
    }
  }
  needles.flush()
}

// Scale axis runs from the stem to the raised, flared lip. Use the same
// curved section for the gold hinge so the beak can follow its underside.
function scaleSurface(u, v) {
  const a = v * tau,
    edge = sin(a),
    face = cos(a)
  const flare = Math.pow(sin(PI * Math.pow(u, 1.7)), 0.49)
  const w = flare + 0.14 * sin(PI * u)
  const fold = 0.18 * flare * u * u * (1 - edge * edge)
  return [
    u - 0.5 - 0.125 * flare * u * edge * edge,
    w * (0.46 * face + 0.053 * cos(5 * a) * u) + fold - 0.19 * u,
    edge * 0.55 * w,
  ]
}
function scaleShape() {
  return stain(grid(24, 28, scaleSurface), (u, v) => {
    const fibers = 0.87 + 0.09 * cos(v * tau * 11 + 1.6 * u) + 0.04 * sin(v * tau * 24)
    const tone = new T.Color('#4b241b').lerp(new T.Color('#c48150'), ease(u, 0.13, 0.92))
    return tone.multiplyScalar(fibers * (0.62 + 0.38 * u))
  })
}
const scaleGeometry = scaleShape()
export function pineCone(root) {
  const g = group(root)
  g.position.set(1.87, -0.13, 0.07)
  const layer = group(g)
  ell(layer, tissue('#743c26', { texture: 9 }), V(), 0.58, 1.59, 0.58)
  const rng = seed(146)
  const ochres = ['#ffe5ac', '#e8b192', '#ffcf98', '#ffc6b4'].map((color) =>
    tissue(color, {
      vertexColors: true,
      side: T.DoubleSide,
      soft: true,
      texture: 8,
      rim: 0.15,
      shine: 7,
    }),
  )
  Array.from({ length: 110 }, (_, i) => {
    const a = i * 2.39996 + 0.049 * sin(i * 213),
      h = i / 109
    const y = h * 2.89 - 1.61,
      r = 0.62 * (1.18 - 0.38 * h) * Math.pow(sin(PI * (0.034 + 0.94 * h)), 0.55)
    if (cos(a) < -0.54 && y > -0.36 && y < 0.78) return
    const p = group(layer, r * cos(a), y, r * sin(a))
    p.rotation.y = -a
    const scale = mesh(p, scaleGeometry, ochres[Math.floor(rng() * ochres.length)])
    scale.scale.set(0.77 + 0.12 * rng(), 0.27, 0.47 + 0.06 * rng())
    scale.position.set(0.22, 0.16, 0)
    scale.rotation.z = 0.54 + 0.58 * h + 0.18 * (rng() - 0.5)
    scale.rotation.x = 0.18 * (rng() - 0.5)
    p.scale.setScalar(0.32 + 1.04 * Math.pow(Math.max(0, sin(h * PI)), 0.39))
  })
  const hinge = group(g, -0.27, 0.02, 0.15)
  const focus = mesh(
    hinge,
    scaleGeometry,
    tissue('#ffbb46', { texture: 6, rim: 0.32, shine: 12, side: T.DoubleSide }),
  )
  focus.scale.set(1.12, 0.217, 0.52)
  focus.rotation.y = PI
  focus.position.set(-0.46, 0.03, 0)
  // Resolve a point on the actual underside. The beak and the scale
  // rotate about different joints but must share this point in the stroke.
  const lip = V(...scaleSurface(0.875, 15 / 28))
  focus.updateMatrix()
  hinge.userData.contact = lip.applyMatrix4(focus.matrix)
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
  // A single mantle follows the solved head position. Its underside
  // rounds into the breast as the bird leans in to raise the cone scale.
  const plumage = tissue('#ffffff', {
    vertexColors: true,
    texture: 11,
    soft: true,
    rim: 0.22,
    shine: 6,
  })
  const neck = [
    [-3.19, -1.42, 0, 0.04, 0.08],
    [-2.55, -0.96, 0, 0.57, 0.55],
    [-1.91, -0.58, 0, 0.82, 0.72],
    [-1.41, -0.25, 0, 0.84, 0.7],
    [-1.02, 0.09, 0.06, 0.63, 0.59],
    [-0.78, 0.35, 0.08, 0.36, 0.36],
    [-0.67, 0.4, 0.09, 0.02, 0.02],
  ]
  const mantle = sweep(g, plumage, neck, { steps: 62, sides: 44 })
  stain(mantle.g.geometry, (u, v) => {
    const breast = 0.5 - 0.5 * cos(u * tau)
    const base = new T.Color('#ae2921').lerp(new T.Color('#ed6941'), breast * ease(v, 0.22, 0.63))
    return base.multiplyScalar(0.89 + 0.11 * cos(45 * v + sin(15 * u) * 4))
  })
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
    for (let j = 0; j < 7; j++) {
      const stripe = ell(
        w,
        j % 2 ? '#c48563' : '#dda478',
        [-0.08 - 0.079 * j, 0.23 - 0.072 * j, d * (0.233 + 0.019 * sin(j * 0.63))],
        0.28,
        0.033,
        0.036,
      )
      stripe.rotation.z = 0.04 * j - 0.11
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
        [-1.44, -1.81, d * 0.11],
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
          [-1.44, -1.81, d * 0.11],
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
  // Let the cap, cheek and throat meet on one continuous feathered surface.
  const crown = new T.SphereGeometry(1, 80, 54)
  stain(crown, (u, v) => {
    const x = -cos(u * tau) * sin(v * PI),
      y = -cos(v * PI)
    const mask = Math.exp(-((x - 0.41) ** 2 * 2.8 + (y - 0.26) ** 2 * 19))
    const nap = 0.92 + 0.06 * sin(132 * v + 19 * x + sin(53 * u) * 4) + 0.03 * cos(157 * u + 41 * v)
    return new T.Color('#da4b2b')
      .lerp(new T.Color('#fa8552'), ease(-y, 0.2, 1))
      .lerp(new T.Color('#301d26'), mask * 0.95)
      .multiplyScalar(nap)
  })
  ell(
    head,
    tissue('#ffffff', { vertexColors: true, texture: 9, rim: 0.24, soft: true, shine: 7 }),
    V(),
    0.76,
    0.729,
    0.635,
    crown,
  )
  for (const d of [-1, 1]) {
    ell(head, '#77372c', [0.093, 0.21, d * 0.55], 0.199, 0.172, 0.087)
    ell(head, tissue('#592f1b', { shine: 46, rim: 0.16 }), [0.116, 0.229, d * 0.597], 0.135)
    ell(head, tissue('#141822', { shine: 100, rim: 0.055 }), [0.116, 0.229, d * 0.643], 0.103)
    ell(head, '#fef8eb', [0.14, 0.272, d * 0.735], 0.023)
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
    const contact = g.worldToLocal(world(hinge, hinge.userData.contact))
    const tip = g.worldToLocal(world(lower, [0.821, 0.034, 0.126]))
    head.position.addScaledVector(contact.sub(tip), ease(u, 0.54, 1))
    const { x, y, z } = head.position
    neck[2][3] = 0.82 + 0.012 * cos(1.9 * t)
    neck[3][0] = -1.42 + 0.26 * (x + 1)
    neck[4] = [x * 0.75 - 0.53, y - 0.36, z * 0.62, 0.69, 0.6]
    neck[5] = [x - 0.15, y - 0.18, z, 0.57, 0.52]
    neck[6] = [x + 0.16, y - 0.06, z, 0.17, 0.18]
    mantle.pose(neck)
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
