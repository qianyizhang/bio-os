import fs from 'node:fs'
import { MeshoptSimplifier as opt } from 'meshoptimizer'
await opt.ready
const source = JSON.parse(fs.readFileSync(new URL('../rbc/torso.json', import.meta.url)))
const pack = (a) => Buffer.from(a.buffer).toString('base64')
const result = {}
for (const [key, [v, f]] of Object.entries(source)) {
  // The films fly through the same gap. Re-simplifying the lattice
  // discards the locally preserved junctions for almost no file saving.
  if (key === 'struts') {
    result[key] = [v, f]
    continue
  }
  const xyz = new Int16Array(Uint8Array.from(Buffer.from(v, 'base64')).buffer)
  const faces = new Uint16Array(Uint8Array.from(Buffer.from(f, 'base64')).buffer)
  // Preserve the near aperture. The orientation shot needs much less organ detail.
  const bone = ['cortex', 'femur', 'spine'].includes(key)
  const [idx] = opt.simplify(
    new Uint32Array(faces),
    new Float32Array(xyz),
    3,
    3 * Math.max(10, Math.floor((faces.length / 3) * (bone ? 0.56 : 0.19))),
    bone ? 0.003 : 0.035,
    ['Regularize'],
  )
  const [map, n] = opt.compactMesh(idx)
  if (!n || n > 65535) throw Error(key)
  const points = new Int16Array(n * 3)
  for (let i = 0; i < map.length; i++)
    if (map[i] < n) points.set(xyz.subarray(i * 3, i * 3 + 3), 3 * map[i])
  result[key] = [pack(points), pack(new Uint16Array(idx))]
}
fs.writeFileSync(new URL('overview.json', import.meta.url), JSON.stringify(result))
