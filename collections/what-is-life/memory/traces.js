import {
  T,
  V,
  mesh,
  ell,
  group,
  bar,
  instances,
  bead,
  tissue,
  grid,
  light,
  world,
  shot,
  seed,
  ease,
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
  violet,
} from '../../../journeys/source/metabolism/art.js'
import { kaiC, dial } from '../clock/actors.js'
import { caption } from '../art/caption.js'
import { hepatocyte } from '../river/cells.js'
import { network } from '../art/neural.js'
import { bilayer } from '../../../journeys/source/metabolism/membrane.js'
import { oocyte } from '../art/embryo.js'
import { strand } from '../art/strand.js'

export function day(root) {
  const k = kaiC(root)
  const time = dial(root, mint)
  time.g.position.set(0, 0, -0.54)
  time.g.scale.setScalar(2.11)
  return (t, { settings }) => {
    k.pose(1, true)
    k.g.rotation.x = 1.41 * ease(t, 3, 18)
    k.g.rotation.y = -0.43 + 0.37 * ease(t, 2, 16)
    time.point(t * 0.38)
    time.g.visible = settings.anatomy
    return {
      ...shot(t, [
        [0, [0, 0, 0], 9.39, -0.19, 0.16],
        [12, [0, 0, 0], 8.51, 0.17, 0.29],
        [21, [0, 0.19, 0], 7.11, 0.13, 0.06],
      ]),
      marks: { kai: k.g, phase: time.tip },
      strip: 'KaiC · an indication of phase',
      tint: '#142d45',
    }
  }
}

// Two equal phosphate counts can carry different timing information.
// The arrows describe the next direction in two reported mixtures.
export function timing(root) {
  const g = group(root)
  const panels = [-1, 1].map((d, i) => {
    const p = group(g, d * 2.17, 0, 0)
    const left = group(p, -0.71, 0, 0),
      right = group(p, 0.71, 0, 0)
    const marks = []
    for (const [j, h] of [left, right].entries()) {
      ell(h, j ? sky : violet, V(), 0.464)
      bar(h, j ? sky : violet, [0, 0, 0], [0, 0.81, 0], 0.12)
      ell(h, j ? sky : violet, [0, 0.81, 0], 0.186)
      const tag = ell(h, tissue(gold, { glow: 0.61 }), [0, 1.26, 0], 0.303)
      light(tag, '#ffc358', 8, V(), 0.49)
      marks.push(tag)
      caption(h, j ? 'T' : 'S', [0, -0.76, 0], 0.47)
    }
    bar(p, '#7894bc', [-0.71, 0, 0], [0.71, 0, 0], 0.147)
    const heading = caption(
      p,
      i ? 'Falling ↓' : 'Rising ↑',
      [0, -1.64, 0.06],
      0.54,
      i ? '#bb95ed' : '#8adad9',
    )
    return { p, marks, heading }
  })
  return (t, { settings, experiment, variant }) => {
    const progress = experiment ? 0 : span(t, 13.18, 18.28, 25, 30)
    for (const [i, { p, marks, heading }] of panels.entries()) {
      const selected = experiment ? i === variant : true
      p.position.x = experiment ? 0 : i ? 2.17 : -2.17
      p.visible = selected
      p.scale.setScalar(experiment ? 1.19 : 1)
      appear(marks[0], i ? 1 - progress : progress, 0.303)
      appear(marks[1], i ? 0 : 1, 0.303)
      heading.visible = settings.anatomy && (experiment || t >= 9.16)
    }
    return {
      ...shot(t, [
        [0, [0, 0.12, 0], 9.26, -0.18, 0.08],
        [9, [0, 0.04, 0], 9.74, 0.08, 0.11],
        [21, [0, 0.14, 0], 8.69, 0.14, 0.21],
        [38, [0, 0.11, 0], 10.23, -0.17, 0.16],
      ]),
      marks: {
        phase: panels[experiment ? variant : 0].p,
        form: panels[experiment ? variant : 1].p,
      },
      strip: 'KaiC · two illustrative starting states',
      tint: '#202547',
    }
  }
}
export function cell(root) {
  const subject = hepatocyte(root)
  const fresh = instances(root, new T.OctahedronGeometry(1), 144, tissue('#74f3c7', { glow: 0.52 }))
  const old = instances(root, bead, 144, tissue('#ffb14b', { glow: 0.61 }))
  const rng = seed(713)
  const sites = Array.from({ length: 140 }, (_, i) => {
    const a = i * 2.4,
      r = 1.01 + 0.79 * rng()
    return {
      p: V(cos(a) * r, sin(a) * r, 0.71 + 0.16 * rng()),
      at: rng() * 1.19,
      size: 0.031 + 0.032 * rng(),
    }
  })
  const focus = group(root)
  return (t, { settings, experiment, variant }) => {
    const u = experiment ? variant : ease(t, 8, 38)
    subject.surroundings.visible = settings.anatomy
    subject.section(1)
    subject.g.rotation.y = 0.21 * sin(0.19 * t)
    old.count = fresh.count = 0
    for (const [i, { p, at, size }] of sites.entries()) {
      const q = world(subject.g, p)
      q.z += 0.05 * sin(i + t * 0.44)
      if (i === 5) focus.position.copy(q)
      const f = ease(u, at - 0.041, at + 0.014)
      if (f < 1) old.addAt(q, '#ffd891', size * (1 - f))
      if (f > 0.5) fresh.addAt(q.add(V(0.028, 0.054, 0)), '#8affe3', size * (f - 0.5) * 2)
    }
    old.flush()
    fresh.flush()
    return {
      ...shot(t, [
        [0, [0, 0, 0], 7.3, 0.31, 0.21],
        [11, [0.17, 0.18, 0.11], 6.64, 0.09, 0.15],
        [24, [0.53, 0.23, 0.33], 5.76, -0.13, 0.11],
        [37, [0.19, 0.08, 0.12], 6.89, 0.21, 0.15],
        [54, [0, 0.12, 0], 7.74, -0.13, 0.21],
        [61, [0, 0, 0], 8.1, 0.18, 0.11],
      ]),
      marks: { cell: subject.core, turnover: focus, read: subject.rough },
      strip: 'Gold · earlier copies     Mint · later copies',
      tint: '#0c383d',
    }
  }
}

export function lifetime(root) {
  const model = network(root)
  return (t, { settings }) => {
    model.pose(t, 0.8, settings.anatomy, settings.activity)
    const pose = shot(t, [
      [0, [0, 0, 0], 12.36, -0.31, 0.24],
      [11, [0.39, 0.26, 0], 9.83, 0.13, 0.18],
      [19, [1, 0.81, 0.13], 3.81, -0.21, 0.17],
      [23, [1, 0.81, 0.13], 1.43, 0.08, 0.19],
    ])
    pose.target.lerp(world(model.edges[2].site), ease(t, 6, 19))
    return {
      ...pose,
      marks: { route: model.edges[2].site },
      strip: 'A network illustration · not a recording',
      tint: '#0d2d47',
    }
  }
}
export function synapse(root) {
  const upper = group(root)
  const surface = (u, v) => {
    const a = u * tau,
      b = v * PI
    return V(3.51 * sin(b) * cos(a), 3.67 + 2.89 * cos(b), 2.8 * sin(a) * sin(b) - 0.41)
  }
  mesh(
    upper,
    grid(62, 42, surface),
    tissue('#538fba', { soft: true, opacity: 0.34, rim: 0.83, texture: 6, side: T.DoubleSide }),
  ).renderOrder = 3
  const post = bilayer(root, {
    wide: 13,
    deep: 4.31,
    y: -1.39,
    half: 0.39,
    z: -1.81,
    profile: (x) => 0.097 * x * x * 0.49,
  })
  const vesicles = []
  for (let i = 0; i < 17; i++) {
    const a = i * 2.4,
      r = 0.47 * Math.sqrt(i)
    const p = V(r * cos(a), 1.22 + 0.068 * i + 0.46 * (i % 2), r * sin(a) - 0.29)
    const o = ell(upper, tissue('#99d4db', { rim: 0.83, opacity: 0.47, soft: true }), p, 0.391)
    o.renderOrder = 2
    vesicles.push(o)
  }
  const paths = instances(root, bead, 62, tissue('#ffe477', { glow: 0.52 }))
  const contacts = Array.from({ length: 13 }, (_, i) => {
    const x = ((i % 7) - 3) * 0.58,
      z = -0.09 - Math.floor(i / 7) * 0.84
    const g = group(root, x, -1.23 + 0.049 * x * x, z)
    const input = group(g),
      next = group(g)
    for (const [j, o] of [input, next].entries()) {
      for (let k = 0; k < 4; k++)
        ell(
          o,
          j ? mint : gold,
          [0.147 * cos((k * PI) / 2), 0, 0.147 * sin((k * PI) / 2)],
          0.117,
          0.442,
          0.119,
        )
    }
    return { g, input, next }
  })
  return (t, { settings }) => {
    upper.visible = post.g.visible = settings.anatomy
    const f = ease(t, 6.87, 22.78)
    for (const [i, { input, next }] of contacts.entries()) {
      const at = loop(i * 0.331) * 1.4
      appear(input, 1 - ease(f, at, at + 0.1))
      appear(next, ease(f, at + 0.1, at + 0.2))
    }
    paths.count = 0
    for (let k = 0; k < 61; k++) {
      const q = loop(t * 0.233 + 0.043 * k)
      if (settings.activity)
        paths.addAt(
          [sin(k * 2.31) * q * 1.87, 0.81 - 1.59 * q, -0.42 + 0.51 * cos(3 * k)],
          gold,
          0.046 * span(q, 0, 0.073, 0.84, 1),
        )
    }
    paths.flush()
    return {
      ...shot(t, [
        [0, [0, 0.26, 0], 8.44, -0.34, 0.18],
        [10, [0, 0.19, 0], 6.27, 0.17, 0.15],
        [20, [0.14, -0.36, 0.06], 5.41, -0.19, 0.08],
        [29, [0, -0.13, 0], 7.93, 0.14, 0.17],
        [40, [0, 0.27, 0], 9.23, 0.33, 0.14],
      ]),
      marks: { synapse: V(0, 0.12, 0), synaptic: contacts[3].g, route: vesicles[0] },
      strip: 'A schematic contact · turnover illustrated',
      tint: '#143149',
    }
  }
}
export function generation(root) {
  const egg = oocyte(root)
  egg.maternal.visible = false
  egg.pronuclei.forEach((n) => (n.visible = true))
  return (t, { settings }) => {
    egg.zona.visible = egg.cortex.visible = settings.anatomy
    egg.g.rotation.y = 0.22 * sin(t * 0.27)
    return {
      ...shot(t, [
        [0, [0, 0, 0], 10.16, -0.32, 0.21],
        [11, [0, 0.02, 0], 7.51, 0.09, 0.16],
        [20, [0, 0, 0.41], 6.29, -0.11, 0.19],
        [26, [0, 0.04, 0.21], 8.19, 0.16, 0.14],
      ]),
      marks: { egg: egg.g, sequence: egg.pronuclei[0], maternal: egg.thread },
      strip: 'Mouse zygote · two pronuclei',
      tint: '#412334',
    }
  }
}
export function reset(root) {
  const dna = strand(root, 28)
  const marks = Array.from({ length: 9 }, (_, i) => {
    const p = dna.path(1, (3 * i - 12) * 0.232)
    const bubble = ell(
      dna.g,
      tissue(gold, { glow: 0.41 }),
      p.clone().multiply(V(1, 1.37, 1.37)),
      0.173,
    )
    return bubble
  })
  return (t) => {
    dna.g.rotation.set(0.23 * t, 0.23 * sin(0.11 * t), 0.13)
    marks.forEach((m, i) => appear(m, i % 5 ? 1 - ease(t, 3 + i, 11 + i) : 1, 0.174))
    return {
      ...shot(t, [
        [0, [0, 0.11, 0], 8.93, -0.19, 0.12],
        [14, [0.21, 0.18, 0.12], 6.6, 0.25, 0.19],
        [24, [0, 0.09, 0], 8.64, -0.19, 0.24],
        [36, [0, 0.18, 0], 9.31, 0.19, 0.13],
      ]),
      marks: { sequence: dna.g, mark: marks[5] },
      strip: 'Mouse germline · a separate stage',
      tint: '#212340',
    }
  }
}
