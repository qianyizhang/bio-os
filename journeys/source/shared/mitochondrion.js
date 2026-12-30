import { T, V, grid, mesh, merge, tissue, curve, stain } from '../metabolism/art.js'
import { shell, cut, fold, foldCount } from '../assets/prepared/mitochondrion.mjs'

// Choose detail by the role of the copy. Never switch meshes mid-approach.
const templates = new Map()
export function mitochondrion(parent, { background = false } = {}) {
  if (!templates.has(background)) templates.set(background, section(background))
  const g = templates.get(background).clone()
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

function section(background) {
  const g = new T.Group()
  const [around, along, across, depth] = background ? [12, 32, 14, 4] : [36, 80, 36, 10]
  function envelope(layer) {
    const geo = grid(around, along, (u, v) => shell(layer, u, v), true)
    // Collapse each terminal row to one pole. Drop zero-area triangles.
    const last = along * (around + 1)
    const faces = []
    const ids = geo.index.array.map((i) => (i <= around ? 0 : Math.min(i, last)))
    for (let i = 0; i < ids.length; i += 3) {
      const a = ids[i],
        b = ids[i + 1],
        c = ids[i + 2]
      if (a !== b && a !== c && b !== c) faces.push(a, b, c)
    }
    geo.setIndex(faces)
    geo.computeVertexNormals()
    return geo
  }
  const side = T.DoubleSide
  mesh(g, envelope(1), tissue('#c95c52', { side, texture: 2 })).name = 'outer'
  mesh(g, envelope(0), tissue('#862442', { side, texture: 3 })).name = 'inner'
  // Two ridges and a shadowed interval keep the inner and outer edges distinct.
  const band = grid(background ? 4 : 8, along * 2, cut)
  const gap = new T.Color('#8a2435')
  const inner = new T.Color('#ffa165'),
    outer = new T.Color('#ffcb88')
  stain(band, (u) => gap.clone().lerp(u < 0.5 ? inner : outer, Math.abs(Math.sin(Math.PI * 2 * u))))
  mesh(g, band, tissue('#ffffff', { side, vertexColors: true, shine: 33 })).name = 'edges'
  const pleats = [],
    rims = []
  for (let j = 0; j < foldCount; j++) {
    const sheet = grid(across, depth, (u, v) => fold(j, u, v))
    const root = new T.Color('#ae3343'),
      crest = new T.Color('#ff8159')
    stain(sheet, (u, v) =>
      root.clone().lerp(crest, (0.5 + 0.5 * Math.sin(Math.PI * u)) * (1 - 0.8 * v)),
    )
    pleats.push(sheet)
    const lip = Array.from({ length: across + 1 }, (_, k) => V(...fold(j, k / across, 0)))
    rims.push(new T.TubeGeometry(curve(...lip), background ? 24 : 56, 0.021, background ? 4 : 6))
  }
  merge(g, tissue('#ffffff', { side, vertexColors: true, texture: 3, shine: 31 }), pleats).name =
    'folds'
  merge(g, tissue('#ffab6b', { shine: 36 }), rims).name = 'rim'
  return g
}
