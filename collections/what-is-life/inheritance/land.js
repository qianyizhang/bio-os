import {
  T,
  V,
  group,
  instances,
  ell,
  mesh,
  tube,
  tissue,
  curve,
  ring,
  grid,
  shot,
  sin,
  cos,
  seed,
  tau,
  span,
  appear,
  ease,
  mix,
} from '../../../journeys/source/metabolism/art.js'

// A shaped block with common top and bottom samples keeps beds attached
// while the camera compares two specimens from the face of the rock.
export function strata(root) {
  const stone = group(root),
    rng = seed(64)
  const h = (x, z, i) =>
    0.31 * sin(0.95 * x + 0.35 * z) +
    0.14 * sin(2.19 * x + 0.11 * z) +
    0.025 * sin(21 * x + 3.1 * z) +
    0.079 * z +
    i * 0.29
  const colors = ['#392939', '#aa4f38', '#d19257', '#4d4d5b', '#9f624c', '#523640', '#764138']
  for (let j = -8; j < 8; j++) {
    const tint = colors[(j + 8) % colors.length]
    const m = tissue(tint, { texture: 7, side: T.DoubleSide, soft: true, rim: 0.16 })
    const p = (u, v, i) => {
      const s = u * 4
      const x = s < 1 ? 2 * s - 1 : s < 2 ? 1 : s < 3 ? 1 - 2 * (s - 2) : -1
      const z = s < 1 ? 1 : s < 2 ? 1 - 2 * (s - 1) : s < 3 ? -1 : -1 + 2 * (s - 3)
      const dx = x * (3.42 + 0.051 * sin(18 * z + j) + 0.036 * cos(48 * z))
      const dz = z * (1.32 + 0.089 * cos(x * 17 + 0.32 * j) + 0.018 * sin(x * 101))
      return [dx, h(dx, dz, j + v), dz]
    }
    mesh(stone, grid(344, 5, p), m)
  }
  for (const i of [-8, 8])
    mesh(
      stone,
      grid(100, 25, (u, v) => {
        const x = (2 * u - 1) * 3.44,
          z = (2 * v - 1) * 1.33
        return [x, h(x, z, i), z]
      }),
      tissue('#8c604a', { texture: 4, side: T.DoubleSide, soft: true }),
    )
  const flecks = instances(stone, new T.IcosahedronGeometry(0.9, 0), 1300)
  for (let j = 0; j < 1300; j++) {
    const x = (rng() - 0.5) * 6.77
    flecks.addAt(
      [x, h(x, 1.32, 16 * rng() - 8), 1.31 + 0.16 * rng()],
      colors[j % 7],
      0.067 * rng(),
      0.029 * rng(),
      0.024,
      [0, rng(), x * 0.12],
    )
  }
  flecks.flush()
  const band = group(root)
  const markers = Array.from({ length: 3 }, (_, i) => {
    const g = group(band)
    ring(g, '#e9c482', V(), 0.314, 0.022)
    for (let j = 0; j < 3; j++) {
      const a = (tau * j) / 3
      ell(g, '#c99ff7', [0.146 * cos(a), 0.145 * sin(a), 0], 0.081)
    }
    g.position.set(-1.18 + i * 1.14, 0.14 + i * 0.12, 1.73)
    return g
  })
  return (t, { settings }) => {
    flecks.visible = settings.anatomy
    const u = ease(t, 19, 26)
    band.position.y = mix(-1.25, 1.29, u)
    for (const g of markers) appear(g, span(t, 6, 11, 28, 31))
    return {
      ...shot(t, [
        [0, [0, -0.2, 0], 11.16, -0.35, 0.33],
        [10, [-0.36, -0.58, 1.12], 7.18, 0.12, 0.15],
        [17, [0, -1.09, 1.52], 5.83, -0.16, 0.08],
        [25, [0, 0.91, 1.13], 6.96, 0.11, 0.1],
        [31, [0, 0.07, 0.04], 10.16, 0.33, 0.17],
      ]),
      marks: { stone: V(-0.87, -0.31, 1.56), isotope: markers[1] },
      tint: '#422b33',
      strip: t < 8 ? 'Relative order · no timescale' : 'Sample markers · no isotope values',
    }
  }
}

function rootHair(parent, points, radius, color) {
  const path = curve(...points)
  const geometry = new T.TubeGeometry(path, 64, radius, 9)
  const pos = geometry.attributes.position
  for (let i = 0; i <= 64; i++) {
    const c = path.getPointAt(i / 64)
    for (let k = 0; k < 10; k++) {
      const index = 10 * i + k
      const p = V()
        .fromBufferAttribute(pos, index)
        .lerp(c, 0.91 * (i / 64) ** 1.6)
      pos.setXYZ(index, p.x, p.y, p.z)
    }
  }
  geometry.computeVertexNormals()
  return mesh(parent, geometry, tissue(color, { texture: 3.4, soft: true }))
}
export function soil(root) {
  const rock = new T.DodecahedronGeometry(1, 0)
  const rng = seed(722)
  const background = group(root)
  // A shallow, continuous bank behind the roots. Resolve only the few
  // aggregates that frame the water path in front of it.
  const bank = grid(108, 80, (u, v) => {
    const x = 20 * u - 10
    const y = 16 * v - 8
    return [x, y, -1.52 + 0.21 * sin(1.8 * x + sin(3 * y)) + 0.17 * cos(2 * y + x)]
  })
  mesh(background, bank, tissue('#795039', { texture: 1.7, soft: true, side: T.DoubleSide }))
  const colors = ['#9e7960', '#b99677', '#a57656', '#897564', '#826250']
  const main = rootHair(
    root,
    [
      [0.19, 6, -0.72],
      [-0.4, 3.52, 0.02],
      [-0.68, 1.45, 0.12],
      [-1.34, 0.06, 0.07],
      [-0.86, -1.35, 0.28],
      [-1.41, -3.7, 0.01],
    ],
    0.32,
    '#afbc65',
  )
  for (const sign of [-1, 1])
    for (let i = 0; i < 5; i++) {
      const y = 2.67 - i * 1.05
      const start = main.geometry.parameters.path.getPointAt((6 - y) / 9.7)
      rootHair(
        root,
        [
          start,
          start.clone().add(V(0.47 * sign, -0.33, 0.14)),
          [start.x + 2 * sign, y - 0.6, 0.31],
          [start.x + 3.01 * sign, y - 1.95, 0.19],
        ],
        0.083,
        '#d9ce89',
      )
    }
  const center = V(1.46, -0.31, 0.38)
  const bundles = []
  const cohort = group(root)
  for (let j = 0; j < 13; j++) {
    const size = 0.32 + 0.27 * rng()
    const angle = j * 2.4
    const anchor = V(cos(angle), sin(angle), rng() - 0.5)
      .multiplyScalar(1.52 + 0.79 * rng())
      .add(center)
    const pile = instances(cohort, rock, 7, tissue('#fcddbb', { texture: 3, soft: true }))
    for (let i = 0; i < 7; i++) {
      const a = i * 2.41,
        r = size * rng(),
        s = 0.145 + rng() * 0.19
      pile.addAt([cos(a) * r, sin(a) * r, rng() * 0.41], colors[i % 5], s, 0.79 * s, 0.91 * s, [
        0.32 * i,
        i,
        0.22 * j,
      ])
    }
    pile.flush()
    bundles.push({ anchor, pile })
  }
  const fibers = group(root)
  for (let k = 0; k < 24; k++) {
    const start = k * 0.47
    const stride = 0.038 + 0.096 * rng(),
      offset = rng() * 0.66 + 0.97
    const path = Array.from({ length: 24 }, (_, j) => {
      const a = j * stride + start,
        r = offset + 0.43 * sin(k * 0.54 + j * 0.29) + 0.075 * sin(1.2 * j + k)
      return [center.x + r * cos(a), center.y + r * sin(a), 0.58 + 0.57 * sin(j * 0.52 + k)]
    })
    tube(fibers, k % 3 ? '#e6bd83' : '#ffde94', path, 0.024, 50, 6)
    for (let b = 0; b < 3; b++) {
      const idx = 6 + b * 5
      rootHair(
        fibers,
        [
          path[idx],
          V(...path[idx]).add(V(0.24 * cos(start), 0.24 * sin(start), 0.07)),
          V(...path[idx]).add(V(0.54 * cos(start + 0.29), 0.54 * sin(start + 0.29), 0.14)),
        ],
        0.016,
        '#ffc876',
      )
    }
  }
  const drop = ell(
    root,
    tissue('#5dcae3', { opacity: 0.67, rim: 1.18, shine: 85 }),
    center,
    0.32,
    0.474,
    0.29,
  )
  return (t, { settings }) => {
    background.visible = settings.anatomy
    const u = ease(t, 27, 41)
    for (const { anchor, pile } of bundles) pile.position.copy(center).lerp(anchor, 1.18 - u * 0.39)
    fibers.visible = t > 16
    fibers.scale.setScalar(0.1 + 0.9 * ease(t, 16, 25))
    if (t > 16) fibers.position.copy(center).multiplyScalar(1 - fibers.scale.x)
    drop.visible = t >= 40
    drop.position.y = center.y + mix(0.48, -0.38, ease(t, 40, 52))
    return {
      ...shot(t, [
        [0, [-0.42, 0, 0], 12.41, -0.27, 0.21],
        [9, [-0.66, 0.28, 0], 8.12, 0.21, 0.13],
        [19, [0.8, -0.11, 0.25], 7.9, 0.17, 0.09],
        [29, [1.66, -0.02, 0.31], 6.83, -0.24, 0.06],
        [41, [1.39, -0.25, 0.41], 6.98, 0.21, 0.12],
        [47, [1.43, -0.22, 0.27], 4.31, 0.26, 0.16],
        [56, [0.11, 0.02, 0], 10.7, -0.08, 0.26],
        [61, [0, 0, 0], 14.22, -0.16, 0.16],
      ]),
      backdrop: background,
      marks: { root: V(-0.68, 1.45, 0.12), thread: V(2.82, -0.39, 1), pore: drop },
      tint: '#392c24',
      strip: 'Modern soil · changing scale',
    }
  }
}
