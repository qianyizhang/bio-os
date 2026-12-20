import {
  V,
  ell,
  group,
  bar,
  instances,
  rod,
  tissue,
  ring,
  light,
  world,
  shot,
  seed,
  ease,
  mix,
  sin,
  cos,
  PI,
  span,
  appear,
  mint,
} from '../../../journeys/source/metabolism/art.js'
import { oocyte, cleavage, embryo } from '../art/embryo.js'
import { sweep } from '../art/body.js'

export function eggScene(root) {
  const body = oocyte(root)
  return (t, { experiment, variant, settings }) => {
    const visible = !experiment || variant === 1
    body.cortex.visible = body.zona.visible = visible && settings.anatomy
    body.machinery.visible = visible
    body.g.rotation.y = -0.19 + 0.32 * sin(t * 0.12)
    const pose = shot(t, [
      [0, [0, 0, 0], 9.61, -0.14, 0.11],
      [9, [-0.24, 0.36, 0], 7.37, 0.08, 0.15],
      [15, [-1.2, 1.15, 0.46], 3.49, 0.12, 0.21],
      [22, [-0.12, -0.06, 0.41], 8.13, -0.21, 0.04],
      [34, [-0.29, -0.26, 1.26], 4.41, -0.18, 0.07],
      [45, [0, 0.09, 0], 8.78, 0.11, 0.14],
      [58, [0, 0, 0], 10.3, 0.24, 0.17],
    ])
    if (experiment) {
      pose.target.copy(world(body.maternal)).multiplyScalar(0.42)
    }
    return {
      ...pose,
      marks: {
        egg: world(body.g, [1.28, 0.31, 2.21]),
        cytoplasm: body.thread,
        chromosomes: body.maternal,
      },
      strip: 'Mouse egg · before fertilization',
      tint: '#402539',
    }
  }
}
function spermCell(root) {
  const g = group(root)
  sweep(g, tissue('#7fa6ec', { texture: 7, rim: 0.75 }), [
    [-0.42, 0.29, 0, 0.004],
    [-0.43, 0.16, 0, 0.039],
    [-0.35, 0.036, 0, 0.087],
    [-0.14, 0, 0, 0.144, 0.095],
    [0.018, 0.028, 0, 0.126, 0.083],
    [0.15, 0.066, 0, 0.053],
  ])
  const body = bar(g, '#82d2ce', [0.076, 0.063, 0], [0.54, 0.058, 0], 0.046)
  const tail = instances(g, rod, 76)
  function pose(t) {
    let p = V(0.54, 0.058, 0)
    tail.count = 0
    for (let i = 1; i <= 76; i++) {
      const u = i / 76
      const a = (0.14 + u) * sin(10 * u - t * 3.69)
      const q = p.clone().add(V(cos(a), sin(a), 0.11 * cos(a + u * 5)).multiplyScalar(0.053))
      tail.stick(p, q, 0.036 - 0.023 * u, '#95c7ed')
      p = q
    }
    tail.flush()
  }
  return { g, body, pose }
}
export function beginning(root) {
  const z = oocyte(root),
    s = spermCell(root)
  const bubble = ell(root, '#ddb387', [-1.97, 1.82, 0.15], 0.239)
  const [m, p] = z.pronuclei
  const wave = ring(
    root,
    tissue('#fcdf9f', { glow: 0.42, opacity: 0.56 }),
    [2.54, 0.11, 0.27],
    1,
    0.025,
  )
  wave.rotation.y = 1.21
  return (t, { settings }) => {
    const contact = ease(t, 1, 9.1),
      activate = ease(t, 11, 16),
      come = ease(t, 18, 27.91)
    s.g.position.set(
      mix(5.31, 2.81, contact) - 0.41 * activate,
      0.19 + 0.19 * sin(t * 0.88) * (1 - contact),
      0.23,
    )
    s.g.rotation.z = 0.062 * sin(t * 1.03) * (1 - contact)
    s.pose(t)
    appear(s.g, 1 - activate)
    appear(wave, span(t, 8.52, 10.7, 11, 14.09), 1.18)
    z.zona.visible = settings.anatomy
    z.zona.material.opacity = 0.23 * (1 - ease(t, 2, 5))
    z.cortex.visible = settings.anatomy
    appear(z.maternal, 1 - activate)
    appear(bubble, activate, 0.23)
    m.position.set(mix(-1.19, -0.76, come), mix(1.21, 0.09, come), 0.37)
    p.position.set(mix(1.99, 0.76, come), mix(0.26, -0.09, come), 0.37)
    for (const n of z.pronuclei) appear(n, ease(t, 13.62, 19.16))
    return {
      ...shot(t, [
        [0, [3.19, 0.14, 0], 10.34, 0.03, 0.19],
        [6, [3.26, 0.17, 0], 5.93, 0.14, 0.06],
        [10, [2.57, 0.11, 0], 4.81, 0.13, 0.08],
        [15, [0.02, 0.01, 0], 8.85, 0.01, 0.14],
        [22, [0.04, 0.16, 0], 7.37, -0.13, 0.19],
        [29, [0, 0, 0], 6.38, 0.24, 0.17],
      ]),
      marks: { sperm: s.g, egg: world(z.g, [mix(2.53, 0.46, activate), 0.33, 1]), pronuclei: m },
      strip: t < 10 ? 'Mouse sperm and egg · coat opened' : 'One-cell embryo · mouse',
      tint: '#3d2739',
    }
  }
}

export function spindle(root) {
  const body = cleavage(root)
  const units = [-1, 1].map((d, i) => {
    const g = group(root, 0, d * 0.49, 0.17)
    const fiber = instances(g, rod, 158, tissue('#7bd4ac', { glow: 0.16, opacity: 0.48 }))
    const chromosomes = instances(g, rod, 42, tissue('#f8f8ff', { rim: 0.64 }))
    const poles = [-1, 1].map((side) => {
      const o = ell(g, tissue(mint, { glow: 0.33 }), [side * 1.26, 0, 0], 0.13)
      light(o, mint, 7, V(), 0.68)
      return o
    })
    const rng = seed(87)
    const starts = Array.from({ length: 9 }, (_, i) =>
      V(0.065 * (rng() - 0.5), 0.34 * sin(2.4 * i), 0.26 * cos(2.4 * i)),
    )
    return { d, g, chromosomes, fiber, poles, starts, color: i ? '#7bc5ff' : '#c187f9' }
  })
  return (t, { settings }) => {
    const align = ease(t, 1.05, 10.68),
      separate = ease(t, 12.1, 19.42),
      wrap = ease(t, 19.94, 23.07)
    body.pose(ease(t, 17.54, 29.3), wrap, settings.anatomy)
    for (const { d, g, fiber, chromosomes, poles, starts, color } of units) {
      g.rotation.z = d * 0.36 * (1 - align)
      g.rotation.y = d * 0.34 * (1 - align)
      g.position.x = d * 0.33 * (1 - align)
      g.position.y = d * (0.69 - 0.21 * align - 0.174 * wrap)
      g.visible = wrap < 0.999
      fiber.count = chromosomes.count = 0
      for (const [k, side] of [-1, 1].entries()) {
        const pole = poles[k]
        pole.position.x = side * (1.34 + 0.42 * separate)
        appear(pole, 1 - wrap, 0.114)
        for (const origin of starts) {
          const q = origin.clone().add(V(side * (0.052 + 1.17 * separate), 0, 0))
          for (const h of [-1, 1]) {
            chromosomes.stick(
              q,
              q.clone().add(V(-0.096 * side, 0.104 * h, 0)),
              0.052 * (1 - wrap),
              color,
            )
          }
          for (let j = 0; j < 7; j++) {
            const p = (u) =>
              pole.position
                .clone()
                .lerp(q, u)
                .addScaledVector(origin, 0.47 * sin(u * PI))
            fiber.stick(p(j / 7), p((j + 1) / 7), 0.013 * (1 - wrap), '#b9f8cb')
          }
        }
      }
      fiber.flush()
      chromosomes.flush()
    }
    return {
      ...shot(t, [
        [0, [0, 0.02, 0], 6.75, 0.23, 0.19],
        [9, [0, 0, 0], 5.83, -0.15, 0.1],
        [15, [0, 0.1, 0.11], 6.16, 0.12, 0.21],
        [22, [0, 0, 0], 8.35, 0.24, 0.27],
        [34, [0, 0, 0], 9.51, 0.06, 0.17],
      ]),
      marks: { spindles: units[1].g, daughter: body.lobes[1].nucleus },
      strip: 'First cleavage · two aligned spindles',
      tint: '#352638',
    }
  }
}

export function building(root) {
  const cells = embryo(root)
  return (t, { experiment, variant, settings }) => {
    const stage =
      2 +
      2 * ease(t, 1.42, 5.31) +
      4 * ease(t, 6.43, 10.79) +
      8 * ease(t, 25.67, 33.07) +
      13 * ease(t, 36.49, 42.19)
    const open = experiment ? variant : span(t, 46.15, 51.62, 65, 66)
    cells.pose(experiment ? 29 : stage, ease(t, 17, 23), open, settings.anatomy)
    cells.g.rotation.y = 0.36 * sin(t * 0.14)
    cells.g.rotation.z = 0.07 * t * (1 - ease(t, 10, 21)) + 0.11
    const pose = shot(t, [
      [0, [0, 0, 0], 9.42, 0.08, 0.15],
      [10, [0, 0, 0], 8.9, 0.42, 0.18],
      [21, [0.42, 0.31, 0.11], 7.33, -0.04, 0.36],
      [31, [0, 0.01, 0.41], 8.61, 0.01, 0.14],
      [44, [0, 0, 0], 9.42, 0.41, 0.08],
      [55, [-0.24, 0.08, 0], 8.22, 0.08, 0.18],
      [64, [-0.92, 0.02, 0.46], 6.56, -0.17, 0.09],
    ])
    return {
      ...pose,
      marks: {
        daughter: cells.early[1].cell,
        inner: stage < 22 ? cells.early[9].cell : cells.inner,
        outer: stage < 22 ? cells.early[7].cell : world(cells.g, [2.45, 0.27, 0.17]),
      },
      strip:
        t < 21
          ? 'Cleavage · selected stages'
          : t < 37
            ? 'Exposed surface · polarity'
            : open
              ? 'Mouse blastocyst · section'
              : 'Mouse blastocyst · surface',
      tint: '#36263e',
    }
  }
}
