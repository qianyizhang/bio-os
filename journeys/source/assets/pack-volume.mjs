import { simplifyWall } from './simplify-wall.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { gzipSync } from 'node:zlib'
import { MeshoptSimplifier as opt } from 'meshoptimizer'
const here = path.dirname(fileURLToPath(import.meta.url))
const packed = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64')
await opt.ready
const raw = execFileSync(
  process.env.PYTHON || 'python3',
  ['-B', path.join(here, 'heart_volume.py')],
  {
    maxBuffer: 32 * 1024 * 1024,
  },
)
const [n, ne, ...dimensions] = new Uint32Array(raw.buffer, raw.byteOffset, 5)
const vertices = new Float32Array(raw.buffer, raw.byteOffset + 20, n * 6)
const faces = new Uint32Array(raw.buffer, raw.byteOffset + 20 + 24 * n, ne)
const field = raw.subarray(20 + n * 24 + ne * 4)
const indices = simplifyWall(faces, vertices, [0.024, 0.019, 0.014], 86200, 0.005)
const [map, size] = opt.compactMesh(indices)
if (size > 65535 || !size || dimensions.reduce((a, b) => a * b) !== field.length)
  throw Error('Unexpected wall dimensions')
const xyz = new Int16Array(size * 3),
  layers = new Uint8Array(size * 3)
for (let i = 0; i < map.length; i++) {
  const j = map[i]
  if (j >= size) continue
  for (let k = 0; k < 3; k++) {
    xyz[j * 3 + k] = Math.round(vertices[6 * i + k] * 4000)
    layers[j * 3 + k] = Math.round(vertices[6 * i + 3 + k] * 255)
  }
}
const model = {
  xyz: packed(xyz),
  layers: packed(layers),
  idx: packed(Uint16Array.from(indices)),
  field: packed(gzipSync(field)),
  dimensions,
}
console.log('Full wall:', size, 'vertices,', indices.length / 3, 'triangles')
fs.writeFileSync(path.join(here, 'heart-volume.json'), JSON.stringify(model) + '\n')
