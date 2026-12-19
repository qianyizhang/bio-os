import {
  T,
  V,
  group,
  mesh,
  tissue,
  instances,
  bead,
  rod,
  grid,
  mix,
  sin,
  cos,
  PI,
  ease,
} from './art.js'

// Cross-section through two membranes. The vesicle approaches from the
// cytoplasm below. Its inner face becomes continuous with the extracellular
// leaflet. A single meridian drives the cut surface, both leaflets and cargo
// attachment sites. Shape and timing are illustrative.
export function fusion(parent, r = 1.45) {
  const g = group(parent),
    radius = 2.06 * r,
    h = 0.088 * r
  const vesicle = grid(40, 48),
    plane = grid(40, 22)
  mesh(g, vesicle, tissue('#6d66ae', { side: T.DoubleSide, opacity: 0.3, rim: 0.58 }))
  const wall = mesh(g, plane, tissue('#446ea4', { side: T.DoubleSide, opacity: 0.56 }))
  const heads = instances(g, bead, 3300, tissue('#ffffff', { shine: 48 }))
  const stems = instances(g, rod, 860)
  const edge = mesh(g, grid(4, 48), tissue('#483c7c', { side: T.DoubleSide }))
  const outer = mesh(g, grid(4, 22), tissue('#253d6b', { side: T.DoubleSide }))
  // Local samples are measured along the profile, not in playback seconds.
  let line
  function attachment(u, sign = 1) {
    const p = line.getPoint(u),
      tangent = line.getTangent(u)
    return { p: V(sign * p.x, p.y, p.z), angle: sign * Math.atan2(tangent.y, tangent.x) }
  }
  function update(dock, open) {
    const approach = -r * (1.24 + 1.16 * (1 - dock))
    const widen = ease(open, 0.01, 0.6)
    const settle = ease(open, 0.37, 1)
    const aperture = r * (0.04 + 0.76 * widen) * ease(open, 0, 0.12)
    const turn = PI - Math.asin(aperture / r)
    const path = []
    const N = 36
    for (let j = 0; j <= N; j++) {
      const u = j / N,
        a = turn * u
      path.push(V(r * sin(a), approach - r * cos(a), 0))
    }
    const end = path.at(-1)
    const neck = aperture * 0.78
    const exterior = aperture + r * 0.26 * ease(open, 0, 0.18)
    for (let i = 1; i <= 8; i++) {
      const u = i / 8
      path.push(
        V(
          mix(end.x, neck, ease(u, 0, 0.52)) + ease(u, 0.53, 1) * (exterior - neck),
          end.y * (1 - ease(u, 0, 1)),
          0,
        ),
      )
    }
    const visible = open > 0.001
    const last = visible ? path.length - 1 : N
    const join = mix(exterior, radius, settle)
    line = new T.CatmullRomCurve3(
      path.slice(0, last + 1).map((q, i) => q.lerp(V((radius * i) / last, 0, 0), settle)),
    )
    const arc = line.getPoints(48)
    const sheet = Array.from({ length: 23 }, (_, i) => V(mix(visible ? join : 0, radius, i / 22), 0, 0))
    const state = (geom, side, points) => {
      const normal = points.map((p, i) => {
        const a = points[Math.max(i - 1, 0)],
          b = points[Math.min(i + 1, points.length - 1)]
        return V(a.y - b.y, b.x - a.x, 0).normalize()
      })
      geom.reshape((u, v, i, j) => {
        const a = u * PI,
          p = points[j]
        return [p.x * cos(a), p.y, -p.x * sin(a)]
      })
      side.geometry.reshape((u, v, i, j) => {
        const p = points[j].clone().addScaledVector(normal[j], (u * 2 - 1) * h)
        return [p.x, p.y, 0]
      })
    }
    state(vesicle, edge, arc)
    wall.visible = outer.visible = settle < 0.999
    if (wall.visible) state(plane, outer, sheet)
    heads.count = stems.count = 0
    function lineLipids(points, step) {
      let carry = 0
      for (let j = 1; j < points.length; j++) {
        const a = points[j - 1],
          b = points[j],
          len = a.distanceTo(b)
        if (len < 0.00001) continue
        const normal = V(a.y - b.y, b.x - a.x, 0).normalize()
        for (; carry <= len; carry += step) {
          const point = a.clone().lerp(b, carry / len)
          const n = Math.max(1, Math.round((PI * point.x) / (r * 0.18)))
          for (let k = 0; k <= n; k++) {
            const angle = (k * PI) / n
            if (k > 0 && k < n && (j % 2 === 0 || angle < 0.15 || angle > PI - 0.15)) continue
            const middle = V(point.x * cos(angle), point.y, -point.x * sin(angle))
            const dir = V(normal.x * cos(angle), normal.y, -normal.x * sin(angle))
            for (const sign of [1, -1]) {
              const tip = middle.clone().addScaledVector(dir, h * sign)
              heads.addAt(
                tip,
                sign === 1 ? '#69ccdf' : '#a38af1',
                r * (k === 0 || k === n ? 0.042 : 0.033),
              )
              if (k === 0 || k === n)
                stems.stick(tip, middle, r * 0.013, sign === 1 ? '#3583b1' : '#6f5fb4')
            }
          }
        }
        carry -= len
      }
    }
    lineLipids(arc, r * 0.091)
    if (wall.visible) lineLipids(sheet, r * 0.091)
    heads.flush()
    stems.flush()
    return { center: V(0, approach, 0), aperture, settle, join }
  }
  return { g, update, attachment }
}
