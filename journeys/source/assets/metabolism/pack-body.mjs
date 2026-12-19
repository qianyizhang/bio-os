// Preserve the source frame for the skeleton and the previously fitted thorax.
// Only the independently centered bowel is fitted afresh. It is an exterior.
import fs from 'node:fs'
import { MeshoptSimplifier } from 'meshoptimizer'
import overview from '../overview.json' with { type: 'json' }
await MeshoptSimplifier.ready

const solids = [
  'skin',
  'spine',
  'ribs',
  'pelvis',
  'shoulders',
  'heart',
  'kidney_left',
  'kidney_right',
  ...Object.keys(overview).filter((name) => name.startsWith('lung_')),
]
const shell = Object.fromEntries(solids.map((name) => [name, overview[name]]))
const file = new URL('../../../../web/public/anatomy/gut.bin', import.meta.url)
const gut = fs.readFileSync(file)
const count = gut.readUInt32LE()
const stream = new Float32Array(gut.buffer, gut.byteOffset + 4, count * 6)
const points = new Float32Array(count * 3)
const idx = new Uint16Array(gut.buffer, gut.byteOffset + 4 + count * 24)
for (let i = 0; i < count; i++) points.set(stream.subarray(i * 6, i * 6 + 3), i * 3)
// Replace the proximal component with the shot's authored C-shaped section.
// It otherwise duplicates the separately fitted duodenum around the pancreas.
const parent = Uint32Array.from({ length: count }, (_, i) => i)
function root(i) {
  while (parent[i] !== i) i = parent[i]
  return i
}
for (let i = 0; i < idx.length; i += 3) {
  const a = root(idx[i])
  parent[root(idx[i + 1])] = a
  parent[root(idx[i + 2])] = a
}
let top = 0
for (let i = 1; i < count; i++) if (points[3 * i + 1] > points[3 * top + 1]) top = i
const loops = idx.filter((id) => root(id) !== root(top))
const [faces] = MeshoptSimplifier.simplify(new Uint32Array(loops), points, 3, 24000 * 3, 0.01, [
  'Regularize',
])
const [map, n] = MeshoptSimplifier.compactMesh(faces)
const vertices = new Int16Array(n * 3)
for (let i = 0; i < count; i++)
  if (map[i] < n)
    for (let k = 0; k < 3; k++) {
      vertices[map[i] * 3 + k] = Math.round(
        32 * ([7, -144, 44][k] + [157, 135, 196][k] * points[i * 3 + k]),
      )
    }
const pack = (a) => Buffer.from(a.buffer).toString('base64')
shell.intestine = [pack(vertices), pack(new Uint16Array(faces))]
fs.writeFileSync(new URL('body.json', import.meta.url), JSON.stringify(shell))
