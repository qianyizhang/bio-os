// Preserve the native cutaway, relative morph displacements and synchronized
// valve tracks. Quantization and selective decimation only affect display detail.
import { MeshoptSimplifier as opt } from 'meshoptimizer'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
const bytes = fs.readFileSync(
  new URL(
    '../../../../med-assets/heart/Cardiac_Atlas_Animated/Heart_Cutaway_Animated.glb',
    import.meta.url,
  ),
)
const sha256 = createHash('sha256').update(bytes).digest('hex')
const end = 20 + bytes.readUInt32LE(12)
const doc = JSON.parse(bytes.subarray(20, end))
function read(i) {
  const a = doc.accessors[i],
    b = doc.bufferViews[a.bufferView],
    n = a.count * (a.type === 'VEC3' ? 3 : 1)
  if (a.sparse || b.byteStride) throw Error(i + ' layout')
  return new { 5126: Float32Array, 5125: Uint32Array, 5123: Uint16Array }[a.componentType](
    bytes.buffer,
    bytes.byteOffset + end + 8 + (a.byteOffset || 0) + (b.byteOffset || 0),
    n,
  )
}
const pack = (a) => Buffer.from(a.buffer).toString('base64')
const parts = [],
  clip = doc.animations[0]
await opt.ready
for (const [id, node] of doc.nodes.entries()) {
  if (node.mesh == null || /chord/i.test(node.name)) continue
  if (node.matrix || node.rotation || node.translation || node.scale) throw Error(node.name)
  const p = doc.meshes[node.mesh].primitives[0]
  const x = read(p.attributes.POSITION),
    idx = Uint32Array.from(read(p.indices)),
    d = p.targets ? read(p.targets[0].POSITION) : null
  const remap = opt.generatePositionRemap(x, 3)
  for (let i = 0; i < idx.length; i++) idx[i] = remap[idx[i]]
  const budget = id < 4 ? 2650 : id >= 57 && id < 72 ? 510 : id >= 127 ? 970 : 180
  const [out] =
    idx.length > 3 * budget ? opt.simplify(idx, x, 3, budget * 3, 0.018, ['Regularize']) : [idx]
  const [map, count] = opt.compactMesh(out)
  function positions(src) {
    const dest = new Int16Array(count * 3)
    for (let i = 0; i < map.length; i++)
      if (map[i] < count)
        for (let j = 0; j < 3; j++) {
          const v = Math.round(src[i * 3 + j] * 4000)
          if (Math.abs(v) > 32767) throw Error(node.name)
          dest[map[i] * 3 + j] = v
        }
    return pack(dest)
  }
  const ch = clip.channels.find((c) => c.target.node === id),
    sampler = ch && clip.samplers[ch.sampler]
  const weights = ch ? Array.from(read(sampler.output), (x) => +x.toFixed(4)) : null
  if (ch && (weights.length !== 25 || weights[0] !== weights.at(-1)))
    throw Error('Unexpected cycle ' + id)
  parts.push({
    name: node.name,
    xyz: positions(x),
    faces: pack(Uint16Array.from(out)),
    delta: d && positions(d),
    weights,
  })
  if (id < 4 || (id > 56 && id < 72) || id >= 127)
    console.log(
      id,
      node.name,
      ...['min', 'max'].map((k) =>
        doc.accessors[p.attributes.POSITION][k].map((v) => +v.toFixed(2)),
      ),
      weights?.filter((_, i) => i % 4 === 0),
    )
}
const url = new URL('heart.json', import.meta.url)
if (fs.existsSync(url) && JSON.parse(fs.readFileSync(url)).sha256 !== sha256)
  throw Error('Review changed Cardiac Atlas source')
fs.writeFileSync(
  url,
  JSON.stringify({ source: 'med-assets / Cardiac Atlas / anterior cutaway', sha256, parts }),
)
