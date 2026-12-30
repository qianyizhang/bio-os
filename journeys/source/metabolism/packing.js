import { envelope } from '../assets/prepared/packed-cell.mjs'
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
  // Cell surface and all attached features evaluate one envelope.
  const { radiusAt, phase } = envelope({ p, r }, cells, clearance, fullness, front)
  geo.radiusAt = radiusAt
  const d = V()
  for (let i = 0; i < position.count; i++) {
    d.fromBufferAttribute(position, i)
    const size = geo.radiusAt(d)
    const edge =
      front === undefined
        ? 0.64 + 0.36 * ease(size / r, 0.8, fullness)
        : 0.72 + 0.28 * ease(d.z, -0.12, 1)
    const shade =
      edge * (0.94 + 0.052 * sin(5 * d.z + 4 * d.x + phase) + 0.034 * cos(7 * d.y - phase))
    tint.setXYZ(i, color.r * shade, color.g * shade, color.b * shade)
    d.multiplyScalar(size)
    position.setXYZ(i, d.x, d.y, d.z)
  }
  geo.setAttribute('color', tint)
  geo.computeVertexNormals()
  return geo
}
