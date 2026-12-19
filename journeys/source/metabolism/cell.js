import {
  T,
  V,
  group,
  mesh,
  grid,
  instances,
  bead,
  dot,
  tissue,
  ell,
  ring,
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
import { drift } from './molecules.js'

// An open volume with two envelopes. The folded inner membrane is a continuous
// surface, visible both in the cell and at higher magnification.
export function mitochondrion(parent) {
  const g = group(parent)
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
  const edge = tissue('#ffb578', { shine: 44 })
  for (const s of [-1, 1]) {
    const line = Array.from({ length: 50 }, (_, i) => {
      const x = 3.09 * (i / 24.5 - 1)
      return [x, s * 1.107 * radius(x) + curveY(x), 0.11 * radius(x)]
    })
    tube(g, edge, line, 0.067, 96)
  }
  const folds = tissue('#e9624a', { side: T.DoubleSide, texture: 4 })
  const ridges = instances(g, bead, 220)
  const welds = []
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
    mesh(g, grid(22, 10, shape), folds)
    for (let k = 0; k < 18; k++) {
      const p = shape(k / 17, 0)
      lip.push(p)
      if (k % 2 === 0) ridges.addAt(p.clone().add(V(0, 0, 0.035)), '#ffe5a0', 0.038)
    }
    tube(g, '#ff9461', lip, 0.041, 48, 7)
    welds.push(lip[8])
  }
  ridges.flush()
  return { g, welds }
}

export function betaCell(parent) {
  const shell = group(parent)
  const material = tissue('#38bfae', { texture: 2, side: T.DoubleSide, opacity: 0.31, rim: 1.2 })
  // Remove a cap along a fixed axis. The lip shares the same section angle.
  const membrane = mesh(shell, grid(96, 56), material)
  const rim = ring(shell, tissue('#82efdf', { glow: 0.17 }), [0, 0, 0], 1, 0.018)
  const bulk = group(parent)
  const rng = seed(229)
  const nucleus = group(bulk, -1.16, 0.22, -0.46)
  ell(nucleus, tissue('#6b72c4', { opacity: 0.49, rim: 0.52, texture: 3 }), [0, 0, 0], 1.59, 1.46, 1.6)
  ell(nucleus, '#46427f', [-0.26, 0.19, 0.19], 0.59, 0.57, 0.6)
  const pores = instances(nucleus, new T.TorusGeometry(0.064, 0.014, 6, 14), 105)
  const chromatin = instances(nucleus, dot, 112)
  for (let k = 0; k < 104; k++) {
    const h = (k + 0.5) / 52 - 1,
      d = V(cos(k * 2.4) * Math.sqrt(1 - h * h), h, sin(k * 2.4) * Math.sqrt(1 - h * h))
    pores.addAt(
      d.clone().multiply(V(1.59, 1.46, 1.6)),
      '#afa4ed',
      1,
      1,
      1,
      new T.Quaternion().setFromUnitVectors(V(0, 0, 1), d),
    )
    chromatin.addAt(d.clone().multiplyScalar(0.65 + 0.57 * rng()), '#7161b9', 0.16, 0.128, 0.074)
  }
  pores.flush()
  chromatin.flush()
  const er = group(bulk, -1.09, 0.12, -0.61)
  const erMat = tissue('#6692ca', { texture: 1.6, side: T.DoubleSide })
  const polysomes = instances(er, dot, 950)
  for (let j = 0; j < 6; j++) {
    const r = 1.77 + 0.18 * j
    function sample(u, v) {
      const a = 1.33 + u * (2.32 + 0.17 * sin(j))
      const tilt = 0.13 * sin(v * 7 + 4 * a + j * 0.6)
      return V((r + tilt) * cos(a), (r + tilt) * sin(a), v * 2.58 - 1.16 + 0.15 * sin(u * 7))
    }
    mesh(er, grid(44, 12, sample), erMat)
    const lip = Array.from({ length: 31 }, (_, i) => sample(i / 30, 1))
    tube(er, '#8cb9e1', lip, 0.04, 48)
    for (let i = 0; i < 147; i++)
      polysomes.addAt(sample(rng(), rng()), i % 3 ? '#d9bee8' : '#ae9ae4', 0.044)
  }
  polysomes.flush()
  const golgi = group(bulk, 1.16, -1.47, 0.55)
  for (let j = 0; j < 6; j++) {
    const line = Array.from({ length: 13 }, (_, i) => [
      (i - 6) * 0.19,
      j * 0.19 + 0.26 * cos(i * 0.44 + 0.5),
      0.12 * sin(i * 0.5 + j * 0.42),
    ])
    const m = tube(golgi, '#be82bd', line, 0.096, 28)
    m.scale.z = 2.44
    for (const i of [0, 12]) ell(golgi, '#e9abb9', line[i], 0.154, 0.115, 0.18)
  }
  golgi.rotation.z = 0.54
  const mitochondria = []
  const positions = [
    [1.65, 1.4, 0.54, -0.54],
    [-0.78, -2.26, 0.41, 0.31],
    [-0.61, 2.93, -0.38, -0.38],
    [2.95, -0.66, -0.18, 1.32],
  ]
  for (const [x, y, z, a] of positions) {
    const { g } = mitochondrion(bulk)
    g.scale.setScalar(0.348)
    g.rotation.z = a
    g.position.set(x, y, z)
    mitochondria.push(g)
  }
  const filled = instances(
    bulk,
    new T.IcosahedronGeometry(1, 1),
    260,
    tissue('#89f7d2', { glow: 0.19 }),
  )
  const veil = instances(bulk, bead, 260, tissue('#8bece0', { opacity: 0.25, shine: 55 }))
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
  const chips = instances(vgroup, dot, 38)
  for (let i = 0; i < 35; i++) {
    const a = rng() * tau
    chips.addAt([0.192 * cos(a), 0.186 * sin(a), 0.045 * sin(3 * i)], '#f5cf96', 0.0153)
  }
  chips.flush()
  const focal = light(parent, mint, 1.83, chosen)
  const points = []
  for (let i = 0; i < 340; i++) {
    const p = V(rng() - 0.5, rng() - 0.5, rng() - 0.5)
      .normalize()
      .multiplyScalar(2.57 + rng() * 1.21)
    if (
      p.z > 2.12 ||
      points.some((q) => q.distanceTo(p) < 0.356) ||
      p.distanceTo(chosen) < 0.63 ||
      p.distanceTo(nucleus.position) < 1.88
    )
      continue
    if (positions.some(([x, y, z]) => V(x, y, z).distanceTo(p) < 0.93)) continue
    points.push(p)
    const r = 0.122 + rng() * 0.085
    filled.addAt(p, '#74f3c0', r * 0.6, r * 0.61, r * 0.58)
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
    membrane.geometry.reshape((u, v) => {
      const q = cut + (PI - cut) * v,
        a = tau * u
      const r =
        4.11 + 0.11 * sin(6 * a + 4 * v) * sin(5 * v) + 0.08 * cos(v * 9) * sin(3 * a) * sin(v * PI)
      return [r * cos(a) * sin(q), r * sin(a) * sin(q), r * cos(q)]
    })
    rim.position.z = 4.11 * cos(cut)
    rim.scale.setScalar(4.11 * sin(cut))
    rim.visible = open > 0.02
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
      [0, [0, 0, 0], 14, 0.18, 0.18],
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
