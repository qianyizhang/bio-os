import {
  T,
  V,
  group,
  tissue,
  ell,
  instances,
  bead,
  ring,
  light,
  shot,
  world,
  ease,
  seed,
  loop,
  mix,
  sin,
  cos,
  PI,
  tau,
  span,
  clamp,
  appear,
  mint,
  gold,
} from '../../../journeys/source/metabolism/art.js'
import { mitochondrion } from '../../../journeys/source/shared/mitochondrion.js'
import { division as mitosis } from '../../../journeys/source/shared/division.js'
import { fibroblast, genome, river } from './cells.js'
import { expression, feedback, chromatin, methylation, daughters } from './reading.js'
import { factor } from '../art/strand.js'

export function turnover(root) {
  const organelle = mitochondrion(root),
    rng = seed(8191)
  const cohort = group(root)
  // Copies leave and appear in distinct positions. The two colors never
  // interpolate, which would suggest one molecule changed into another.
  const old = instances(cohort, bead, 50, tissue('#fff6dd', { glow: 0.26 }))
  const fresh = instances(
    cohort,
    new T.OctahedronGeometry(1, 0),
    50,
    tissue('#ffffff', { glow: 0.26 }),
  )
  const swarm = Array.from({ length: 43 }, (_, i) => {
    const x = i === 0 ? -0.37 : i === 1 ? 0.38 : (rng() - 0.5) * 5.04
    const y = i === 0 ? 0.32 : i === 1 ? -0.47 : (rng() - 0.5) * 1.12
    return {
      p: V(x, y + 0.054 * x * x - 0.18, 0.34 + 0.19 * rng()),
      k: i === 0 ? 1.3 : i === 1 ? 0.19 : rng() * 1.29,
      r: 0.059 + 0.046 * rng(),
    }
  })
  const earlier = group(root),
    later = group(root)
  const aura = light(root, '#f07952', 9, [0, 0, -1.36], 0.22)
  return (t, { experiment, variant, settings, reduce }) => {
    const age = experiment ? variant : ease(t, 16, 34)
    const grow = experiment ? 1 : ease(t, 4, 9)
    const time = settings.activity && !reduce ? t : 0
    old.count = fresh.count = 0
    for (const [i, { p, k, r }] of swarm.entries()) {
      const q = p.clone()
      q.y += 0.046 * sin(time * 0.58 + i)
      const d = ease(age, k - 0.061, k)
      const born = ease(age, k, k + 0.068)
      if (d < 1) old.addAt(q, gold, r * (1 - d) * grow)
      if (i === 0) earlier.position.copy(q)
      q.y += 0.13
      q.x += 0.11
      if (born > 0) fresh.addAt(q, mint, r * born)
      if (i === 1) later.position.copy(q)
    }
    fresh.flush()
    old.flush()
    organelle.folds.visible = organelle.rim.visible = settings.anatomy
    aura.visible = settings.anatomy
    return {
      ...shot(t, [
        [0, [0.12, 0, 0], 8.3, -0.51, 0.33],
        [8, [0, 0, 0], 7.83, 0.07, 0.12],
        [16, [-0.21, 0.01, 0.21], 4.83, 0.26, -0.06],
        [25, [0, 0, 0.18], 4.79, -0.18, 0.18],
        [33, [0, 0, 0.21], 5.46, 0.09, 0.12],
        [42, [0, 0, 0], 8.3, 0.42, 0.24],
        [54, [0, 0, 0], 8.7, -0.31, 0.21],
      ]),
      marks: { organelle: organelle.g, old: earlier, fresh: later },
      tint: '#392031',
      strip:
        t < 7
          ? 'Mouse liver · a different specimen'
          : 'Gold · earlier copies     Mint · later copies',
    }
  }
}

function division(root) {
  const model = mitosis(root)
  // This is a camera cut through the original rig, in its own stage units.
  // Spend more time on the short separation than the preceding alignment.
  const keys = [
    [0, 306],
    [9, 374],
    [18, 421],
    [27, 527],
    [35, 606],
    [43, 655],
    [52, 715],
    [59, 758],
    [64, 778],
  ]
  return (t, { settings }) => {
    const i = Math.max(1, keys.findLastIndex(([sec]) => sec < t) + 1)
    const [a, u] = keys[i - 1],
      [b, v] = keys[i]
    model.animate(mix(u, v, clamp((t - a) / (b - a))), settings)
    const p = model.markers
    return {
      ...shot(t, [
        [0, [0, 0, 0], 7.61, 0.18, 0.13],
        [9, [0, 0, 0.19], 6.33, 0.08, 0.05],
        [17, [0.31, 0, 0.12], 6.18, 0.21, 0.21],
        [26, [0, 0, 0], 6.88, -0.21, 0.15],
        [34, [0, 0, 0.38], 4.18, 0.13, 0.08],
        [42, [0, 0, 0.12], 6.58, -0.11, 0.07],
        [47, [0, 0, 0], 9.73, -0.16, 0.04],
        [54, [0, 0, 0], 11.73, 0.14, 0.11],
        [64, [1.94, 0, 0], 6.81, -0.15, 0.19],
      ]),
      marks: {
        nucleus: p.nucleus,
        chromosome: p.chromosome,
        spindle: p.pole,
        sister: p.sister,
        daughter: p.daughter,
      },
      tint: '#242147',
      strip: 'One diploid human example · time compressed',
    }
  }
}

function reset(root) {
  const start = group(root)
  const result = group(root, 15, 0, 0)
  const rng = seed(310)
  const cells = []
  for (let j = 0; j < 11; j++) {
    const obj = fibroblast(start)
    const a = j * 2.39996,
      r = j ? 3.66 + j * 0.29 : 0
    obj.g.position.set(r * cos(a), r * sin(a), -0.24 * rng())
    obj.g.rotation.z = 0.34 + 1.98 * sin(a)
    cells.push(obj)
  }
  const colony = group(result)
  const membrane = tissue('#6fd5c4', { texture: 5, soft: true, opacity: 0.5, rim: 0.43 })
  const inner = tissue('#8e76d2', { texture: 4, soft: true })
  const marks = []
  for (let i = 0; i < 68; i++) {
    const a = i * 2.39996,
      r = 0.347 * Math.sqrt(i)
    const center = V(r * cos(a), r * sin(a), 0.26 + 0.56 * (1 - r / 3) + 0.097 * rng())
    const skin = ell(colony, membrane, center, 0.329, 0.325, 0.28)
    skin.renderOrder = 2
    marks.push(ell(colony, inner, center, 0.206, 0.192, 0.184))
  }
  const dishes = []
  for (const g of [start, result]) {
    dishes.push(ring(g, tissue('#629cb3', { opacity: 0.41, rim: 1.08 }), [0, 0, -0.31], 6.9, 0.087))
    dishes.push(
      ell(g, tissue('#507384', { texture: 1, opacity: 0.31 }), [0, 0, -0.56], 6.9, 6.9, 0.09),
    )
  }
  return (t, { settings }) => {
    for (const d of dishes) d.visible = settings.anatomy
    const pose = shot(t, [
      [0, [0, 0, 0], 7.87, 0.12, 0.25],
      [9, [0, 0, 0], 11.9, -0.06, 0.28],
      [15, [0, 0, 0], 14.25, 0.03, 0.2],
      [18, [9, 0, 0], 19, 0.04, 0.04],
      [22, [15, 0, 0], 11.6, -0.07, 0.13],
      [30, [15, 0, 0.42], 7.85, 0.11, 0.68],
      [39, [15, 0, 0.63], 5.69, -0.31, 0.26],
      [46, [15, 0, 0.53], 9.6, 0.08, 0.09],
      [53, [7.5, 0, 0], 32.3, 0.08, 0.07],
    ])
    return {
      ...pose,
      marks: { fibroblast: cells[0].core, colony: world(colony), potential: marks[0] },
      tint: '#1c3541',
      strip:
        t < 16
          ? 'Mouse fibroblasts · starting culture'
          : 'Selected outcome · no efficiency implied',
    }
  }
}
export const builders = {
  genome,
  expression,
  feedback,
  chromatin,
  methylation,
  turnover,
  division,
  daughters,
  reset,
  river,
}
