import {
  V,
  mesh,
  ell,
  group,
  bar,
  tube,
  instances,
  rod,
  cube,
  tissue,
  ring,
  light,
  world,
  shot,
  ease,
  mix,
  sin,
  cos,
  PI,
  tau,
  loop,
  span,
  appear,
  gold,
  mint,
  sky,
  coral,
  placeBar,
} from '../../../journeys/source/metabolism/art.js'
import { strand, factor } from '../art/strand.js'
import { caption } from '../art/caption.js'
import { oocyte } from '../art/embryo.js'
import { sweep } from '../art/body.js'

export function oocyteScene(root) {
  const g = group(root)
  const egg = oocyte(g)
  egg.maternal.visible = false
  egg.machinery.visible = false
  const nucleus = group(g)
  ell(nucleus, tissue('#a769b3', { opacity: 0.61, rim: 0.58, texture: 2, soft: true }), V(), 1.27)
  const chromatin = instances(nucleus, rod, 920)
  for (let j = 0; j < 9; j++) {
    let last
    for (let k = 0; k < 96; k++) {
      const a = k * 0.091 + j * 1.77,
        r = 0.36 + 0.58 * sin(3 * j + 0.019 * k)
      const p = V(cos(a) * r, 0.57 * sin(k * 0.088 + j * 4.58) + 0.12 * cos(a * 7.32), sin(a) * r)
      if (last) chromatin.stick(last, p, 0.034, j % 2 ? '#aa88e4' : '#dfb2ee')
      last = p
    }
  }
  chromatin.flush()
  const support = group(g)
  for (let i = 0; i < 32; i++) {
    const a = (tau * i) / 32
    const o = group(support, 3.28 * cos(a), 3.28 * sin(a), 0.13 * sin(a * 4))
    o.rotation.z = a
    ell(o, tissue('#4d92a6', { texture: 3, soft: true, rim: 0.49 }), V(), 0.366, 0.447, 0.51)
    ell(o, '#63a7b5', [0, 0, 0.46], 0.09, 0.166, 0.059)
  }
  const cal = group(root)
  ring(cal, '#376994', V(), 4.13, 0.021)
  const ticks = Array.from({ length: 40 }, (_, i) => {
    const a = PI / 2 - (tau * (i + 1)) / 40,
      b = V(cos(a), sin(a), 0)
    return bar(
      cal,
      tissue('#40607b'),
      b.clone().multiplyScalar(4.04),
      b.clone().multiplyScalar(i % 5 === 4 ? 4.56 : 4.29),
      i % 5 === 4 ? 0.05 : 0.033,
    )
  })
  const tip = ell(cal, tissue(sky, { glow: 0.66 }), V(), 0.13)
  light(tip, sky, 9)
  const label = caption(cal, '40 years', [-0.39, 4.98, 0.23], 0.67)
  return (t, { settings }) => {
    const year = ease(t, 10, 38)
    g.rotation.y = 0.23 * sin(0.18 * t)
    egg.zona.visible = egg.cortex.visible = settings.anatomy
    support.visible = settings.anatomy
    nucleus.rotation.set(0.21, 0.07 * t, 0.11)
    const maturing = ease(t, 39.4, 45.85)
    appear(nucleus, 1 - maturing)
    appear(egg.maternal, maturing)
    appear(cal, ease(t, 5, 9))
    label.visible = t > 37
    tip.position.set(4.13 * sin(year * tau), 4.13 * cos(year * tau), 0.09)
    ticks.forEach((o, i) => o.material.color.set(year >= (i + 1) / 40 ? sky : '#40607b'))
    return {
      ...shot(t, [
        [0, [0, 0, 0], 10.59, 0.18, 0.28],
        [10, [0, 0.12, 0], 13.2, 0.21, 0.09],
        [20, [0, 0.08, 0], 11.64, -0.31, 0.11],
        [32, [0, -0.24, 0], 14.79, -0.09, 0.09],
        [39, [0, -0.24, 0], 14.79, 0.04, 0.11],
        [45, [-0.58, 0.38, 0], 8.21, 0.17, 0.13],
        [51, [0, -0.18, 0], 14.76, 0.11, 0.14],
        [57, [0, 0, 0], 14.11, 0.23, 0.14],
      ]),
      marks: {
        primary: t < 43 ? nucleus : egg.maternal,
        support: world(support, [2.72, 1.88, 0]),
        calendar: world(cal, [3.73, 1.63, 0]),
      },
      strip: t < 10 ? 'Primary oocyte · schematic' : 'Outer ring · years since mother’s birth',
      tint: '#3c203a',
    }
  }
}
export function damage(root) {
  const dna = strand(root, 32)
  dna.g.position.y = 1.38
  const protein = factor(root, mint, 7)
  protein.position.set(-1.42, -1.33, 0.11)
  protein.scale.setScalar(1.57)
  const unfolded = group(root, 1.67, -1.33, 0.11)
  tube(
    unfolded,
    '#9cae58',
    Array.from({ length: 110 }, (_, i) => {
      const a = i * 0.31
      return [1.16 * sin(a * 0.27) + 0.21 * cos(a), 0.95 * cos(a * 0.43), 0.69 * sin(1.27 * a)]
    }),
    0.097,
    260,
    8,
  )
  const area = ring(dna.g, tissue(coral, { glow: 0.44 }), [0.34, 0, 0.58], 0.62, 0.048)
  return (t, { settings }) => {
    protein.rotation.set(0.19 * t, 0.23 * t, 0.04 * t)
    unfolded.rotation.y = -0.24 * t
    appear(unfolded, ease(t, 1, 5))
    dna.g.rotation.x = 0.23 * t
    area.quaternion.copy(dna.g.quaternion).invert()
    area.position.set(0.34, 0.71 * sin(0.23 * t), 0.71 * cos(0.23 * t))
    appear(area, ease(t, 11, 14))
    unfolded.visible = settings.anatomy && t > 1
    return {
      ...shot(t, [
        [0, [-0.31, -0.61, 0], 7.58, -0.26, 0.16],
        [9, [0, -0.12, 0], 8.55, 0.11, 0.22],
        [18, [0.37, 0.91, 0], 6.83, 0.24, 0.18],
        [28, [0.23, 0.08, 0], 9.69, -0.18, 0.09],
      ]),
      marks: { protein, dna: dna.g },
      strip: 'Protein folds and DNA · separate examples',
      tint: '#222a43',
    }
  }
}
export function sisters(root) {
  const g = group(root)
  const twins = [-1, 1].map((d, i) => {
    const p = group(g, d * 0.29, 0, 0)
    const skin = tissue(i ? '#9077ca' : '#7354b8', { texture: 7, rim: 0.41, soft: true })
    sweep(
      p,
      skin,
      [
        [0.46 * d, -2.72, 0.04, 0.08],
        [0.41 * d, -2.45, 0.04, 0.43],
        [0.24 * d, -1.21, -0.1, 0.43],
        [0.04 * d, -0.47, -0.03, 0.32],
        [0, 0, 0, 0.225],
        [0.12 * d, 0.67, 0, 0.314],
        [0.32 * d, 1.32, 0.01, 0.391],
        [0.49 * d, 1.98, 0, 0.39],
        [0.53 * d, 2.22, 0.07, 0.074],
      ],
      { skin: (a, v) => 1 + 0.043 * sin(v * 99 + 3 * cos(a)) },
    )
    const site = ell(p, tissue(gold, { glow: 0.41 }), [0, 0.04, 0.239], 0.164)
    light(site, gold, 7)
    return { p, d, site }
  })
  const rope = instances(g, rod, 72)
  const gauge = group(g)
  const spanLine = bar(gauge, '#a1f5ec', [0, -1, 0], [1, 0, 0], 0.027)
  const boundaries = [-1, 1].map((d) =>
    bar(gauge, '#affaf0', [d * 0.52, -0.24, 0.52], [d * 0.52, 0.24, 0.52], 0.033),
  )
  return (t, { settings }) => {
    const gap = 0.223 + 0.324 * ease(t, 9.7, 17.3)
    rope.count = 0
    twins.forEach(({ p, d }, i) => {
      p.position.x = d * gap
      boundaries[i].position.x = d * gap
      for (let j = 0; j < 22; j++) {
        const y = (j / 21 - 0.5) * 4.1
        rope.stick([d * (gap + 0.17), 0.01, 0.07], [d * 4.87, y, 0.08 * sin(j)], 0.016, '#597b93')
      }
    })
    rope.flush()
    rope.visible = settings.anatomy
    gauge.visible = t > 6.1
    placeBar(spanLine, [-gap, 0.04, 0.52], [gap, 0.04, 0.52], 0.022)
    g.rotation.z = -0.19 + 0.19 * ease(t, 0, 8)
    return {
      ...shot(t, [
        [0, [0, -0.21, 0], 8.35, 0.27, 0.16],
        [9, [0, -0.11, 0.32], 6.24, -0.21, 0.13],
        [17, [0, 0.04, 0.31], 3.55, 0.04, 0.08],
        [25, [0, 0.04, 0.25], 5.73, -0.21, 0.18],
        [30, [0, -0.07, 0], 8.6, 0.23, 0.09],
      ]),
      marks: { pair: twins[1].p, sites: twins[0].site },
      strip: 'Different samples · spacing exaggerated',
      tint: '#2e2349',
    }
  }
}

// Keep the measure, its model output and the observed task distinct.
export function instruments(root) {
  const face = group(root, -3.13, 0.21, 0)
  const estimate = group(root, 0, 0.21, 0)
  const task = group(root, 3.15, 0.21, 0)
  const groups = [face, estimate, task]
  ring(face, '#5599b8', V(), 1.18, 0.042)
  for (let i = 0; i < 16; i++) {
    const p = V(cos((i * PI) / 8), sin((i * PI) / 8), 0)
    bar(face, '#8eebff', p.clone().multiplyScalar(0.89), p, 0.051)
  }
  const hand = bar(face, sky, V(), [0, 0.96, 0], 0.058)
  const rows = Array.from({ length: 25 }, (_, i) => {
    const x = i % 5,
      y = Math.floor(i / 5)
    const c = ell(estimate, '#946344', [(x - 2) * 0.38, (y - 2) * 0.41, 0], 0.132)
    return c
  })
  const needle = mesh(estimate, cube, tissue(gold, { glow: 0.35 }), [0, -1.28, 0.12])
  const off = rows[0].material
  const divisions = Array.from({ length: 4 }, (_, i) =>
    ell(task, tissue('#64ae91', { opacity: 0.84, rim: 0.61, soft: true }), V(), 0.6),
  )
  caption(face, 'Time', [0, -1.91, 0.06], 0.64)
  caption(estimate, 'Estimate', [0, -1.91, 0.06], 0.64)
  caption(task, 'Function', [0, -1.91, 0.06], 0.64)
  return (t, { experiment, variant, settings }) => {
    const active = experiment ? variant : t < 9 ? 0 : t < 29 || t >= 47 ? 1 : 2
    const weights = experiment
      ? groups.map((_, i) => Number(i === active))
      : [
          1 - ease(t, 8.2, 9.8),
          span(t, 8.2, 9.8, 28.14, 30.02) + ease(t, 46.2, 47.8),
          span(t, 28.14, 30.02, 46.2, 47.8),
        ]
    groups.forEach((g, i) => {
      g.visible = settings.anatomy || i === active
      g.scale.setScalar(0.63 + 0.37 * weights[i])
      g.position.z = mix(-0.48, 0.64, weights[i])
    })
    placeBar(hand, V(), [sin(t * 0.53) * 0.95, cos(t * 0.53) * 0.95, 0], 0.063)
    rows.forEach((p, i) => (p.material = sin(i * 1.73 + t * 0.42) > 0.12 ? needle.material : off))
    needle.scale.set(1.15 + 0.31 * sin(t * 0.53), 0.086, 0.09)
    const s = ease(loop(t / 8), 0.15, 0.76)
    divisions.forEach((o, i) => {
      o.position.set(i % 2 ? 0.6 : -0.6, (i & 2 ? 1 : -1) * s * 0.54, 0)
      appear(o, i < 2 ? 1 : s, 0.65 - 0.13 * s)
    })
    const pose = shot(t, [
      [0, [-1.33, 0, 0], 10.41, 0.08, 0.11],
      [13, [-0.19, 0, 0], 10.48, -0.19, 0.13],
      [23, [0, 0, 0], 10.38, 0.07, 0.07],
      [34, [1.09, 0, 0.01], 11.81, -0.09, 0.13],
      [46, [0, 0, 0], 12.36, 0.08, 0.19],
      [54, [0, 0, 0], 9.83, 0.04, 0.11],
    ])
    if (experiment) pose.target.x = 0.21 * groups[active].position.x
    return {
      ...pose,
      marks: { calendar: face, marks: estimate, estimate: needle, function: task },
      strip: 'Three questions · independent examples',
      tint: '#142f46',
    }
  }
}
