import {
  group,
  instances,
  cube,
  bead,
  tissue,
  ring,
  world,
  shot,
  seed,
  ease,
  mix,
  sin,
  PI,
  loop,
  span,
  gold,
  mint,
} from '../../../journeys/source/metabolism/art.js'
import { caption } from '../art/caption.js'
import { volvox } from '../art/alga.js'
import {
  origin,
  nested,
  traces,
  inventory,
  translate,
  dependence,
  delivery,
  plastid,
} from './organelles.js'
import { individual, labor, inversion, juvenile } from './algae.js'

function epithelium(root) {
  const g = group(root)
  const tiles = instances(g, cube, 1210)
  const nuclei = instances(g, bead, 1210)

  const rng = seed(773)
  const rows = []
  for (let layer = 0; layer < 3; layer++)
    for (let i = -7; i <= 7; i++)
      for (let j = -5; j <= 5; j++) {
        const x = 0.69 * (i + (layer % 2) * 0.24),
          z = 0.677 * (j - 0.22 * (i % 2))
        const r = Math.hypot(x, z) * (0.91 + 0.23 * rng())
        const y = 0.79 * layer + 0.154 * sin(1.53 * z + 1.37 * x) - 0.92
        rows.push({ x, y, z, r, layer, tilt: (rng() - 0.5) * 0.14, resident: rng() })
      }
  const signal = instances(g, bead, 340)
  const target = group(g)
  function pose(time, extent, disorder, settings, focus = false) {
    tiles.count = nuclei.count = signal.count = 0
    const radius = 0.28 + 2.23 * extent
    for (const { x, y, z, r, layer, tilt, resident } of rows) {
      if (!settings.anatomy && r > radius + 0.2) continue
      const inside = radius >= r
      const rise = disorder * (1 - ease(r, 0.41, 2.96))
      const h = y + rise * (0.21 + 0.47 * layer + 0.31 * resident),
        size = 0.755 - 0.084 * layer
      const tone = inside
        ? focus
          ? '#59c499'
          : '#d86756'
        : ['#665d99', '#5b75ad', '#649baa'][layer]
      const color = inside ? (focus ? '#aeffd5' : '#ffb178') : '#abcccb'
      const spin = [tilt, tilt * 2, tilt]
      const scale = 1 + 0.19 * rise
      tiles.addAt([x, h, z], tone, 0.668, size * scale, 0.654, spin)
      nuclei.addAt([x - 0.038, h + 0.41 * size * scale, z], color, 0.183, 0.141, 0.152, spin)
      if (inside && layer === 2 && disorder > 0.31) {
        const u = ease(disorder, 0.28 + resident * 0.22, 0.95)
        const x2 = x + 0.21 * sin(x * 4.29),
          y2 = h + 0.61 * scale
        tiles.addAt([x2, y2, z + 0.04], tone, 0.61 * u, 0.68 * u, 0.64 * u, [
          tilt,
          0.29 * rise,
          tilt - 0.23,
        ])
        nuclei.addAt([x2, y2 + 0.27 * u, z + 0.03], color, 0.19 * u, 0.127 * u, 0.149 * u)
      }
      if (focus && layer === 2 && Math.abs(r - radius) < 0.56) {
        const f = loop(0.41 * time + resident)
        signal.addAt([x, 0.21 + f * 0.46 + h, z], gold, 0.067 * span(f, 0, 0.21, 0.76, 1))
      }
    }
    tiles.flush()
    nuclei.flush()
    signal.flush()
    target.position.set(0, 1.03 + disorder * 1.99, 0)
    return target
  }
  return { g, pose }
}
export function conflict(root) {
  const sheet = epithelium(root)
  return (t, { settings }) => {
    const extent = ease(t, 6, 31)
    const disorder = ease(t, 32.71, 42.78)
    const focus = sheet.pose(t, extent, disorder, settings)
    return {
      ...shot(t, [
        [0, [0, 0.79, 0], 8.43, -0.19, 0.78],
        [11, [0, 0.75, 0], 6.72, 0.34, 0.91],
        [24, [0, 0.56, 0], 11.89, 0.12, 1.31],
        [31, [0, 0.51, 0], 12.86, -0.19, 0.79],
        [45, [0, 1, 0], 10.63, 0.32, 0.41],
        [56, [0, 1.12, 0], 14.5, -0.16, 0.51],
      ]),
      marks: { clone: focus, tissue: world(sheet.g, [2.97, 0.58, 0.14]) },
      strip: t < 32 ? 'Expanding clone · schematic' : 'A separate scenario · disrupted tissue',
      tint: '#22304c',
    }
  }
}
export function constraints(root) {
  const sheet = epithelium(root)
  const halo = ring(root, tissue('#a6ffcc', { glow: 0.68 }), [0, 1.43, 0], 1.13, 0.039)
  halo.rotation.x = -PI / 2
  return (t, { experiment, variant, settings }) => {
    const changed = experiment ? variant : span(t, 17, 24, 36, 42)
    const outcome = experiment ? 1 : ease(t, 2, 12)
    const target = sheet.pose(t, 0.38 * outcome + 0.61 * changed, changed, settings, !changed)
    halo.visible = !changed
    halo.scale.setScalar(0.86 + 0.11 * sin(3 * t))
    return {
      ...shot(t, [
        [0, [0, 1, 0], 10.4, 0.18, 0.51],
        [15, [0, 0.91, 0], 7.11, -0.11, 1.14],
        [24, [0, 1.14, 0], 11.49, 0.33, 0.59],
        [34, [0.12, 1.19, 0.14], 9.68, 0.08, 0.39],
        [44, [0, 0.64, 0], 10.74, -0.16, 0.94],
        [59, [0, 0.44, 0], 12.21, 0.13, 0.39],
      ]),
      marks: { brake: target, clone: target, tissue: world(sheet.g, [2.41, 0.62, 0.13]) },
      strip: changed ? 'An imagined loss of control' : 'Limits on expansion · schematic',
      tint: '#152e44',
    }
  }
}

export function unit(root) {
  const parent = volvox(root)
  const juvenile = volvox(root)
  const inner = parent.gonia[2].c
  const line = instances(root, bead, 24, tissue('#bdedba', { glow: 0.54 }))
  const from = group(root)
  const toward = group(root)
  caption(from, 'Parent', [0, -3.02, 0], 0.52)
  caption(toward, 'Offspring', [0, -1.79, 0], 0.49)
  return (t, { settings, experiment, variant }) => {
    const separation = experiment ? variant : ease(t, 10, 25)
    const u = experiment ? 0 : ease(t, 38.47, 52.29)
    parent.g.position.set(mix(0, -2.08, separation) - u * 6, 0, 0)
    parent.g.rotation.set(0.17, 0.23 * t, 0.29)
    parent.pose(t, { surface: settings.anatomy, juveniles: 1, activity: settings.activity })
    juvenile.pose(t, { activity: settings.activity, surface: settings.anatomy })
    juvenile.g.position.set(2.58 * separation * (1 - u), 0.27 * sin(t * 0.39), 0)
    juvenile.g.rotation.set(-0.12, 0.29 * t, 0.23)
    juvenile.g.scale.setScalar(separation * (0.49 + 0.51 * u) + 0.001)
    juvenile.g.visible = separation > 0.02
    from.position.copy(parent.g.position)
    toward.position.copy(juvenile.g.position)
    from.visible = toward.visible = separation > 0.64 && u < 0.11
    line.count = 0
    if (from.visible)
      for (let j = 0; j < 20; j++) {
        const a = loop(j / 20 + t * 0.19)
        line.addAt([0.43 + a * 0.74, 0.03 * sin(a * 6), 0], mint, 0.041)
      }
    line.flush()
    return {
      ...shot(t, [
        [0, [0, 0, 0], 8.67, 0.19, 0.21],
        [12, [-0.21, 0, 0], 10.48, -0.28, 0.13],
        [24, [-0.12, 0, 0], 13.24, 0.06, 0.13],
        [38, [-0.17, 0.11, 0], 12.79, 0.16, 0.09],
        [47, [0.97, 0.03, 0], 10.51, 0.19, 0.17],
        [56, [0, 0, 0], 9.63, -0.23, 0.23],
      ]),
      marks: { colony: u < 0.1 ? parent.g : juvenile.g, gonidium: inner, offspring: juvenile.g },
      strip:
        separation > 0.22 ? 'Two stages · shown side by side' : 'A parent carrying its daughters',
      tint: '#0d3931',
    }
  }
}
export const builders = {
  origin,
  nested,
  traces,
  inventory,
  translate,
  dependence,
  delivery,
  chloroplast: plastid,
  individual,
  labor,
  inversion,
  juvenile,
  conflict,
  constraints,
  unit,
}
