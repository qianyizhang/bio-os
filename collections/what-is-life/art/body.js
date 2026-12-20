import {
  T,
  V,
  clamp,
  mesh,
  grid,
  sin,
  cos,
  PI,
  tau,
} from '../../../journeys/source/metabolism/art.js'

// Elliptical sections along a centerline. The last two columns are radii
// perpendicular to the path, then along its binormal. Useful for a tapered
// limb, a twisting trunk or a continuous segment of tissue. The normal is
// parallel-transported so a moving bend cannot suddenly flip the mesh.
export function sweep(
  root,
  material,
  rows,
  { sides = 18, steps = 38, axis = V(0, 0, 1), skin = null } = {},
) {
  const geometry = grid(sides, steps)
  const g = mesh(root, geometry, material)
  const a = Array.from({ length: steps + 1 }, () => ({
    p: V(),
    x: V(),
    z: V(),
    t: V(),
    r: 0,
    w: 0,
  }))
  const rot = new T.Quaternion()
  function pose(values) {
    const path = new T.CatmullRomCurve3(
      values.map(([x, y, z]) => V(x, y, z)),
      false,
      'catmullrom',
      0.44,
    )
    const radii = new T.CatmullRomCurve3(
      values.map(([x, y, z, r, w = r]) => V(r, w, 0)),
      false,
      'catmullrom',
      0.42,
    )
    for (const [i, f] of a.entries()) {
      const u = i / steps,
        { x: r, y: w } = radii.getPoint(u)
      path.getPoint(u, f.p)
      path.getTangent(u, f.t)
      f.r = Math.max(0.0001, r)
      f.w = Math.max(0.0001, w)
      if (i === 0) f.x.crossVectors(axis, f.t).normalize()
      else f.x.copy(a[i - 1].x).applyQuaternion(rot.setFromUnitVectors(a[i - 1].t, f.t))
      f.z.crossVectors(f.t, f.x).normalize()
    }
    const point = V()
    geometry.reshape((u, v, i, j) => {
      const f = a[j],
        angle = u * tau,
        k = skin ? skin(angle, v) : 1
      return point
        .copy(f.p)
        .addScaledVector(f.x, k * f.r * cos(angle))
        .addScaledVector(f.z, k * f.w * sin(angle))
    })
  }
  pose(rows)
  return { g, pose }
}

// Contact patches are soft ground shadows. Their scale follows the actor.
let shade
export function shadow(root, x, z, w, d, opacity = 0.57) {
  if (!shade) {
    const n = 96,
      data = new Uint8Array(n * n * 4)
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const r2 = ((i - 47.5) ** 2 + (j - 47.5) ** 2) / 2304
        data.set(
          [255, 255, 255, Math.round(255 * Math.exp(-3.6 * r2) * clamp((1 - r2) * 4))],
          (j * n + i) * 4,
        )
      }
    shade = new T.DataTexture(data, n, n)
    shade.magFilter = T.LinearFilter
    shade.needsUpdate = true
  }
  const p = mesh(
    root,
    new T.PlaneGeometry(w, d),
    new T.MeshBasicMaterial({
      map: shade,
      transparent: true,
      color: '#190f1a',
      depthWrite: false,
      opacity,
    }),
    [x, 0.008, z],
  )
  p.rotation.x = -PI / 2
  return p
}
