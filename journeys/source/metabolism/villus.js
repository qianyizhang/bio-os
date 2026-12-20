import {
  T,
  V,
  group,
  curve,
  grid,
  mesh,
  fade,
  instances,
  tube,
  light,
  point,
  seed,
  cos,
  sin,
  tau,
  PI,
  ease,
  span,
  shot,
  tissue,
  bead,
  gold,
  cream,
  loop,
} from './art.js'
import { flow } from './blood.js'
import { drift, hex } from './molecules.js'
import { landscape, projection } from './mucosa.js'

// A patch of one apical membrane comes into focus only in the final approach.
// The bases follow the same surface, even in the grazing view.
function brushDetail(root, site) {
  const rand = seed(124)
  const form = grid(
    16,
    18,
    (u, v) => {
      const angle = u * tau
      const crown = (Math.max(0, v - 0.88) * PI) / 0.24
      const r = (0.0105 + 0.0075 * (1 - ease(v, 0, 0.24)) + 0.001 * sin(5 * v)) * cos(crown)
      return [
        r * sin(angle) + 0.013 * v * v,
        r * cos(angle) + 0.004 * sin(v * 4),
        0.15 * Math.min(v, 0.88) + 0.011 * sin(crown) - 0.017,
      ]
    },
    true,
  )
  const brush = instances(root, form, 39, tissue('#fff4dc', { soft: true, shine: 32 }))
  const { side, normal } = site
  const q = new T.Quaternion().setFromRotationMatrix(
    new T.Matrix4().makeBasis(side, V().crossVectors(normal, side), normal),
  )
  for (let i = 0; i < 36; i++) {
    const a = i * 2.4,
      r = Math.sqrt(i / 36)
    const base = site.at(0.124 * r * cos(a), 0.024 * r * sin(a))
    const tilt = new T.Quaternion().setFromEuler(
      new T.Euler(0.16 * (rand() - 0.5), 0.15 * (rand() - 0.5), a * 0.23),
    )
    brush.addAt(
      base,
      new T.Color('#ffd78a').multiplyScalar(0.83 + 0.3 * rand()),
      1,
      1,
      0.83 + 0.27 * rand(),
      q.clone().multiply(tilt),
    )
  }
  brush.flush()
  return brush
}

export function villus(parent, accent) {
  const field = group(parent),
    root = group(parent)
  landscape(field)
  const site = projection(root, accent ?? '#ffd36a')
  const { primary, tip, apex } = site
  const brush = accent ? null : brushDetail(root, site)
  const upward = curve(
    [-0.25, -3.22, 0.14],
    [-0.39, -1.43, 0.21],
    [-0.4, -0.34, 0.19],
    [-0.54, 0.8, 0.04],
    [-0.57, 1.46, 0.03],
    [-0.45, 1.89, 0.13],
    [-0.25, 2.05, 0.11],
    [-0.03, 1.97, 0.09],
    [0.08, 1.68, 0.11],
    [0.12, 0.94, 0.09],
    [0.27, 0.19, 0.16],
    [0.29, -1.24, 0.18],
    [0.23, -3.2, 0.12],
  )
  const artery = tube(root, tissue('#fb4655', { opacity: 0.48, rim: 0.65 }), upward, 0.11, 144, 20)
  artery.renderOrder = 4
  const move = flow(root, upward, 0.083, 18, 12)
  let prior
  const rand = seed(722)
  for (let j = 0; j < 7; j++) {
    const start = point(upward, 0.089 + j * 0.058)
    const end = point(upward, 0.915 - j * 0.058)
    const strand = curve(
      ...Array.from({ length: 7 }, (_, i) => {
        const s = i / 6
        return start
          .clone()
          .lerp(end, s)
          .add(
            V(
              0.085 * sin(j * 1.26 + i),
              0.17 * sin(s * tau + j * 3.4) + 0.18 * (rand() - 0.5),
              0.26 * sin(PI * s),
            ).multiplyScalar(sin(PI * s)),
          )
      }),
    )
    tube(root, j % 2 ? '#df5460' : '#bd4162', strand, 0.027, 42, 10)
    if (prior)
      for (const u of [0.21, 0.73]) {
        const a = point(prior, u + 0.18 * rand()),
          b = point(strand, u + 0.17 * rand())
        tube(
          root,
          '#db5361',
          [
            a,
            a
              .clone()
              .lerp(b, 0.44)
              .add(V(0.14 * (rand() - 0.5), 0.018, 0.025)),
            b,
          ],
          0.016,
          16,
          7,
        )
      }
    prior = strand
  }
  const lacteal = curve(
    [0.056, -3.42, -0.05],
    [0, -1.16, -0.12],
    [-0.06, 0.3, -0.13],
    [-0.21, 1.13, -0.19],
    [-0.23, 1.55, -0.13],
  )
  const duct = grid(36, 64, (u, v) => {
    const a = u * tau,
      theta = (Math.max(0, v - 0.935) * PI) / 0.13
    const r = (0.158 + 0.028 * sin(9 * v) + 0.013 * cos(3 * a + 7 * v)) * cos(theta)
    return point(lacteal, Math.min(1, v / 0.935)).add(V(r * sin(a), 0.174 * sin(theta), r * cos(a)))
  })
  mesh(root, duct, tissue('#46d1b0', { opacity: 0.82, texture: 2.7, rim: 0.46 }))
  const beads = instances(root, bead, 12, tissue('#fffcdf', { glow: 0.39 }))
  const uptake = instances(root, hex, 12, tissue('#ffd084', { glow: 0.24 }))
  const halo = light(root, accent ?? gold, 0.99, tip)
  return {
    primary,
    tip,
    apex,
    upward,
    field,
    animate(t, opening, detail, focus, settings) {
      field.visible = settings.anatomy
      site.section(opening, detail, focus)
      halo.material.opacity = 0.29 * focus * (1 - detail)
      if (brush) {
        fade(brush, ease(t, 48, 51))
      }
      const time = settings.activity ? t : 0
      move(time)
      beads.count = uptake.count = 0
      for (let i = 0; i < 9; i++) {
        const p = point(lacteal, 1 - loop(i / 9 + time * 0.123))
        beads.addAt(p.add(V(0.053 * sin(i), 0, 0.119)), cream, 0.03)
        const sugar = point(upward, 0.5 + loop(0.047 * time + i / 9) * 0.37)
        sugar.z += 0.099
        uptake.addAt(sugar, gold, 0.04, 0.04, 0.05)
      }
      beads.flush()
      uptake.flush()
    },
  }
}

export function villi(root) {
  const tissue = villus(root)
  const { primary, tip } = tissue
  const specks = drift(root, 170, 12)
  return (t, { settings }) => {
    const open = span(t, 15, 23, 36, 44)
    tissue.animate(t, open, ease(t, 42, 47), ease(t, 40, 45), settings)
    specks(settings.activity ? t : 0)
    const view = shot(t, [
      [0, [0, -0.45, -2], 14, 0.56, 0.63],
      [9, [0, 0.23, -1.12], 10.2, 0.21, 0.51],
      [16, [0, 0.04, 0], 7.9, -0.19, 0.22],
      [22, [0, 0, 0], 7.65, -0.08, 0.08],
      [28, [0, 0.94, 0], 4.89, 0.14, 0.04],
      [35, [0, 0.14, 0.02], 5.52, -0.17, 0.2],
      [42, [0, 0.74, 0.15], 6.33, 0.19, 0.22],
      [48, primary, 2.19, 0.3, 0.38],
      [54, tip, 0.64, -1.08, 0.17, -1.51],
      [58, tip, 0.29, -1.41, 0.12, -1.56],
    ])
    return {
      ...view,
      marks: {
        villus: tissue.apex,
        lining: primary,
        vessel: point(tissue.upward, 0.4),
        lymph: [-0.159, 0.9, 0.01],
        brush: tip,
      },
      tint: '#43203a',
      depth: 1.72,
      backdrop: tissue.field,
      strip:
        t < 18
          ? 'Villi · tissue folds'
          : t < 40
            ? 'Section · inside a villus'
            : t < 50
              ? 'One enterocyte'
              : 'Microvilli · parts of one cell',
    }
  }
}
