import {
  T,
  V,
  mesh,
  ell,
  group,
  tube,
  curve,
  point,
  instances,
  bead,
  tissue,
  cube,
  world,
  shot,
  seed,
  ease,
  sin,
  cos,
  PI,
  span,
  appear,
  gold,
  mint,
} from '../../../journeys/source/metabolism/art.js'
import { sweep } from '../art/body.js'
import { caption } from '../art/caption.js'
import { carrier, release, apoptosome } from './proteins.js'
import { failure, removal, clearance, necroptosis } from './fates.js'
import { axon, whole } from './tissue.js'

export function aging(root) {
  const g = group(root)
  // Compare the same longitudinal section twice. A continuous wall and
  // pale lumen distinguish each tubule from the tissue between them.
  const tissueBed = tissue('#38606b', { soft: true, texture: 2.4 })
  const axis = (x) => 0.35 * sin(x * 0.92) - 0.13 * x
  function ribbon(color, offset, width, depth, z) {
    const path = Array.from({ length: 21 }, (_, i) => {
      const x = (i - 10) * 0.41
      const taper = 1 - ease(Math.abs(x), 3.5, 4.12)
      return [x, axis(x) + offset, z, width * taper, depth * taper]
    })
    sweep(g, color, path, { steps: 80, sides: 32 })
  }
  ribbon(tissueBed, 0, 3.45, 0.37, -0.45)
  for (const d of [-1, 1]) {
    ribbon(tissue('#8171af', { soft: true, texture: 4 }), d * 1.87, 1.15, 0.41, -0.06)
    ribbon(tissue('#a799cc', { soft: true, texture: 2 }), d * 1.87, 0.39, 0.19, 0.2)
  }
  const sites = []
  const rng = seed(284)
  for (const [row, offset] of [1.19, -2.55, -1.19, 2.55, 0].entries()) {
    for (let j = 0; j < 8; j++) {
      const x = -3.14 + 0.87 * j + 0.16 * rng()
      sites.push({
        p: V(x, axis(x) + offset + 0.15 * (rng() - 0.5), row < 4 ? 0.31 : 0.02),
        inside: row < 4,
        tilt: 0.29 * cos(x * 0.92) - 0.13,
      })
    }
  }
  const markers = instances(g, bead, sites.length, tissue('#ffd25d', { glow: 0.35 }))
  const selected = [sites[3].p, sites.at(-5).p]
  const study = group(g)
  caption(study, 'Inside', [-1.81, 1.8, 0.56], 0.4, '#f5f6fa')
  caption(study, 'Between', [1.94, -0.26, 0.59], 0.4, '#f5f6fa')
  return (t, { settings, experiment, variant }) => {
    const older = experiment ? variant === 0 : t < 21.56
    const intensity = experiment ? 1 : span(t, 8, 11, 36, 42)
    markers.count = 0
    for (const { p, inside, tilt } of sites)
      if (inside === older)
        markers.addAt(p, gold, 0.29 * intensity, 0.085 * intensity, 0.07 * intensity, [0, 0, tilt])
    markers.flush()
    study.visible = settings.anatomy && t > 2.22
    const focus = selected[older ? 0 : 1]
    g.rotation.z = 0.061 * sin(t * 0.16)
    return {
      ...shot(t, [
        [0, [0, -0.29, 0], 12.64, 0.32, 0.31],
        [10, [-0.67, 0.17, 0], 10.79, 0.03, 0.08],
        [19, [-0.87, 0.49, 0.19], 8.42, -0.14, 0.13],
        [28, [0, -0.11, 0], 9.23, 0.11, 0.06],
        [36, [0, -0.21, 0], 10.68, 0.09, 0.08],
        [43, [0, 0, 0], 13.14, -0.18, 0.33],
      ]),
      marks: { tubule: world(g, [-0.84, 1.72, 0.4]), stain: world(g, focus) },
      strip:
        t < 8
          ? 'Mouse testis · sections'
          : older
            ? '2017 · phospho-MLKL · older mice'
            : '2024 · total MLKL · younger mice',
      tint: '#182e49',
    }
  }
}
export function samples(root) {
  const g = group(root)
  const rows = [
    ['Older patients', 1.31, 30, 29],
    ['Torsion controls', -1.48, 17, 0],
  ]
  const figures = group(g)
  rows.forEach(([label, y, total, positive]) => {
    caption(g, label, [-2.91, y + 0.39, 0.08], 0.45)
    caption(
      g,
      positive + ' / ' + total,
      [-2.91, y - 0.36, 0.08],
      0.68,
      positive ? '#ffd66f' : '#aed3e2',
    )
    for (let i = 0; i < total; i++) {
      const p = V(-0.95 + (i % 10) * 0.51, y + 0.51 - Math.floor(i / 10) * 0.51, 0)
      const block = mesh(figures, cube, i < positive ? gold : '#7592a7', p)
      block.scale.set(0.41, 0.25, 0.09)
    }
  })
  caption(figures, 'One block per sample', [1.35, -2.35, 0], 0.417, '#a5cfdf')
  return (t, { settings }) => {
    figures.visible = settings.anatomy
    return {
      ...shot(t, [
        [0, [0, 0.14, 0], 11.79, -0.19, 0.09],
        [9, [0, 0.29, 0], 10.27, 0.03, 0.04],
        [17, [0, -0.46, 0], 10.81, -0.04, 0.06],
        [26, [0, -0.21, 0], 11.92, 0.14, 0.13],
      ]),
      marks: { specimens: V(1.31, 0.86, 0) },
      strip: 'Human samples · phospho-MLKL detected',
      tint: '#10263c',
    }
  }
}

// One directed possibility. The branches represent different ages, not
// numerical benefits. No molecular identity is assigned to the trait.
export function cost(root) {
  const g = group(root)
  const cell = (parent, color) => {
    const out = group(parent)
    ell(out, tissue(color, { opacity: 0.43, soft: true, rim: 0.91, texture: 4 }), V(), 0.42)
    ell(out, color, V(), 0.186)
    return out
  }
  const start = cell(g, '#68cabc')
  start.position.x = -3.72
  const route = group(g)
  const path = curve([-3.72, 0, 0], [-1.37, 0.07, 0], [1.09, 0.06, 0], [3.57, 0.16, 0])
  tube(route, '#5485a3', path, 0.04)
  caption(route, 'Early', [-2.66, -0.82, 0], 0.42)
  caption(route, 'Later', [2.71, -0.86, 0], 0.42)
  const marker = cell(g, '#eb8360')
  const young = cell(g, mint)
  young.position.set(-1.13, 0.04, 0)
  const branches = [0, 1, 2].map((i) => {
    const dir = i - 1
    const p = curve(
      [-1.13, 0.04, 0],
      [-0.54, 1, 0],
      [0.43 + 0.82 * dir, 1.63, 0.11],
      [1.32 + 1.39 * dir, 2.36, 0.12],
    )
    const line = mesh(route, new T.TubeGeometry(p, 72, 0.038, 8), mint)
    const daughter = cell(g, mint)
    return { line, p, daughter }
  })
  const cellGroup = Array.from({ length: 6 }, (_, i) => {
    const p = cell(g, '#ce727e')
    p.position.set(2.84 + 0.76 * cos((i * PI) / 3), 0.13 + 0.72 * sin((i * PI) / 3), 0.21 * sin(i))
    return p
  })
  const q = group(g)
  caption(q, '?', [2.84, 0.17, 0.49], 1.28, '#ffc39e')
  return (t, { settings }) => {
    const before = ease(t, 1.8, 11.3),
      after = ease(t, 19.82, 30)
    route.visible = settings.anatomy
    marker.position.copy(point(path, 0.34 * before + 0.56 * after))
    appear(marker, 1 - ease(t, 26, 29), 0.87)
    appear(young, before)
    branches.forEach(({ p, daughter, line }, i) => {
      const f = ease(t, 8.29 + i, 17.83 + i)
      daughter.position.copy(point(p, f))
      appear(daughter, f, 0.841)
      line.geometry.setDrawRange(0, Math.floor(f * 72) * 48)
    })
    cellGroup.forEach((item, i) =>
      appear(item, ease(t, 17, 22) * (1 - 0.49 * ease(t, 26 + i, 32 + i)), 0.81),
    )
    appear(q, ease(t, 30, 33))
    return {
      ...shot(t, [
        [0, [-1.72, 0, 0], 8.76, -0.18, 0.19],
        [10, [-0.32, 0.61, 0], 10.84, 0.11, 0.14],
        [22, [0, 0.57, 0], 11.93, -0.06, 0.21],
        [31, [1.31, 0.54, 0], 9.13, 0.17, 0.13],
        [43, [0.19, 0.54, 0], 11.38, 0.04, 0.06],
        [54, [0, 0.36, 0], 13.67, -0.23, 0.09],
      ]),
      marks: { benefit: t < 8 ? marker : young, cost: cellGroup[0] },
      strip: 'Hypothesis · no measured fitness effect',
      tint: '#241f3c',
    }
  }
}
export const builders = {
  failure,
  carrier,
  release,
  apoptosome,
  removal,
  clearance,
  necroptosis,
  axon,
  whole,
  aging,
  samples,
  cost,
}
