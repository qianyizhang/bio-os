import {
  V,
  group,
  ell,
  bar,
  tube,
  ring,
  bead,
  instances,
  tissue,
  curve,
  shot,
  appear,
  ease,
  mix,
  span,
  sin,
  cos,
  PI,
  gold,
  mint,
  cream,
} from '../../../journeys/source/metabolism/art.js'
import { nucleosome } from '../../../journeys/source/cycle/molecules.js'
import { strand, factor } from '../art/strand.js'

// The fibers occupy a fixed region behind the specimen. Fade this context
// at a grazing view so the camera can continue around the nucleosome without
// looking through an unrelated bundle on the way back.
function neighbors(root) {
  const backdrop = group(root)
  const view = V()
  const tints = ['#29486f', '#462d67'].map((c) => tissue(c, { opacity: 0.89 }))
  for (let j = 0; j < 9; j++) {
    const f = j * 2.81
    const strand = Array.from({ length: 40 }, (_, i) => {
      const x = (i - 19) * 0.57
      return [
        x,
        5.6 * sin(x * 0.52 + f) + 2.9 * cos(1.3 * x + f),
        -3 - j * 0.67 + 0.88 * sin(x * 0.83 + f),
      ]
    })
    tube(backdrop, tints[j % 2], strand, 0.112, 132, 7)
  }
  return {
    backdrop,
    beforeDraw(camera) {
      const facing = -camera.getWorldDirection(view).z
      for (const mat of tints) mat.opacity = 0.89 * ease(facing, 0.13, 0.73)
    },
  }
}

export function expression(root) {
  const dna = strand(root, 57)
  const engine = group(root)
  for (const [i, pos] of [
    [1, [0.28, 0.74, -0.09]],
    [2, [-0.34, -0.6, 0.08]],
    [3, [0.62, -0.02, -0.76]],
  ]) {
    const protein = factor(engine, i === 1 ? '#3ecdb5' : i === 2 ? '#239783' : '#6ed9a5', i)
    protein.position.set(...pos)
    protein.scale.setScalar(0.97)
  }
  const thread = instances(root, bead, 180, tissue('#ffbc57', { glow: 0.21 }))
  const pointer = group(root)
  const behind = neighbors(root)
  const site = ring(root, tissue('#8aeaf6', { glow: 0.31 }), [-1.86, 0, 0], 0.7, 0.026)
  site.rotation.y = PI * 0.5
  return (t, { experiment, variant, settings }) => {
    const x = mix(-3.51, 3.73, ease(t, 12, 30)),
      engaged = span(t, 5, 12, 28, 33)
    const release = experiment ? 1 : ease(t, 28, 35)
    engine.position.set(x, 1.88 * (1 - engaged), -0.03)
    engine.rotation.x = 0.11 * sin(x * 4)
    appear(engine, experiment ? 0 : span(t, 5, 10, 30, 34))
    dna.update(x, engaged)
    behind.backdrop.visible = settings.anatomy
    thread.count = 0
    const size = ease(t, 11, 29)
    const part = experiment && variant === 0 ? 0 : size
    const anchor = V(x, 0, 0)
    for (let i = 0; i < 180 * part; i++) {
      const u = i / 180,
        a = 4 * PI * u
      const p = V(
        x - 6.18 * u - 0.48 * release,
        -0.22 +
          0.84 * release +
          0.7 * ease(u, 0, 0.1) +
          1.31 * ease(u, 0.02, 0.35) +
          0.43 * sin(a) +
          1.03 * release,
        0.21 + 0.26 * cos(a) + 0.68 * ease(u, 0, 0.3),
      )
      thread.addAt(p, i % 6 === 0 ? '#ffdc8d' : gold, i % 6 === 0 ? 0.113 : 0.063)
      if (i === Math.floor(90 * part)) anchor.copy(p)
    }
    thread.flush()
    pointer.position.copy(anchor)
    site.visible = t < 10
    const view = shot(t, [
      [0, [-0.81, 0, 0], 7.14, 0.08, 0.28],
      [7, [-2.29, 0, 0], 4.3, -0.33, 0.18],
      [12, [-3.05, 0.18, 0], 4.7, 0.25, 0.04],
      [17, [-2.03, 0.32, 0.02], 4.31, 0.12, 0.21],
      [24, [0.38, 0.8, 0.21], 5.68, -0.13, 0.04],
      [29, [0.6, 0.77, 0.13], 8.64, -0.13, 0.04],
      [34, [0, 1.41, 0.37], 10.2, 0.02, 0.11],
      [45, [0, 1.41, 0.37], 9.85, 0.13, 0.18],
      [54, [-0.19, 0, 0], 5.44, 0.2, 0.13],
    ])
    return {
      ...view,
      tint: '#25224d',
      marks: { message: pointer, gene: dna.path(1, -1.86), enzyme: engine },
      ...behind,
      strip: experiment
        ? ''
        : t < 10
          ? 'DNA · local fragment'
          : t < 31
            ? 'Template DNA → RNA'
            : 'One gene · two kinds of evidence',
    }
  }
}

export function feedback(root) {
  const behind = neighbors(root)
  const tracks = [1, -1].map((sign, i) => {
    const line = strand(root, 30)
    line.g.position.y = sign * 1.29
    const marker = ring(line.g, i ? gold : mint, [-1.84 * sign, 0, 0], 0.65, 0.064)
    marker.rotation.y = Math.PI / 2
    const protein = factor(root, i ? mint : gold, i + 1)
    const route = curve(
      [sign * 1.4, sign * 2.34, 0.44],
      [sign * 2.85, sign * 1.67, 0.72],
      [sign * 3.16, 0.07, 0.7],
      [sign * 2.6, -sign * 0.74, 0.61],
      [sign * 1.84, -sign * 1.29, 0.73],
    )
    const dots = instances(root, bead, 42)
    for (let k = 0; k < 41; k++) dots.addAt(route.getPointAt(k / 40), i ? mint : gold, 0.031)
    dots.flush()
    return { protein, marker, route, dots, sign }
  })
  return (t, { settings, reduce }) => {
    const active = settings.activity && !reduce ? t : 0
    behind.backdrop.visible = settings.anatomy
    for (const [i, o] of tracks.entries()) {
      const u = ease(t, 9 + i * 9, 16 + i * 9)
      o.dots.count = Math.floor(41 * u)
      o.protein.position.copy(o.route.getPointAt(u))
      o.protein.rotation.set(0.17 * sin(active * 0.3), u * 2, 0.12 * cos(active * 0.6))
      appear(o.protein, ease(t, 6 + i * 9, 9 + i * 9), 0.71)
    }
    return {
      ...shot(t, [
        [0, [0, 0, 0], 10.9, -0.17, 0.22],
        [7, [-0.45, 0.6, 0], 9.3, 0.12, 0.2],
        [11, [1.1, 0.62, 0], 7.84, -0.16, 0.11],
        [16, [1.6, -0.96, 0.38], 6.2, 0.13, 0.22],
        [19, [0, -0.75, 0.23], 8.06, 0.06, 0.16],
        [24, [-1.36, 0.7, 0.38], 6.44, -0.23, 0.07],
        [29, [0, 0, 0], 10.9, 0.07, 0.16],
        [43, [0, 0, 0.18], 10.4, -0.23, -0.08],
        [52, [-1.2, 1.2, 0.26], 6.78, 0.16, 0.07],
      ]),
      ...behind,
      marks: { promoter: tracks[0].marker, hnf1: tracks[0].protein, hnf4: tracks[1].protein },
      strip:
        t < 8
          ? 'Two genes · layout schematic'
          : t < 28
            ? 'HNF1α ↔ HNF4α · promoter occupancy'
            : 'Binding observed · activation untested here',
      tint: '#202649',
    }
  }
}

export function chromatin(root) {
  const spool = nucleosome(root)
  const behind = neighbors(root)
  return (t, { settings }) => {
    behind.backdrop.visible = settings.anatomy
    spool.histones.visible = settings.anatomy
    return {
      ...shot(t, [
        [0, [0, 0, 0], 9.4, -0.16, 0.23],
        [9, [0, 0, 0], 7.1, 0.68, 0.6],
        [19, [0, 0, 0], 8.05, 2.18, 0.28],
        [28, [0, 0.2, 0], 8.36, 3.52, 0.76],
        [37, [0, 0.3, 0], 7.5, 4.3, 0.3],
      ]),
      ...behind,
      marks: { wrap: spool.markers.dna, histones: spool.markers.histone, spool: spool.g },
      tint: '#372457',
      strip: 'Human nucleosome · PDB 2CV5',
    }
  }
}

export function methylation(root) {
  const dna = strand(root, 38)
  const marks = [-1.58, -0.32, 0.98, 2.01].map((x) => {
    const pos = dna.path(1, x)
    const end = pos.clone().lerp(V(x, 1.14, 0.45), 0.85)
    const dot = ell(root, tissue(gold, { glow: 0.18 }), end, 0.141)
    bar(root, cream, pos, end, 0.039)
    return dot
  })
  return (t) => ({
    ...shot(t, [
      [0, [0.22, 0.38, 0.23], 5.8, 0.08, 0.05],
      [7, [0.08, 0.4, 0.14], 4.1, -0.28, 0.2],
      [19, [0.12, 0.3, 0.13], 8.98, 0.31, 0.12],
    ]),
    marks: { methyl: marks[1] },
    tint: '#2b2453',
    strip: 'Methylated positions · schematic',
  })
}

export function daughters(root) {
  const sites = []
  const behind = neighbors(root)
  for (let j = -1; j <= 1; j++) {
    const dna = strand(root, 22)
    const marker = ring(dna.g, gold, [0, 0, 0], 0.65, 0.046)
    marker.rotation.y = PI / 2
    const protein = factor(dna.g, mint, j + 3)
    const offset = group(dna.g, 0, 0.64, 0.39)
    sites.push({ dna, protein, offset, j })
  }
  const peripheral = [-1, 1].map((sign) => factor(root, '#42aa95', sign + 6))
  return (t, { settings, reduce, experiment, variant }) => {
    const u = experiment ? variant : span(t, 11, 21, 36, 48)
    behind.backdrop.visible = settings.anatomy
    const time = settings.activity && !reduce ? t : 0
    for (const { dna, protein, j } of sites) {
      dna.g.position.set(j * 0.56, j * (2.16 - 0.88 * u), -Math.abs(j) * 0.54)
      dna.g.rotation.z = j * u * 0.147
      protein.position.set(2.4 * u * j, 0.46 + j * u * 1.27, 0.49)
      protein.rotation.y = j + sin(time * 0.48) * 0.16
      appear(protein, 1 - 0.97 * ease(Math.abs(j) * u, 0.39, 1), 0.59)
    }
    for (const [i, p] of peripheral.entries()) {
      const sign = i ? 1 : -1
      p.position.set(1.79 * sign + 0.12 * sin(time), 0.29 * sign, 0.59 + 0.09 * cos(time))
      appear(p, span(t, 26, 30, 37, 43), 0.47)
      if (experiment) p.visible = false
    }
    return {
      ...shot(t, [
        [0, [0, 0, 0.09], 11, 0.24, 0.07],
        [9, [0, 0.28, 0], 9.58, -0.04, 0.12],
        [18, [0, 0, 0], 7.65, -0.13, 0.17],
        [26, [0, 0, 0], 7.8, 0.06, 0.05],
        [32, [0, 0, 0], 7.52, 0.29, 0.18],
        [43, [0, 0, 0], 9.56, 0.14, 0.07],
        [55, [0, 0, 0], 11.19, -0.14, 0.06],
      ]),
      ...behind,
      marks: { fox: sites[1].protein, site: sites[1].offset },
      tint: '#27214e',
      strip: 'Human HUH7 cells · illustrative contacts',
    }
  }
}
