import { revealPath } from '../shared/reveal.js'
import amylase from '../assets/metabolism/1HNY.json'
import sodiumCarrier from '../assets/metabolism/7WMV.json'
import {
  T,
  V,
  group,
  tissue,
  ell,
  bar,
  tube,
  instances,
  bead,
  dot,
  curve,
  grid,
  gold,
  mint,
  sky,
  cream,
  violet,
  PI,
  tau,
  sin,
  cos,
  mix,
  seed,
  loop,
  point,
  world,
  shot,
  light,
  appear,
  ease,
  span,
  placeBar,
} from '../metabolism/art.js'
import { protein, sugar, carrier, bilayer, drift } from '../metabolism/molecules.js'

export function starch(root) {
  const enzyme = protein(root, amylase.A, violet)
  const reveal = revealPath()
  reveal.soften(enzyme.backbone.children[0].material)
  reveal.soften(enzyme.fill.material)
  const pocket = V(-1, -12, 0)
  const chain = group(root)
  const rings = Array.from(
    { length: 10 },
    (_, i) => sugar(chain, i === 8 ? '#ffcc46' : i === 9 ? '#ffad38' : '#f99932', 0.235).g,
  )
  const links = rings
    .slice(1)
    .map((_, i) => bar(chain, i === 7 ? mint : cream, [0, 0, 0], [1, 0, 0], 0.043))
  const flash = light(root, mint, 1.62)
  const bright = light(rings[8], gold, 4.4, [0, 0, 0.05], 0.37)
  const water = group(root)
  ell(water, '#d65965', [0, 0, 0], 0.103)
  for (const s of [-1, 1]) ell(water, '#faf2d2', [s * 0.09, -0.06, 0.03], 0.059)
  const particles = drift(root, 180, 9)
  return (t, { settings }) => {
    const time = settings.activity ? t : 0
    particles(time)
    const align = ease(t, 3, 16),
      arrive = ease(t, 7, 19),
      split = ease(t, 22.4, 23.8),
      release = ease(t, 23, 36),
      lift = ease(t, 27, 38)
    const origin = V(0.03, -3.56 + 3.56 * arrive, 0)
    enzyme.g.scale.setScalar(0.068)
    enzyme.g.rotation.set(PI + 0.66 - 0.14 * release, 0.17 * sin(time * 0.11), -0.16 * (1 - arrive))
    const groove = pocket.clone().applyQuaternion(enzyme.g.quaternion).multiplyScalar(0.068)
    enzyme.g.position.copy(origin).sub(groove)
    enzyme.g.visible = settings.anatomy || t > 7
    enzyme.skin(settings.surface ? 0.37 : 0.06)
    for (const [i, g] of rings.entries()) {
      const k = i - 7.5,
        a = (k * PI) / 3,
        groupB = i >= 8
      const x = mix(k * 0.21, k * 0.556, align)
      const p = V(
        x,
        mix(0.61 * cos(a) - 0.052 * x, 0.19 + 0.038 * x * x, align),
        mix(0.54 * sin(a), 0.11 * sin(x * 3), align),
      )
      p.y += 0.63 * (1 - arrive)
      p.x += groupB ? 1.95 * release : -1.1 * release
      p.y += (groupB ? 1.47 * lift : 0.58 * release) + 0.02 * sin(a + time * 0.57)
      p.z += groupB ? 0.33 * lift : -0.41 * release
      g.position.copy(p)
      g.rotation.set(
        (1 - align) * a + 0.16 * sin(time * 0.34 + i),
        0.28 * sin(i * 1.34 + time * 0.42),
        0.23 * x,
      )
    }
    for (const [i, b] of links.entries()) {
      const a = rings[i].position,
        end = rings[i + 1].position
      placeBar(b, a, end, i === 7 ? 0.046 * (1 - split) : 0.036)
      b.visible = i !== 7 || split < 0.99
    }
    bright.material.opacity = 0.16 + 0.59 * release
    flash.position.lerpVectors(rings[7].position, rings[8].position, 0.5)
    flash.material.opacity = span(t, 17, 21, 23, 25)
    water.position.copy(flash.position).add(V(0, 1.2 * (1 - split), 0.27))
    appear(water, span(t, 18, 20, 22.8, 23.8))
    const view = shot(t, [
      [0, [-0.62, 0.64, 0.21], 2.35, 0.32, 0.08],
      [7, [-1.12, 0.9, 0.1], 5.6, -0.22, 0.36],
      [13, [-0.32, -0.48, 0], 6.5, 0.32, 0.54],
      [21, [0, 0.02, 0.23], 3.55, -0.07, 0.83],
      [27, [0, 0.28, 0.1], 5.1, -0.17, 0.64],
      [36, [2.48, 1.6, 0.46], 2.42, 0.19, 0.45],
      [43, [2.53, 1.68, 0.38], 1.72, 0.14, 0.15],
      [50, [2.52, 1.64, 0.38], 6.7, 0.2, 0.14],
    ])
    const marks = {
      enzyme: world(enzyme.g, [-10, -6, -17]),
      starch: rings[t < 12 ? 6 : 7],
      maltose: rings[8],
    }
    function beforeDraw(camera) {
      reveal.follow(
        camera,
        chain,
        rings[5].position,
        rings[9].position,
        0.42,
        settings.reveal ? span(t, 10, 14, 26, 31) : 0,
      )
    }
    return {
      ...view,
      marks,
      angstrom: t > 12 && t < 29 ? 0.068 : null,
      beforeDraw,
      tint: '#303053',
      strip:
        t < 13
          ? 'Starch · linked glucose units'
          : t < 23
            ? 'Hydrolysis · water helps split a bond'
            : t < 35
              ? 'Shorter chains'
              : 'Maltose · two units',
    }
  }
}

// A cell membrane continuous over the columns. The brush-border enzyme is
// tethered to one projection throughout the entire binding/release sequence.
export function brush(root) {
  const brush = group(root)
  const rand = seed(294)
  const membrane = tissue('#db826f', { shine: 36, texture: 2 })
  const n = 15
  const stalk = grid(
    22,
    24,
    (u, v) => {
      const a = tau * u,
        phi = ((Math.max(0, v - 0.76) / 0.24) * PI) / 2
      const r = 0.287 * cos(phi) + 0.21 * (1 - ease(v, 0, 0.2))
      return [r * cos(a), Math.min(0.76, v) * 3.3 + 0.28 * sin(phi), r * sin(a)]
    },
    true,
  )
  const bundle = instances(brush, stalk, n * 6, membrane)
  const pearls = instances(brush, dot, 2200, tissue('#ffa88b', { opacity: 0.89, shine: 32 }))
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 6; j++) {
      const x = (i - 7) * 0.904 + (j % 2) * 0.29
      const p = V(x, -2.58, -j * 0.8)
      const h = i === 6 && j === 0 ? 1 : 0.84 + rand() * 0.27
      if (i === 7 && j === 0) continue
      bundle.addAt(p, new T.Color('#ffddca').multiplyScalar(0.66 + rand() * 0.31), 1, h, 1)
      for (let k = 0; k < 20; k++) {
        const a = rand() * tau,
          f = rand() * 1.52
        pearls.addAt(
          [x + 0.32 * cos(a) * sin(f), -2.58 + (2.51 + 0.3 * cos(f)) * h, 0.32 * sin(a) * sin(f) + p.z],
          cream,
          0.066,
        )
      }
    }
  bundle.flush()
  pearls.flush()
  ell(brush, '#994f53', [0, -3.61, -1.85], 14, 2.25, 5)
  tube(
    brush,
    '#9764c3',
    [
      [-0.9, -0.33, 0.12],
      [-0.78, 0.05, 0.23],
      [-0.57, 0.19, 0.24],
    ],
    0.115,
  )
  const enzyme = group(brush, -0.58, 0.3, 0.28)
  const lobes = []
  for (const s of [-1, 1]) {
    const lobe = group(enzyme)
    ell(lobe, tissue('#ad7be5', { texture: 4 }), [s * 0.25, 0.14, 0], 0.22, 0.34, 0.3).rotation.z =
      -s * 0.41
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4
      ell(
        lobe,
        i % 2 ? '#926cdb' : '#cca4f9',
        [s * (0.315 + 0.13 * cos(a)), 0.13 + 0.19 * sin(a), 0.2 * sin(a * 3)],
        0.102,
        0.112,
        0.13,
        bead,
      )
    }
    lobes.push(lobe)
  }
  const gate = carrier(brush, '#5bc2c1', 0.51)
  gate.g.rotation.z = PI * 0.5
  gate.g.position.set(1.14, -0.69, 0.1)
  gate.pose(1, 0)
  const a = sugar(root, '#ffb62c', 0.18).g
  const b = sugar(root, '#fcaa40', 0.18).g
  const bond = bar(root, cream, [0, 0, 0], [1, 0, 0], 0.03)
  const star = light(root, gold, 0.83)
  const glow = light(a, gold, 5)
  const out = curve(
    [-0.36, 0.823, 0.554],
    [0.06, 1.07, 0.31],
    [0.59, 0.73, 0.28],
    [0.76, 0.11, 0.28],
    [0.54, -0.68, 0.18],
  )
  const driftBy = drift(root, 104, 6)
  return (t, { settings }) => {
    const time = settings.activity ? t : 0
    driftBy(time)
    bundle.visible = pearls.visible = settings.anatomy
    const enter = ease(t, 4, 21),
      close = span(t, 15, 22, 26, 31),
      cut = ease(t, 25, 26),
      release = ease(t, 26, 37),
      cross = ease(t, 28, 51)
    for (const [i, o] of lobes.entries()) o.rotation.z = (i ? 1 : -1) * 0.43 * close
    const center = V(-0.58 - 0.75 * (1 - enter), 0.823 + 1.34 * (1 - enter), 0.554 + 0.1 * (1 - enter))
    const line = V(0.219 * cos((1 - enter) * 1.85), 0.217 * sin((1 - enter) * 1.85), 0)
    a.position.copy(center).add(line).lerp(point(out, cross), cut)
    b.position
      .copy(center)
      .sub(line)
      .add(V(-0.97 * release, 0.88 * release, 0.16 * release))
    for (const s of [a, b])
      s.rotation.set(0.28 * sin(time * 0.41), -0.28 + 0.22 * sin(time * 0.48), 0.42 * sin(time * 0.17))
    placeBar(bond, a.position, b.position, 0.035 * (1 - cut))
    bond.visible = cut < 0.999
    star.position.copy(center)
    star.material.opacity = span(t, 21, 25, 26, 29)
    glow.material.opacity = 0.48 * release
    const view = shot(t, [
      [0, [0, -0.51, -1.92], 8, 0.68, 0.59],
      [10, [-0.44, 0.3, 0.1], 5.95, 0.23, 0.27],
      [20, [-0.6, 0.58, 0.27], 2.62, -0.31, 0.18],
      [25, [-0.58, 0.59, 0.29], 1.82, 0.2, 0.28],
      [33, [-0.85, 0.77, 0.32], 3.65, 0.14, 0.08],
      [41, [0.28, 0.46, 0.31], 3.3, -0.13, 0.15],
      [54, [0.74, -0.62, 0.23], 1.89, -0.45, 0.09],
    ])
    return {
      ...view,
      tint: '#373252',
      marks: { brush: [-1.81, -0.84, 0.1], maltose: a, maltase: enzyme, glucose: a, sglt: gate.g },
      strip:
        t < 10
          ? 'Gut contents · outside the cell'
          : t < 26
            ? 'Maltose'
            : 'Glucose · free of its partner',
    }
  }
}

export function cross(root) {
  bilayer(root, { wide: 13, deep: 2.4, hole: (x, z) => Math.abs(x) < 1.16 })
  const gate = carrier(root, violet)
  const model = group(root)
  const a = protein(model, sodiumCarrier.A, '#b48ded')
  const b = protein(model, sodiumCarrier.B, '#77c3df')
  model.scale.setScalar(0.037)
  const glucose = sugar(root, '#ffbe38', 0.285).g
  const ions = [-1, 1].map(() => ell(root, tissue(sky, { glow: 0.5 }), [0, 0, 0], 0.117))
  const trail = light(glucose, gold, 4)
  const particles = drift(root, 96, 8)
  const outer = group(root)
  const exit = carrier(outer, sky, 0.87)
  exit.g.position.set(1.78, -6.63, 0)
  const pump = carrier(outer, mint, 0.84)
  pump.g.position.set(-1.72, -6.63, 0)
  bilayer(outer, {
    y: -6.63,
    wide: 13,
    deep: 2.4,
    hole: (x, z) => Math.abs(Math.abs(x) - 1.78) < 0.94,
    color: '#71649d',
    inner: '#359097',
  })
  const more = instances(outer, bead, 12, tissue('#ffffff', { glow: 0.29 }))
  const mitochondria = []
  for (let j = 0; j < 2; j++) {
    const g = group(outer, j * 8.4 - 4.2, -3.25, -0.7)
    ell(g, tissue('#e98460', { texture: 3, opacity: 0.42 }), [0, 0, 0], 1.41, 0.57, 0.59)
    const pts = Array.from({ length: 26 }, (_, i) => [(i - 12.5) * 0.09, 0.315 * sin(i * 1.7), 0.24])
    tube(g, '#d56965', pts, 0.072, 88)
    g.rotation.z = (j ? 1 : -1) * 0.58
    mitochondria.push(g)
  }
  return (sec, { settings, experiment, variant }) => {
    const t = experiment ? (variant === 0 ? 14 : 46) : sec
    const time = settings.activity ? t : 0
    particles(time)
    const transition = ease(t, 4, 8)
    const load = ease(t, 8, 15)
    const release = ease(t, 23, 29)
    a.fade(1 - transition)
    b.fade(1 - transition)
    if (!settings.surface) {
      a.skin(0)
      b.skin(0)
    }
    gate.g.visible = transition > 0.06
    gate.g.scale.setScalar(Math.max(0.001, transition))
    gate.pose(1 - ease(t, 15, 18), ease(t, 19, 22))
    const below = ease(t, 29, 44),
      leave = ease(t, 45, 51)
    const sugarY = mix(2.4, 0.12, load) - 2.21 * release - 4.52 * below - leave * 2
    glucose.position.set(1.78 * below + 0.31 * (1 - load), sugarY, 0.21)
    glucose.rotation.set(0.21 * sin(time * 0.32), 0, 0.28 * sin(time * 0.65))
    glucose.visible = transition > 0.2
    trail.material.opacity = 0.54
    for (const [i, o] of ions.entries()) {
      const s = i ? 1 : -1
      o.visible = transition > 0.25 && t < 40
      o.position.set(
        (0.27 + 0.97 * (1 - load)) * s - 1.57 * release,
        1.84 * (1 - load) - 0.24 - 2.32 * release - 0.17 * s - 0.54 * below,
        0.2,
      )
    }
    outer.visible = t > 18
    pump.pose(0.7, 0.07)
    exit.pose(1 - ease(t, 43, 45), ease(t, 45, 47))
    for (const g of mitochondria) g.visible = settings.anatomy
    more.count = 0
    for (let j = 0; j < 3; j++) {
      const y = loop(time * 0.19 + j / 3)
      more.addAt([-1.75 + 0.095 * cos(4 * j), -4.65 - y * 3.9, 0.22], sky, 0.106)
    }
    for (let j = 0; j < 2; j++) {
      const y = loop(time * 0.19 + j / 2)
      more.addAt([-1.58 + 0.09 * sin(2 * j), -8.55 + y * 3.9, -0.1], cream, 0.099)
    }
    more.flush()
    const view = shot(t, [
      [0, [0, 0.2, 0], 6.5, -0.46, 0.19],
      [7, [0, 0.54, 0], 5.78, 0.03, 0.18],
      [13, [0, 0.21, 0], 4.83, -0.09, 0.17],
      [20, [0, 0.04, 0], 3.92, 0.33, 0.14],
      [28, [-0.28, -1.21, 0], 6.7, -0.11, 0.09],
      [33, [0, -3.18, 0], 12.93, 0.18, 0.11],
      [39, [-1.5, -6.2, 0.2], 6.1, 0.06, 0.13],
      [45, [1.58, -6.52, 0], 6.43, -0.22, 0.11],
      [54, [1.78, -8, 0], 6.2, 0.25, -0.17],
    ])
    return {
      ...view,
      angstrom: t < 4 ? 0.037 : null,
      tint: '#10364a',
      marks: { sglt: [0.72, 0.1, 0.39], sodium: ions[0], glucose, pump: pump.g, exit: exit.g },
      strip:
        t < 6
          ? 'SGLT1 · reference fold'
          : t < 26
            ? '2 Na⁺  +  1 glucose'
            : t < 34
              ? 'Inside the enterocyte'
              : t < 44
                ? 'Na⁺ out · K⁺ in'
                : 'Toward the capillary',
    }
  }
}
