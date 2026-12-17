import * as T from 'three'
const V = (...a) => new T.Vector3(...a)
const amber = '#ffba47',
  coral = '#ff755f',
  blue = '#508eee',
  ruby = '#fc455d'
const mats = new Map(),
  sphere = new T.SphereGeometry(1, 24, 16),
  low = new T.SphereGeometry(1, 10, 8),
  cyl = new T.CylinderGeometry(1, 1, 1, 12)
function mat(color, opacity = 1, vertexColors = false) {
  const id = [color, opacity, vertexColors].join()
  if (!mats.has(id)) {
    let m = new T.MeshPhongMaterial({
      color,
      vertexColors,
      shininess: 48,
      specular: 0x25313c,
      side: T.DoubleSide,
      transparent: opacity < 1,
      opacity,
      depthWrite: opacity === 1,
    })
    m.onBeforeCompile = (s) =>
      (s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 float rim = pow(1.0-abs(dot(normal,normalize(vViewPosition))),3.0);
 outgoingLight+=rim*(diffuseColor.rgb*.41+vec3(.016,.044,.07));
 #include <opaque_fragment>`,
      ))
    mats.set(id, m)
  }
  return mats.get(id)
}
function mesh(p, geo, c, o = 1) {
  let m = new T.Mesh(geo, typeof c === 'string' ? mat(c, o) : c)
  p.add(m)
  return m
}
function ball(p, c, r, v = V(), o = 1) {
  let m = mesh(p, sphere, c, o)
  m.position.copy(v)
  m.scale.setScalar(r)
  return m
}
function tor(p, c, r, s, ...pos) {
  let m = mesh(p, new T.TorusGeometry(r, s, 14, 100), c)
  m.position.set(...pos)
  return m
}
function tube(p, c, pts, r, n = pts.length * 3, o = 1) {
  return mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, 10), c, o)
}
function line(p, c, r, a, b) {
  let m = mesh(p, cyl, c)
  stretch(m, r, a, b)
  return m
}
const Y = V(0, 1, 0)
function stretch(m, r, a, b) {
  m.position.lerpVectors(a, b, 0.5)
  m.scale.set(r, a.distanceTo(b), r)
  m.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize())
}
const dummy = new T.Object3D()
function batch(p, n, geo = low) {
  let m = new T.InstancedMesh(geo, mat('#ffffff'), n)
  p.add(m)
  m.frustumCulled = false
  m.count = 0
  m.put = (v, c, r, y = r, z = r, q = null) => {
    dummy.position.copy(v)
    dummy.scale.set(r, y, z)
    dummy.rotation.set(0, 0, 0)
    if (q) dummy.quaternion.copy(q)
    dummy.updateMatrix()
    m.setMatrixAt(m.count, dummy.matrix)
    m.setColorAt(m.count++, new T.Color(c))
  }
  m.bar = (a, b, r, c) =>
    m.put(
      a.clone().lerp(b, 0.5),
      c,
      r,
      a.distanceTo(b),
      r,
      new T.Quaternion().setFromUnitVectors(Y, b.clone().sub(a).normalize()),
    )
  m.update = () => {
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }
  return m
}
function heme(p, atoms, s, origin) {
  const g = new T.Group(),
    a = atoms.map(([x, y, z, el]) => [V(x, y, z).sub(origin).multiplyScalar(s), el])
  p.add(g)
  for (let [v, e] of a) {
    ball(
      g,
      e === 'Fe' ? amber : e === 'O' ? coral : e === 'N' ? blue : ruby,
      s * (e === 'Fe' ? 1.31 : 0.56),
      v,
    )
    for (let [w] of a)
      if (w !== v && v.distanceTo(w) < s * 2.14 && w.x >= v.x) line(g, ruby, s * 0.28, v, w)
  }
  return g
}

export { sphere, low, cyl, mat, mesh, ball, tor, tube, line, batch, heme }
