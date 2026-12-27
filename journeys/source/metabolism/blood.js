import { flowHeight } from '../assets/prepared/red-cell.mjs'
import { T, V, grid, instances, tissue, tau, cos, sin, point, loop, seed } from './art.js'
// A biconcave profile of revolution with outward-facing normals. Relative size and orientation in small
// teaching vessels are chosen for visibility, never a hematocrit.
export const disc = grid(42, 26, (u, v) => {
  const a = u * tau,
    t = v * Math.PI,
    r = sin(t)
  return [r * cos(a), cos(t) * flowHeight(r), r * sin(a)]
})
export function flow(parent, path, r, n, period = 8) {
  const cells = instances(parent, disc, n, tissue('#fff0df', { rim: 0.39, shine: 28, glow: 0.06 }))
  const rand = seed(352)
  const offsets = Array.from({ length: n }, (_, i) => [
    (i + 0.14 * rand()) / n,
    rand() * tau,
    rand() * 0.5,
  ])
  return (t) => {
    cells.count = 0
    for (const [x, a, b] of offsets) {
      const u = loop(x + t / period)
      const p = point(path, u)
      const d = path.getTangentAt(u)
      const q = new T.Quaternion().setFromUnitVectors(V(1, 0, 0), d)
      q.multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), a + b + t * 0.6))
      cells.addAt(p, '#e1374b', r, 0.87 * r, r, q)
    }
    cells.flush()
  }
}
