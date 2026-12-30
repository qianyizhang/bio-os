import { fusionProfile, vesicle as dimensions } from '../assets/prepared/membrane.mjs'
import { T, V, group, mesh, grid, mix, sin, cos, PI, ease } from './art.js'

import { sectionFace, cutMaterial, leafletMaterial, outer, inner } from './membrane.js'

// Cross-section through two membranes. The vesicle approaches from the
// cytoplasm below. Its inner face becomes continuous with the extracellular
// leaflet. A single meridian drives the cut surface, both leaflets and cargo
// attachment sites. Shape and timing are illustrative.
export function fusion(parent, r = 1.45) {
  const g = group(parent)
  const { radius, half: h } = dimensions(r)
  const rim = cutMaterial(1.33 / h)
  function piece(rows) {
    const surfaces = [outer, inner].map((color) =>
      mesh(g, grid(48, rows), leafletMaterial(h, color)),
    )
    const edges = [-1, 1].map(() => mesh(g, sectionFace(rows, rows === 64 ? 66 : 46), rim))
    return { surfaces, edges }
  }
  const vesicle = piece(64),
    plane = piece(22)
  // Local samples are measured along the profile, not in playback seconds.
  let line
  function attachment(u, sign = 1) {
    const p = line.getPointAt(u),
      tangent = line.getTangentAt(u)
    return { p: V(sign * p.x, p.y, p.z), angle: sign * Math.atan2(tangent.y, tangent.x) }
  }
  function update(dock, open) {
    const { points, approach, settle, aperture, join, visible } = fusionProfile(r, dock, open)
    const arc = points.map((p) => V(...p))
    line = new T.CatmullRomCurve3(arc)
    const sheet = Array.from({ length: 23 }, (_, i) => V(mix(join, radius, i / 22), 0, 0))
    const pose = ({ surfaces, edges }, points, enabled = true) => {
      for (const obj of [...surfaces, ...edges]) obj.visible = enabled
      if (!enabled) return
      const normals = points.map((p, i) => {
        const a = points[Math.max(i - 1, 0)],
          b = points[Math.min(i + 1, points.length - 1)]
        return V(a.y - b.y, b.x - a.x, 0).normalize()
      })
      normals[0] = V(0, 1, 0)
      normals[points.length - 1] = V(0, points === arc && !visible ? -1 : 1, 0)
      // Each sign stays on the same side of the turning membrane. At a
      // closed pole both surfaces end on the axis, never across a small pore.
      const offset = (j, s) => {
        const p = points[j].clone().addScaledVector(normals[j], h * s)
        p.x = Math.max(0, p.x)
        return p
      }
      for (const [i, m] of surfaces.entries()) {
        const edge = points.map((p, j) => offset(j, i ? -1 : 1))
        m.geometry.reshape((u, v, k, j) => {
          const a = u * PI,
            p = edge[j]
          // Meet the rectangular section without distorting the round pore.
          const extend = 1 / Math.max(Math.abs(cos(a)), sin(a))
          const r = p.x * mix(1, extend, ease(p.x / radius, 0.55, 1))
          return [r * cos(a), p.y, -r * sin(a)]
        })
      }
      for (const [i, m] of edges.entries()) {
        m.geometry.reshape((u, v, k, j) => {
          const s = 2 * u - 1,
            p = offset(j, s)
          return [i ? p.x : -p.x, p.y, 0]
        })
      }
    }
    pose(vesicle, arc)
    pose(plane, sheet, settle < 0.999)
    return { center: V(0, approach, 0), aperture, settle, join }
  }
  return { g, update, attachment, section: { deep: radius, z: -radius / 2, half: h, flat: true } }
}
