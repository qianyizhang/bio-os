import {
  V,
  ell,
  group,
  tube,
  curve,
  point,
  instances,
  rod,
  bead,
  tissue,
  light,
  seed,
  sin,
  loop,
  span,
  gold,
} from '../../../journeys/source/metabolism/art.js'
import { brainCell } from '../river/cells.js'

// Routes connect the cell bodies through a succession of bent paths. A
// highlighted route is one schematic subset, never a recorded human trace.
export function network(parent) {
  const g = group(parent),
    neighbors = group(g),
    fibers = group(g)
  const layout = [
    [-3.61, 1.56, 0.14],
    [-3.93, -1.91, 0.1],
    [-2.1, -0.32, 0.37],
    [-1.11, 2.29, -0.24],
    [0, 0.04, 0.12],
    [0.41, -2.41, -0.17],
    [1.99, 1.39, -0.08],
    [2.26, -1.38, 0.24],
    [3.81, 2.13, 0.2],
    [4.1, -0.16, -0.07],
  ]
  const cells = layout.map(([x, y, z], i) => {
    const item = brainCell(g)
    item.g.position.set(x, y, z)
    item.g.scale.setScalar(0.47 + 0.093 * sin(i * 3.42) + Number(i === 4) * 0.19)
    item.g.rotation.z = i * 1.31
    return item
  })
  const rng = seed(11839)
  const ambient = instances(neighbors, rod, 1024, tissue('#366a88', { opacity: 0.5, rim: 0.32 }))
  const bodies = instances(neighbors, bead, 110)
  const pts = Array.from({ length: 101 }, () => {
    const p = V((rng() - 0.5) * 17, (rng() - 0.5) * 10, -0.74 - 4 * rng())
    bodies.addAt(p, '#365574', 0.079 + rng() * 0.131)
    return p
  })
  for (const p of pts)
    for (let i = 0; i < 6; i++) {
      const q = pts[Math.floor(rng() * pts.length)]
      if (q.distanceTo(p) < 5.73) ambient.stick(p, q, 0.019, '#65abae')
    }
  ambient.flush()
  bodies.flush()
  const links = [
    [0, 2],
    [2, 4],
    [4, 6],
    [6, 9],
    [3, 2],
    [4, 5],
    [3, 6],
    [1, 2],
    [7, 9],
    [4, 7],
    [8, 6],
    [8, 9],
    [1, 5],
    [5, 7],
  ]
  const edges = links.map(([a, b], k) => {
    const p = cells[a].g.position,
      q = cells[b].g.position
    const path = curve(
      p,
      ...[0.26, 0.53, 0.74].map((f) =>
        p
          .clone()
          .lerp(q, f)
          .add(V((rng() - 0.5) * 0.59, (rng() - 0.5) * 0.62, 0.12 + 0.17 * rng())),
      ),
      q,
    )
    const mat = tissue('#447f9c', { rim: 0.39 })
    tube(fibers, mat, path, k < 4 ? 0.04 : 0.029, 36, 8)
    const site = ell(fibers, mat, point(path, 0.57), 0.081)
    return { site, mat, path }
  })
  const pulses = instances(g, bead, 104, tissue('#ffce7d', { glow: 1.19 }))
  const halos = cells.map((c) => light(c.g, gold, 3.7, V(), 0))
  function pose(t, strength = 1, back = true, activity = true) {
    neighbors.visible = back
    pulses.count = 0
    for (const h of halos) h.material.opacity = 0
    const clock = loop(t * 0.146) * 5
    edges.forEach(({ mat, path, site }, i) => {
      const f = i < 4 ? strength : 0
      mat.emissive.set('#ffa32d').multiplyScalar(f * 0.86)
      site.scale.setScalar(0.081 + 0.047 * f)
      if (f && activity) {
        const u = clock - i
        for (let j = 0; j < 22; j++) {
          const a = u - 0.014 * j
          if (a < 0 || a > 1) continue
          pulses.addAt(point(path, a), '#ffe295', f * 0.099 * (1 - j / 23))
        }
        halos[links[i][1]].material.opacity = f * 0.91 * span(u, 0.74, 0.99, 1.12, 1.45)
      }
    })
    pulses.flush()
  }
  return { g, cells, neighbors, edges, pose }
}
