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
  ring,
  light,
  world,
  shot,
  seed,
  ease,
  sin,
  cos,
  PI,
  tau,
  span,
  appear,
  gold,
  mint,
} from '../../../journeys/source/metabolism/art.js'
import { caption } from '../art/caption.js'
import { carrier, release, apoptosome } from './proteins.js'
import { failure, removal, clearance, necroptosis } from './fates.js'
import { axon, whole } from './tissue.js'

export function aging(root) {
  const g = group(root)
  const rng = seed(284)
  const tubes = group(g)
  const fields = [
    [-1.81, 0.79],
    [2.17, 0.66],
    [0.13, -2.86],
  ]
  const bands = [33, 27, 21, 15]
  const profiles = instances(tubes, bead, fields.length * bands.reduce((a, b) => a + b) * 6)
  const sites = []
  for (const [i, [x, y]] of fields.entries()) {
    const w = i === 2 ? 1.75 : 1.87
    const ringWall = mesh(
      tubes,
      new T.CylinderGeometry(w, w, 1.64, 72, 1, true),
      tissue('#417491', { rim: 0.42, side: T.DoubleSide, texture: 4 }),
    )
    ringWall.position.set(x, y, -0.83)
    ringWall.rotation.x = PI / 2
    ring(tubes, '#90bdd1', [x, y, 0], w, 0.057)
    ring(tubes, '#5d8a99', [x, y, -1.6], w, 0.044)
    for (const [band, n] of bands.entries()) {
      const r = w - 0.19 - 0.32 * band
      for (let j = 0; j < n; j++) {
        const a = tau * (j / n + 0.17 * band)
        const p = V(x + r * cos(a), y + r * sin(a), 0.02 + rng() * 0.09)
        const c = ['#9973bb', '#7667ae', '#426d98', '#648cb8'][band]
        profiles.addAt(p, c, 0.191, 0.18, 0.197)
        profiles.addAt(p.clone().add(V(0, 0, 0.146)), '#9bb1df', 0.079)
        if (!band && j % 4 === 0) sites.push([p, true])
        const u = p.clone()
        for (let k = 1; k < 5; k++) profiles.addAt(u.setZ(-k * 0.34), c, 0.185)
      }
    }
  }
  profiles.flush()
  const interstitium = instances(g, bead, 360)
  for (let j = 0; j < 260; j++) {
    const p = V(rng() * 9 - 4.5, rng() * 7 - 4, rng() * 0.41 - 0.28)
    if (fields.some(([x, y]) => Math.hypot(p.x - x, p.y - y) < 2.16)) continue
    interstitium.addAt(p, '#487e80', 0.221, 0.194, 0.189)
    if (j % 3 === 0) sites.push([p, false])
  }
  interstitium.flush()
  const markers = instances(g, bead, sites.length, tissue('#ffd25d', { glow: 0.56 }))
  const glow = light(g, gold, 1.19, [0, 0, 0.43], 0.66)
  const nearest = (inside, x, y) =>
    sites
      .filter(([, within]) => within === inside)
      .map(([p]) => p)
      .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]
      .clone()
      .add(V(0, 0, 0.19))
  const selected = [nearest(true, -0.43, 1.64), nearest(false, 0.1, 0.58)]
  const study = group(g)
  caption(study, 'Inside', [-1.81, 0.79, 0.41], 0.37, '#e6ebe9')
  caption(study, 'Between', [0.11, -0.49, 0.41], 0.37, '#e6ebe9')
  return (t, { settings, experiment, variant }) => {
    const older = experiment ? variant === 0 : t < 21.56
    const intensity = experiment ? 1 : span(t, 8, 11, 36, 42)
    markers.count = 0
    for (const [p, inside] of sites)
      if (inside === older) markers.addAt(p.clone().add(V(0, 0, 0.19)), gold, 0.154 * intensity)
    markers.flush()
    study.visible = settings.anatomy && t > 2.22
    const focus = selected[older ? 0 : 1]
    glow.position.copy(focus)
    glow.material.opacity = 0.41 * intensity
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
      marks: { tubule: world(g, [-1.82, 1.33, 0.08]), stain: world(g, focus) },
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
      ring(figures, i < positive ? '#bf9753' : '#7bacbe', p, 0.188, 0.027)
      if (i < positive) ell(figures, tissue(gold, { glow: 0.47 }), p, 0.177)
    }
  })
  caption(figures, 'One circle per sample', [0.08, -3, 0], 0.417, '#a5cfdf')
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
