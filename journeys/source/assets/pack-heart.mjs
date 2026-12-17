// Retain atlas valve morphs and timing. Build a single teaching section around them.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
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
const tracks = {},
  parts = [],
  clip = doc.animations[0]
await opt.ready
for (const [id, node] of doc.nodes.entries()) {
  if (node.mesh == null || (id !== 0 && id !== 2 && !/valve/.test(node.name))) continue
  if (node.matrix || node.rotation || node.translation || node.scale) throw Error(node.name)
  const ch = clip.channels.find((c) => c.target.node === id),
    sampler = ch && clip.samplers[ch.sampler]
  const weights = ch ? Array.from(read(sampler.output), (x) => +x.toFixed(4)) : null
  if (ch && (weights.length !== 25 || weights[0] !== weights.at(-1)))
    throw Error('Unexpected cycle ' + id)
  if (id === 0 || id === 2) {
    tracks[id === 0 ? 'pump' : 'fill'] = weights
    continue
  }
  const p = doc.meshes[node.mesh].primitives[0]
  const x = read(p.attributes.POSITION),
    idx = Uint32Array.from(read(p.indices)),
    d = p.targets ? read(p.targets[0].POSITION) : null
  const remap = opt.generatePositionRemap(x, 3)
  for (let i = 0; i < idx.length; i++) idx[i] = remap[idx[i]]
  const budget = 640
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
  parts.push({
    name: node.name,
    xyz: positions(x),
    faces: pack(Uint16Array.from(out)),
    delta: d && positions(d),
    weights,
  })
}
function section() {
  const raw = execFileSync(
    process.env.PYTHON || 'python3',
    [fileURLToPath(new URL('heart_section.py', import.meta.url))],
    { maxBuffer: 24 * 1024 ** 2 },
  )
  const n = raw.readUInt32LE(),
    count = raw.readUInt32LE(4)
  const vertices = new Float32Array(raw.buffer, raw.byteOffset + 8, n * 7)
  const faces = new Uint32Array(raw.buffer, raw.byteOffset + 8 + 28 * n, count)
  // A thin lip can collapse across itself during reduction. Keep the original
  // neighborhood at any edge that loses a face or gains a third face.
  const lock = new Uint8Array(n)
  const attrs = vertices.filter((_, i) => i % 7 >= 3)
  let out
  for (let pass = 0; pass < 6; pass++) {
    ;[out] = opt.simplifyWithAttributes(
      faces,
      vertices,
      7,
      attrs,
      4,
      [0.023, 0.024, 0.019, 0.012],
      lock,
      3 * 42500,
      0.009,
      ['Regularize'],
    )
    const edges = new Map()
    for (let i = 0; i < out.length; i++) {
      const a = out[i],
        b = out[i % 3 === 2 ? i - 2 : i + 1]
      const edge = Math.min(a, b) * n + Math.max(a, b)
      edges.set(edge, (edges.get(edge) ?? 0) + 1)
    }
    const bad = new Set()
    for (const [key, hits] of edges)
      if (hits !== 2) {
        bad.add(Math.floor(key / n))
        bad.add(key % n)
      }
    if (!bad.size) break
    if (pass === 5) throw Error('Open or pinched heart edges after simplification')
    for (let i = 0; i < faces.length; i += 3) {
      if (bad.has(faces[i]) || bad.has(faces[i + 1]) || bad.has(faces[i + 2]))
        lock[faces[i]] = lock[faces[i + 1]] = lock[faces[i + 2]] = 1
    }
  }
  const [map, size] = opt.compactMesh(out)
  if (!size || size > 65535) throw Error('Unexpected heart size ' + size)
  const xyz = new Int16Array(size * 3),
    shading = new Uint8Array(size * 4)
  for (let i = 0; i < map.length; i++) {
    const j = map[i]
    if (j >= size) continue
    for (let k = 0; k < 3; k++) xyz[j * 3 + k] = Math.round(vertices[i * 7 + k] * 4000)
    for (let k = 0; k < 4; k++) shading[j * 4 + k] = Math.round(vertices[i * 7 + 3 + k] * 255)
  }
  console.log('Heart section', size, 'points', out.length / 3, 'triangles')
  return { xyz: pack(xyz), faces: pack(Uint16Array.from(out)), shading: pack(shading) }
}
const url = new URL('heart.json', import.meta.url)
if (fs.existsSync(url) && JSON.parse(fs.readFileSync(url)).sha256 !== sha256)
  throw Error('Review changed Cardiac Atlas source')
fs.writeFileSync(
  url,
  JSON.stringify({
    source: 'Cardiac Atlas valve motion with an authored continuous section',
    sha256,
    tracks,
    parts,
    section: section(),
  }),
)
