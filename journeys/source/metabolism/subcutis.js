import { T, V, mesh, merge, grid, stain, tissue, seed, ease, cos, sin } from './art.js'
import { packedCell } from './packing.js'

// One oblique face through the skin. The epidermis rolls onto the top
// surface. The section retreats around the sensor shaft to expose the tip.
export function skinSection(parent, sensor = false) {
  const front = (x, h) => {
    const edge = sensor ? 0.76 : 0.44
    const cut = sensor ? (1.06 - 0.28 * (1 - h)) * Math.exp(-((x - 0.77) ** 2) * 1.52) : 0
    return edge + 0.078 * sin(0.97 * x + 1.2 * h) + 0.045 * cos(3 * x + 2 * h) - cut
  }
  const bottom = sensor ? 0.61 : 1.01,
    top = sensor ? 2.24 : 2.52
  const color = new T.Color('#a84950'),
    blush = new T.Color('#fa9b83')
  const light = new T.Color('#f5b481')
  const cross = grid(220, 100, (u, v) => {
    const x = (u - 0.5) * 12
    const h = Math.min(1, v / 0.8)
    const turn = ease(v, 0.755, 0.86)
    const z = front(x, h) - 0.158 * turn - 3.15 * ease(v, 0.827, 1)
    const y =
      bottom +
      (top - bottom) * h +
      0.08 * (1 - h) * cos(2.1 * x + z) +
      0.028 * sin(3.38 * x - 1.52 * z) +
      0.024 * sin(10 * x + h * 3) * sin(h * 2.83) +
      0.037 * turn
    return [x, y, z]
  })
  stain(cross, (u, v) => {
    const x = (u - 0.5) * 12
    const line = 0.622 + 0.021 * sin(4 * x) + 0.012 * cos(7.7 * x)
    const fiber = sin(30 * v + 1.24 * sin(x * 2.7 + 5 * v) + 0.56 * sin(9 * v - x * 0.85))
    const weave =
      0.147 * fiber +
      0.096 * cos(52 * v + 2.1 * x + 1.24 * sin(x * 5 + 4 * v)) +
      0.063 * cos(78 * v - 1.07 * x + 2 * sin(4 * x + 12 * v))
    const c = color.clone().lerp(blush, 0.53 + 0.23 * ease(v, 0.04, 0.4) + weave)
    c.lerp(light, 0.27 * ease(v, 0.14, 0.4))
    c.lerp(color, ease(v, line - 0.031, line + 0.014))
    c.lerp(light, ease(v, line + 0.02, 0.812))
    return c.multiplyScalar((0.65 + 0.35 * ease(v, 0.01, 0.56)) * (1 - 0.14 * ease(v, 0.84, 1)))
  })
  mesh(
    parent,
    cross,
    tissue('#ffffff', {
      vertexColors: true,
      texture: 4,
      soft: true,
      side: T.DoubleSide,
      rim: 0.17,
      shine: 29,
    }),
  )
  // Return the cut face along both sides and the back of the specimen.
  const wall = tissue('#c36a60', { side: T.DoubleSide, texture: 4.26, soft: true })
  const edge = (i, j) => V().fromBufferAttribute(cross.attributes.position, j * 221 + i)
  for (const i of [0, 220]) {
    mesh(
      parent,
      grid(24, 80, (u, v, k, j) => {
        const p = edge(i, j),
          q = edge(i, 100)
        return [p.x, p.y + u * v * (q.y - edge(i, 80).y), p.z + u * (q.z - p.z)]
      }),
      wall,
    )
  }
  mesh(
    parent,
    grid(220, 4, (u, v, i) => {
      const p = edge(i, 100)
      return [p.x, bottom + (p.y - bottom) * v, p.z]
    }),
    wall,
  )
  mesh(
    parent,
    grid(220, 2, (u, v, i) => {
      const p = edge(i, 0),
        q = edge(i, 100)
      return [p.x, p.y + v * (bottom - p.y), p.z + v * (q.z - p.z)]
    }),
    wall,
  )
  const cells = []
  const random = seed(734)
  const rows = 4
  for (let j = 0; j < rows; j++)
    for (let k = 0; k < 2; k++)
      for (let i = -5; i <= 5; i++) {
        const x = i * 1.025 + ((j % 2) - 0.5) * 0.39 + 0.51 * (random() - 0.5)
        const y = bottom - 0.345 - 0.847 * j + 0.352 * (random() - 0.5)
        const notch = sensor ? Math.exp(-((x - 0.79) ** 2) * 1.36) * 0.32 : 0
        const z = -0.47 - k * 1.12 + 0.16 * random() - notch
        cells.push({ p: V(x, y, z), r: 0.43 + 0.228 * random() })
      }
  const pieces = cells.map((cell) => {
    const { p } = cell
    const gold = new T.Color('#df974c').lerp(new T.Color('#ffe2ad'), 0.13 + random() * 0.59)
    const plane =
      0.052 +
      0.081 * sin(3 * p.x + p.y) +
      0.112 * random() -
      (sensor ? 0.36 * Math.exp(-((p.x - 0.77) ** 2) * 1.23) : 0)
    const density =
      0.78 -
      0.16 * ease(Math.abs(p.x), 0.75, 6) -
      0.37 * ease(-p.y, 0.15, 2.39) -
      0.12 * ease(p.y, 0.15, 1.34)
    return packedCell(cell, cells, gold.multiplyScalar(density), {
      detail: 7,
      front: plane,
      fullness: 1.43,
    }).translate(p.x, p.y, p.z)
  })
  merge(
    parent,
    tissue('#ffffff', {
      soft: true,
      texture: 1.76,
      vertexColors: true,
      rim: 0.275,
      shine: 39,
      specular: 0x593628,
    }),
    pieces,
  )
}
