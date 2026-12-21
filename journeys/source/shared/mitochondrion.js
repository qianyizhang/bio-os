import { T, V, grid, mesh, merge, tissue, curve, PI, sin, cos } from '../metabolism/art.js'

// An open volume with two envelopes. The folded inner membrane is a continuous
// surface, visible both in the cell and at higher magnification.
let mitochondrionModel
export function mitochondrion(parent) {
  // Only the pose changes between copies and between magnifications.
  mitochondrionModel ??= foldedMitochondrion()
  const g = mitochondrionModel.clone()
  parent.add(g)
  return {
    g,
    outer: g.getObjectByName('outer'),
    inner: g.getObjectByName('inner'),
    folds: g.getObjectByName('folds'),
    rim: g.getObjectByName('rim'),
    edges: g.getObjectByName('edges'),
  }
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
  mesh(g, envelope(1.13), tissue('#d16a57', { side: T.DoubleSide, texture: 2 })).name = 'outer'
  mesh(g, envelope(0.96), tissue('#992d4b', { side: T.DoubleSide, texture: 3 })).name = 'inner'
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
  const sections = 36
  for (let j = 0; j < 13; j++) {
    const mid = -2.59 + j * 0.427,
      side = j % 2 ? -1 : 1
    const shape = (u, v) => {
      const a = u * PI
      // Bend the cut edge with the sheet. Keep both roots on the inner wall
      // and leave the open matrix between neighboring crests.
      const reach = Math.pow(sin(a), 0.44)
      const bend = 0.054 * sin(4.3 * reach + 1.86 * j + v) * reach
      const width = 0.124 + 0.015 * cos(j * 2.7) + 0.019 * sin(reach * 7 + j)
      const x = mid + width * cos(a) + bend - 0.072 * v
      const depth = 1.23 + 0.22 * sin(4.16 * j) + 0.07 * sin(5 * v + j)
      const wall = radius(x) * 0.96
      const z = wall * (0.08 * cos(2 * a) + reach * 0.085 * sin(5 * a + j) - v * 0.72)
      const y = curveY(x) + side * (1 - (depth / 0.96) * reach) * Math.sqrt(wall ** 2 - z ** 2)
      return V(x, y, z)
    }
    pleats.push(grid(sections, 10, shape))
    const lip = Array.from({ length: sections + 1 }, (_, k) => shape(k / sections, 0))
    rims.push(new T.TubeGeometry(curve(...lip), 60, 0.019, 7))
  }
  merge(g, tissue('#ffb578', { shine: 44 }), edges).name = 'edges'
  merge(g, tissue('#e9624a', { side: T.DoubleSide, texture: 4 }), pleats).name = 'folds'
  merge(g, '#f8885e', rims).name = 'rim'
  return g
}
