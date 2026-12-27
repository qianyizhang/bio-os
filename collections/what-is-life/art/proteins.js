import { T, V, group, tissue, ell, light, bar } from '../../../journeys/source/metabolism/art.js'
import { band } from '../../../journeys/source/shared/forms.js'
import horse from '../../../journeys/source/assets/prepared/1HRC.json'

// The packed runs use tenths of an angstrom. Reproduce backbone topology
// without drawing a fictitious straight line across gaps in the deposit.
export function trace(parent, runs, project, color, width = 1.43, facets = 6) {
  const material = tissue(color, { rim: 0.44, shine: 19, side: T.DoubleSide })
  for (const points of runs) {
    const path = points.map((p) => project(...p.map((v) => v / 10)))
    const n = (path.length - 1) * 2
    const guide = path.map((p, i) =>
      path[Math.min(path.length - 1, i + 2)]
        .clone()
        .sub(path[Math.max(0, i - 2)])
        .normalize(),
    )
    const axis = Array.from({ length: n + 1 }, (_, i) =>
      guide[i >> 1]
        .clone()
        .lerp(guide[Math.ceil(i / 2)], (i % 2) * 0.5)
        .normalize(),
    )
    const ribbon = band(parent, material, n, facets)
    ribbon.trace(new T.CatmullRomCurve3(path).getPoints(n), width, 0.53, axis)
    ribbon.frustumCulled = true
  }
  return material
}

export function cytochrome(parent) {
  const g = group(parent)
  const position = (x, y, z) => V(x - 47, y - 23, z - 6)
  trace(g, horse.traces[0][1], position, '#ff8a78', 1.74)
  const points = Object.fromEntries(
    horse.heme.map(([name, x, y, z]) => [name, position(x / 10, y / 10, z / 10)]),
  )
  const { FE, CHA, CHB, CHC, CHD } = points
  const iron = ell(g, '#ffd362', FE, 1.52)
  const ring = [CHA, CHB, CHC, CHD]
  for (let i = 0; i < 4; i++) {
    bar(g, '#ce5149', ring[i], ring[(i + 1) % 4], 0.59)
    bar(g, '#cc5959', FE, ring[i], 0.32)
  }
  const glow = light(g, '#ff8846', 44, FE, 0.34)
  return { g, iron, glow }
}
