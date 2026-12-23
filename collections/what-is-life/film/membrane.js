import {
  T,
  V,
  mesh,
  group,
  grid,
  stain,
  instances,
  bead,
  rod,
  tissue,
  seed,
  sin,
  cos,
  ease,
  mix,
} from '../../../journeys/source/metabolism/art.js'
import { innerY, outerY, half, patchScale } from './mitochondrion.js'

export const threshold = (outerY - innerY) / patchScale
export const opening = [-4, threshold, 1.73]
const extent = half / patchScale
// The near edge of the section recedes around the transmembrane complexes.
// The outer membrane is intact until the alternative fate in Act III.
const recesses = [
  [-15.58, 3.32],
  [-7.24, 2.68],
  [-0.62, 1.94],
  [9.67, 1.74],
]
function edge(x, outside) {
  const end = ease(Math.abs(x), extent - 5, extent)
  if (outside) return (1 - end) * opening[2]
  let z = 0.82
  for (const [c, d] of recesses) z -= d * Math.exp(-(((x - c) / d) ** 2))
  return z * (1 - end)
}

function sheet(parent, outside) {
  const root = group(parent, 0, outside ? threshold : 0, 0)
  const halves = []
  const film = tissue('#fff', {
    side: T.DoubleSide,
    vertexColors: true,
    texture: 0.65,
    soft: true,
    shine: 24,
    rim: 0.25,
  })
  const top = new T.Color(outside ? '#ffa36b' : '#ea865f')
  const middle = new T.Color(outside ? '#a04639' : '#a13542')
  const shade = (u, v) =>
    top
      .clone()
      .lerp(middle, 0.91 * ease(Math.abs(v - 0.5), 0.145, 0.032))
      .multiplyScalar(0.38 + 0.72 * Math.sin(v * Math.PI))
  const thickness = outside ? 0.78 : 0.91
  const pivot = opening[0]
  // Parameterize the cut face and both wet surfaces as one rounded strip.
  // Recalculate the lip when the opening widens. The two sides meet behind
  // the protein, so a hole opens through the sheet, not across its width.
  let front = 0
  function surface(sign, u, v, r) {
    const a = Math.min(1, Math.max(0, (v - 0.32) / 0.36)) * Math.PI
    const depth = Math.max(0, Math.abs(v - 0.5) - 0.18) * 39
    const gap = Math.sqrt(Math.max(0, r * r - (depth - front) ** 2))
    const round = gap * (1 - 0.16 * sin(a))
    const x = mix(pivot + sign * round, sign * extent, u)
    const fade = 1 - ease(Math.abs(x), extent - 4, extent)
    const tail = Math.max(0, (Math.abs(x) - extent) / 62)
    const rim =
      r > 0 ? 0.13 * (1 - ease(Math.abs(Math.hypot(x - pivot, depth - front) - r), 0, 0.63)) : 0
    const y =
      (thickness + rim) * cos(a) +
      0.47 * tail * sin(8 * tail) +
      fade * (0.083 * sin(0.47 * x + depth * 0.24) + 0.064 * cos(0.92 * x))
    const section = front * (1 - ease(Math.abs(x), 11, extent))
    return V(x, y, edge(x, outside) + 0.52 * sin(a) - depth - 3.4 * tail * tail + section)
  }
  for (const sign of [-1, 1]) {
    const extension = grid(38, 56, (u, v) => {
      const p = surface(sign, 1, v, 0)
      return [sign * 62 * u, p.y + 0.47 * u * sin(8 * u), p.z - 3.4 * u * u]
    })
    stain(extension, shade)
    mesh(root, extension, film, [sign * extent, 0, 0])
    const geo = grid(84, outside ? 125 : 50, null, sign === 1)
    stain(geo, shade)
    mesh(root, geo, film)
    halves.push([geo, sign])
  }
  const lip = grid(96, 16)
  stain(lip, (u, v) =>
    new T.Color('#ffbd79').lerp(new T.Color('#852238'), Math.pow(sin(Math.PI * v), 0.36)),
  )
  const join = mesh(
    root,
    lip,
    tissue('#fff', {
      vertexColors: true,
      side: T.DoubleSide,
      rim: 0.18,
      texture: 1.1,
      soft: true,
      shine: 27,
    }),
  )
  const detail = group(root)
  const heads = instances(detail, bead, 512, tissue('#ffffff', { rim: 0.22, shine: 19 }))
  const tails = instances(detail, rod, 1024, tissue('#ffffff', { rim: 0.14, shine: 17 }))
  const rand = seed(outside ? 450 : 899)
  const pieces = Array.from({ length: 231 }, (_, i) => [
    i % 2 ? 1 : -1,
    (Math.floor(i / 2) + 0.42) / 63,
    rand(),
    rand(),
  ])
  let previous = -1
  function pose(radius, section = 0) {
    if (previous === radius && section === front) return
    front = section
    previous = radius
    for (const [geo, sign] of halves) geo.reshape((u, v) => surface(sign, u, v, radius))
    join.visible = radius > 0.001
    if (join.visible)
      lip.reshape((u, v) => {
        const arc = Math.asin(Math.min(1, front / radius))
        const a = u * (Math.PI + 2 * arc) - arc
        const b = v * Math.PI
        const r = radius * (1 - 0.189 * sin(b))
        const x = pivot + r * cos(a)
        const depth = front + r * sin(a)
        return [
          x,
          (thickness + 0.13) * cos(b) +
            0.083 * sin(0.47 * x + depth * 0.24) +
            0.064 * cos(0.92 * x),
          edge(x, true) + front - depth,
        ]
      })
    heads.count = tails.count = 0
    for (const [sign, u, drift, k] of pieces) {
      for (const side of [-1, 1]) {
        const p = surface(sign, u, 0.5 - side * 0.135, radius)
        p.z += 0.04 + drift * 0.043
        p.y += side * 0.04 * k
        const color = outside
          ? side < 0
            ? '#e28150'
            : '#ffc582'
          : side < 0
            ? '#f3986e'
            : '#ffba83'
        heads.addAt(p, color, 0.292, 0.156, 0.18, [0, 0.21 * drift, -0.08 + 0.16 * k])
        for (const d of [-1, 1]) {
          const q = surface(sign, u, 0.5 - side * 0.011, radius)
          q.x += 0.106 * d + 0.056 * cos(p.x)
          q.z += 0.03
          tails.stick(q, p.clone().add(V(0.072 * d, 0, 0)), 0.045, outside ? '#d57950' : '#c06356')
        }
      }
    }
    heads.flush()
    tails.flush()
  }
  pose(0)
  return (t) => {
    // Show the opening first from above, then cut away the front half
    // as the carrier descends. The physical aperture stays the same size.
    if (outside)
      pose(
        2.63 * ease(t, 285.2, 290.5) * (1 - ease(t, 333, 347)),
        4.18 * ease(t, 278, 285) * (1 - ease(t, 290.6, 293.33)),
      )
  }
}

export function membranes(root) {
  const inside = sheet(root, false)
  const outside = sheet(root, true)
  return (t) => {
    inside(t)
    outside(t)
  }
}
