import {
  T,
  V,
  group,
  mesh,
  ell,
  ring,
  light,
  world,
  shot,
  instances,
  bead,
  tissue,
  seed,
  appear,
  PI,
  cos,
  sin,
  span,
  ease,
  gold,
  mint,
  sky,
  violet,
} from '../../../journeys/source/metabolism/art.js'
import { staticBand } from '../../../journeys/source/shared/forms.js'
import { residue as sideGroup } from '../../../journeys/source/dna/message.js'
import { sweep } from '../art/body.js'
import { nucleotide } from '../art/energy.js'
import { factor } from '../art/strand.js'
import { kaiC, dial } from './actors.js'
import { planet, anticipation, constant, setting } from './sky.js'
import { revealPath } from '../../../journeys/source/shared/reveal.js'
import { earth, stars } from '../art/planet/globe.js'

export function tubeScene(root) {
  const vial = group(root)
  const glass = tissue('#85dffc', { opacity: 0.122, shine: 99, rim: 1.6, side: T.DoubleSide })
  const profile = []
  for (let i = 0; i <= 16; i++) {
    const a = (i * PI) / 32
    profile.push(new T.Vector2(1.41 * sin(a), -1.76 - 1.41 * cos(a)))
  }
  mesh(
    vial,
    new T.LatheGeometry([...profile, new T.Vector2(1.41, 0.86), new T.Vector2(0.01, 0.86)], 72),
    tissue('#14958a', { opacity: 0.22, side: T.DoubleSide, shine: 53, rim: 0.86, texture: 4 }),
  )
  const tubeWall = mesh(
    vial,
    new T.LatheGeometry([...profile, new T.Vector2(1.41, 3.4)], 72),
    glass,
  )
  tubeWall.scale.setScalar(1.04)
  ring(vial, '#86d0e3', [0, 3.54, 0], 1.47, 0.071).rotation.x = PI / 2
  ring(vial, '#62cfba', [0, 0.86, 0], 1.41, 0.018).rotation.x = PI / 2
  for (let j = 0; j < 10; j++) {
    const arc = mesh(
      vial,
      new T.TorusGeometry(1.47, 0.016, 5, 16, j % 2 ? 0.23 : 0.48),
      tissue('#b7dae7', { glow: 0.2 }),
      [0, j * 0.48 - 1.61, 0],
    )
    arc.rotation.x = -PI / 2
    arc.rotateZ(-1.12)
  }
  const a = factor(root, '#e77f84', 3),
    b = factor(root, '#a777c9', 2)
  const c = kaiC(root)
  c.pose(1, false)
  const atp = nucleotide(root, 0.62)
  a.scale.setScalar(0.283)
  b.scale.setScalar(0.31)
  c.g.scale.setScalar(0.0066)
  const rng = seed(343)
  const dots = instances(root, bead, 97)
  for (let i = 0; i < 97; i++) {
    const theta = i * 2.4,
      r = rng() * 1.14
    dots.addAt(
      [r * sin(theta), rng() * 3 - 0.23 - 2.19, r * cos(theta)],
      [mint, '#df7a73', '#ac89e5'][i % 3],
      0.018 + rng() * 0.031,
    )
  }
  dots.flush()
  return (t, { settings, reduce }) => {
    const s = settings.activity && !reduce ? t : 0
    vial.visible = settings.anatomy
    dots.visible = settings.activity
    a.position.set(-0.62 + 0.07 * cos(s * 0.54), -0.47, 0.17)
    b.position.set(0.65, -0.56 + 0.09 * cos(s), 0.26)
    c.g.position.set(0.05, -1.16, 0.3)
    c.g.rotation.x = 0.9 + s * 0.07
    atp.pose(V(0.35 + 0.1 * sin(s), -0.29, 0.66), V(), 0.13 * sin(s))
    return {
      ...shot(t, [
        [0, [0, 0.12, 0], 10.43, 0.67, 0.2],
        [7, [0, -0.19, 0], 7.11, -0.21, 0.06],
        [12, [0.09, -0.67, 0.42], 2.98, 0.14, 0.09],
        [20, [0.12, -0.96, 0.18], 3.14, -0.32, 0.13],
        [28, [0, -1.16, 0.3], 1.15, 0.11, 0.45],
      ]),
      tint: '#143d47',
      marks: { atp: atp.g, tube: V(0.06, -0.9, 0.25) },
      strip: t < 9 ? 'Cell-free solution' : 'KaiA · KaiB · KaiC · ATP',
    }
  }
}

export function rings(root) {
  const model = kaiC(root)
  const site = world(model.pair)
  const cut = revealPath()
  const normal = model.ribbon.material
  cut.softenGroup(model.ribbon, 0.99)
  const veil = model.ribbon.material
  return (t, { settings }) => {
    model.pose(settings.anatomy ? 1 - ease(t, 16, 26) : 0, t >= 19)
    const pose = shot(t, [
      [0, [0, 0, 0], 7.1, 0.07, 1.48],
      [9, [0, 0, 0], 7.81, 0.23, 0.97],
      [16, [0, 0, 0], 7.66, -0.36, 0.13],
      [24, [0, 0.39, 0.99], 6.56, 1.46, 0.19],
      [29, site, 2.47, 2.91, 0.28],
      [39, site, 0.94, 3.25, 0.32],
    ])
    model.ribbon.material = t > 23 && settings.reveal ? veil : normal
    return {
      ...pose,
      beforeDraw(camera) {
        cut.follow(camera, model.g, model.ser.position, model.thr.position, 6.1, ease(t, 23, 29))
      },
      marks: { kai: t < 18 ? model.g : model.pivot, pair: model.pair },
      strip: t < 19 ? 'PDB 1TF7 · six subunits' : 'Chain A · neighbors hidden',
      tint: '#142d50',
    }
  }
}

function residue(root, left) {
  const x = left ? -1.12 : 1.12
  const c = left ? violet : sky
  const body = group(root, x, 0, 0)
  const material = tissue(c, { texture: 2.67, rim: 0.41, soft: true })
  const lean = left ? -0.16 : 0.13
  sweep(body, material, [
    [0, -0.33, 0, 0.01],
    [0, 0.04, 0, 0.47, 0.36],
    [lean, 0.46, 0.09, 0.31, 0.29],
    [lean * 0.65, 0.91, 0.18, 0.21],
    [0, 1.06, 0.19, 0.12],
    [0, 1.1, 0.19, 0.01],
  ])
  if (!left)
    ell(body, material, [0.42, 0.56, 0.21], 0.52, 0.47, 0.48, sideGroup).rotation.z = 0.57
  // A single lobed gold mark represents the whole phosphate in this diagram.
  const mark = group(body, 0, 1.02, 0.19)
  const cap = tissue(gold, { glow: 0.18, rim: 0.5 })
  const label = group(mark, 0, 0.34, 0)
  ell(label, cap, V(), 0.64, 0.73, 0.68, sideGroup).rotation.z = 0.46
  light(label, gold, 1.5, V(), 0.54)
  return { body, mark, label }
}

export function forms(root) {
  const fiber = group(root)
  const sideChains = group(fiber)
  const a = residue(fiber, true),
    b = residue(fiber, false)
  // Carry the ribbon silhouette through the switch from 1TF7 to the enlarged pair.
  const ribbon = tissue('#6983aa', { side: T.DoubleSide, rim: 0.44, soft: true })
  staticBand(
    fiber, ribbon, [a.body.position, V(0, -0.19, -0.15), b.body.position],
    0.21, 0.08, 32, 0.055,
  )
  for (const side of [-1, 1]) {
    const line = [
      V(side * 1.12, 0, 0),
      V(side * 2.28, -0.34, -0.13),
      V(side * 3.08, -0.07, -0.6),
      V(side * 4.21, -0.4, -1.4),
      V(side * 4.7, -1.65, -2.64),
      V(side * 3.11, -2.4, -3.7),
      V(side * 2.1, -3.4, -4.3),
      V(side * 3.6, -6.7, -5.3),
    ]
    staticBand(sideChains, ribbon, line, 0.26, 0.09, 75, side * 0.075)
  }
  const arc = dial(root, mint)
  arc.g.position.set(0, -1.12, -0.64)
  arc.g.scale.setScalar(0.43)
  return (t, { experiment, variant, settings }) => {
    sideChains.visible = settings.anatomy
    const first = span(t, 8, 11, 27, 30) + span(t, 46, 49, 56, 58)
    const second = span(t, 17, 20, 36, 39) + ease(t, 56, 59)
    const thr = experiment ? 1 - variant : first
    const ser = experiment ? variant : second
    appear(a.mark, ser)
    appear(b.mark, thr)
    arc.g.visible = settings.anatomy && t >= 45 && !experiment
    arc.point(t < 57 ? 0.52 : 3.72)
    const view = shot(t, [
      [0, [0, 0.26, 0], 7.06, 0.24, 0.29],
      [10, [0.37, 0.54, 0.02], 5.84, -0.17, 0.14],
      [20, [0, 0.74, 0], 6.46, 0.11, 0.05],
      [30, [-0.29, 0.62, 0], 6.35, -0.29, 0.13],
      [41, [0, 0, 0], 7.2, 0.23, 0.19],
      [51, [0, 0.02, 0], 7.25, 0, 0.04],
      [69, [0, 0.02, 0], 7.25, 0, 0.04],
    ])
    return {
      ...view,
      marks: {
        pair: V(),
        thr: b.body,
        ser: a.body,
        phosphate: ser > 0 ? a.label : b.label,
        phase: arc.g,
      },
      strip: 'S431 · serine | T432 · threonine',
      tint: '#302049',
    }
  }
}

function pace(root) {
  const model = kaiC(root)
  const icon = nucleotide(root, 2.42)
  const slow = dial(root, sky),
    fast = dial(root, gold)
  slow.g.position.set(-1.88, 0, 0)
  fast.g.position.set(1.88, 0, 0)
  model.g.position.set(0, 0, -0.82)
  return (t, { settings }) => {
    const compare = span(t, 25, 29, 44, 48)
    const scale = 1 - compare
    model.pose(settings.anatomy ? 1 - 0.81 * span(t, 6, 11, 23, 27) : 0, false)
    model.g.visible = scale > 0.003
    model.g.scale.setScalar(0.043 * scale)
    appear(slow.g, compare)
    appear(fast.g, compare)
    slow.point((t - 26) * 0.47)
    fast.point((t - 26) * 0.78)
    icon.g.visible = icon.phosphate.visible = t > 7 && t < 27
    icon.pose(V(0.01, 0.01, 2.18), V(0.88, 0.46, 0.18).multiplyScalar(ease(t, 14, 20)))
    return {
      ...shot(t, [
        [0, [0, 0, 0], 9.11, 0.38, 0.25],
        [10, [0, 0.32, 0.48], 7.64, -0.17, 0.12],
        [19, [0, 0, 1.3], 5.96, 0.05, 0.25],
        [27, [0, 0.04, 0], 9.77, 0, 0],
        [44, [0, 0, 0], 9.81, 0.17, 0.07],
        [54, [0, 0, 0], 8.18, -0.17, 1.21],
      ]),
      marks: { kai: model.g, energy: t < 27 ? icon.g : fast.g, adp: icon.g, period: slow.tip },
      tint: '#17294a',
      strip:
        t < 27
          ? 'Average for isolated KaiC · per subunit'
          : t < 46
            ? 'Relative pace · schematic'
            : 'What sets the pace?',
    }
  }
}
function history(root) {
  const model = kaiC(root)
  return (t, { settings }) => {
    model.pose(settings.anatomy ? 1 : 0.15, false)
    return {
      ...shot(t, [
        [0, [0, 0, 0], 7.6, 0.22, 0.61],
        [10, [0, 0, 0], 8.7, 0.14, 1.51],
      ]),
      tint: '#0f2944',
      marks: { kai: model.g },
      strip: 'The KaiC ring · PDB 1TF7',
    }
  }
}
function worldView(root) {
  const body = earth(root)
  stars(root)
  return (t, { settings }) => {
    body.pose(0.68 + t * 0.175, t, settings)
    return {
      ...shot(t, [
        [0, [0, 0, 0], 8.92, 0.21, 0.16],
        [12, [0, 0, 0], 7.7, -0.12, 0.09],
        [35, [0, 0, 0], 13.38, 0.16, 0.23],
      ]),
      marks: { planet: V(-0.7, 0.12, 2.34), edge: V(0.48, 0, 2.4) },
      dust: false,
      tint: '#061427',
      strip: 'Earth · a recurring cycle',
    }
  }
}
export const builders = {
  planet,
  anticipation,
  constant,
  tube: tubeScene,
  rings,
  forms,
  pace,
  setting,
  history,
  world: worldView,
}
