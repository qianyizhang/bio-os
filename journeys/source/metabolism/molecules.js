// Protein frames stay in angstroms until the caller places the group in its field.
import { band } from '../shared/forms.js'
import { surfaceGeometry } from '../shared/density.js'
import {
  T,
  V,
  group,
  tissue,
  mesh,
  instances,
  bead,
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

// A section through a bilayer. The two leaflets follow the same mid-surface
// and its normal. A moving pore changes which lipids border the opening.
export function bilayer(
  parent,
  {
    wide = 13,
    deep = 4,
    step = 0.245,
    r = 0.117,
    half = 0.69,
    y = 0,
    z = 0,
    profile = () => 0,
    hole = () => false,
    color = '#438fad',
    inner = '#625da1',
    back = '#214e70',
  } = {},
) {
  const g = group(parent, 0, y, z)
  const nx = Math.ceil(wide / step),
    nz = Math.ceil(deep / step),
    n = 2 * (nx + 1) * (nz + 1)
  const heads = instances(g, bead, n, tissue('#ffffff', { shine: 38, rim: 0.53 }))
  const tails = instances(g, rod, n * 2, tissue('#ffffff', { shine: 16 }))
  const rand = seed(243)
  const atoms = []
  for (let j = 0; j <= nz; j++)
    for (let i = 0; i <= nx; i++) {
      const x = (i - nx / 2 + (j % 2) * 0.42 + rand() * 0.1) * step
      const z0 = (j - nz / 2 + rand() * 0.15) * step
      const deepColor = new T.Color(back)
      const blend = clamp(((nz - j) / nz) * 0.67)
      atoms.push([
        x,
        z0,
        rand() - 0.5,
        new T.Color(color).lerp(deepColor, blend),
        new T.Color(inner).lerp(deepColor, blend),
      ])
    }
  function shape(t = 0) {
    heads.count = tails.count = 0
    for (const [x, d, bias, outer, cyto] of atoms) {
      if (hole(x, d, t)) continue
      const mid = profile(x, d, t)
      const normal = V(
        -(profile(x + 0.01, d, t) - mid) * 100,
        1,
        -(profile(x, d + 0.01, t) - mid) * 100,
      ).normalize()
      const p = V(x, mid, d)
      for (const s of [1, -1]) {
        const a = p.clone().addScaledVector(normal, s * (half + bias * 0.034))
        heads.addAt(a, s > 0 ? outer : cyto, r)
        if (d < deep / 2 - step * 3 && Math.abs(x) < wide / 2 - 2 * step) continue
        for (const dx of [-0.39, 0.39]) {
          const b = a.clone().addScaledVector(normal, -s * r * 0.78)
          b.x += r * dx
          const end = p.clone().addScaledVector(normal, s * r * 0.51)
          end.x += r * (dx + bias * 0.27)
          tails.stick(b, end, r * 0.258, s > 0 ? '#4382a5' : '#665e96')
        }
      }
    }
    heads.flush()
    tails.flush()
  }
  shape()
  return { g, shape, heads, tails }
}

// Diagrammatic two-lobed carrier. Two occluding ends pivot around a central
// pocket. The stops intentionally prevent a simultaneous open pore.
export function carrier(parent, color = '#ae88dc', scale = 1) {
  const g = group(parent)
  g.scale.setScalar(scale)
  const ornament = []
  for (const s of [-1, 1]) {
    const half = group(g)
    const lobes = []
    for (const sign of [-1, 1]) {
      const hinge = group(half, s * 0.706, sign * 0.115, 0)
      const bulge = ell(
        hinge,
        tissue(color, { texture: 2.3, shine: 38 }),
        [0, sign * 0.52, 0],
        0.355,
        0.707,
        0.53,
      )
      bulge.rotation.z = s * sign * 0.19
      const ridges = instances(hinge, bead, 30)
      for (let i = 0; i < 28; i++) {
        const a = i * 0.88
        ridges.addAt(
          [sin(a) * 0.176 - 0.11 * s, sign * (0.06 + i * 0.037), cos(a) * 0.083 + 0.43],
          new T.Color(color).lerp(new T.Color('#fffbe7'), 0.21),
          0.093,
          0.098,
          0.092,
        )
      }
      ridges.flush()
      lobes.push({ hinge, sign })
    }
    const base = ell(half, color, [s * 0.88, 0, 0], 0.27, 0.89, 0.47)
    ornament.push({ s, lobes, base })
  }
  return {
    g,
    pose(outward, inward) {
      for (const { s, lobes } of ornament)
        for (const { hinge, sign } of lobes) {
          hinge.rotation.z = s * sign * mix(0.35, -0.22, sign > 0 ? outward : inward)
        }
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
