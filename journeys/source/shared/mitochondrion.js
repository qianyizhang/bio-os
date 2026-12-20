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
  merge(g, tissue('#ffb578', { shine: 44 }), edges).name = 'edges'
  merge(g, tissue('#e9624a', { side: T.DoubleSide, texture: 4 }), pleats).name = 'folds'
  merge(g, '#ff9461', rims).name = 'rim'
  return g
}
