import {
  T,
  V,
  mesh,
  ell,
  group,
  bar,
  tube,
  instances,
  rod,
  cube,
  bead,
  tissue,
  ring,
  grid,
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
  sky,
} from '../../../journeys/source/metabolism/art.js'
import { glyph, caption } from '../art/caption.js'
import { motor } from '../turbine/machines.js'
import { earth, stars } from '../art/planet/globe.js'
import { strand } from '../art/strand.js'
import { dial } from '../clock/actors.js'
import { duplex } from '../crystal/letters.js'

export function ancestry(root) {
  const units = group(root)
  const tiles = ['U', 'G', 'A', 'G'].map((c, i) => {
    const g = group(units, (Math.min(i, 2) - 1) * 1.28, 0.86, 0)
    const o = mesh(g, cube, i < 2 ? '#62b3d8' : '#edaf56')
    o.scale.set(1.04, 1.37, 0.32)
    mesh(g, new T.PlaneGeometry(1.22, 1.22), glyph(c), [0, 0, 0.176])
    return g
  })
  const rows = ['Standard', 'Vertebrate mtDNA'].map((label, i) => {
    const p = group(root, 0, -0.63 - i * 0.94, 0)
    caption(p, label, [-1.33, 0, 0], 0.42)
    const standard = caption(p, i ? 'Trp' : 'Stop', [1.71, 0, 0], 0.57, i ? '#aeeac8' : '#f3b369')
    const canonical = caption(p, 'Trp', [1.71, 0, 0], 0.57, '#aeeac8')
    bar(p, '#457791', [0.54, 0, 0], [0.97, 0, 0], 0.033)
    return { p, standard, canonical }
  })
  return (t, { experiment, variant, settings }) => {
    const exceptional = experiment ? variant : ease(t, 9, 13)
    appear(tiles[2], exceptional)
    appear(tiles[3], 1 - exceptional)
    units.rotation.y = 0.24 * sin(t * 0.29)
    for (const { p, standard, canonical } of rows) {
      p.visible = settings.anatomy
      standard.visible = exceptional > 0.5
      canonical.visible = !standard.visible
    }
    return {
      ...shot(t, [
        [0, [0, 0, 0], 8.94, -0.13, 0.11],
        [11, [0, 0, 0], 7.56, 0.04, 0.08],
        [19, [0, 0, 0], 8.17, 0.16, 0.18],
        [30, [0, 0, 0], 8.96, -0.17, 0.08],
      ]),
      marks: { codon: tiles[1], code: rows[1].p },
      strip: 'RNA codons · Trp is tryptophan',
      tint: '#16354a',
    }
  }
}
export function rotary(root) {
  const pair = [false, true].map((leaf, i) => {
    const m = motor(root, leaf)
    m.g.position.set((i - 0.5) * 10.93, -2.71, 0)
    const label = caption(
      root,
      i ? 'Spinach chloroplast' : 'Bovine mitochondrion',
      [m.g.position.x, -5.83, 0.21],
      0.91,
      i ? '#bae6aa' : '#a7c5eb',
    )
    return { m, label }
  })
  return (t, { settings }) => {
    for (const { m, label } of pair) {
      m.pose(0.48 * t)
      label.visible = settings.anatomy
    }
    return {
      ...shot(t, [
        [0, [0, 0.21, 0], 25.24, -0.17, 0.18],
        [9, [-1.22, 0.31, 0], 24.97, 0.14, 0.19],
        [20, [1.24, 0.35, 0], 24.63, -0.17, 0.12],
        [29, [0.23, 0.11, 0], 24.29, 0.11, 0.29],
        [38, [0, 0.21, 0], 24.73, -0.07, 0.11],
      ]),
      marks: { rotor: pair[0].m.rotor, plant: pair[1].m.head },
      strip: 'F-type ATP synthases · illustrative motion',
      tint: '#1b2345',
    }
  }
}

export function rock(root) {
  const g = group(root)
  const rng = seed(894)
  const strips = Array.from({ length: 24 }, (_, i) => {
    const material = tissue(['#80544b', '#a57459', '#714946', '#d89d69', '#915245'][i % 5], {
      texture: 9,
      rim: 0.28,
      soft: true,
      shine: 9,
      side: T.DoubleSide,
    })
    const y = (i - 11.5) * 0.161
    const layer = group(g)
    const elevation = (x, z) =>
      0.21 * sin(x * 1.33 + 0.16 * z) +
      0.36 * Math.pow(cos(x * 1.26 + 0.44 * z), 2) +
      0.23 * sin(z * 1.84) +
      0.043 * sin(3.91 * x - 1.86 * z + y * 3) +
      0.061 * cos(9 * x + z) +
      0.043 * Math.sin(18.5 * x + 13 * z)
    const w = 3.49 + 0.09 * rng()
    const surface = (u, v) => {
      const x = (u * 2 - 1) * w,
        z = (v - 0.5) * 4.42
      return V(x, y + elevation(x, z), z)
    }
    mesh(layer, grid(107, 47, surface), material)
    for (let d of [0, 1]) {
      mesh(
        layer,
        grid(107, 2, (u, v) => surface(u, d).sub(V(0, v * 0.212, 0))),
        material,
      )
      mesh(
        layer,
        grid(51, 2, (u, v) => surface(d, u).sub(V(0, v * 0.192, 0))),
        material,
      )
    }
    return layer
  })
  const markers = instances(g, bead, 287)
  for (let k = 0; k < 274; k++)
    markers.addAt(
      [6.76 * rng() - 3.38, 0.21 * sin(0.81 * k) + 0.16 * rng(), 2.24],
      '#daad69',
      0.02 + 0.038 * rng(),
    )
  markers.flush()
  return (t, { settings }) => {
    const split = span(t, 8, 13, 22, 30)
    for (const [i, s] of strips.entries()) s.position.y = (i >= 12 ? 0.54 : -0.55) * split
    markers.visible = settings.anatomy && split > 0.46
    return {
      ...shot(t, [
        [0, [0, 0.21, 0], 10.98, -0.44, 0.49],
        [11, [0, 0.21, 0.23], 10.83, 0.08, 0.27],
        [19, [0, 0.11, 1.04], 7.21, 0.19, 0.13],
        [31, [0, 0.07, 0], 11.07, 0.39, 0.31],
      ]),
      marks: { rock: V(0.26, -0.41, 2.21), sign: V(0, 0, 2.31) },
      strip: 'Sedimentary layers · imagined section',
      tint: '#43243c',
    }
  }
}
export function ancient(root) {
  const globe = earth(root, true)
  const background = stars(root)
  return (t, { settings }) => {
    globe.pose(1 + 0.123 * t, t, settings)
    background.visible = settings.activity
    return {
      ...shot(t, [
        [0, [0.49, 0.78, 1.23], 4.72, -0.29, 0.16],
        [12, [0, 0.12, 0], 8.42, -0.18, 0.36],
        [28, [0, 0, 0], 10.71, 0.23, 0.08],
      ]),
      marks: { earth: V(0, 0.11, 2.44) },
      strip: 'Ancient Earth · invented geography',
      dust: false,
      tint: '#081526',
    }
  }
}

export function choices(root) {
  const panels = [-1, 0, 1].map((k) => group(root, 3.31 * k, 0, 0))
  const sample = duplex(panels[0])
  sample.g.scale.setScalar(0.068)
  const clock = dial(panels[1], sky)
  clock.g.scale.setScalar(0.83)
  const unit = strand(panels[2], 15, 0.21)
  const tags = [-1, 0, 1].map((d, i) => {
    const point = unit.path(1, d * 0.84)
    return ell(unit.g, gold, point.multiply(V(1, 1.33, 1.33)), 0.153)
  })
  const labels = panels.map((g, i) =>
    caption(g, ['Copy', 'Update', 'Erase'][i], [0, -1.81, 0], 0.545),
  )
  return (t, { settings, experiment, variant }) => {
    const current = experiment ? variant : Math.min(2, Math.floor(t / 13))
    const u = experiment ? (variant === 2 ? 0.83 : 0.58) : ease(t, 30, 38)
    panels.forEach((g, i) => {
      const emphasis = experiment
        ? Number(i === current)
        : i === 0
          ? 1 - ease(t, 10, 15)
          : i === 1
            ? span(t, 10, 15, 24, 29)
            : span(t, 24, 29, 39, 44)
      const all = experiment ? 0 : ease(t, 39, 44)
      g.scale.setScalar(experiment ? 1.61 : 0.74 + 0.32 * (emphasis + all))
      g.position.x = experiment ? 0 : (i - 1) * 3.37
      g.visible = !experiment || i === current
      labels[i].visible = settings.anatomy
    })
    clock.point(t * 0.45)
    sample.g.rotation.x = t * 0.39
    sample.g.rotation.z = 0.43
    unit.g.rotation.x = 0.42 + 0.31 * sin(t * 0.48)
    tags.forEach((o, i) => appear(o, i === 1 ? 1 : 1 - ease(u, 0, 0.79), 0.173))
    return {
      ...shot(t, [
        [0, [-0.65, 0, 0], 11.73, 0.11, 0.09],
        [10, [-0.57, 0, 0], 11.24, 0.14, 0.14],
        [20, [0, 0.03, 0], 10.61, -0.14, 0.09],
        [32, [0.68, 0, 0], 10.59, -0.03, 0.09],
        [43, [0, 0, 0], 12.42, 0.04, 0.13],
        [61, [0, 0.16, 0], 12.73, 0.18, 0.09],
      ]),
      marks: { sequence: panels[0], phase: panels[1], mark: panels[2] },
      strip: 'Different traces · different mechanisms',
      tint: '#202641',
    }
  }
}

// Spatial transfers and historical connections meet in each cell. The
// crossing consists of original paths, not conversion of matter to symbols.
export function flows(root) {
  const g = group(root)
  const cells = Array.from({ length: 5 }, (_, i) => {
    const p = group(g, 0, (i - 2) * 1.52, 0)
    const r = i === 2 ? 0.662 : 0.53
    const shell = ell(
      p,
      tissue('#439895', { soft: true, rim: 0.76, opacity: 0.32, texture: 5 }),
      V(),
      r,
    )
    shell.renderOrder = 4
    const strand = ring(p, '#84d2bb', V(), r * 0.42, 0.064)
    return { p, strand }
  })
  const history = group(g),
    energy = group(g)
  const stars = instances(energy, bead, 142, tissue('#ffcd5b', { glow: 0.86 }))
  const trail = instances(history, rod, 218)
  const dots = instances(history, bead, 24, tissue('#60ffdc', { glow: 0.76 }))
  const path = (x, i) => V(x, 0.104 * sin(x * 3.21 + i) + (i - 2) * 1.52, 0.29 * sin(x * 2.09 + i))
  for (let i = 0; i < 5; i++) {
    for (let k = 0; k < 2; k++) {
      const strip = Array.from({ length: 50 }, (_, j) =>
        path((k ? 1 : -1) * (0.37 + (4.12 * j) / 49), i),
      )
      tube(
        energy,
        tissue(k ? '#f48c5c' : '#dab148', { opacity: 0.48, glow: 0.46 }),
        strip,
        0.021,
        79,
        6,
      )
    }
  }

  const label1 = caption(energy, 'Energy', [3.26, 0.63, 0.19], 0.448, '#ffcc84')
  const label2 = caption(history, 'Inheritance', [1.93, 3.24, 0.08], 0.447, '#94f1ca')
  return (t, { settings, experiment, variant }) => {
    const show = experiment ? variant : t < 16 ? 0 : t < 34 ? 1 : 2
    history.visible = show > 0
    energy.visible = show !== 1
    label1.visible = label2.visible = settings.anatomy
    cells.forEach(({ p, strand }, i) => {
      strand.rotation.set(0.47 * cos(t * 0.41 + i), 0.52 * sin(t * 0.54), i)
      if (i !== 2) appear(p, show > 0 ? 1 : 0.64)
    })
    trail.count = dots.count = stars.count = 0
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 24; j++) {
        const x = 9.02 * (loop(0.21 * t + j / 24 + i * 0.134) - 0.5)
        const p = path(x, i)
        stars.addAt(p, x < 0 ? gold : '#ee6c53', j % 6 ? 0.039 : 0.087)
      }
    for (let i = 0; i < 4; i++) {
      const p = cells[i].p.position.clone(),
        q = cells[i + 1].p.position
      for (let j = 0; j < 16; j++)
        for (let d of [-1, 1]) {
          const position = (u) =>
            p
              .clone()
              .lerp(q, u)
              .add(V(0.11 * cos(u * tau) * d, 0, 0.11 * sin(u * tau) * d))
          trail.stick(position(j / 16), position((j + 1) / 16), 0.029, '#56bfac')
        }
      dots.addAt(p.lerp(q, loop(0.47 * t)), '#77ffd4', 0.105)
    }
    trail.flush()
    stars.flush()
    dots.flush()
    g.rotation.y = 0.31 * sin(t * 0.14)
    return {
      ...shot(t, [
        [0, [0.13, 0.06, 0], 12.56, -0.08, 0.12],
        [14, [0, 0.09, 0], 11.2, 0.14, 0.21],
        [24, [0, 0.13, 0], 10.97, 0.03, 0.14],
        [39, [0, 0, 0], 13.37, -0.19, 0.09],
        [50, [0, 0, 0.11], 8.31, 0.18, 0.19],
        [63, [0, 0, 0], 12.42, 0.11, 0.04],
      ]),
      marks: {
        energy: world(g, [2.4, 0.09, 0]),
        lineage: world(g, [0, 1.5, 0]),
        crossing: cells[2].p,
      },
      strip: 'Amber · energy | Mint · descent',
      tint: '#0d303e',
    }
  }
}
