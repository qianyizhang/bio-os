// Geometry shared by the story, the field of neighboring structures and inspection.
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const V = (...a) => new T.Vector3(...a)
const { sin, cos, PI } = Math
const clamp = (t) => Math.max(0, Math.min(1, t))
const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
export const tile = new RoundedBoxGeometry(1, 1, 1, 2, 0.15)
export const residue = new RoundedBoxGeometry(1, 1, 1, 2, 0.28)
// A flattened base has a small neck at the backbone and a broader
// pairing edge. Its local y endpoints stay at -1/2 and +1/2.
export function basePlate() {
  const shape = new T.Shape()
  shape.moveTo(-0.16, -0.46)
  for (const [x, y] of [
    [0.16, -0.46],
    [0.18, -0.27],
    [0.46, -0.13],
    [0.46, 0.27],
    [0.21, 0.46],
    [-0.24, 0.46],
    [-0.46, 0.26],
    [-0.46, -0.1],
    [-0.18, -0.28],
  ])
    shape.lineTo(x, y)
  shape.closePath()
  return new T.ExtrudeGeometry(shape, {
    depth: 0.9,
    bevelSize: 0.04,
    bevelThickness: 0.05,
    bevelSegments: 2,
  }).center()
}
export function blade(batch, a, b, w, depth, color, normal = V(1, 0, 0)) {
  const axis = b.clone().sub(a),
    len = axis.length()
  if (len < 1e-5 || w < 1e-5) return
  axis.normalize()
  // A reflection passed to setFromRotationMatrix shortens the base as
  // the helix turns. Keep a right-handed frame, even at a parallel guide.
  const side = axis.clone().cross(normal)
  if (side.lengthSq() < 1e-9) side.crossVectors(axis, Math.abs(axis.y) < 0.9 ? V(0, 1, 0) : V(0, 0, 1))
  side.normalize()
  const face = side.clone().cross(axis)
  batch.put(
    a.clone().lerp(b, 0.5),
    color,
    w,
    len,
    depth,
    new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(side, axis, face)),
  )
}

// Sweep a rounded, flattened cross-section along a curve. Reuse the buffers while scrubbing.
// Guide vectors describe the wide axis. The transported frame also works at straight segments.
export function band(parent, material, segments, facets = 12) {
  const geo = new T.BufferGeometry(),
    indices = []
  const coords = new T.BufferAttribute(new Float32Array((segments + 1) * facets * 3), 3)
  geo.setAttribute('position', coords)
  for (let i = 0; i < segments; i++)
    for (let j = 0; j < facets; j++) {
      let a = i * facets + j,
        b = i * facets + ((j + 1) % facets)
      indices.push(a, b, a + facets, b, b + facets, a + facets)
    }
  for (let j = 1; j < facets - 1; j++) {
    const n = segments * facets
    indices.push(0, j + 1, j, n, n + j, n + j + 1)
  }
  geo.setIndex(indices)
  const obj = new T.Mesh(geo, material)
  obj.frustumCulled = false
  parent.add(obj)
  const profile = Array.from({ length: facets }, (_, j) => {
    const a = ((j + 0.5) * 2 * PI) / facets
    const soften = (x) => Math.sign(x) * Math.abs(x) ** 0.61
    return [soften(cos(a)), soften(sin(a))]
  })
  obj.trace = (pts, width, depth, guide, twist = 0, alignment = 1) => {
    const sections = pts.length - 1
    if (sections > segments) throw new RangeError('Ribbon capacity exceeded')
    let previous = V(),
      axis = V(),
      side = V(),
      up = V(),
      last = V()
    const rot = new T.Quaternion()
    for (let i = 0; i <= segments; i++) {
      let k = Math.min(sections, i),
        p = pts[k]
      axis.subVectors(pts[Math.min(k + 1, sections)], pts[Math.max(k - 1, 0)]).normalize()
      if (axis.lengthSq() < 0.01) axis.copy(previous)
      if (!i) side.set(0, 1, 0)
      else side.applyQuaternion(rot.setFromUnitVectors(previous, axis))
      if (guide && alignment > 0) {
        last.copy(guide[k]).addScaledVector(axis, -guide[k].dot(axis))
        if (last.lengthSq() > 0.00001) {
          if (i && last.dot(side) < 0) last.negate()
          side.lerp(last.normalize(), alignment)
        }
      }
      side.addScaledVector(axis, -side.dot(axis))
      if (side.lengthSq() < 1e-6) side.crossVectors(axis, V(0, 0, 1))
      side.normalize()
      if (twist) side.applyAxisAngle(axis, twist)
      up.crossVectors(axis, side)
      previous.copy(axis)
      const w = typeof width === 'number' ? width : width[k]
      for (let j = 0; j < facets; j++) {
        let u = profile[j][0] * w,
          v = profile[j][1] * depth
        coords.setXYZ(
          i * facets + j,
          p.x + side.x * u + up.x * v,
          p.y + side.y * u + up.y * v,
          p.z + side.z * u + up.z * v,
        )
      }
    }
    coords.needsUpdate = true
    geo.computeVertexNormals()
  }
  return obj
}
export function staticBand(p, m, points, w, d, n, twist = 0) {
  let path = new T.CatmullRomCurve3(points).getPoints(n)
  const b = band(p, m, n)
  b.trace(path, w, d, null, twist)
  return b
}

// HELIX records of human deoxyhemoglobin 2HHB, residue numbers inclusive.
// The wide face runs parallel to the local helical axis. Loops have a thinner rounded profile.
const alpha = [
  [3, 18],
  [20, 35],
  [36, 42],
  [52, 71],
  [80, 88],
  [94, 112],
  [118, 138],
]
const beta = [
  [4, 18],
  [19, 34],
  [35, 41],
  [50, 56],
  [57, 76],
  [85, 93],
  [99, 117],
  [123, 143],
]
export function globinRibbon(p, m, name, points, scale, offset = 0) {
  const regions = 'AC'.includes(name) ? alpha : beta
  const n = points.length - 1
  const ribbon = band(p, m, n * 4)
  const widths = [],
    guide = []
  const sample = (pts, i) => pts[Math.max(0, Math.min(n, i))]
  const normals = points.map((v, i) => {
    const axis = sample(points, i + 2)
      .clone()
      .sub(sample(points, i - 2))
    return axis.normalize()
  })
  for (let j = 0; j <= n * 4; j++) {
    const at = 1 + offset + j / 4
    const w = Math.max(0, ...regions.map(([a, b]) => Math.min(at - a + 0.3, b - at + 0.3)))
    widths.push(ease(w / 1.6))
    guide.push(
      normals[j >> 2]
        .clone()
        .lerp(sample(normals, (j >> 2) + 1), (j % 4) / 4)
        .normalize(),
    )
  }
  let complete = false
  return (pts = points, fold = 1, transitioning = false) => {
    if (complete && fold === 1 && !transitioning) return
    const path = new T.CatmullRomCurve3(pts).getPoints(n * 4)
    const width = widths.map((w) => scale * ((1 - fold) * 0.96 + fold * (0.55 + w * 1.08)))
    ribbon.trace(
      path,
      width,
      scale * (0.4 + 0.17 * (1 - fold)),
      guide,
      0,
      ease((fold - 0.28) / 0.71),
    )
    complete = fold === 1
  }
}

// The unfolded path is illustrative. Keep non-neighboring sections apart during
// the transition. Each frame starts from its own target for deterministic seeking.
export function clearLoops(pts, progress) {
  if (progress <= 0.01 || progress >= 0.99) return
  const delta = V()
  const clearance = 0.36 * Math.min(1, progress * 3, (1 - progress) * 10)
  for (let sweep = 0; sweep < 6; sweep++) {
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 7; j < pts.length; j++) {
        const d2 = pts[i].distanceToSquared(pts[j])
        if (d2 >= clearance * clearance || d2 === 0) continue
        delta.subVectors(pts[i], pts[j]).multiplyScalar((clearance / Math.sqrt(d2) - 1) * 0.42)
        pts[i].add(delta)
        pts[j].sub(delta)
      }
    // Smooth the correction along the backbone so nearby samples move together.
    const fair = 0.24 * (1 - ease((progress - 0.26) / 0.52))
    for (let i = 1; i < pts.length - 1; i++)
      pts[i].lerp(delta.copy(pts[i - 1]).lerp(pts[i + 1], 0.5), fair)
  }
}

// Organic lobed surfaces for schematic proteins, distinct from the deposited meshes.
export function envelope(seed = 0, detail = 2) {
  const geo = new T.SphereGeometry(1, detail === 1 ? 10 : 28, detail === 1 ? 7 : 18)
  const pos = geo.attributes.position
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const r =
      0.88 +
      0.1 * sin(4 * x + seed) * cos(5 * y) +
      0.1 * sin(z * 5 + 3 * y + seed) +
      0.05 * cos(7 * x - 5 * z)
    pos.setXYZ(i, r * x + 0.13 * y * y, r * y, r * z + 0.1 * sin(3 * y + seed))
  }
  geo.computeVertexNormals()
  return geo
}
export const lobe = envelope(0.35)
export const chip = envelope(2.5, 1)

// Cluster nearby vertices of the deposited surface for the distant readers.
// Reuse the reduced silhouette instead of drawing generic organelle shapes.
const smallCopies = new WeakMap()
export function distantSurface(geometry, spacing = 16) {
  if (smallCopies.has(geometry)) return smallCopies.get(geometry)
  const cells = new Map(),
    centers = [],
    counts = [],
    mapping = [],
    idx = []
  const vertex = new T.Vector3()
  for (let i = 0; i < geometry.attributes.position.count; i++) {
    vertex.fromBufferAttribute(geometry.attributes.position, i)
    const key = vertex
      .toArray()
      .map((v) => Math.floor(v / spacing))
      .join(',')
    if (!cells.has(key)) {
      cells.set(key, centers.length)
      centers.push(V())
      counts.push(0)
    }
    let cell = cells.get(key)
    mapping.push(cell)
    centers[cell].add(vertex)
    counts[cell]++
  }
  for (let i = 0; i < geometry.index.count; i += 3) {
    const a = mapping[geometry.index.getX(i)],
      b = mapping[geometry.index.getX(i + 1)],
      c = mapping[geometry.index.getX(i + 2)]
    if (a !== b && a !== c && b !== c) idx.push(a, b, c)
  }
  const copy = new T.BufferGeometry().setFromPoints(
    centers.map((v, i) => v.divideScalar(counts[i])),
  )
  copy.setIndex(idx)
  copy.computeVertexNormals()
  smallCopies.set(geometry, copy)
  return copy
}
