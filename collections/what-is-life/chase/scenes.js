import {
  V,
  mesh,
  ell,
  group,
  bar,
  cube,
  tissue,
  shot,
  ease,
  sin,
  loop,
  span,
  appear,
  gold,
  instances,
  rod,
  mint,
  sky,
  placeBar,
} from '../../../journeys/source/metabolism/art.js'
import { runner } from './animals.js'
import { nature, chase, bend, response } from './plain.js'
import { limits, worlds } from './cone.js'
import { caption } from '../art/caption.js'

function badge(root, c, n) {
  const p = group(root)
  ell(p, tissue(c, { soft: true, rim: 0.41, texture: 6 }), V(), 0.421)
  for (let j = 0; j < n; j++) {
    const z = (j - (n - 1) * 0.5) * 0.166
    bar(p, '#163044', [z, -0.18, 0.389], [z, 0.18, 0.389], 0.033)
  }
  return p
}
export function change(root) {
  const family = group(root)
  caption(family, 'Earlier', [0, 2.64, 0.11], 0.46)
  caption(family, 'Later', [0, -2.56, 0.11], 0.46)
  const groups = Array.from({ length: 4 }, (_, i) => {
    const c = i % 2 ? sky : gold
    const x = 1.91 * (i - 1.5)
    const p = badge(family, c, (i % 2) + 1)
    p.position.set(x, 1.51, 0.11)
    const children = Array.from({ length: 3 }, (_, j) => {
      const unit = badge(family, c, (i % 2) + 1)
      const strand = bar(family, c, V(), V(0, 1, 0), 0.016)
      return { unit, j, strand }
    })
    return { i, p, children }
  })
  return (t, { experiment, variant, settings }) => {
    const balanced = experiment ? variant === 0 : t < 29
    const counts = balanced ? [2, 2, 2, 2] : [3, 1, 3, 1]
    const time = experiment ? 48 : t
    const reveal = experiment ? 1 : span(time, 9, 22, 24, 29) + ease(time, 29, 38)
    let n = 0
    groups.forEach(({ i, p, children }) => {
      for (const { unit, j, strand } of children) {
        const on = j < counts[i]
        const u = on ? ease(reveal, n * 0.043, 0.69 + n * 0.043) : 0
        const pos = V((n - 3.5) * 1.04, -1.53, 0.081)
        unit.position.copy(p.position).lerp(pos, u)
        appear(unit, u, 0.94)
        strand.visible = settings.anatomy && u > 0.01
        if (strand.visible) placeBar(strand, p.position, unit.position, 0.021)
        if (on) n++
      }
    })
    family.rotation.y = 0.16 * sin(0.181 * t)
    return {
      ...shot(t, [
        [0, [0, 0.6, 0], 10.06, 0.07, 0.14],
        [14, [0, 0.1, 0], 11.74, -0.13, 0.13],
        [24, [0, 0, 0], 11.65, 0.11, 0.17],
        [32, [0, 0.04, 0], 11.23, -0.06, 0.14],
        [47, [0, -0.24, 0], 10.48, 0.12, 0.06],
        [64, [0, 0.11, 0], 12.86, -0.19, 0.11],
      ]),
      marks: { parents: groups[1].p, brood: groups[2].children[0].unit, variation: groups[0].p },
      strip: !reveal
        ? 'Two inherited types'
        : balanced
          ? 'Later sample · four of each'
          : 'Later sample · six gold, two blue',
      tint: '#132b47',
    }
  }
}

// The tape measures a gap at a fixed finish, not speed or fitness. The
// miniature runners stand for two lineages in a thought experiment.
export function queen(root) {
  const floor = group(root)
  const runners = [runner(root, true), runner(root, false)]
  const lanes = [-1.31, 1.21]
  const belts = instances(floor, rod, 34)
  for (const [i, y] of lanes.entries()) {
    const slab = mesh(floor, cube, tissue('#274563', { rim: 0.42 }), [0, y - 0.121, 0])
    slab.scale.set(9.51, 0.212, 1.38)
    caption(
      floor,
      i ? 'Escape' : 'Pursuit',
      [-3.78, y + 0.49, 0.19],
      0.407,
      i ? '#87e3c8' : '#ffd191',
    )
    runners[i].g.scale.setScalar(0.486)
  }
  const margin = group(root)
  const line = bar(margin, mint, V(), V(1, 0, 0), 0.03)
  const poles = lanes.map(() => bar(margin, sky, V(), V(0, 1, 0), 0.019))
  const label = caption(margin, 'Gap', [0, 0, 0], 0.37, '#87e9c8')
  const usual = group(root)
  for (let i = 0; i < 2; i++) {
    const x = [-0.77, 0.82][i]
    bar(usual, '#617b9a', [x, lanes[i], -0.41], [x, lanes[i] + 1.76, -0.41], 0.027)
  }
  return (t, { settings, experiment, variant }) => {
    const gain = experiment ? (variant ? 1 : 0) : ease(t, 13, 21)
    const reply = experiment ? (variant > 1 ? 1 : 0) : ease(t, 24, 34)
    const x = [-0.77 + 1.02 * gain, 0.82 + 1.02 * reply]
    const race = span(t, 35, 41, 54, 60)
    belts.count = 0
    for (let i = 0; i < 2; i++) {
      const m = runners[i]
      const p = V(x[i], lanes[i], 0)
      m.g.position.copy(p)
      const stride = i ? 5.31 : 6.1
      // Integrate the smooth change in belt speed during the ramp.
      const ramp = (t) => (t <= 0 ? 0 : t >= 6 ? t - 3 : 6 * ((t / 6) ** 3 - 0.5 * (t / 6) ** 4))
      const traveled = (ramp(t - 35) - ramp(t - 54)) * 0.751 * stride
      m.pose(traveled + stride * 0.36, race, 0, t)
      for (let j = 0; j < 17; j++) {
        const mark = -4.56 + 9.12 * loop((j + 0.5) / 17 - (traveled * 0.486) / 9.12)
        belts.stick(
          [mark, lanes[i] + 0.018, 0.39],
          [mark, lanes[i] + 0.018, 0.59],
          0.017,
          '#98c8da',
        )
      }
      placeBar(poles[i], p.clone().add(V(0, 0.06, 0.32)), V(x[i], 0.57, 0.51), 0.016)
    }
    belts.flush()
    floor.visible = settings.anatomy
    usual.visible = gain > 0.01
    placeBar(line, V(x[0], 0.57, 0.51), V(x[1], 0.57, 0.51), 0.031)
    label.position.set((x[1] + x[0]) * 0.5, 0.91, 0.51)
    return {
      ...shot(t, [
        [0, [0, 0.42, 0], 11.66, 0.11, 0.23],
        [14, [0, 0.57, 0.16], 10.88, -0.17, 0.13],
        [26, [0.16, 0.28, 0], 9.96, 0.12, 0.09],
        [40, [0.22, 0.51, 0.1], 10.23, -0.11, 0.13],
        [52, [0.02, 0.09, 0], 11.44, 0.09, 0.16],
        [65, [0, 0.37, 0], 12.28, 0.19, 0.23],
      ]),
      marks: { gap: line, cat: runners[0].head, prey: runners[1].head },
      strip: 'Relative position · hypothetical comparison',
      tint: '#142a45',
    }
  }
}
export const builders = { nature, chase, bend, change, response, queen, limits, worlds }
