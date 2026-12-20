import {
  T,
  V,
  group,
  mesh,
  grid,
  merge,
  instances,
  bead,
  tissue,
  ell,
  tube,
  light,
  curve,
  point,
  seed,
  shot,
  PI,
  tau,
  cos,
  sin,
  ease,
  span,
  gold,
  mint,
} from './art.js'
import { envelope } from '../shared/forms.js'
import { drift } from './molecules.js'

// An open volume with two envelopes. The folded inner membrane is a continuous
// surface, visible both in the cell and at higher magnification.
let mitochondrionModel
export function mitochondrion(parent) {
  // Only the pose changes between copies and between magnifications.
  mitochondrionModel ??= foldedMitochondrion()
  const g = mitochondrionModel.clone()
  parent.add(g)
  return { g }
}

function foldedMitochondrion() {
  const g = new T.Group()
  const x0 = (u) => 3.1 * (2 * u - 1)
  const curveY = (x) => 0.055 * x * x - 0.18 + 0.116 * sin(x * 2)
  const radius = (x) => Math.sqrt(Math.max(0, 1 - (x / 3.106) ** 4)) * (1 + 0.055 * sin(x * 3.1))
  function envelope(offset) {
    return grid(
      45,
      84,
      (u, v) => {
        const x = x0(v),
          a = PI * 0.97 + u * PI * 1.08,
          r = radius(x) * offset
        return [x, r * cos(a) + curveY(x), r * sin(a)]
      },
      true,
    )
  }
  mesh(g, envelope(1.13), tissue('#d16a57', { side: T.DoubleSide, texture: 2 }))
  mesh(g, envelope(0.96), tissue('#992d4b', { side: T.DoubleSide, texture: 3 }))
  const edges = [],
    pleats = [],
    rims = []
  for (const s of [-1, 1]) {
    const line = Array.from({ length: 50 }, (_, i) => {
      const x = 3.09 * (i / 24.5 - 1)
      return [x, s * 1.107 * radius(x) + curveY(x), 0.11 * radius(x)]
    })
    edges.push(new T.TubeGeometry(curve(...line), 96, 0.067, 10))
  }
  for (let j = 0; j < 13; j++) {
    const mid = -2.59 + j * 0.427,
      side = j % 2 ? -1 : 1
    const lip = []
    const shape = (u, v) => {
      const a = u * PI
      const x = mid + 0.14 * cos(a) + 0.068 * sin(a * 2 + mid) * sin(a) - 0.082 * v
      const h = side * (0.94 - (1.29 + 0.24 * sin(4.16 * j)) * Math.pow(sin(a), 0.44))
      const y = curveY(x) + h * radius(x) * (1 - 0.19 * v)
      const z = 0.1 * cos(a * 2) - v * 0.71 * Math.sqrt(Math.max(0.1, 1 - h * h))
      return V(x, y, z)
    }
    pleats.push(grid(22, 10, shape))
    for (let k = 0; k < 18; k++) {
      const p = shape(k / 17, 0)
      lip.push(p)
    }
    rims.push(new T.TubeGeometry(curve(...lip), 48, 0.041, 7))
  }
  merge(g, tissue('#ffb578', { shine: 44 }), edges)
  merge(g, tissue('#e9624a', { side: T.DoubleSide, texture: 4 }), pleats)
  merge(g, '#ff9461', rims)
  return g
}

// Keep the same landmarks on both sides of the islet-to-cell zoom.
export function organelles(bulk, rng = seed(229)) {
  const nucleus = group(bulk, -1.16, 0.22, -0.46)
  const wall = grid(72, 56, (u, v) => {
    const a = tau * u
    const r =
      1.56 *
      sin(v * PI) *
      (1 + sin(v * PI) * (0.071 * sin(4 * a + v * 3.1) + 0.056 * cos(7 * a - v * 5.3)))
    return [r * sin(a) + 0.13 * sin(PI * v), -1.47 * cos(v * PI), r * cos(a) + 0.134 * sin(v * 7.2)]
  })
  mesh(nucleus, wall, tissue('#7168c3', { soft: true, texture: 3, rim: 0.96, opacity: 0.66 }))
  const inner = mesh(
    nucleus,
    envelope(0.83),
    tissue('#483d8a', { texture: 4, soft: true }),
    [-0.26, 0.193, 0.22],
  )
  inner.scale.set(0.61, 0.64, 0.57)
  // Recede into the nuclear envelope instead of stamping a pore pattern on it.
  for (let j = 0; j < 5; j++) {
    const path = Array.from({ length: 37 }, (_, i) => {
      const a = 0.176 * i + j * 0.74
      const r = 0.874 + 0.084 * sin(5 * a + j) + 0.071 * sin(3.14 * a + j)
      return [
        0.14 + r * cos(a),
        r * sin(a),
        0.31 * cos(a * 2.7 + j) + 0.197 * sin(4.12 * a) + 0.082 * j,
      ]
    })
    tube(nucleus, tissue('#534789', { rim: 0.17 }), path, 0.045, 98, 8)
  }
  const er = group(bulk, -1.09, 0.12, -0.61)
  const erMat = tissue('#5886bc', { texture: 1.6, soft: true, side: T.DoubleSide })
  const ribosomes = instances(er, envelope(0.42, 1), 36, tissue('#eee4ff', { rim: 0.39 }))
  for (let j = 0; j < 5; j++) {
    const radius = 1.77 + 0.185 * j
    function sample(u, v) {
      const edge = 1 - ease(Math.min(u, 1 - u), 0, 0.12)
      const a = 1.26 + u * (2.35 + 0.12 * sin(j * 0.96)) + 0.051 * j + 0.083 * edge * cos(v * 3.42)
      const r = radius + 0.116 * sin(v * 6.77 + 4 * a + 0.41 * j) + 0.042 * cos(a * 8 - 3 * v)
      return V(
        r * cos(a),
        r * sin(a),
        (v - 0.5) * 2.39 * (1 - 0.62 * edge) +
          0.225 +
          0.171 * sin(u * 9 + j * 0.41) +
          0.185 * cos(4 * a),
      )
    }
    mesh(er, grid(57, 19, sample), erMat)
    const lip = Array.from({ length: 34 }, (_, i) => sample(i / 33, 1))
    tube(er, '#91bbe9', lip, 0.034, 52, 8)
    if (j !== 0 && j !== 2 && j !== 4) continue
    for (let i = 0; i < 5; i++) {
      const p = sample(0.301 + i * 0.052 + 0.017 * j, 0.996 - 0.019 * rng())
      ribosomes.addAt(p, '#cfb6df', 0.081, 0.066, 0.059)
      ribosomes.addAt(p.clone().add(V(0.012, 0.016, 0.059)), '#b796d6', 0.063, 0.049, 0.041)
    }
  }
  ribosomes.flush()
  const golgi = group(bulk, 1.16, -1.47, 0.55)
  for (let j = 0; j < 6; j++) {
    // Each cisterna has a flattened middle and a rounded, widening margin.
    const sheet = grid(28, 54, (u, v) => {
      const a = tau * u,
        t = PI * (v - 0.5),
        x = sin(t),
        lip = 0.071 + 0.039 * x ** 6
      const taper = Math.min(1, 4.7 * cos(t))
      return [
        (1.14 + 0.135 * sin(0.8 * j)) * x + 0.055 * cos(j),
        j * 0.213 - 0.289 + 0.576 * x * x + 0.075 * sin(5 * x + j * 0.49) + taper * lip * cos(a),
        0.13 * sin(x * 3.6 + j * 0.64) + taper * (0.49 + 0.11 * cos(3.6 * x + j)) * sin(a),
      ]
    })
    mesh(
      golgi,
      sheet,
      tissue(new T.Color('#a964a2').lerp(new T.Color('#ec9eac'), j / 6), {
        soft: true,
        texture: 2.4,
        side: T.DoubleSide,
      }),
    )
  }
  golgi.rotation.z = 0.38
  const mitochondria = []
  const positions = [
    [1.65, 1.4, 0.54, -0.54],
    [-0.89, -2.32, 0.41, 0.24],
    [-0.61, 2.93, -0.38, -0.38],
    [3.04, -0.41, -0.18, 1.32],
  ]
  for (const [x, y, z, a] of positions) {
    const { g } = mitochondrion(bulk)
    g.scale.setScalar(0.348)
    g.rotation.z = a
    g.position.set(x, y, z)
    mitochondria.push(g)
  }
  return { nucleus, er, golgi, positions, mitochondria }
}

export function betaCell(parent) {
  const shell = group(parent)
  const material = tissue('#239d96', {
    soft: true,
    texture: 1.7,
    side: T.DoubleSide,
    opacity: 0.32,
    rim: 1.43,
  })
  // The cut lip and the outer envelope use the same uneven profile.
  const membrane = mesh(shell, grid(106, 72), material)
  const rim = mesh(shell, grid(106, 8), tissue('#77e3ce', { side: T.DoubleSide, rim: 0.47 }))
  function surface(a, q, inset = 0) {
    const r =
      4.17 -
      inset +
      sin(q) * (0.181 * sin(5 * a + q) + 0.22 * cos(3 * a - 1.24 * q) + 0.07 * sin(8 * a + q * 2.26)) +
      0.11 * cos(5 * q)
    return [r * cos(a) * sin(q) * 1.014 + 0.14 * sin(2 * q), r * sin(a) * sin(q) * 0.963, r * cos(q)]
  }
  const bulk = group(parent)
  const rng = seed(229)
  const { nucleus, er, golgi, positions, mitochondria } = organelles(bulk, rng)
  const filled = instances(bulk, new T.IcosahedronGeometry(1, 0), 32, tissue('#89e2c9', { rim: 0.22 }))
  const veil = instances(bulk, bead, 32, tissue('#78ccc3', { opacity: 0.26, shine: 55, rim: 0.81 }))
  const chosen = V(2.36, -1.09, 1.78)
  const vgroup = group(parent, ...chosen.toArray())
  ell(vgroup, tissue('#7adbc6', { opacity: 0.33, shine: 61, rim: 1.05 }), [0, 0, 0], 0.29)
  ell(
    vgroup,
    tissue('#45d0a2', { texture: 4, glow: 0.12 }),
    [0, 0, 0],
    0.146,
    0.146,
    0.146,
    new T.IcosahedronGeometry(0.98, 0),
  )
  for (let j = 0; j < 4; j++) {
    const path = Array.from({ length: 13 }, (_, i) => {
      const a = i * 0.071 + j * 1.51 + 0.29
      const r = 0.202 + 0.014 * cos(5 * a)
      return [r * cos(a), r * sin(a), 0.095 * sin(4 * a) + 0.017 * sin(i * 1.57)]
    })
    tube(vgroup, '#ffc184', path, 0.011, 26, 7)
  }
  const focal = light(parent, mint, 1.83, chosen)
  const points = []
  for (let i = 0; i < 175 && points.length < 23; i++) {
    const p = V(rng() - 0.5, rng() - 0.5, rng() - 0.5)
      .normalize()
      .multiplyScalar(2.52 + rng() * 0.98)
    if (
      p.z > 1.66 ||
      points.some((q) => q.distanceTo(p) < 0.71) ||
      p.distanceTo(chosen) < 1.12 ||
      p.distanceTo(golgi.position) < 1.36 ||
      p.distanceTo(nucleus.position) < 2.28 ||
      (p.x < -0.54 && p.y > 0.1)
    )
      continue
    if (positions.some(([x, y, z]) => V(x, y, z).distanceTo(p) < 0.93)) continue
    points.push(p)
    const r = 0.14 + rng() * 0.078
    filled.addAt(p, '#72ddbd', r * 0.568, r * 0.61, r * 0.58, [p.x, p.y, p.z])
    veil.addAt(p, '#d5ffec', r)
  }
  filled.flush()
  veil.flush()
  let lastOpen = -1
  const animate = (open, highlight, settings) => {
    bulk.visible = settings.anatomy
    focal.material.opacity = 0.12 + 0.36 * highlight
    if (open === lastOpen) return
    lastOpen = open
    const cut = 0.003 + 1.09 * open
    membrane.geometry.reshape((u, v) => surface(tau * u, cut + (PI - cut) * v))
    rim.visible = open > 0.02
    if (rim.visible)
      rim.geometry.reshape((u, v) => surface(tau * u, cut - 0.016 * sin(v * PI), v * 0.114))
    membrane.material.opacity = 0.39 - 0.17 * open
  }
  return { animate, nucleus, er, golgi, mitochondria, chosen }
}

export function cell(root) {
  const obj = betaCell(root)
  const driftBy = drift(root, 245, 14)
  const path = curve(
    [-2.9, 1.85, 0.75],
    [-2.5, 2.37, 0.67],
    [-1.93, 2.18, 1.11],
    [-0.28, 1.62, 1.27],
    [0.22, 0.27, 1.34],
    [0.48, -0.92, 0.97],
    [1.29, -1.04, 0.78],
    [1.59, -0.78, 1.29],
    obj.chosen,
  )
  const cargo = ell(root, tissue('#ffa871', { glow: 0.3 }), [0, 0, 0], 0.113)
  light(cargo, gold, 0.78)
  return (t, { settings }) => {
    const open = ease(t, 2, 10)
    obj.animate(open, span(t, 26, 34, 51, 56), settings)
    driftBy(settings.activity ? t : 0)
    cargo.position.copy(point(path, ease(t, 13, 32)))
    cargo.visible = t > 12 && t < 33
    cargo.scale.setScalar(0.106 * span(t, 12, 14, 30, 33))
    const view = shot(t, [
      [0, [0, 0, 0], 11.35, 0.09, 0.13],
      [9, [0, 0.14, 0.16], 12.82, -0.14, 0.12],
      [16, [-1.42, 0.61, 0.14], 7.96, -0.23, 0.06],
      [24, [0.48, -0.59, 0.69], 6, 0.25, 0.18],
      [32, [2.1, -1.04, 1.63], 4.47, 0.22, 0.12],
      [39, [1.42, -0.57, 1.47], 7.3, 0.17, 0.06],
      [46, obj.chosen, 1.56, -0.27, 0.16],
      [54, obj.chosen, 0.91, 0.2, 0.23],
    ])
    return {
      ...view,
      tint: '#193447',
      marks: {
        beta: [0, 0, 3],
        nucleus: obj.nucleus,
        er: [-2.56, 1.53, 0.66],
        golgi: obj.golgi,
        granule: obj.chosen,
        core: obj.chosen,
        mitochondria: obj.mitochondria[0],
        precursor: cargo,
      },
      strip:
        t < 11
          ? 'One beta cell · section'
          : t < 29
            ? 'Protein route · condensed'
            : t < 41
              ? 'Reserve granules'
              : 'Dense core · enlarged',
    }
  }
}
