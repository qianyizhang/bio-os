// Offline reduction only. Maintain the two source frames until the single display fit.
import { BufferGeometry, BufferAttribute } from 'three'
import { refine } from './smooth.mjs'
import { site } from '../shared/geography.js'
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { MeshoptSimplifier as opt } from 'meshoptimizer'
await opt.ready
const root = new URL('../../../../med-assets/', import.meta.url)
const workshop = 'body/anatomy-workshop-r1/'
const inputs = {}
const read = (path) => {
  const data = fs.readFileSync(new URL(path, root))
  inputs[path] = createHash('sha256').update(data).digest('hex')
  return data
}
const parts = {}
function save(key, vertices, indices, budget) {
  let v = new Float32Array(vertices),
    f = new Uint32Array(indices)
  // Display clearance for separately simplified surfaces. Keep the shared
  // transform and inset just the lung lobes, liver and heart along mesh normals.
  if (key.startsWith('lung_') || key === 'liver' || key === 'heart') {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new BufferAttribute(v, 3))
    geo.setIndex(new BufferAttribute(f, 1))
    geo.computeVertexNormals()
    let n = geo.attributes.normal.array
    // Smooth the displacement field across tiny triangles before offsetting.
    for (let pass = 0; pass < 10; pass++) {
      const next = new Float32Array(v.length),
        count = new Uint16Array(v.length / 3)
      for (let i = 0; i < f.length; i += 3) {
        for (let j = 0; j < 3; j++) {
          const a = f[i + j],
            b = f[i + ((j + 1) % 3)]
          count[a]++
          for (let k = 0; k < 3; k++) next[3 * a + k] += n[3 * b + k]
        }
      }
      for (let i = 0; i < n.length; i++)
        next[i] = 0.24 * n[i] + (0.76 * next[i]) / (count[Math.floor(i / 3)] || 1)
      n = next
    }
    for (let i = 0; i < v.length; i++) v[i] -= 1.8 * n[i]
  }
  if (key.startsWith('kidney') || key === 'spleen') {
    // Dampen stair steps inherited from the voxel grid before subdividing.
    // Alternate relaxation and inflation to retain the broad silhouette.
    for (const amount of [0.48, -0.45, 0.48, -0.45, 0.48, -0.45, 0.48, -0.45]) {
      const delta = new Float32Array(v.length),
        n = new Uint16Array(v.length / 3)
      for (let i = 0; i < f.length; i += 3)
        for (let j = 0; j < 3; j++) {
          const a = f[i + j],
            b = f[i + ((j + 1) % 3)]
          n[a]++
          for (let c = 0; c < 3; c++) delta[a * 3 + c] += v[b * 3 + c] - v[a * 3 + c]
        }
      for (let i = 0; i < v.length; i++) v[i] += (amount * delta[i]) / (n[Math.floor(i / 3)] || 1)
    }
    const [smooth, faces] = refine(v, f)
    v = smooth
    f = new Uint32Array(faces)
    budget = faces.length / 3
  }
  const remap = opt.generatePositionRemap(v, 3)
  for (let i = 0; i < f.length; i++) f[i] = remap[f[i]]
  let out = f
  if (f.length > budget * 3) {
    if (key === 'struts') {
      // Spend the same triangle budget around the opening the camera
      // enters. Leave nearby strut junctions in the donor coordinates.
      const locks = new Uint8Array(v.length / 3)
      for (let i = 0; i < locks.length; i++) {
        const x = v[i * 3] - site.x,
          y = v[i * 3 + 1] - site.y
        if (v[i * 3 + 2] > site.z - 1 && x * x + y * y < 12 * 12) locks[i] = 1
      }
      out = opt.simplifyWithAttributes(f, v, 3, new Float32Array(), 0, [], locks, budget * 3, 0.012, [
        'Regularize',
      ])[0]
    } else out = opt.simplify(f, v, 3, budget * 3, 0.012, ['Regularize'])[0]
  }
  const [map, count] = opt.compactMesh(out)
  if (count >= 65536 || !count) throw Error(key + ' vertex count ' + count)
  const xyz = new Int16Array(count * 3)
  for (let i = 0; i < map.length; i++)
    if (map[i] < count)
      for (let j = 0; j < 3; j++) {
        const q = Math.round(v[i * 3 + j] * 32)
        if (Math.abs(q) > 32767) throw Error(key + ' coordinate overflow')
        xyz[map[i] * 3 + j] = q
      }
  const faces = new Uint16Array(out)
  const pack = (x) => Buffer.from(x.buffer).toString('base64')
  parts[key] = [pack(xyz), pack(faces)]
  console.log(key, count, faces.length / 3)
}
function donor(key, select) {
  const name = {
    skin: 'skin_source_frame',
    skeleton: 'skeleton_source_frame',
    bone_marrow: 'marrow_cutaway',
  }[key]
  const blob = read('models/' + key + '/exports/teaching-economy-r01/' + name + '.glb')
  const end = 20 + blob.readUInt32LE(12)
  const gltf = JSON.parse(blob.subarray(20, end))
  function values(i, width) {
    const a = gltf.accessors[i],
      view = gltf.bufferViews[a.bufferView]
    const type = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }[a.componentType]
    if (view.byteStride && view.byteStride !== width * type.BYTES_PER_ELEMENT)
      throw Error('Unexpected stride')
    return new type(
      blob.buffer,
      blob.byteOffset + end + 8 + (view.byteOffset || 0) + (a.byteOffset || 0),
      a.count * width,
    )
  }
  const groups = {}
  for (const n of gltf.nodes) {
    if (n.mesh === undefined) continue
    const selection = select(n)
    if (!selection) continue
    if (n.matrix || n.translation || n.rotation || n.scale) throw Error(n.name)
    const [label, limit] = selection
    const obj = (groups[label] ??= { v: [], f: [], limit })
    for (const p of gltf.meshes[n.mesh].primitives) {
      const v = values(p.attributes.POSITION, 3),
        idx = values(p.indices, 1)
      const offset = obj.v.length / 3
      for (let i = 0; i < v.length; i += 3)
        obj.v.push(v[i] * 1000, v[i + 1] * 1000 - 1050, v[i + 2] * 1000 - 96)
      for (let j = 0; j < idx.length; j += 3) {
        const a = offset + idx[j],
          b = offset + idx[j + 1],
          c = offset + idx[j + 2]
        const y = obj.v[a * 3 + 1]
        if (key !== 'bone_marrow' && (y < -428 || y > 410)) continue
        obj.f.push(a, b, c)
      }
    }
  }
  for (const [label, { v, f, limit }] of Object.entries(groups)) save(label, v, f, limit)
}
donor('skin', () => ['skin', 26000])
donor('skeleton', (n) => {
  const name = n.name
  if (/left femur/.test(name)) return ['femur', 5000]
  if (/hip bone|sacrum|coccyx|right femur/.test(name)) return ['pelvis', 13000]
  if (/\brib\b|sternum|clavicle|costal cartilage/.test(name)) return ['ribs', 20000]
  if (
    /scapula|humerus|radius|ulna|carpal|phalanx|scaphoid|lunate|triquetr|pisiform|trapezi|capitate|hamate/.test(
      name,
    )
  )
    return ['shoulders', 14400]
  if (/vertebra|intervertebral/.test(name)) return ['spine', 14000]
})
donor(
  'bone_marrow',
  (n) =>
    [
      ['cortex', 6000],
      ['marrow', 4000],
      ['struts', 44000],
    ][n.mesh],
)
// Display fit to the BodyParts3D L3 landmark, one shared deformation for all organs.
// Input coordinates are right, anterior, superior in millimetres.
for (const name of [
  'kidney_left',
  'kidney_right',
  'spleen',
  'heart',
  'liver',
  'aorta',
  'trachea',
  'lung_upper_lobe_left',
  'lung_lower_lobe_left',
  'lung_upper_lobe_right',
  'lung_middle_lobe_right',
  'lung_lower_lobe_right',
]) {
  const { vertices, faces, source_case } = JSON.parse(
    read(workshop + 'body-3d-source/tb3/presentation/task-explorer/anatomy/' + name + '.json'),
  )
  if (source_case !== 's1233') throw Error(name + ' ' + source_case)
  const positions = vertices.flatMap(([r, a, s]) => [
    (-r - 6) * (0.79 - 0.04 * Math.exp(-((s - 295) ** 2 / 7400))),
    (s - 290) * 1.07 - 38 - 22 * Math.max(0, (s - 483) / 130) ** 2,
    (a - 110) * 0.732 -
      25 +
      42 *
        Math.exp(-((r + 6) ** 2 / 2400 + (s - 340) ** 2 / 41000)) *
        Math.min(1, Math.max(0, (214 - a) / 65)),
  ])
  save(
    name,
    positions,
    faces.flatMap(([a, b, c]) => [a, c, b]),
    3000,
  )
}
const file = new URL('torso-inputs.json', import.meta.url)
if (process.argv.includes('--record-inputs'))
  fs.writeFileSync(file, JSON.stringify(inputs, null, 2) + '\n')
if (JSON.stringify(JSON.parse(fs.readFileSync(file))) !== JSON.stringify(inputs))
  throw Error('Review input hashes and frame assumptions.')
fs.writeFileSync(new URL('torso.json', import.meta.url), JSON.stringify(parts))
const notices = ['CC-BY-4.0.txt', 'TotalSegmentator-v2.0.1-LICENSE.txt'].map((name) =>
  fs.readFileSync(new URL(workshop + 'docs/licenses/' + name, root), 'utf8'),
)
fs.writeFileSync(
  new URL('organ-notices.txt', import.meta.url),
  [
    'Anatomy Workshop · TotalSegmentator v2.0.1, case s1233. Jakob Wasserthal and the TotalSegmentator contributors, University Hospital Basel. https://zenodo.org/records/10047263 · Creative Commons Attribution 4.0. Segmented surfaces were smoothed, simplified, fitted as a group and tinted for teaching. BodyParts3D © The Database Center for Life Science, version 4.0. Teaching editions cropped, quantized and recolored. No endorsement implied.',
    ...notices,
  ].join('\n\n'),
)
