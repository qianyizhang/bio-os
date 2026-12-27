import * as T from 'three'
import shells from '../assets/prepared/globin-shells.json'
const cache = new WeakMap()
export function surfaceGeometry(packed) {
  if (!cache.has(packed)) {
    const [xyz, idx] = packed.map((text) => Uint8Array.from(atob(text), (c) => c.charCodeAt(0)))
    const geometry = new T.BufferGeometry()
    geometry.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        Array.from(new Int16Array(xyz.buffer), (x) => x / 100),
        3,
      ),
    )
    geometry.setIndex(new T.BufferAttribute(new Uint16Array(idx.buffer), 1))
    geometry.computeVertexNormals()
    cache.set(packed, geometry)
  }
  return cache.get(packed)
}
export function envelope(parent, packed, tint, scale, center = new T.Vector3()) {
  const m = new T.Mesh(
    surfaceGeometry(packed),
    new T.MeshPhongMaterial({
      color: tint,
      transparent: true,
      opacity: 0.3,
      shininess: 24,
      specular: 0x162027,
      depthWrite: false,
    }),
  )
  parent.add(m)
  m.scale.setScalar(scale)
  m.position.copy(center).multiplyScalar(-scale)
  m.renderOrder = 5
  return m
}
export function globinSkin(parent, key, tint, scale, center) {
  return envelope(parent, shells[key], tint, scale, center)
}
