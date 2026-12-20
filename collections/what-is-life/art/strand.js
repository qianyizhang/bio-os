import {
  T,
  V,
  ell,
  instances,
  rod,
  cube,
  mesh,
  group,
  tissue,
  grid,
  light,
  tau,
  PI,
  cos,
  sin,
  seed,
  span,
  bar,
  bead,
} from '../../../journeys/source/metabolism/art.js'
import { staticBand } from '../../../journeys/source/shared/forms.js'

// A schematic double helix. Each rung keeps its partner, even when a
// transcription bubble separates the two rails. Local x is sequence order.
export function strand(root, count = 42, gap = 0.232) {
  const g = group(root),
    half = (gap * (count - 1)) / 2
  const path = (side, x, open = 0) => {
    const a = ((x / gap) * tau) / 10.5
    return V(
      x,
      side * (0.438 * cos(a) * (1 - open) + 0.66 * open),
      side * 0.438 * sin(a) * (1 - open),
    )
  }
  const rails = instances(g, rod, 4 * count)
  const ends = instances(g, bead, 4 * count)
  const pairs = instances(g, cube, 2 * count)
  const X = V(1, 0, 0)
  function update(center = 0, width = 0) {
    const contact = (x) =>
      width
        ? span(
            x,
            center - 1.49 * width,
            center - 0.45 * width,
            center + 0.45 * width,
            center + 1.49 * width,
          )
        : 0
    rails.count = ends.count = pairs.count = 0
    for (const sign of [-1, 1]) {
      let prev
      for (let i = 0; i <= 2 * (count - 1); i++) {
        const x = i * 0.5 * gap - half,
          k = contact(x)
        const p = path(sign, x, k)
        const paint = sign === 1 ? '#5ecce7' : '#7397e3'
        if (prev) rails.stick(prev, p, 0.054, paint)
        ends.addAt(p, paint, i % 2 ? 0.054 : 0.076)
        prev = p
        if (i % 2) continue
        const d = V(x, 0, 0).sub(p)
        const v = d.length() * (1 - 0.55 * k)
        const q = new T.Quaternion().setFromUnitVectors(X, d.normalize())
        pairs.addAt(
          p.clone().addScaledVector(d, 0.5 * v),
          sign === 1 ? '#b9effc' : '#8dbdf7',
          v * 0.96,
          0.122,
          0.141,
          q,
        )
      }
    }
    for (const batch of [rails, ends, pairs]) batch.flush()
  }
  update()
  return { g, path, update, half }
}

// A symbolic folded regulator. It deliberately has no physical ruler.
export function factor(root, color, number = 1) {
  const g = group(root),
    rand = seed(125 * number + 56)
  const material = tissue(color, { rim: 0.61, shine: 35, side: T.DoubleSide })
  const knots = []
  for (let j = 0; j < 4; j++) {
    const a = j * PI * 0.5 + rand()
    const side = j % 2 ? 1 : -1
    for (let k = 0; k < 19; k++) {
      const ang = k * 0.81 + rand() * 0.12
      const r = 0.5 + 0.239 * cos(ang) + 0.067 * sin(ang * 2 + number)
      knots.push(
        V(
          r * cos(a) - sin(a) * 0.235 * sin(ang),
          side * (k / 18 - 0.5) * 1.08,
          r * sin(a) + cos(a) * 0.235 * sin(ang),
        ),
      )
    }
  }
  staticBand(g, material, knots, 0.135, 0.052, 296, 0.042)
  ell(
    g,
    tissue(color, { texture: 5, soft: true, rim: 0.42, opacity: 0.28 }),
    [0, 0, 0],
    0.81,
    0.79,
    0.77,
  )
  return g
}
