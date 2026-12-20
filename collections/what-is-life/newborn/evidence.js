import {
  T,
  V,
  mesh,
  ell,
  group,
  bar,
  instances,
  cube,
  bead,
  tissue,
  ring,
  grid,
  light,
  shot,
  seed,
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
  sky,
  coral,
  placeBar,
} from '../../../journeys/source/metabolism/art.js'
import { caption, glyph } from '../art/caption.js'
import { strand, factor } from '../art/strand.js'

// Each panel has its own origin. A gap is intentional: differences in site
// coverage preclude treating the join as a measured trajectory for one sample.
export function clock(root) {
  const g = group(root)
  const stage = group(g, 0, -1.77, 0.08)
  const baseline = bar(stage, sky, [-4.04, 0, 0], [4.04, 0, 0], 0.019)
  const next = mesh(stage, new T.ConeGeometry(0.102, 0.27, 16), sky, [4.03, 0, 0])
  next.rotation.z = -PI / 2
  caption(stage, 'Developmental time', [0, -0.55, 0.03], 0.54, '#9dddeb')
  const now = ell(stage, sky, V(), 0.089)
  light(now, sky, 9)
  const cut = group(g)
  for (let i = 0; i < 12; i++)
    bar(cut, '#527396', [0, i * 0.29 - 1.36, -0.21], [0, i * 0.29 - 1.23, -0.21], 0.014)
  const labels = [
    ['Early', 'Blastocyst', 'E6.5–7.5'],
    ['Later', 'E10.5', 'Birth'],
  ]
  const graph = labels.map(([tag, a, b], i) => {
    const x = i === 0 ? -2.21 : 2.21
    const part = group(g, x, 0.06, 0)
    const arm = bar(part, tissue(gold, { glow: 0.24 }), [-1.34, 1, 0], [1.34, -1, 0], 0.046)
    const tip = mesh(part, new T.ConeGeometry(0.159, 0.36, 20), tissue(gold, { glow: 0.24 }))
    const start = ell(part, tissue(gold, { glow: 0.24 }), V(), 0.103)
    const point = ell(part, tissue(gold, { glow: 0.62 }), V(), 0.074)
    light(point, gold, 12)
    caption(part, tag, [0, 2.18, 0], 0.68, '#ffc371')
    caption(part, a, [-1.22, -1.19, 0], 0.515)
    caption(part, b, [1.28, -1.19, 0], 0.515)
    const examples = instances(part, bead, 70)
    const rng = seed(i + 621)
    for (let k = 0; k < 7; k++)
      for (let j = 0; j < 10; j++) {
        const x = j * 0.223 - 1.08,
          y = k * 0.218 - 0.55
        examples.addAt([x, y, 0.03], rng() < 0.5 ? '#b07a38' : '#466f9e', 0.077)
      }
    examples.flush()
    return { part, arm, tip, point, start, examples }
  })
  return (t, { experiment, variant, settings }) => {
    const time = experiment && variant === 0
    const first = experiment ? 1 : ease(t, 9, 18),
      second = experiment ? 1 : ease(t, 30, 39)
    now.position.x = experiment ? 2.98 : mix(-4.02, 4.04, ease(t, 1, 49))
    cut.visible = settings.anatomy
    baseline.visible = settings.anatomy
    graph.forEach(({ part, arm, tip, point, start, examples }, i) => {
      const f = i ? second : first
      part.rotation.y = 0.061 * sin(t * 0.28 + 1.14 * i)
      const sign = time || i ? 1 : -1
      const a = V(-1.21, 0.44 - 0.91 * sign, 0.11),
        b = V(1.27, 0.44 + 0.91 * sign, 0.11)
      const end = a.clone().lerp(b, f)
      arm.visible = tip.visible = point.visible = start.visible = f > 0.01
      examples.visible = f < 0.56
      examples.scale.setScalar(1 - ease(f, 0, 0.55))
      placeBar(arm, a, end, 0.048)
      start.position.copy(a)
      tip.position.copy(end)
      tip.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())
      tip.scale.setScalar(ease(f, 0, 0.18))
      point.position.copy(a).lerp(end, loop(t * 0.27))
      for (const o of [arm, tip, start, point]) {
        o.material.color.set(time ? sky : gold)
      }
    })
    return {
      ...shot(t, [
        [0, [0, 0, 0], 11.61, 0.12, 0.08],
        [10, [-0.74, 0.03, 0], 10.52, -0.11, 0.1],
        [18, [-1.62, 0.14, 0], 8.7, -0.07, 0.11],
        [27, [-1.56, 0.13, 0], 9.51, 0.04, 0.08],
        [34, [1.54, 0.09, 0], 9.34, 0.14, 0.07],
        [43, [0, 0, 0], 11.96, -0.01, 0.01],
        [66, [0, 0, 0], 11.34, 0.06, 0.07],
      ]),
      marks: { stage, early: graph[0].arm, late: graph[1].arm, estimate: graph[0].tip },
      strip: time ? 'Time · both series advance' : 'Clock estimates · directions only',
      tint: '#122e49',
    }
  }
}

export function repair(root) {
  const lysosome = group(root, 2.23, 0, 0)
  const skin = ell(
    lysosome,
    tissue('#b3495c', { opacity: 0.39, rim: 0.81, texture: 3, soft: true }),
    V(),
    1.47,
  )
  skin.renderOrder = 5
  const enzymes = instances(lysosome, bead, 91)
  const rng = seed(593)
  for (let i = 0; i < 91; i++) {
    const h = rng() * 2 - 1,
      r = Math.sqrt(1 - h * h),
      a = i * 2.399
    enzymes.addAt(
      V(r * cos(a), h, r * sin(a)).multiplyScalar(0.82 + 0.42 * rng()),
      '#e78978',
      0.046 + 0.052 * rng(),
    )
  }
  enzymes.flush()
  const cargo = group(root, -2.44, 0, 0)
  const old = factor(cargo, '#54d1ad', 4)
  const wrap = group(cargo)
  const layers = [1.14, 1.29].map((radius, i) => {
    const layer = mesh(
      wrap,
      grid(42, 29),
      tissue(i ? '#4f9bc2' : '#377da0', {
        side: T.DoubleSide,
        opacity: 0.26,
        soft: true,
        rim: 0.74,
        texture: 2,
      }),
    )
    layer.renderOrder = i + 2
    return { radius, layer }
  })
  const pieces = instances(cargo, bead, 28)
  const parts = Array.from({ length: 28 }, () =>
    V(rng() - 0.5, rng() - 0.5, rng() - 0.5)
      .normalize()
      .multiplyScalar(0.41 + 0.73 * rng()),
  )
  return (t, { settings }) => {
    const cover = ease(t, 1, 8.94),
      join = ease(t, 9.7, 16.09),
      split = ease(t, 14.38, 19.42),
      recycle = ease(t, 19, 27.97)
    old.rotation.set(t * 0.21, t * 0.29, 0)
    cargo.position.x = mix(-2.42, 0.11, join)
    lysosome.position.x = mix(2.27, 0.19, join)
    appear(old, 1 - split)
    wrap.visible = settings.anatomy && split < 1
    for (const { layer, radius } of layers) {
      layer.material.opacity = 0.21 * (1 - split)
      layer.geometry.reshape((u, v) => {
        const a = u * tau,
          b = v * PI * (0.12 + 0.88 * cover)
        return V(-cos(b), sin(b) * cos(a), sin(b) * sin(a)).multiplyScalar(radius)
      })
    }
    enzymes.rotation.x = 0.21 * t
    pieces.count = 0
    for (const p of parts)
      pieces.addAt(p.clone().multiplyScalar(0.89 + recycle * 3.27), '#75e0c1', 0.112 * split)
    pieces.flush()
    return {
      ...shot(t, [
        [0, [-1.21, 0, 0], 8.35, -0.18, 0.12],
        [9, [0, -0.16, 0], 10.4, 0.26, 0.21],
        [15, [0.13, 0, 0], 6.23, -0.14, 0.11],
        [20, [0, 0.12, 0], 5.69, -0.27, 0.14],
        [30, [0, 0, 0], 11.32, 0.14, 0.13],
      ]),
      marks: { cargo, lysosome },
      strip: 'Autophagy · membrane traffic simplified',
      tint: '#252540',
    }
  }
}
export function mend(root) {
  const g = group(root)
  const strands = [-1, 1].map((d) => {
    const m = strand(g, 14)
    m.g.rotation.x = (d * PI * 14) / 10.5
    return { m, d }
  })
  const restored = strand(g, 28)
  const agents = [-1, 1].map((d, i) => {
    const o = factor(g, i ? '#4ebd9e' : '#71c295', i + 1)
    return { o, d }
  })
  const marker = ring(g, tissue(coral, { glow: 0.32 }), V(), 1.22, 0.034)
  return (t, { settings }) => {
    const join = ease(t, 9, 17.7)
    restored.g.visible = join === 1
    for (const { m, d } of strands) {
      m.g.visible = join < 1
      m.g.position.set(
        d * (1.624 + 0.75 * (1 - join)),
        0.54 * d * (1 - join),
        0.14 * d * (1 - join),
      )
    }
    for (const { d, o } of agents) {
      const u = span(t, 3.26, 9, 19.87, 26.2)
      o.position.set(1.49 * d * (1 - u), d * (2.38 - 1.69 * u), 0.13)
      o.rotation.y = d * 0.31 * t
      appear(o, u, 0.98)
    }
    marker.visible = settings.anatomy && t < 12
    g.rotation.set(0.14 * t, -0.22 + 0.41 * sin(0.13 * t), 0.24)
    return {
      ...shot(t, [
        [0, [0, 0, 0], 10.66, -0.24, 0.14],
        [11, [0, 0, 0], 8.44, 0.08, 0.11],
        [18, [0, 0, 0], 6.97, 0.27, 0.19],
        [30, [0, 0, 0], 10.25, -0.16, 0.12],
      ]),
      marks: { dna: strands[1].m.g, repair: V() },
      strip: 'Paternal DNA · possible repair',
      tint: '#132f44',
    }
  }
}

export function partial(root) {
  const g = group(root)
  const tags = group(g)
  const locator = ring(g, tissue(coral, { glow: 0.32 }), [0.66, -1.55, 0.17], 0.52, 0.044)
  const rows = ['Parent 1', 'Parent 2', 'Child']
  const tiles = rows.map((label, i) => {
    const y = (1 - i) * 1.55
    const line = group(g, 0, y, 0)
    caption(tags, label, [-3.51, y, 0], 0.412, i === 2 ? '#91f1be' : '#83cbf6')
    bar(line, i === 2 ? '#479e85' : '#41679c', [-2.72, 0, -0.11], [4.05, 0, -0.11], 0.059)
    const letters = i === 2 ? 'CGATGCCAG' : 'CGATACCAG'
    const units = Array.from(letters, (char, k) => {
      const marked = k === 4
      const block = mesh(
        line,
        cube,
        marked ? (i === 2 ? coral : gold) : i === 2 ? '#60c5a2' : '#60b6e1',
        [(k - 4) * 0.741 + 0.66, 0, 0],
      )
      block.scale.set(0.609, 0.821, 0.25)
      mesh(block, new T.PlaneGeometry(1.14, 0.93), glyph(char), [0, 0, 0.52])
      return block
    })
    return units
  })
  const read = mesh(g, cube, tissue(sky, { opacity: 0.29, rim: 0.4 }), [0, 0, 0.225])
  read.renderOrder = 1
  read.scale.set(0.73, 4.37, 0.091)
  return (t, { settings }) => {
    const u = ease(t, 0, 6)
    read.position.x = mix(-2.33, 0.66, u)
    read.visible = t < 8 && settings.activity
    tags.visible = settings.anatomy
    locator.scale.setScalar(1 + 0.076 * sin(t * 2.41))
    g.rotation.y = 0.18 * sin(t * 0.14)
    return {
      ...shot(t, [
        [0, [0, 0, 0], 10.96, -0.16, 0.13],
        [9, [0.55, -0.17, 0], 7.85, 0.13, 0.11],
        [18, [0, 0, 0], 10.74, 0.08, 0.04],
        [32, [0, 0.18, 0], 11.79, -0.11, 0.1],
        [42, [0.66, 0, 0], 8.44, 0.14, 0.07],
        [54, [0.14, 0, 0], 11.63, 0.07, 0.13],
      ]),
      marks: { variant: tiles[2][4], dna: tiles[0][4] },
      strip: 'One invented site · no personal data',
      tint: '#172942',
    }
  }
}
