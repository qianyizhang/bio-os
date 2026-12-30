// Reduce the same opened 6QZP subunits and 1EHZ adapter as the DNA film.
// Keep surviving vertices in their original frame at 0.01 Å precision.
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
import models from '../../../journeys/source/assets/prepared/models.json' with { type: 'json' }

const require = createRequire(new URL('../../../journeys/source/package.json', import.meta.url))
const { MeshoptSimplifier } = require('meshoptimizer')
await MeshoptSimplifier.ready

function reduce([positions, triangles], target) {
  const xyz = new Int16Array(Uint8Array.from(Buffer.from(positions, 'base64')).buffer)
  const faces = new Uint16Array(Uint8Array.from(Buffer.from(triangles, 'base64')).buffer)
  const [indices] = MeshoptSimplifier.simplify(
    Uint32Array.from(faces),
    Float32Array.from(xyz),
    3,
    3 * target,
    0.012,
    ['Regularize'],
  )
  const [remap, count] = MeshoptSimplifier.compactMesh(indices)
  const packed = new Int16Array(3 * count)
  remap.forEach((to, from) => {
    if (to < count) packed.set(xyz.subarray(3 * from, 3 * from + 3), 3 * to)
  })
  return [packed, Uint16Array.from(indices)].map((a) => Buffer.from(a.buffer).toString('base64'))
}

const reader = {
  large: reduce(models.large, 13500),
  small: reduce(models.small, 9000),
  trna: reduce(models.trna, 5600),
}
const target = new URL('reader.json', import.meta.url)
const encoded = JSON.stringify(reader) + '\n'
if (process.argv.length === 2) writeFileSync(target, encoded)
else if (process.argv.length === 3 && process.argv[2] === '--check') {
  if (readFileSync(target, 'utf8') !== encoded)
    throw Error('Stale crystal reader. Run node collections/what-is-life/crystal/pack-reader.mjs')
} else throw Error('Use --check to compare without writing')
