import {
  T,
  V,
  mesh,
  ell,
  group,
  curve,
  point,
  instances,
  rod,
  cube,
  bead,
  tissue,
  grid,
  light,
  shot,
  ease,
  mix,
  sin,
  cos,
  loop,
  span,
  appear,
  gold,
  mint,
} from '../../../journeys/source/metabolism/art.js'
import { network } from '../art/neural.js'
import { oocyteScene, damage, sisters, instruments } from './age.js'
import { clock, repair, mend, partial } from './evidence.js'

export function renewal(root) {
  const g = group(root)
  // Follow one side of a crypt and one side of the neighboring villus.
  const line = curve(
    [-4.63, 0.17, 0],
    [-3.69, 0.14, 0],
    [-2.8, -0.36, 0],
    [-2.52, -1.91, 0],
    [-1.81, -2.58, 0],
    [-0.91, -2.13, 0],
    [-0.58, -0.71, 0],
    [-0.21, 0.22, 0],
    [0.31, 1.36, 0],
    [0.58, 2.94, 0],
    [1.29, 3.72, 0],
    [2.11, 3.26, 0],
    [2.31, 2.23, 0],
    [2.67, 0.77, 0],
    [3.67, 0.16, 0],
    [4.47, 0.16, 0],
  )
  const n = 52,
    curvePoints = Array.from({ length: 520 }, (_, i) => {
      const pos = point(line, i / 519),
        d = line.getTangentAt(i / 519)
      return { pos, a: Math.atan2(d.y, d.x) }
    })

  const low = curvePoints.reduce((min, v, i, all) => (v.pos.y < all[min].pos.y ? i : min), 0) / 519
  const high = curvePoints.reduce((max, v, i, all) => (v.pos.y > all[max].pos.y ? i : max), 0) / 519
  const base = group(g)
  mesh(
    base,
    grid(150, 12, (u, v) => {
      const pos = point(line, u),
        a = line.getTangentAt(u)
      return [pos.x + 0.41 * a.y, pos.y - 0.41 * a.x, -3.5 + 3.84 * v]
    }),
    tissue('#763744', { side: T.DoubleSide, texture: 3 }),
  )
  const tissueCells = instances(g, cube, 600)
  const nuclei = instances(g, bead, 620)
  const bristles = instances(g, rod, 2100)
  const stream = group(g)
  const indicator = ell(stream, tissue(gold, { glow: 0.43 }), V(), 0.137)
  light(indicator, gold, 9)
  const anchor = ell(g, tissue('#50ea9d', { glow: 0.41 }), [...point(line, low).toArray()], 0.146)
  light(anchor, mint, 9)
  return (t, { settings }) => {
    base.visible = settings.anatomy
    tissueCells.count = nuclei.count = bristles.count = 0
    const travel = ease(t, 17.21, 45.81)
    const position = mix(low, high, travel)
    const offset = loop((position - low) * n)
    for (let layer = 0; layer < 9; layer++) {
      if (layer > 0 && !settings.anatomy) continue
      for (let k = -15; k < n; k++) {
        const u = low + (k + (k >= 0 ? offset : 0)) / n
        if (u < 0 || u > 1) continue
        const { pos, a } = curvePoints[Math.round(u * 519)]
        const x = pos.x,
          y = pos.y,
          z = -layer * 0.39
        const on = layer <= 1 && u >= low && u <= position + 0.006 && Math.abs(u - position) < 0.28
        const stem = Math.abs(u - low) < 0.049
        const c = on ? '#e09d46' : stem ? '#30997f' : layer === 0 ? '#418aab' : '#3c7090'
        tissueCells.addAt([x, y, z], c, 0.391, 0.79, 0.395, [0, 0, a])
        nuclei.addAt(
          [x + sin(a) * 0.134, y - cos(a) * 0.134, z + 0.169],
          on ? '#fee593' : stem ? '#96dfae' : '#89bbdc',
          0.107,
          0.138,
          0.103,
          [0, 0, a],
        )
        if (u > low + 0.11 && layer < 5)
          for (let j = -2; j <= 2; j++) {
            const b = V(
              x + cos(a) * 0.068 * j - 0.36 * sin(a),
              y + sin(a) * 0.068 * j + 0.36 * cos(a),
              z,
            )
            bristles.stick(
              b,
              b.clone().add(V(-0.143 * sin(a), 0.143 * cos(a), 0)),
              0.018,
              on ? '#f6ca77' : '#6dd6ce',
            )
          }
      }
    }
    tissueCells.flush()
    nuclei.flush()
    bristles.flush()
    indicator.position.copy(point(line, position))
    indicator.position.z = 0.326
    indicator.position.y += 0.97 * ease(t, 45, 51)
    appear(indicator, span(t, 17, 20, 46.71, 50), 0.126)
    const pose = shot(t, [
      [0, [0, 0.59, -0.31], 12.78, -0.32, 0.36],
      [10, [-1.39, -1.04, -0.11], 8.34, 0.17, 0.31],
      [17, [-1.86, -2.1, 0.11], 5.45, 0.14, 0.27],
      [29, [-0.43, -0.13, 0], 8.98, -0.21, 0.29],
      [41, [0.91, 1.93, 0], 7.89, -0.17, 0.27],
      [50, [0.98, 1.82, 0], 10.19, 0.08, 0.33],
      [59, [0, 0.64, 0], 12.24, 0.25, 0.18],
    ])
    pose.target.lerp(indicator.position, span(t, 17, 27, 40, 49) * 0.44)
    return {
      ...pose,
      marks: {
        crypt: anchor,
        lining: t < 19 ? point(line, low + 0.23) : t < 48 ? indicator : point(line, high - 0.08),
      },
      strip: 'Adult mouse · small intestine in section',
      tint: '#122c44',
    }
  }
}

export function brain(root) {
  const model = network(root)
  return (t, { settings }) => {
    model.pose(
      t,
      ease(t, 16.22, 22.84) * (1 - 0.74 * span(t, 40, 47, 51, 58)),
      settings.anatomy,
      settings.activity,
    )
    const pose = shot(t, [
      [0, [0, 0, 0.26], 4.37, -0.21, 0.22],
      [11, [0, 0.12, 0.28], 5.41, 0.27, 0.09],
      [20, [-0.27, 0, 0], 11.59, 0.08, 0.21],
      [28, [0, 0, 0], 12.19, -0.21, 0.19],
      [36, [0.55, 0.42, 0], 8.69, 0.21, 0.13],
      [46, [0, 0.16, 0], 5.64, -0.18, 0.11],
      [60, [0, 0.05, 0], 13.24, 0.14, 0.26],
    ])
    return {
      ...pose,
      marks: { neuron: model.cells[4].core, connections: model.edges[2].site },
      strip: t < 19 ? 'Neocortex · illustrative neuron' : 'An imagined pattern · no memory readout',
      tint: '#072e43',
    }
  }
}
export const builders = {
  oocyte: oocyteScene,
  damage,
  sisters,
  measures: instruments,
  clock,
  repair,
  mend,
  partial,
  renewal,
  brain,
}
