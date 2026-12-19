import transporter from '../assets/metabolism/4PYP.json'
import kinase from '../assets/metabolism/1V4S.json'
import potassium from '../assets/metabolism/6C3P.json'
import {
  V,
  group,
  instances,
  bead,
  rod,
  ell,
  light,
  shot,
  tissue,
  world,
  sky,
  cream,
  gold,
  PI,
  sin,
  cos,
  mix,
  span,
  ease,
  loop,
  appear,
} from '../metabolism/art.js'
import { protein, carrier, bilayer, sugar, hex, drift } from '../metabolism/molecules.js'
import { mitochondrion } from '../metabolism/cell.js'
import { revealPath } from '../shared/reveal.js'

// A flat badge and a short tail distinguish ATP from ADP without suggesting
// that the glycose ring or any of the markers is an all-atom structure.
export function energy(parent) {
  const g = group(parent)
  ell(g, tissue('#b992ea', { shine: 42 }), [-0.15, 0, 0], 0.145, 0.14, 0.07, hex)
  for (let i = 0; i < 2; i++) ell(g, '#f9ce68', [0.033 + i * 0.134, 0, 0], 0.078)
  const outer = ell(g, '#ffc03a', [0.301, 0, 0], 0.079)
  return { g, outer }
}

export function sensing(root) {
  const wall = bilayer(root, {
    wide: 14,
    deep: 2.44,
    z: -0.52,
    step: 0.238,
    hole: (x) => Math.abs(x) < 1.1,
  })
  const proteinGate = protein(root, transporter.A, '#4fb8cc', { shell: 0.39 })
  proteinGate.g.scale.setScalar(0.036)
  const gate = carrier(root, sky)
  const gk = protein(root, kinase.A, '#aa7de5', { shell: 0.48 })
  gk.g.position.set(0.02, -5.06, -0.48)
  gk.g.scale.setScalar(0.057)
  const glucose = sugar(root, gold, 0.28)
  light(glucose.g, gold, 5.2)
  const atp = energy(root)
  atp.g.scale.setScalar(1.88)
  const phosphate = ell(root, cream, [0, 0, 0], 0.12)
  const glow = light(phosphate, gold, 5)
  const mitochondrial = mitochondrion(root)
  mitochondrial.g.position.set(0.29, -10.18, 0)
  mitochondrial.g.rotation.z = -0.16
  const background = drift(root, 145, 18)
  const pieces = [-1, 1].map((sign) =>
    ell(root, tissue(gold, { glow: 0.29 }), [0, 0, 0], 0.192, 0.105, 0.136, hex),
  )
  const energyPool = Array.from({ length: 15 }, () => energy(root))
  const replenish = energy(root)
  const cut = revealPath()
  cut.soften(gk.backbone.children[0].material)
  cut.soften(gk.fill.material)
  return (t, { settings }) => {
    const time = settings.activity ? t : 0
    const change = ease(t, 5, 8),
      shut = ease(t, 10, 12),
      open = ease(t, 12, 14)
    wall.g.visible = settings.anatomy
    background(time)
    proteinGate.fade(1 - change)
    if (!settings.surface) proteinGate.skin(0)
    appear(gate.g, change)
    gate.pose(1 - shut, open)
    const out = ease(t, 7, 10),
      inside = ease(t, 14, 20),
      transform = ease(t, 23, 26),
      release = ease(t, 27, 32)
    glucose.g.position.set(
      0.16 * (1 - out),
      2.23 * (1 - out) - 4.63 * inside - 2.59 * release,
      0.21 + 0.24 * inside,
    )
    glucose.g.rotation.z = 0.33 * sin(time * 0.7)
    appear(glucose.g, 1 - ease(t, 32, 34), 0.257)
    const x = 0.48 * (1 - transform) - 1.43
    atp.g.position.set(x, -3.88 - 0.65 * transform, 0.41)
    appear(atp.g, span(t, 18, 21, 27, 30), 2.25)
    atp.outer.visible = t < 23
    const p = world(atp.g, atp.outer.position)
    phosphate.position.copy(p).lerp(glucose.g.position.clone().add(V(-0.32, 0.096, 0)), transform)
    phosphate.visible = t >= 23 && t < 33
    glow.material.opacity = span(t, 23, 25, 26, 28)
    gk.skin(settings.surface ? 0.36 : 0.05)
    const into = ease(t, 34, 40)
    for (const [i, o] of pieces.entries()) {
      o.position.set(
        (i === 0 ? 1 : -1) * (0.11 + 0.56 * ease(t, 32, 36)) + 0.34 * into,
        -7.16 - 2.74 * into,
        0.28,
      )
      appear(o, span(t, 32, 34, 39, 41), 0.174)
    }
    for (const [i, o] of energyPool.entries()) {
      const k = loop(time * 0.1 + i * 0.382)
      const a = i * 2.4
      o.g.position.set(0.19 + 3.18 * cos(a), -10.2 + sin(a) * 1.74 - k, 0.64 * sin(i))
      o.g.rotation.z = Math.sin(time * 0.31 + i)
      o.outer.visible = t > 41 + (i % 6) * 0.81
      appear(o.g, ease(t, 34, 38), 0.52)
    }
    const lift = ease(t, 44, 56)
    replenish.g.position.set(0.27 - 1.6 * lift, -10.12 + 3.65 * lift, 0.28)
    appear(replenish.g, ease(t, 38, 42), 1.52)
    replenish.outer.position.y = 0.52 * (1 - ease(t, 40.3, 44))
    replenish.outer.visible = t > 40.3
    const view = shot(t, [
      [0, [0, 0.3, 0], 7.13, 0.45, 0.18],
      [6, [0, 0.37, 0], 5.75, -0.26, 0.19],
      [12, [0, 0.12, 0.1], 4.62, 0.18, 0.13],
      [20, [0, -4.06, 0.23], 5.42, -0.39, 0.26],
      [26, [-0.26, -4.38, 0.03], 3.91, 0.31, 0.19],
      [32, [0, -6.8, 0.3], 5.12, -0.12, 0.11],
      [39, [0.18, -10, 0.12], 8.51, 0.19, 0.18],
      [44, [0.32, -9.86, 0.12], 6.21, -0.17, 0.08],
      [51, [-0.63, -8.31, 0.1], 5.49, 0.14, 0.12],
      [56, [-1.33, -6.47, 0.28], 2.88, 0.16, 0.14],
    ])
    const marks = {
      glut1: [-0.54, 0.16, 0],
      glucose: glucose.g,
      kinase: gk.g,
      phosphate,
      pyruvate: pieces[0],
      mitochondria: mitochondrial.g,
      atp: t < 32 ? atp.g : replenish.g,
    }
    return {
      ...view,
      tint: '#182b49',
      marks,
      angstrom: t < 5 ? 0.036 : t > 21 && t < 27 ? 0.057 : null,
      beforeDraw(camera) {
        cut.follow(
          camera,
          root,
          glucose.g.position,
          V(-0.8, -4.5, 0.32),
          0.46,
          settings.reveal ? span(t, 16, 20, 28, 31) : 0,
        )
      },
      strip:
        t < 6
          ? 'GLUT1 · reference fold'
          : t < 16
            ? 'Outside → cytoplasm'
            : t < 27
              ? 'ATP → ADP'
              : t < 36
                ? 'Glycolysis · many steps'
                : t < 44
                  ? 'Oxidative metabolism'
                  : 'ATP relative to ADP rises',
    }
  }
}

export function channel(root) {
  const structure = group(root)
  const units = []
  const bindingSite = V(...potassium.A.atp)
  for (let i = 0; i < 4; i++) {
    const field = group(structure)
    const kir = protein(field, potassium.A, i % 2 ? '#67c8d5' : '#599dd9', { steps: 2, shell: 0.35 })
    const sur = protein(field, potassium.E, i % 2 ? '#9970bb' : '#8e78cc', { steps: 2, shell: 0.63 })
    field.rotation.y = (i * PI) / 2
    units.push({ kir, sur })
  }
  structure.scale.setScalar(0.048)
  const wall = bilayer(root, {
    wide: 18,
    deep: 6.4,
    step: 0.239,
    r: 0.111,
    half: 0.91,
    hole: (x, z) => Math.hypot(x, z) < 4.36,
  })
  const particles = drift(root, 140, 15)
  const badge = energy(root)
  const ligand = light(badge.g, gold, 2.62)
  const gate = workingChannel(root)
  const atp = energy(gate.g)
  const ions = instances(gate.g, bead, 15, tissue('#ffffff', { glow: 0.3 }))
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    particles(time)
    const turn = ease(t, 12, 21)
    structure.rotation.y = 0.62 + turn * 0.72
    const cut = ease(t, 23, 28)
    wall.g.visible = settings.anatomy && cut < 0.28
    for (const { kir, sur } of units) {
      kir.fade(1 - cut)
      sur.fade(1 - cut)
      const clear = span(t, 13, 17, 22, 24)
      kir.skin((settings.surface ? 0.35 : 0.015) * (1 - cut) * (1 - 0.8 * clear))
      sur.skin((settings.surface ? 0.63 : 0.01) * (1 - cut) * (1 - 0.87 * clear))
    }
    const p = world(structure, bindingSite)
    const bind = ease(t, 15, 22)
    badge.g.position.copy(p).add(V(0.05, -1.94, 0.39).multiplyScalar(1 - bind))
    appear(badge.g, span(t, 13, 17, 23, 27), 1.52)
    ligand.material.opacity = 0.69
    appear(gate.g, cut)
    const closing = experiment ? variant : ease(t, 38, 44)
    gate.pose(1 - closing)
    gate.wall.g.visible = settings.anatomy
    atp.g.position.set(0.92, -1.74 - (1 - closing) * 1.17, 0.35)
    appear(atp.g, experiment ? closing : span(t, 36, 40, 60, 61), 1.41)
    ions.count = 0
    for (let j = 0; j < 14; j++) {
      const v = loop(j / 14 + time * 0.172)
      if (closing > 0.57 && v > 0.35 && v < 0.69) continue
      const y = -3.5 + v * 7
      const x = Math.sin(j * 22 + time * 0.34) * (0.095 + ease(Math.abs(y), 1.23, 2.94) * 0.91)
      ions.addAt([x, y, 0.18], cream, 0.123)
    }
    ions.flush()
    const view = shot(t, [
      [0, [0, -1, 0], 17.38, 0.02, 0.31],
      [9, [0, -0.59, 0], 17.58, 0.38, 1.29],
      [15, [0, -1.56, 0], 11.26, 0.11, 0.08],
      [21, p, 5.36, 0.18, -0.39],
      [28, [0, -0.39, 0], 9.65, 0.03, 0.19],
      [34, [0, 0, 0], 8.02, -0.32, 0.11],
      [43, [0.17, -0.46, 0], 6.62, 0.18, 0.17],
      [56, [0, 0, 0], 9.54, -0.05, 0.22],
    ])
    return {
      ...view,
      marks: {
        katp: t < 23 ? [0.13, -0.44, 0.29] : [0.95, 0, 0.31],
        sur: world(units[0].sur.g, units[0].sur.center),
        pore: [0, 0.78, 0],
        atp: t < 25 ? badge.g : atp.g,
        potassium: [0.05, -2.14, 0.18],
      },
      tint: '#253555',
      angstrom: t < 23 ? 0.048 : null,
      strip:
        t < 23
          ? 'Human KATP · nucleotide-bound fold'
          : closing > 0.7
            ? 'Closed · less K⁺ leaves'
            : 'Open · K⁺ outward',
    }
  }
}

// Diagram of the conducting and nonconducting states. The same pair of
// subunits limits the aperture and the ion path.
export function workingChannel(parent, color = '#84a8ef') {
  const g = group(parent)
  const wall = bilayer(g, {
    wide: 9,
    deep: 2.53,
    z: -0.51,
    step: 0.197,
    r: 0.094,
    half: 0.81,
    hole: (x) => Math.abs(x) < 1.17,
  })
  const blades = []
  for (const s of [-1, 1]) {
    ell(g, tissue(color, { texture: 4 }), [s * 0.99, 0, -0.15], 0.407, 1.36, 0.73)
    const flap = group(g, s * 0.715, 0.63, 0)
    ell(flap, tissue(color, { texture: 3 }), [0, -0.78, 0], 0.304, 1.086, 0.48)
    const bands = instances(flap, bead, 37)
    for (let j = 0; j < 34; j++) {
      const a = j * 0.7
      bands.addAt(
        [0.15 * sin(a), 0.12 - j * 0.056, 0.43 + 0.14 * cos(a)],
        j % 3 ? color : '#c1eff3',
        0.112,
      )
    }
    bands.flush()
    blades.push({ s, flap })
  }
  return {
    g,
    wall,
    pose(open) {
      for (const { s, flap } of blades) flap.rotation.z = s * mix(-0.356, 0.032, open)
    },
  }
}

export function voltage(root) {
  const left = workingChannel(root, '#7997ef'),
    right = workingChannel(root, '#be8ced')
  left.g.position.x = -4.5
  right.g.position.x = 4.5
  const k = instances(root, bead, 65, tissue('#ffefb6', { glow: 0.33 })),
    ca = instances(root, bead, 130, tissue('#b4eff1', { glow: 0.5 }))
  const marks = instances(root, rod, 200, tissue('#ffffff', { glow: 0.21 }))
  const halo = light(root, sky, 5.7, [4.57, -1.37, 0.14])
  const voltage = light(root, gold, 6, [0, -0.61, -0.41])
  const dust = drift(root, 190, 17)
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    const shut = ease(t, 5, 11)
    const depol = ease(t, 11, 20)
    const pulse = span(t, 23, 29, 41, 47)
    const on = experiment ? variant : pulse
    left.wall.g.visible = right.wall.g.visible = settings.anatomy
    left.pose(1 - shut)
    right.pose(on)
    dust(time)
    k.count = ca.count = marks.count = 0
    for (let i = 0; i < 11; i++) {
      const u = loop(time * 0.2 + i / 11)
      if (u < 0.33 || shut < 0.56 || u > 0.665) {
        k.addAt(
          [
            -4.5 + sin(i + time * 0.32) * (0.119 + 1.07 * ease(Math.abs(u - 0.5), 0.18, 0.39)),
            u * 8 - 4,
            0.13,
          ],
          gold,
          0.134,
        )
      }
    }
    for (let i = 0; i < 27; i++) {
      const u = loop(i / 27 + time * 0.261)
      const y = 3.8 - u * 7.53
      if (on < 0.72 && y < 1.3) continue
      ca.addAt(
        [4.5 + cos(i * 8.3 + time * 0.43) * (0.107 + 1.3 * ease(Math.abs(y), 1.06, 2.8)), y, 0.22],
        sky,
        0.098,
      )
    }
    for (let i = 0; i < 49; i++) {
      const x = 0.89 + loop(i * 0.6259) * 7
      ca.addAt([x, 1.45 + loop(3 * i * 0.277 + time * 0.125) * 2.53, -0.8 + sin(i)], sky, 0.079)
    }
    for (let i = 0; i < 24; i++) {
      const x = mix(-8.35, 8.35, i / 23)
      if (Math.abs(Math.abs(x) - 4.5) < 1.25) continue
      const mask = i % 3 === 0 ? 1 : 1 - 0.91 * depol * span(t, 10, 20, 42, 51)
      const y = -1.34
      const c = '#9bbafe'
      marks.stick([x - 0.117 * mask, y, 0.31], [x + 0.117 * mask, y, 0.31], 0.029 * mask, c)
    }
    halo.material.opacity = 0.52 * on
    voltage.position.x = mix(-4.5, 4.5, depol)
    voltage.material.opacity = 0.39 * span(t, 10, 13, 20, 24)
    k.flush()
    ca.flush()
    marks.flush()
    const view = shot(t, [
      [0, [-4.5, 0, 0], 8.44, -0.12, 0.21],
      [8, [-4.5, 0, 0], 8, 0.15, 0.11],
      [14, [-2.71, 0, 0], 10.62, -0.26, 0.18],
      [20, [0.36, -0.62, 0], 16.58, 0.12, 0.23],
      [27, [4.47, 0.16, 0], 8.17, 0.33, 0.07],
      [36, [4.47, -0.56, 0], 7.71, -0.25, 0.11],
      [45, [4.35, -0.82, 0], 9.41, 0.17, 0.04],
      [53, [0.11, -0.11, 0], 16.5, -0.245, 0.27],
    ])
    return {
      ...view,
      marks: {
        potassium: [-4.5, -1.76, 0.1],
        katp: [-3.85, 0.25, 0.42],
        voltage: [-0.41, -1.28, 0],
        calcium: [4.57, on > 0.4 ? -1.68 : 1.82, 0.25],
        caGate: [5.31, 0.14, 0.62],
      },
      strip:
        t < 10
          ? 'Less positive charge leaves'
          : t < 23
            ? 'Inside becomes less negative'
            : on > 0.71
              ? 'Ca²⁺ enters'
              : 'Ca²⁺ gate closed',
      tint: '#1b3854',
    }
  }
}
