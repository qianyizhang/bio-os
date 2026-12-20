// Protein frames stay in angstroms until the caller places the group in its field.
import { band, distantSurface } from '../shared/forms.js'
import { surfaceGeometry } from '../shared/density.js'
import {
  T,
  V,
  group,
  tissue,
  mesh,
  instances,
  grid,
  curve,
  dot,
  rod,
  bar,
  ell,
  v3,
  gold,
  cream,
  mint,
  coral,
  PI,
  cos,
  sin,
  mix,
  clamp,
  ease,
  seed,
} from './art.js'

export function protein(
  parent,
  chain,
  color,
  { shell = 0.25, ribbons = true, sides = 8, steps = 3 } = {},
) {
  const g = group(parent)
  const tint = new T.Color(color)
  const fill = mesh(
    g,
    surfaceGeometry(chain.surface),
    tissue(tint, { shine: 27, rim: 0.6, opacity: shell, texture: 0.12 }),
  )
  fill.renderOrder = 2
  const backbone = group(g)
  const material = tissue(tint.clone().lerp(new T.Color('#fff1d9'), 0.115), { shine: 52 })
  const markers = {}
  for (const [first, coords] of chain.runs) {
    const points = coords.map((p, i) => (markers[first + i] = V(...p)))
    if (!ribbons) continue
    const n = (points.length - 1) * steps
    const path = new T.CatmullRomCurve3(points).getPoints(n)
    const guide = [],
      width = []
    const at = (i) => points[clamp(i, 0, points.length - 1)]
    const axes = points.map((_, i) =>
      at(i + 2)
        .clone()
        .sub(at(i - 2))
        .normalize(),
    )
    for (let j = 0; j <= n; j++) {
      const i = Math.floor(j / steps),
        res = first + j / steps
      let w = 0
      for (const [a, b] of chain.helices)
        if (a - 1 <= res && res <= b + 1) w = Math.max(w, Math.min(res - a + 1, b - res + 1))
      width.push(0.48 + 1.18 * ease(w, 0, 1.6))
      guide.push(
        axes[i]
          .clone()
          .lerp(axes[i + 1] || axes[i], (j / steps) % 1)
          .normalize(),
      )
    }
    const ribbon = band(backbone, material, n, sides)
    ribbon.trace(path, width, 0.335, guide)
  }
  const size = new T.Box3().setFromBufferAttribute(fill.geometry.getAttribute('position'))
  const center = size.getCenter(V())
  return {
    g,
    fill,
    backbone,
    markers,
    center,
    skin(value) {
      fill.visible = value > 0.004
      fill.material.opacity = value
      fill.material.transparent = true
      fill.material.depthWrite = value > 0.985
    },
    fade(f) {
      g.visible = f > 0.001
      material.transparent = true
      material.opacity = f
      material.depthWrite = f > 0.94
      this.skin(f * shell)
    },
  }
}

export function subunit(parent, data, key, tint, p, scale, options) {
  const unit = protein(parent, data[key], tint, options)
  unit.g.scale.setScalar(scale)
  unit.g.position.copy(v3(p)).addScaledVector(unit.center, -scale)
  return unit
}

export function insulinPair(parent, data, scale = 1) {
  const g = group(parent)
  const a = protein(g, data.A, mint, { shell: 0.21, steps: 6, sides: 12 })
  const b = protein(g, data.B, '#6fabef', { shell: 0.21, steps: 6, sides: 12 })
  const sulfur = group(g)
  for (const [id, i, key, k] of [
    ['A', 6, 'A', 11],
    ['A', 7, 'B', 7],
    ['A', 20, 'B', 19],
  ]) {
    const p = v3(data[id].sulfur[i]),
      q = v3(data[key].sulfur[k])
    const units = { A: a, B: b }
    bar(sulfur, cream, units[id].markers[i], p, 0.37)
    bar(sulfur, cream, units[key].markers[k], q, 0.37)
    bar(sulfur, gold, p, q, 0.56)
    for (const pt of [p, q]) ell(sulfur, gold, pt, 0.77)
  }
  g.scale.setScalar(scale)
  return { g, a, b, sulfur }
}

// A reduced copy preserves both deposited insulin chains at release.
export function insulinCopies(parent, data, n) {
  const chains = [data.A, data.B].map((part, i) =>
    instances(
      parent,
      distantSurface(surfaceGeometry(part.surface), 3.02),
      n,
      tissue(i ? '#a3d4ef' : '#abffdc', { glow: 0.14, rim: 0.53 }),
    ),
  )
  return {
    clear() {
      for (const chain of chains) chain.count = 0
    },
    place(p, color, scale, turn) {
      for (const chain of chains) chain.addAt(p, color, scale, scale, scale, turn)
    },
    flush() {
      for (const chain of chains) chain.flush()
    },
  }
}

// A small, free strand for C-peptide at granule scale.
export const connector = new T.TubeGeometry(
  curve(
    [-1, 0.06, 0.14],
    [-0.65, 0.42, 0.27],
    [-0.22, 0.19, -0.14],
    [0.16, -0.32, 0.04],
    [0.57, -0.25, 0.03],
    [0.92, 0.22, 0.11],
  ),
  21,
  0.178,
  6,
)

// A small symbolic hexagon, with one corner picked out. It remains recognizable
// at organ and cell scale. The molecular inset uses a chair model instead.
export const hex = new T.CylinderGeometry(1, 1, 0.38, 6).rotateX(PI / 2)
export function sugar(parent, color = gold, size = 0.25) {
  const g = group(parent)
  const tile = mesh(g, hex, tissue(color, { shine: 44, glow: 0.28 }))
  const border = instances(g, rod, 6)
  const vertices = Array.from({ length: 6 }, (_, i) => V(sin((i * PI) / 3), -cos((i * PI) / 3), 0.19))
  for (let i = 0; i < 6; i++) border.stick(vertices[i], vertices[(i + 1) % 6], 0.035, '#ffe1a3')
  border.flush()
  ell(g, coral, vertices[2].clone().multiplyScalar(0.84), 0.138)
  g.scale.setScalar(size)
  return { g, tile }
}

// A folded domain for diagrammatic gates. Its ridges turn with the moving
// face. Neither the folds nor their number represent a deposited structure.
export function domain(parent, color, p, w, h, d, phase = 0) {
  const g = group(parent, ...p)
  const contour = (a, t) => {
    const end = sin(PI * t) ** 0.62
    const r =
      end *
      (0.917 +
        0.102 * sin(4 * a - 4.8 * t + phase) +
        0.059 * cos(3 * a + 6 * t + phase) +
        0.044 * cos(7 * a - 9 * t))
    return V(
      r * sin(a) + 0.104 * cos(4.8 * t + phase),
      -cos(PI * t),
      r * cos(a) + 0.073 * sin(6 * t + phase),
    )
  }
  const geo = grid(44, 37, (u, v) => contour(u * PI * 2, v))
  const tint = new T.Color(color)
  mesh(g, geo, tissue(tint, { texture: 1.63, soft: true, shine: 33, rim: 0.5, opacity: 0.47 }))
  for (const sign of [-1, 1]) {
    const c = tint.clone().lerp(new T.Color('#daf9ff'), sign === 1 ? 0.212 : 0.03)
    const ribbon = band(g, tissue(c, { shine: 41, rim: 0.56 }), 88, 9)
    const points = [],
      guide = [],
      width = []
    for (let i = 0; i <= 88; i++) {
      const t = i / 88,
        a = phase + sign * 0.92 + 18.2 * t,
        y = t * 1.8 - 0.9
      const f = ease(Math.min(t, 1 - t), 0, 0.126)
      const b = 0.416 * sign + 0.331 * sin(a) + 0.105 * cos(t * 4.6 + phase)
      points.push(V(b * (0.65 + 0.35 * f), y, (0.238 + 0.432 * cos(a)) * f + 0.11 * sin(4 * t)))
      guide.push(V(0, 1, 0))
      width.push(0.026 + 0.115 * f)
    }
    ribbon.trace(points, width, 0.054, guide)
  }
  g.scale.set(w, h, d)
  return g
}

// Two occluding ends pivot around the pocket. The stops intentionally
// prevent a simultaneous open pore.
export function carrier(parent, color = '#ae88dc', scale = 1) {
  const g = group(parent)
  g.scale.setScalar(scale)
  const lobes = []
  for (const s of [-1, 1]) {
    domain(
      g,
      new T.Color(color).multiplyScalar(0.6),
      [s * 0.923, 0, -0.14],
      0.317,
      1.15,
      0.506,
      s * 1.54,
    )
    for (const sign of [-1, 1]) {
      const hinge = group(g, s * 0.706, sign * 0.115, 0)
      const wing = domain(hinge, color, [0, sign * 0.531, 0], 0.364, 0.731, 0.552, s * 0.63 + sign)
      wing.rotation.z = s * sign * 0.19
      lobes.push({ hinge, sign, s })
    }
  }
  return {
    g,
    pose(outward, inward) {
      for (const { s, hinge, sign } of lobes)
        hinge.rotation.z = s * sign * mix(0.35, -0.22, sign > 0 ? outward : inward)
    },
  }
}

// Sparse ambient particles accentuate depth, never stand in for a concentration.
export function drift(parent, number = 85, scale = 5, colors = ['#a8cfff', '#eca59c', '#71cdbd']) {
  const cloud = instances(parent, dot, number, tissue('#ffffff', { opacity: 0.44, rim: 0.5 }))
  const rand = seed(399)
  const points = Array.from({ length: number }, () => [rand() - 0.5, rand() - 0.5, -rand(), rand()])
  return (t) => {
    cloud.count = 0
    for (const [i, [x, y, z, r]] of points.entries()) {
      cloud.addAt(
        [
          (x + 0.02 * sin(i + t * 0.21)) * scale * 2,
          (y + 0.03 * cos(i * 0.76 + t * 0.19)) * scale,
          z * scale,
        ],
        colors[i % colors.length],
        (0.0015 + r * 0.007) * scale,
      )
    }
    cloud.flush()
  }
}

// A flat badge and a short tail distinguish ATP from ADP without suggesting
// that the hexagon or any of the markers is an all-atom structure.
export function energy(parent) {
  const g = group(parent)
  ell(g, tissue('#b992ea', { shine: 42 }), [-0.15, 0, 0], 0.145, 0.14, 0.07, hex)
  for (let i = 0; i < 2; i++) ell(g, '#f9ce68', [0.033 + i * 0.134, 0, 0], 0.078)
  const outer = ell(g, '#ffc03a', [0.301, 0, 0], 0.079)
  return { g, outer }
}
