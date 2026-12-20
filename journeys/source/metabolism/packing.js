import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { T, V, ease, sin, cos } from './art.js'

// Rounded, weighted cell contacts. In each direction the envelope expands
// until it meets the shared face with a neighbour, or a vessel wall. Blend
// nearby limits before taking the surface so the corners stay soft.
const shells = new Map()
export function packedCell(
  { p, r },
  cells,
  color,
  { clearance = [], detail = 5, fullness = 1.4, front } = {},
) {
  if (!shells.has(detail)) {
    const shape = new T.IcosahedronGeometry(1, detail)
    shape.deleteAttribute('uv')
    shape.deleteAttribute('normal')
    shells.set(detail, mergeVertices(shape))
  }
  const geo = shells.get(detail).clone()
  const { position } = geo.attributes
  const tint = new T.BufferAttribute(new Float32Array(3 * position.count), 3)
  const stops = []
  // A section near the viewer flattens the exposed face.
  if (front !== undefined && front > p.z) stops.push(V(0, 0, r / (front - p.z)))
  for (const other of cells) {
    const d = V().subVectors(other.p, p)
    const len = d.length()
    if (len < 0.0001 || len > (r + other.r) * fullness) continue
    stops.push(d.multiplyScalar((r + other.r) / (len * len)))
  }
  for (const { points, radius } of clearance) {
    let nearest
    let distance = r * fullness + radius
    for (const q of points) {
      const len = p.distanceTo(q)
      if (len < distance) {
        nearest = q
        distance = len
      }
    }
    if (nearest)
      stops.push(
        V()
          .subVectors(nearest, p)
          .multiplyScalar(r / (distance * Math.max(distance - radius, 0.42 * r))),
      )
  }
  const d = V()
  const phase = p.x * 6 + p.y * 2 + p.z * 7
  for (let i = 0; i < position.count; i++) {
    d.fromBufferAttribute(position, i)
    const skin =
      fullness *
      (1 +
        0.063 * sin(5 * d.y + phase) * cos(3 * d.x + 2 * d.z) +
        0.036 * sin(7 * d.z - 4 * d.x + phase))
    let bias = skin ** -12
    for (const stop of stops) {
      const limit = d.dot(stop)
      if (limit > 0.4) {
        const c = limit * limit * limit
        bias += c * c * c * c
      }
    }
    const size = bias ** (-1 / 12)
    const edge =
      front === undefined ? 0.64 + 0.36 * ease(size, 0.8, fullness) : 0.72 + 0.28 * ease(d.z, -0.12, 1)
    const shade = edge * (0.94 + 0.052 * sin(5 * d.z + 4 * d.x + phase) + 0.034 * cos(7 * d.y - phase))
    tint.setXYZ(i, color.r * shade, color.g * shade, color.b * shade)
    d.multiplyScalar(size * r)
    position.setXYZ(i, d.x, d.y, d.z)
  }
  geo.setAttribute('color', tint)
  geo.computeVertexNormals()
  return geo
}
