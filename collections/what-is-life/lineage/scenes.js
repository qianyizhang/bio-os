import {
  T,
  V,
  clamp,
  mesh,
  cube,
  ell,
  group,
  bar,
  instances,
  rod,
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
  tau,
  loop,
  span,
  appear,
  gold,
  mint,
  violet,
  placeBar,
} from '../../../journeys/source/metabolism/art.js'
import { sweep } from '../art/body.js'
import { opening } from './elephant.js'
import { eggScene, beginning, spindle, building } from './first.js'
import { strand } from '../art/strand.js'
import { oocyte } from '../art/embryo.js'

export function futures(root) {
  const g = group(root)
  const cue = group(g)
  // An adjacent fold delivers the signal. Its contour stays open.
  sweep(cue, tissue('#8775bc', { texture: 3, soft: true }), [
    [3.44, -0.3, -0.35, 0.01],
    [3.25, 0.42, 0.1, 0.34],
    [3.06, 1.39, 0.34, 0.4],
    [3.18, 2.17, 0.06, 0.43],
    [3.76, 2.72, -0.47, 0.02],
  ])
  const population = Array.from({ length: 56 }, (_, i) => {
    const x = i % 8,
      y = Math.floor(i / 8)
    const p = V(
      (x - 3.5) * 0.719 + 0.13 * sin(y * 2.3),
      (y - 3) * 0.65 - 0.022 * (x - 3.5) ** 2,
      0.27 * cos(x * 1.08 + y * 0.48),
    )
    const c = group(g, ...p.toArray())
    const skin = mesh(c, cube, tissue('#a372bc', { soft: true, rim: 0.18, texture: 3 }))
    skin.scale.set(0.77, 0.72, 0.69)
    skin.rotation.z = -0.052 * (x - 3.5)
    const n = ell(c, tissue('#ac80b1', { rim: 0.12 }), [0, 0, 0.31], 0.17, 0.1, 0.055)
    n.rotation.z = 0.58 * sin(x + 3 * y)
    const selected = x >= 6 && y >= 5
    const v = selected
      ? V(1.39 + (x - 6) * 0.91, 1.12 + (y - 5) * 0.91, 0.14)
      : V(p.x * 0.84 - 1.34, p.y * 0.84 - 0.31, p.z)
    return { c, n, skin, selected, p, v }
  })
  const signals = instances(root, bead, 56, tissue('#ffcb5a', { glow: 0.53 }))
  return (t, { settings }) => {
    const signal = span(t, 7.11, 11.41, 19, 23)
    const choose = ease(t, 17.89, 23.61),
      move = ease(t, 24, 32)
    cue.visible = settings.anatomy && t < 27
    appear(cue, settings.anatomy ? 1 - ease(t, 22, 27) : 0)
    cue.position.set(1.31 * (1 - signal), 0, 0)
    const groupColor = new T.Color('#ab7ac4')
    const amber = new T.Color('#ef9944'),
      cyan = new T.Color('#478eab')
    for (const { c, n, skin, selected, p, v } of population) {
      c.position.copy(p).lerp(v, move)
      c.position.z += 0.045 * sin(t * 0.39 + p.x)
      c.scale.setScalar(selected ? 1 + 0.16 * move : 1 - 0.18 * move)
      skin.material.color.copy(groupColor).lerp(selected ? amber : cyan, choose)
      n.visible = selected && choose > 0
      n.scale.z = 0.055 * choose
      n.material.color
        .set('#ad82b8')
        .lerp(selected ? new T.Color('#ffbd52') : new T.Color('#3e778b'), choose)
    }
    signals.count = 0
    for (let k = 0; k < 56; k++) {
      const u = loop(0.46 * t + k * 0.391)
      signals.addAt(
        [3.02 - 1.66 * u, 1.41 + 0.7 * sin(k * 0.72), 0.29 + 0.4 * cos(k * 1.66)],
        gold,
        0.055 * signal * span(u, 0, 0.16, 0.75, 1),
      )
    }
    signals.flush()
    g.rotation.y = 0.29 * span(t, 26, 33, 46, 56)
    return {
      ...shot(t, [
        [0, [0, 0, 0], 10.11, 0.24, 0.32],
        [14, [1.89, 1, 0], 6.29, -0.17, 0.14],
        [22, [1.97, 1.2, 0.16], 4.81, 0.14, 0.12],
        [33, [-0.6, 0, 0], 10.16, -0.19, 0.16],
        [45, [-0.43, 0.18, 0], 10.72, 0.16, 0.04],
        [57, [1.69, 1.33, 0], 5.37, 0.21, 0.16],
      ]),
      marks: {
        epiblast: population[t < 7 ? 28 : 46].c,
        germ: population[46].c,
        soma: population[20].c,
      },
      strip: 'Mouse epiblast · positions illustrative',
      tint: '#231f3b',
    }
  }
}

export function forgetting(root) {
  const dna = strand(root, 32, 0.252)
  dna.update()
  const marks = [2, 4, 6, 7, 11, 14, 16, 19, 21, 23, 27, 29].map((number, i) => {
    const x = -dna.half + number * 0.252,
      pt = dna.path(1, x)
    const g = group(dna.g)
    const p = pt.clone().multiply(V(1, 1.57, 1.57))
    bar(g, '#c9ad67', pt, p, 0.04)
    ell(g, tissue('#ffba4f', { glow: 0.31 }), p, 0.162)
    const circle = ring(dna.g, '#c98cff', p, 0.32, 0.045)
    circle.visible = i === 6
    g.position.copy(pt)
    for (const element of g.children) element.position.sub(pt)
    return { g, i, p, pt, circle }
  })
  return (t, { experiment, variant, settings }) => {
    const stage = experiment ? (variant ? 50 : 27) : t
    dna.g.rotation.set(-1.21 + 0.41 * sin(0.21 * t), -0.29 + 0.33 * sin(0.1 * t), 0.26)
    for (const { i, g, pt, circle } of marks) {
      const begin = i === 6 ? 42.22 : i === 8 ? 100 : i % 2 ? 24 + i * 0.36 : 31 + i * 0.77
      const loss = ease(stage, begin, begin + 3.39)
      g.position.copy(pt).add(V(0, 0.61 * loss, 0.18 * loss))
      appear(g, ease(stage, 4 + i * 0.41, 6 + i * 0.41) * (1 - loss ** 4))
      circle.visible = i === 6 && stage >= 17 && settings.anatomy
      if (circle.visible) circle.quaternion.copy(dna.g.quaternion).invert()
    }
    return {
      ...shot(t, [
        [0, [0, 0, 0], 10.38, -0.21, 0.18],
        [12, [-0.53, 0, 0], 8.56, 0.11, 0.14],
        [21, [0.12, 0, 0.33], 4.17, 0.07, 0.14],
        [29, [0.21, 0.14, 0.18], 6.37, 0.17, 0.16],
        [36, [0.17, 0, 0], 9.67, 0.29, 0.11],
        [44, [0.19, 0.11, 0.13], 5.38, 0.13, 0.09],
        [56, [1.07, 0, 0], 7.13, -0.18, 0.14],
        [63, [0.18, 0, 0], 10.39, 0.14, 0.11],
      ]),
      marks: {
        methyl: world(dna.g, marks[stage < 39 ? 4 : 8].p),
        dna: dna.g,
        imprint: world(dna.g, marks[6].p),
      },
      strip:
        stage < 20
          ? 'Selected sites · schematic'
          : stage < 31
            ? 'Early embryo · protected imprint'
            : 'Developing germline · different timing',
      tint: '#1e314c',
    }
  }
}

export function survival(root) {
  const body = oocyte(root)
  body.maternal.visible = false
  body.pronuclei.forEach((o) => (o.visible = true))
  return (t, { settings }) => {
    body.zona.visible = body.cortex.visible = settings.anatomy
    body.g.rotation.y = 0.24 * sin(0.13 * t)
    const pose = shot(t, [
      [0, [0, 0, 0], 9.87, -0.19, 0.16],
      [11, [0, 0, 0], 6.11, 0.14, 0.12],
      [19, [0.29, -0.21, 0.58], 6.02, 0.09, 0.15],
      [26, [1.22, -0.88, 1.27], 1.79, 0.06, 0.14],
      [32, [1.26, -0.9, 1.29], 1.52, -0.11, 0.04],
      [40, [0.14, -0.54, 1.23], 4.98, -0.08, 0.16],
      [48, [0, 0, 0], 8.16, 0.16, 0.21],
      [55, [0, 0, 0], 10.04, 0.21, 0.12],
    ])
    pose.target.lerp(world(body.chosen), span(t, 16, 26, 32, 40))
    return {
      ...pose,
      marks: {
        egg: body.g,
        pronuclei: body.pronuclei[0],
        cytoplasm: body.thread,
        mito: body.chosen,
      },
      strip: 'Mitochondrion enlarged · mouse zygote',
      tint: '#432739',
    }
  }
}

export function ancestry(root) {
  const tree = group(root),
    nodes = [],
    lines = []
  const depth = 5
  const traceIndex = [0, 0, 1, 2, 4, 9]
  for (let level = 0; level <= depth; level++) {
    const row = []
    for (let j = 0; j < 2 ** level; j++) {
      const x = 8.88 * ((j + 0.5) / 2 ** level - 0.5)
      const p = V(x, (level - 2.5) * 1.18, -0.23 * level)
      const special = traceIndex[level] === j
      const ball = ell(
        tree,
        tissue(special ? '#52dbb6' : '#526f9d', {
          rim: special ? 0.73 : 0.29,
          glow: special ? 0.23 : 0.016,
        }),
        p,
        0.31,
      )
      if (special) light(ball, mint, 5, V(), 0.42)
      if (level) {
        const start = nodes[level - 1][Math.floor(j / 2)].position
        lines.push({
          o: bar(tree, special ? mint : '#405784', start, p, 0.025),
          p,
          start,
          level,
          special,
        })
      }
      row.push(ball)
    }
    nodes.push(row)
  }
  const tracer = ell(tree, tissue('#84fbe1', { glow: 1 }), V(), 0.139)
  light(tracer, mint, 10)
  return (t) => {
    const s = clamp((t - 6.69) / 4.18, 0, 4.999)
    nodes.forEach((array, level) =>
      array.forEach((n) => appear(n, ease(s, level - 0.79, level), 0.33 - 0.046 * level)),
    )
    for (const { o, p, start, level, special } of lines) {
      const u = ease(s, level - 1, level)
      o.visible = u > 0
      if (o.visible) placeBar(o, start, start.clone().lerp(p, u), special ? 0.036 : 0.019)
    }
    const i = Math.floor(s)
    tracer.position
      .copy(nodes[i][traceIndex[i]].position)
      .lerp(nodes[i + 1][traceIndex[i + 1]].position, ease(s, i, i + 1))
    tree.rotation.y = 0.33 * sin(t * 0.19)
    return {
      ...shot(t, [
        [0, [0, -2.86, 0], 3.51, -0.18, 0.16],
        [10, [0, -2.04, 0], 7.82, 0.11, 0.14],
        [18, [0, -1.02, 0], 11.61, 0.26, 0.09],
        [29, [0, 0.11, 0], 13.69, -0.22, 0.2],
      ]),
      marks: { path: tracer },
      strip: 'Looking back · selected parental branches',
      tint: '#182c46',
    }
  }
}
export function roots(root) {
  const g = group(root)
  const rng = seed(1834)
  const nodes = instances(g, bead, 2600)
  const lines = instances(g, rod, 2600)
  let center
  function grow(start, d, a, chosen) {
    nodes.addAt(start, chosen ? mint : '#488bb1', chosen ? 0.136 : 0.077)
    if (d === 0) return
    const p = start.clone().add(V(0.99 * sin(a), 1.03 + 0.24 * rng(), 0.95 * sin(1.7 * a + 0.26)))
    if (chosen) center = p
    lines.stick(start, p, chosen ? 0.065 : 0.029, chosen ? '#6cdcb9' : '#39789c')
    grow(p, d - 1, 0.88 * a + 0.82 * rng() - 0.41, chosen)
    grow(p, d - 1, a + (rng() > 0.5 ? 1 : -1) * (0.46 + 0.59 * rng()), false)
  }
  grow(V(0, -4.9, 0), 9, 0, true)
  nodes.flush()
  lines.flush()
  const base = ell(g, tissue('#b28ce9', { glow: 0.54 }), [0, -4.9, 0], 0.196)
  light(base, violet, 9)
  const eye = ell(g, tissue(mint, { glow: 0.31 }), center, 0.152)
  light(eye, mint, 8)
  return (t) => {
    g.rotation.y = -0.24 + 0.075 * t
    const pose = shot(t, [
      [0, [0, 0.3, 0], 14.72, -0.34, 0.14],
      [9, [0, -1.14, 0.14], 15.94, 0.1, 0.13],
      [17, [0, -0.49, 0], 17.1, 0.06, 0.18],
      [27, [0, 0.46, 0], 18.49, 0.09, 0.08],
    ])
    pose.target.lerp(world(eye), ease(t, 18, 27) * 0.27)
    return {
      ...pose,
      marks: { root: base, path: eye },
      strip: 'Common descent · no dates or named ancestors',
      tint: '#231c3c',
    }
  }
}
export const builders = {
  elephant: opening,
  egg: eggScene,
  beginning,
  spindle,
  building,
  futures,
  forgetting,
  survival,
  ancestry,
  roots,
}
