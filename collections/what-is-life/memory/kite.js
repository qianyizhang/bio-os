import {
  T,
  V,
  mesh,
  ell,
  group,
  bar,
  tube,
  instances,
  rod,
  bead,
  tissue,
  ring,
  grid,
  world,
  shot,
  seed,
  ease,
  sin,
  cos,
  PI,
  span,
} from '../../../journeys/source/metabolism/art.js'
import { sweep, shadow } from '../art/body.js'
import skyText from './dusk.glsl'

function horizon(root) {
  const breeze = { value: 0 }
  const mat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { breeze },
    vertexShader: `varying vec3 direction;
  void main(){direction=position;vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=clip.xyww;}`,
    fragmentShader: skyText,
  })
  const sky = mesh(root, new T.SphereGeometry(23, 90, 52), mat)
  sky.frustumCulled = false
  sky.renderOrder = -83
  return breeze
}
function coastline(root) {
  const g = group(root)
  const stone = tissue('#483345', { texture: 6, rim: 0.19, shine: 2 })
  const floor = (x, z) =>
    -0.017 -
    0.022 * (sin(0.61 * x) + cos(0.81 * z)) -
    0.21 * ease(Math.abs(z), 0.41, 3.4) -
    0.84 * ease(-z, 1.4, 3.42)
  mesh(
    g,
    grid(
      71,
      55,
      (u, v) => {
        const x = u * 31 - 15,
          z = v * 14 - 3.41
        return [x, floor(x, z), z]
      },
      true,
    ),
    stone,
  )
  const rng = seed(429)
  const leaves = instances(g, rod, 5600, tissue('#773939', { rim: 0.42, glow: 0.094 }))
  const plumes = instances(g, bead, 1400, tissue('#c78349', { rim: 0.43, glow: 0.16 }))
  const surface = instances(g, bead, 246)
  for (let k = 0; k < 226; k++) {
    const x = rng() * 28 - 14,
      z = -1.96 - rng()
    surface.addAt(
      [x, floor(x, z), z],
      k % 2 ? '#402c35' : '#342231',
      0.36 + 0.43 * rng(),
      0.31 + 0.68 * rng(),
      0.43 + 0.31 * rng(),
    )
  }
  surface.flush()
  const reeds = []
  for (let k = 0; k < 950; k++) {
    const x = rng() * 21 - 10.5,
      z = rng() * 5.18 - 2.19
    if (Math.abs(x + 1.3) < 1.61 && z > 0.17) continue
    const p = V(x, floor(x, z), z)
    const h = 0.13 + 0.46 * rng() * (0.53 + 0.79 * ease(Math.abs(x + 1.24), 0.34, 3.77))
    reeds.push({ p, h, a: rng() })
  }
  const sky = horizon(g)
  return (t, settings) => {
    sky.value = t
    g.visible = settings.anatomy
    leaves.count = plumes.count = 0
    for (const { p, h, a } of reeds) {
      const r = sin(p.x * 1.43 - p.z + 0.67 * t)
      for (let j = -1; j <= 1; j++) {
        const q = p
          .clone()
          .add(V(-0.27 * h - 0.24 * h * r + 0.116 * j, h * (1 - 0.16 * Math.abs(j)), 0.074 * a * j))
        leaves.stick(p, q, j ? 0.009 : 0.014, a > 0.7 ? '#d9cb92' : '#64404a')
        if (!j && a > 0.46)
          plumes.addAt(q, a > 0.76 ? '#e9c880' : '#c47942', 0.029, 0.14 * h, 0.03, [
            0,
            0,
            0.27 + 0.23 * r,
          ])
      }
    }
    leaves.flush()
    plumes.flush()
  }
}

export function flyer(root) {
  const g = group(root)
  g.rotation.y = -0.54
  const wool = tissue('#1f4052', { texture: 26, rim: 0.53, shine: 5, soft: true })
  const collar = tissue('#88363c', { texture: 18, soft: true, rim: 0.28 })
  const skin = tissue('#bc775d', { rim: 0.56, soft: true, texture: 6 })
  const hair = tissue('#443039', { texture: 14, soft: true, rim: 0.51, shine: 19 })
  for (const d of [-1, 1]) {
    sweep(g, tissue('#282838', { texture: 11 }), [
      [d * 0.14, 1.66, 0, 0.171],
      [d * 0.16, 1.29, 0.03, 0.154],
      [d * 0.19, 0.89, 0.038 * d, 0.123],
      [d * 0.22, 0.58, 0.06 * d, 0.116],
      [d * 0.22, 0.16, 0.074 * d, 0.088],
    ])
    ell(g, '#261c23', [d * 0.22, 0.102, 0.074 * d - 0.076], 0.117, 0.12, 0.212)
  }
  shadow(g, 0, 0, 1.48, 0.8)
  sweep(
    g,
    wool,
    [
      [0, 1.26, 0, 0.518, 0.323],
      [0, 1.34, 0, 0.527, 0.343],
      [0, 1.7, -0.011, 0.413, 0.314],
      [0, 2.12, 0.021, 0.341, 0.261],
      [0, 2.54, 0.02, 0.413, 0.268],
      [0, 2.74, 0, 0.41, 0.231],
      [0, 2.85, 0, 0.164, 0.183],
    ],
    { skin: (a, v) => 1 + 0.032 * sin(11 * a + 0.7 * sin(7 * v)) },
  )
  ell(g, skin, [0, 2.96, 0.01], 0.151, 0.266, 0.166)
  const head = group(g, 0, 3.273, -0.018)
  ell(head, skin, [0, 0, -0.042], 0.227, 0.317, 0.227)
  ell(head, skin, [0, -0.041, -0.247], 0.053, 0.073, 0.058)
  ell(head, hair, [0, 0.064, 0.053], 0.263, 0.304, 0.284)
  ell(head, hair, [0.018, 0.022, 0.265], 0.179, 0.19, 0.164)
  for (let j = 0; j < 18; j++) {
    const a = j * 2.4
    tube(
      head,
      j % 3 ? '#533940' : '#836260',
      Array.from({ length: 24 }, (_, i) => {
        const h = i / 23
        return [
          0.265 * cos(a) * (1.0 - 0.66 * h * h),
          0.077 + 0.3 * sin(a) * Math.sqrt(1 - h * h),
          0.046 + 0.254 * h,
        ]
      }),
      0.009,
      24,
      5,
    )
  }
  for (const d of [-1, 1]) ell(head, skin, [d * 0.228, -0.029, -0.076], 0.049, 0.086, 0.052)
  const scarf = ring(g, collar, [0, 2.886, 0], 0.233, 0.094)
  scarf.rotation.x = PI / 2 + 0.13
  const ribbon = mesh(
    g,
    grid(48, 5),
    tissue('#cc4843', { rim: 0.52, texture: 14, soft: true, side: T.DoubleSide }),
  )
  const wrist = group(g)
  const right = sweep(g, wool, [
    [0.31, 2.65, 0, 0.13],
    [0.54, 2.31, -0.03, 0.13],
    [0.72, 2.58, -0.14, 0.109],
  ])
  sweep(g, wool, [
    [-0.36, 2.64, 0, 0.141],
    [-0.454, 2.4, 0.031, 0.129],
    [-0.49, 2.066, 0.038, 0.113],
    [-0.51, 1.71, -0.136, 0.106],
  ])
  ell(g, skin, [-0.51, 1.633, -0.159], 0.073, 0.133, 0.076)
  ell(wrist, skin, V(), 0.094, 0.122, 0.086)
  for (let i = 0; i < 4; i++)
    ell(wrist, skin, [0.042, (i - 1.61) * 0.039, -0.027], 0.082, 0.025, 0.045)
  ell(wrist, skin, [-0.049, 0.073, -0.041], 0.044, 0.084, 0.049).rotation.z = 0.45
  bar(wrist, '#bc753e', [-0.168, 0.043, -0.087], [0.17, 0.041, -0.087], 0.039)
  for (const x of [-0.146, 0.146]) ell(wrist, '#af5733', [x, 0.04, -0.087], 0.022, 0.093, 0.093)
  const knot = group(wrist, 0.09, 0.12, -0.087)
  g.position.set(-1.62, 0.042, 1.61)
  function pose(t) {
    head.rotation.x = 0.21 + 0.071 * sin(t * 0.43)
    head.rotation.y = -0.108 + 0.056 * sin(t * 0.222)
    const x = 0.88 + 0.05 * sin(0.82 * t),
      h = 2.63 + 0.094 * sin(0.72 * t)
    wrist.position.set(x, h, -0.32)
    right.pose([
      [0.321, 2.676, 0, 0.146],
      [0.436, 2.51, 0.02, 0.136],
      [0.589, 2.264, -0.021, 0.124],
      [0.72, 2.37, -0.157, 0.119],
      [x - 0.042, h - 0.043, -0.29, 0.098],
    ])
    ribbon.geometry.reshape((u, v) => [
      -0.15 - u * 1.34,
      2.88 - 0.39 * u + 0.157 * u * sin(8 * u + t * 2.64) + (0.5 - v) * 0.199,
      0.176 + 0.13 * u * sin(t * 0.89 + u * 4) + 0.048 * cos(u * 4 + v * PI),
    ])
  }
  return { g, knot, head, pose }
}
export function kite(root) {
  const g = group(root)

  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      const pigment = tissue(sx === sy ? '#d53226' : '#ff592e', {
        glow: 0.21,
        texture: 6,
        side: T.DoubleSide,
        soft: true,
        shine: 4,
      })
      const shape = (u, v) =>
        V(
          0.814 * u * sx,
          (sy > 0 ? 0.673 : -1.23) * (1 - u) * v,
          -0.19 * u * u - 0.113 * (1 - u) * sin(v * PI),
        )
      mesh(g, grid(24, 14, shape), pigment)
      tube(
        g,
        '#eeab5a',
        Array.from({ length: 24 }, (_, j) => shape(j / 23, 1)),
        0.013,
        36,
        5,
      )
    }
  tube(
    g,
    '#491e22',
    [
      [-0.81, 0, -0.19],
      [-0.48, 0, -0.062],
      [0, 0, 0],
      [0.48, 0, -0.062],
      [0.81, 0, -0.19],
    ],
    0.013,
    43,
    6,
  )
  bar(g, '#612b22', [0, -1.23, 0.017], [0, 0.67, 0.017], 0.013)
  const tie = group(g, 0, -0.17, 0.297)
  for (const d of [-1, 1]) bar(g, '#e3b572', [0, d * 0.424, 0.03], tie.position, 0.009)
  ring(g, '#ffc15d', [0, -0.22, 0.016], 0.156, 0.023)
  const rows = [-1, 1].map((d, i) => {
    const ribbon = mesh(
      g,
      grid(58, 4),
      tissue(i ? '#f8b949' : '#d22628', { rim: 0.27, soft: true, side: T.DoubleSide }),
    )
    return { ribbon, d }
  })
  return {
    g,
    tie,
    pose(t) {
      g.position.set(
        1.71 + 1.32 * sin(t * 0.35),
        5.46 + 0.54 * sin(t * 0.88),
        -2.43 + 0.73 * sin(0.61 * t),
      )
      g.rotation.set(
        -0.16 + 0.16 * sin(t * 0.93),
        -0.34 + 0.25 * sin(0.531 * t),
        -0.14 - 0.29 * sin(t * 0.73),
      )
      for (const { ribbon, d } of rows)
        ribbon.geometry.reshape((u, v) => {
          const a = 1.83 * t - u * 9.8
          return [
            0.031 * d - 1.41 * u * u + u * (0.38 * sin(a) + 0.049 * d),
            -1.23 - u * (1.67 + 0.21 * d) + 0.23 * u * cos(a) + 0.095 * (v - 0.5),
            0.08 * u * sin(a * 0.37) + 0.11 * d * u + 0.083 * (v - 0.5) * cos(a),
          ]
        })
    },
  }
}
export function evening(root) {
  const hill = coastline(root)
  const adult = flyer(root),
    paper = kite(root)
  const line = instances(root, rod, 61, tissue('#f4dfa0', { glow: 0.52 }))
  function pose(t, settings) {
    hill(settings.activity ? t : 0, settings)
    adult.pose(t)
    paper.pose(t)
    const a = world(adult.knot),
      b = world(paper.tie)
    line.count = 0
    let last = a
    for (let j = 1; j <= 61; j++) {
      const u = j / 61
      const p = a.clone().lerp(b, u)
      p.y -= (0.28 + 0.076 * sin(2.46 * t)) * sin(PI * u)
      p.x -= 0.14 * sin(PI * u)
      line.stick(last, p, 0.008, '#fff6e4')
      last = p
    }
    line.flush()
  }
  return { adult, paper, pose }
}
export function moment(root) {
  const scene = evening(root)
  return (t, { settings }) => {
    scene.pose(t, settings)
    const pose = shot(t, [
      [0, [0.43, 3.13, 0], 10.97, -0.13, 0.032],
      [11, [0.12, 3.47, -0.19], 8.67, 0.18, 0.041],
      [20, [1.63, 5.39, -2.41], 4.21, -0.32, 0.06],
      [27, [1.46, 5.33, -2.43], 5.08, -0.28, 0.11],
      [36, [-0.73, 3.14, 0.45], 7.69, -0.13, -0.04],
      [44, [-1.21, 3.11, 1.22], 4.38, -0.27, -0.09],
      [57, [0.15, 3.33, 0], 10.83, 0.13, 0.08],
    ])
    // Follow the cloth below the crossbar through the recollection.
    const detail = span(t, 13, 20, 29, 35)
    const cloth = world(scene.paper.g, [-0.36 * detail, -1.07 * detail, 0])
    pose.target.lerp(cloth, span(t, 9, 18, 29, 35) * 0.96)
    pose.span += 1.69 * detail
    return {
      ...pose,
      marks: { kite: scene.paper.g, hand: scene.adult.knot, person: scene.adult.head },
      strip: t >= 20 && t < 30 ? '' : 'An imagined evening · a memory',
      dust: false,
      tint: '#392a40',
    }
  }
}
