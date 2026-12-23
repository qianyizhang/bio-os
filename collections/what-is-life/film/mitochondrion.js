import {
  T,
  V,
  group,
  grid,
  stain,
  mesh,
  tissue,
  tube,
  instances,
  light,
  seed,
  sin,
  cos,
  ease,
  span,
  curve,
  tau,
} from '../../../journeys/source/metabolism/art.js'
import { strand, suspension } from './atmosphere.js'

export const dnaPosition = [1.35, 0.32, 0.12]
// The lower edges continue into the same working patch at molecular scale.
// Shared endpoints fix both sections to the positions of the machines.
export const patchScale = 0.047,
  innerY = -1.04,
  outerY = -1.58,
  half = 1.27
const outer = [
  [half, outerY],
  [1.92, -1.53],
  [2.66, -1.39],
  [3.42, -1.04],
  [3.87, -0.46],
  [3.94, 0.24],
  [3.7, 0.99],
  [3.16, 1.51],
  [2.46, 1.71],
  [1.4, 1.56],
  [0.37, 1.38],
  [-0.53, 1.34],
  [-1.6, 1.51],
  [-2.51, 1.5],
  [-3.28, 1.21],
  [-3.81, 0.61],
  [-3.97, -0.11],
  [-3.74, -0.82],
  [-3.1, -1.41],
  [-2.34, -1.6],
  [-1.89, -1.6],
  [-half, outerY],
]
const inner = [
  [half, innerY],
  [1.58, -1.01],
  [1.77, -0.78],
  [1.88, -0.29],
  [2.14, 0.28],
  [2.43, 0.42],
  [2.54, 0.22],
  [2.28, -0.27],
  [2.25, -0.86],
  [2.52, -1.01],
  [3.03, -0.83],
  [3.46, -0.4],
  [3.53, 0.13],
  [3.35, 0.72],
  [3.03, 1.05],
  [2.67, 1.13],
  [2.31, 0.91],
  [1.96, 0.75],
  [1.64, 1.02],
  [1.06, 1.04],
  [0.82, 0.82],
  [0.71, 0.36],
  [0.42, -0.14],
  [0.48, -0.53],
  [0.24, -0.67],
  [-0.03, -0.41],
  [0.03, 0.11],
  [0.26, 0.62],
  [0.17, 0.93],
  [-0.38, 0.92],
  [-0.65, 0.71],
  [-0.86, 0.36],
  [-1.09, 0.31],
  [-1.21, 0.6],
  [-1.48, 0.95],
  [-1.95, 1.08],
  [-2.21, 0.94],
  [-2.12, 0.68],
  [-1.96, 0.34],
  [-2.12, 0.11],
  [-2.44, 0.19],
  [-2.83, 0.77],
  [-3.12, 0.71],
  [-3.42, 0.36],
  [-3.52, -0.16],
  [-3.27, -0.73],
  [-2.92, -0.91],
  [-2.72, -0.69],
  [-2.67, -0.34],
  [-2.48, -0.22],
  [-2.29, -0.42],
  [-2.28, -0.91],
  [-2.05, -1.16],
  [-1.75, -1.11],
  [-1.56, -0.78],
  [-1.63, -0.3],
  [-1.51, 0.16],
  [-1.25, 0.11],
  [-1.18, -0.18],
  [-1.23, -0.69],
  [-1.31, -0.94],
  [-half, innerY],
]
// A curled sheet, with a thin incandescent edge where it meets the section.
// Light falls away inside the folds. Each has a distinct root and depth.
function envelope(g, profile, outside) {
  const y = outside ? outerY : innerY
  const path = curve(
    ...profile.map(([x, y], i) => [
      x,
      y,
      i === 0 || i === profile.length - 1
        ? 0
        : 0.052 * sin(1.82 * x - y * 2.9) + 0.062 * cos(3 * y + x * 0.34),
    ]),
    [-0.86, y, 0.012],
    [-0.42, y + 0.011, 0.019],
    [0.18, y + 0.016, 0.012],
    [0.86, y, 0.007],
    [half, y, 0],
  )
  path.arcLengthDivisions = 1024
  const n = outside ? 220 : 580
  const edge = Array.from({ length: n + 1 }, (_, i) => path.getPointAt(i / n))
  const shape = grid(n, 24, (u, v, i) => {
    const { x, y, z } = edge[i]
    const f = 1 - ease(Math.abs(u - 0.5), 0.46, 0.5)
    const k = outside ? 1 - 0.08 * v * v * f : 1 - 0.045 * v * v * f
    return [
      x * k + 0.113 * f * sin(y * 4 + v * 2 + x) * v,
      y * k + 0.061 * f * sin(x * 4 - y * 2 + v * 3) * v,
      z - v * (outside ? 1.08 : 0.89),
    ]
  })
  const near = new T.Color(outside ? '#db5e45' : '#ff7149'),
    far = new T.Color(outside ? '#5c2134' : '#711e35')
  stain(shape, (u, v) =>
    near
      .clone()
      .lerp(far, Math.sqrt(v))
      .multiplyScalar(0.9 + 0.17 * cos(u * 63 + v * 3)),
  )
  mesh(
    g,
    shape,
    tissue('#fff', {
      vertexColors: true,
      texture: 4.7,
      side: T.DoubleSide,
      shine: 29,
      rim: 0.23,
      soft: true,
    }),
  )
  tube(
    g,
    tissue(outside ? '#ec7649' : '#ffb26c', { glow: 0.16, texture: 5, rim: 0.38, shine: 38 }),
    path,
    outside ? 0.067 : 0.048,
    n,
    10,
  )
  const line = edge.map((p) => p.clone().add(V(0, 0.014, 0.026)))
  tube(
    g,
    tissue(outside ? '#ffbc78' : '#ffd7a1', { glow: 0.19 }),
    line,
    outside ? 0.033 : 0.015,
    n,
    6,
  )
}

// Cohorts have their own residence times. A replacement travels in from
// deeper in the matrix after its predecessor has left. No marker teleports
// from one binding site to the next, even after seeking backwards.
function replacement(root) {
  const sites = [
    [-3.08, -0.3],
    [-2.87, 0.09],
    [-2.37, 0.67],
    [-1.91, -0.54],
    [-1.69, 0.55],
    [-0.93, -0.4],
    [-0.73, 0.02],
    [-0.37, 0.52],
    [-0.39, -0.61],
    [0.68, -0.63],
    [1.23, -0.54],
    [1.73, 0.69],
    [2.76, -0.4],
    [2.92, 0.21],
    [3.12, 0.56],
  ]
  const order = [4, 11, 10, 2, 7, 15, 3, 6, 1, 13, 9, 0, 12, 5, 8]
  const random = seed(840)
  const marks = sites.map(([x, y], i) => ({
    x,
    y,
    z: 0.047 + random() * 0.1,
    r: 0.11 + random() * 0.035,
    angle: random() * tau,
    start: 46 + i * 0.22,
    lost: order[i] === 15 ? 116 : 56 + order[i] * 1.54,
    glow: light(root, '#ffab2f', 1.04),
  }))
  const surface = new T.SphereGeometry(1, 32, 22)
  const points = surface.attributes.position
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i),
      y = points.getY(i),
      z = points.getZ(i)
    const r =
      1 +
      0.18 * sin(x * 4.4 + y * 3) * cos(5 * z) +
      0.093 * cos(z * 6.72 - x * 3.4) * sin(y * 7) +
      0.07 * sin(9.2 * x + z * 6.4)
    points.setXYZ(i, x * r * 1.29, y * r + sin(x * 3.17) * 0.13, z * r)
  }
  surface.computeVertexNormals()
  const protein = instances(
    root,
    surface,
    marks.length,
    tissue('#fff', { shine: 22, glow: 0.024, rim: 0.086, specular: 0x18232a }),
  )
  const base = new T.Color('#ad7660'),
    blue = new T.Color('#2dcafa'),
    gold = new T.Color('#ffad00')
  return (t) => {
    protein.count = 0
    for (const m of marks) {
      const { x, y, z, r, angle, start, lost } = m
      const tag = ease(t, start, start + 2.2)
      const old = 1 - ease(t, lost, lost + 1.62),
        fresh = ease(t, lost + 1.65, lost + 3.56)
      const a = angle + 0.24 * t
      const k = old + fresh
      const dx = 0.046 * cos(a) + 0.064 * fresh + 0.16 * (1 - k) * sin(angle)
      const dy = 0.026 * sin(a * 1.31) - 0.04 * fresh
      const pos = V(x + dx, y + dy, z - 0.39 * (1 - k))
      const tint = base.clone().lerp(fresh > 0 ? blue : gold, tag)
      const size = r * k
      if (k > 0.001)
        protein.addAt(pos, tint, size, size, size, [angle + 0.21 * sin(a), 0.34 * cos(a), a * 0.42])
      m.glow.position.copy(pos).z += 0.12
      m.glow.material.color.copy(tint)
      m.glow.material.opacity = tag * k * (fresh > 0 ? 0.33 : 0.72) * (0.94 + 0.06 * cos(a))
    }
    protein.flush()
  }
}

export function organelle(root) {
  const g = group(root)
  const edge = curve(...outer.map(([x, y]) => [x, y, 0])).getPoints(270)
  const floor = new T.ShapeGeometry(new T.Shape(edge.map((p) => new T.Vector2(p.x, p.y))))
  mesh(g, floor, tissue('#3b1224', { texture: 3, rim: 0.19, shine: 8 }), [0, 0, -1.11])
  envelope(g, outer, true)
  envelope(g, inner, false)
  const dna = strand(g)
  dna.g.position.set(...dnaPosition)
  dna.g.scale.setScalar(0.434)
  const mote = suspension(g, 182, [7.33, 2.35, 0.93], 835, ['#ffa051', '#ffa26a', '#f7bc99'])
  const turn = replacement(g)
  const accent = light(g, '#ff7337', 9.5, [0.2, -0.1, -1.43], 0.29)
  const highlight = light(g, '#ffa042', 1.95, [0, -1.01, 0.23], 0)
  return (t) => {
    turn(t)
    dna.illuminate(ease(t, 368, 377) * (1 - ease(t, 400, 404)))
    dna.g.rotation.set(0.19 * sin(t * 0.21), 0.28 * cos(0.22 * t), -0.19 + 0.09 * sin(0.33 * t))
    mote(t, 0.63)
    accent.material.opacity = 0.22 + 0.19 * span(t, 25, 32, 38, 44)
    highlight.material.opacity = 0.54 * span(t, 119, 127, 133, 139)
  }
}
