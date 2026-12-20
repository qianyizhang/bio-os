import { isletModel } from '../metabolism/pancreas.js'
import { abdomen, gutToLiver, isletSite } from '../metabolism/abdomen.js'
import {
  T,
  V,
  group,
  mesh,
  tissue,
  ell,
  ring,
  tube,
  curve,
  point,
  instances,
  grid,
  bar,
  bead,
  cube,
  light,
  shot,
  stain,
  loop,
  ease,
  span,
  world,
  fade,
  appear,
  mint,
  gold,
  sky,
  blue,
  cos,
  sin,
  tau,
  PI,
} from '../metabolism/art.js'
import { drift, hex } from '../metabolism/molecules.js'
import { epithelium } from '../metabolism/mucosa.js'
import { villus } from '../metabolism/villus.js'
import { flow } from '../metabolism/blood.js'

const rose = '#fb68ab'
function material(c, opacity = 0.43) {
  return tissue(c, { opacity, shine: 74, specular: 0x628797, rim: 0.73, side: T.DoubleSide })
}

// The clinical experiment matched the blood glucose profiles. The glass
// and fluid bag identify routes, never the quantities that were given.
export function experiment(root) {
  const drink = group(root, -2.12, 0, 0),
    infusion = group(root, 2.03, 0.97, 0)
  mesh(
    drink,
    grid(88, 32, (u, v) => {
      const r = 1.1 + 0.17 * v + 0.022 * cos(u * 20 * PI)
      return [r * cos(tau * u), 3.33 * v - 1.73, r * sin(tau * u)]
    }),
    material('#81ddeb', 0.23),
  )
  for (const [y, r] of [
    [1.6, 1.27],
    [-1.74, 1.11],
  ]) {
    ring(drink, material('#cef4ff', 0.53), [0, y, 0], r, 0.044).rotation.x = PI / 2
  }
  mesh(drink, new T.CylinderGeometry(1.169, 1.068, 2.29, 72), material('#5bb2cc', 0.38), [0, -0.45, 0])
  const surface = mesh(drink, grid(88, 11), material('#b2eced', 0.39))
  ell(infusion, material('#bcd4ed', 0.34), [0, 0, 0], 2.64, 3.14, 0.47, cube)
  ell(infusion, material('#61b6cc', 0.54), [0, -0.39, 0], 2.41, 2.08, 0.55, cube)
  ring(infusion, '#bedddd', [0, 1.65, 0], 0.172, 0.049)
  for (const s of [-1, 1]) {
    tube(
      infusion,
      material('#c2f5ff', 0.76),
      [
        [s * 1.23, 1.34, 0],
        [s * 1.24, 0.43, 0.02],
        [s * 1.25, -0.75, 0],
        [s * 1.21, -1.28, 0.034],
      ],
      0.023,
    )
    bar(infusion, sky, [s * 0.37, -1.42, 0], [s * 0.36, -1.86, 0], 0.109)
    bar(infusion, '#cadce5', [s * 0.37, -1.81, 0], [s * 0.36, -1.94, 0], 0.128)
    for (let j = 0; j < 11; j++) {
      const y = -1.1 + j * 0.193
      bar(infusion, '#afe5e1', [s * 0.94, y, 0.295], [s * (j % 2 ? 0.84 : 0.73), y, 0.295], 0.017)
    }
  }
  const line = curve(
    [0.36, -1.9, 0],
    [0.36, -2.21, 0.06],
    [0.53, -3.34, 0.27],
    [1.83, -3.61, 0.34],
    [2.53, -3.26, 0.1],
    [2.52, -2.58, 0.08],
    [1.78, -2.51, -0.26],
    [1.23, -3.59, -0.2],
    [2.44, -4.73, 0.11],
  )
  tube(infusion, material('#85d3ea', 0.57), line, 0.06, 126, 16)
  bar(infusion, material('#a5d0eb', 0.59), [0.36, -2.08, 0.04], [0.38, -2.81, 0.13], 0.186)
  const grains = instances(root, hex, 154, tissue('#ffdf87', { glow: 0.52 }))
  const drops = instances(infusion, bead, 17, tissue('#a0def2', { glow: 0.42 }))
  const aim = light(root, gold, 5.02)
  const glint = light(root, sky, 4.31, [2.13, 0.07, 0.01])
  const dust = drift(root, 170, 17)
  return (t, { settings }) => {
    const time = settings.activity ? t : 0
    dust(time)
    surface.geometry.reshape((u, v) => {
      const y = 0.692 + 0.038 * v * sin(6 * u * PI + time * 1.45) + 0.02 * sin(time + v * 4)
      return [1.17 * v * cos(u * tau), y, 1.17 * v * sin(u * tau)]
    })
    grains.count = drops.count = 0
    for (let i = 0; i < 61; i++) {
      const a = i * 2.4 + sin(time * 0.33 + i) * 0.18,
        r = 0.93 * Math.sqrt((i + 0.5) / 61)
      const y = -1.49 + 2.05 * loop(i * 0.618 + 0.028 * time)
      grains.addAt([-2.12 + r * cos(a), y, r * sin(a)], gold, 0.078, 0.078, 0.078, [
        a * 0.18,
        0.17,
        i + time * 0.37,
      ])
      grains.addAt(
        [2.03 + 0.937 * sin(473 * i), y + 1.13, 0.13 * cos(41 * i)],
        gold,
        0.058,
        0.058,
        0.058,
        [0.26, i * 0.11, i + time * 0.39],
      )
    }
    for (let i = 0; i < 14; i++) {
      const u = loop(time * 0.23 + i / 14)
      const p = point(line, u)
      const r = 0.101 - 0.071 * ease(u, 0.07, 0.14)
      drops.addAt(p, sky, r, r * 1.22, r)
    }
    grains.flush()
    drops.flush()
    aim.position.set(-2.17, -0.12, 0.11)
    aim.material.opacity = 0.22 * span(t, 4, 7, 11, 15)
    glint.material.opacity = 0.24 * span(t, 10, 15, 20, 24)
    const view = shot(t, [
      [0, [-0.13, 0.02, 0], 10.52, 0.27, 0.23],
      [4, [-0.25, 0.18, 0.13], 8.97, -0.09, 0.28],
      [9, [-2.02, -0.14, 0.16], 5.97, -0.32, 0.35],
      [14, [1.52, 0.18, 0.25], 7.86, 0.19, 0.17],
      [20, [2.24, -1.13, 0.08], 5.57, 0.39, 0.16],
      [24, [2.39, -1.51, 0.14], 3.26, -0.04, 0.09],
    ])
    return {
      ...view,
      marks: {
        drink: [-2.1, -0.12, 0.62],
        iv: t < 16 ? [2.09, 0.48, 0.27] : world(infusion, [0.36, -2.46, 0.18]),
        glucose: t < 11 ? [-1.96, 0.29, 0.69] : [2.14, 0.48, 0.21],
      },
      tint: '#1e3e53',
      strip: t < 12 ? 'Day one · glucose by mouth' : 'Another day · intravenous glucose',
    }
  }
}

// One population geometry, one glucose field. Only the response and gut
// messages differ between the paired views. These symbols are qualitative.
export function match(root) {
  const path = curve(
    [-9, 0, -0.72],
    [-5, -0.2, -0.14],
    [-1, -0.05, 0.29],
    [2, 0.28, 0.15],
    [5, 0.11, -0.41],
    [9, -0.12, -0.56],
  )
  const wall = tube(root, tissue('#db4568', { opacity: 0.19, rim: 0.54 }), path, 1.48, 117, 47)
  const red = flow(root, path, 0.86, 11, 19.1)
  const glucose = instances(root, hex, 112, tissue('#ffc975', { glow: 0.43 }))
  const hormone = instances(root, bead, 210, tissue('#cfffe6', { glow: 0.38 }))
  const incretins = instances(root, bead, 90, tissue('#ffdefa', { glow: 0.39 }))
  const hero = group(root)
  ell(hero, mint, [0, 0, 0], 0.154, 0.094, 0.113)
  ell(hero, blue, [0.066, 0.035, 0.047], 0.082, 0.089, 0.092)
  light(hero, mint, 0.77)
  const gip = group(root)
  for (let j = 0; j < 11; j++)
    ell(gip, '#ae90ff', [(j - 5) * 0.042, 0.061 * cos(j * 1.34), 0.044 * sin(j * 1.34)], 0.051)
  light(gip, '#ba98ff', 0.82)
  const goldUnit = ell(root, tissue(gold, { glow: 0.32 }), [0.09, 0.37, 1.27], 0.089, 0.089, 0.089, hex)
  const gi = group(root)
  for (let j = 0; j < 10; j++)
    ell(
      gi,
      j < 3 ? '#f596ca' : rose,
      [(j - 5) * 0.041, 0.061 * cos(j * 1.71), 0.041 * sin(j * 1.71)],
      0.05,
    )
  light(gi, rose, 1.11)
  const dust = drift(root, 205, 19)
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    const oral = experiment ? Number(variant === 0) : ease(t, 7, 12)
    red(time)
    dust(time)
    glucose.count = hormone.count = incretins.count = 0
    wall.visible = settings.anatomy
    for (let j = 0; j < 49; j++) {
      const u = loop(j * 0.0863 + time * 0.076)
      const p = point(path, u).add(
        V(0, 1.09 * cos(j * 7.9 + time * 0.18), 0.68 + 0.37 * sin(j * 2.3 + time * 0.34)),
      )
      glucose.addAt(p, gold, 0.083, 0.083, 0.083, [0.47, 0.23, j + time * 0.19])
      const v = loop(0.368 * j + time * 0.071)
      const q = point(path, v).add(V(0, 0.88 * sin(j * 3.4 + time * 0.26), 0.52 + 0.57 * cos(j * 2.31)))
      const r = (j % 5 === 0 ? 1 : oral) * 0.092
      if (r > 0.001) {
        hormone.addAt(q, mint, r, r * 0.69, r)
        hormone.addAt(q.clone().add(V(0.041, 0.032, 0.019)), blue, r * 0.63)
      }
      if (j % 5 === 2 && oral > 0.08) {
        const h = point(path, loop(v + 0.161)).add(V(0, 0.81 * cos(j + time * 0.32), 0.83))
        for (let i = 0; i < 5; i++) {
          incretins.addAt(
            h.clone().add(V(0.037 * i, 0.036 * sin(i * 1.51), 0.022 * cos(i))),
            j % 2 ? rose : '#a88ef5',
            0.04 * oral,
          )
        }
      }
    }
    glucose.flush()
    hormone.flush()
    incretins.flush()
    hero.position.set(0.13 + 0.61 * sin(time * 0.49), 0.24 + 0.32 * cos(time * 0.53), 1.42)
    gi.position.set(1.56 + 0.37 * sin(time * 0.71), -0.09 - 0.34 * cos(time * 0.45), 1.43)
    gi.rotation.z = 0.34 * sin(time)
    appear(gi, oral)
    gip.position.set(-0.19 + 0.21 * sin(time * 0.32), -0.42 + 0.21 * cos(time * 0.52), 1.34)
    gip.rotation.z = -0.29 + 0.36 * sin(time * 0.58)
    appear(gip, oral)
    goldUnit.position.set(0.14 + 0.79 * sin(time * 0.73), 0.37 + 0.21 * cos(time * 0.47), 1.27)
    const view = shot(t, [
      [0, [-1.16, 0, 0.2], 6.45, -0.43, 0.17],
      [6, [0, -0.17, 0.4], 6.66, -0.13, 0.23],
      [12, [0.23, 0.23, 0.61], 5.27, 0.21, 0.05],
      [18, [0.29, 0.24, 0.98], 4.11, 0.37, 0.21],
      [25, [0.54, 0.36, 0.52], 6.48, -0.16, 0.31],
      [29, [1, 0.11, 0.91], 5.34, -0.28, 0.18],
      [34, [1.71, 0.13, 1.39], 2.16, 0.37, 0.07],
    ])
    if (experiment)
      Object.assign(view, { target: V(0.56, 0.06, 0.32), span: 5.4, yaw: 0.09, pitch: 0.14 })
    return {
      ...view,
      marks: {
        glucose: goldUnit,
        blood: [0.88, 0.78, 0.86],
        insulin: hero,
        incretin: gi,
        glp1: gi,
        gip,
      },
      tint: '#452036',
      strip: oral > 0.5 ? 'By mouth · stronger insulin response' : 'IV · glucose rise matched',
      site: 'blood',
    }
  }
}

export function locate(root) {
  const land = villus(root, rose)
  return (t, { settings }) => {
    land.animate(t, 0, ease(t, 6, 10), 1, settings)
    return {
      ...shot(t, [
        [0, [0, 0.24, -1.17], 12.45, 0.41, 0.46],
        [6, [0, 0.43, 0.12], 6.94, -0.17, 0.18],
        [11, land.primary, 1.89, 0.23, 0.34],
        [14, land.primary, 1.07, -0.21, 0.43],
      ]),
      marks: { villus: land.apex, lining: land.primary, lcell: land.primary },
      strip: 'Small intestine · inside the lumen',
      tint: '#422339',
      depth: 1.72,
      backdrop: land.field,
    }
  }
}

// Open-type enteroendocrine cell. A narrow apex samples luminal contents,
// a broader basal pole holds granules close to a separate capillary.
export function lcell(root) {
  const env = group(root)
  const center = (v) => 0.16 * sin(v * PI * 1.43)
  const radius = (v) => 0.773 + 0.29 * sin(PI * v) + 0.171 * sin(v * 5.5) - 0.48 * ease(v, 0.41, 0.94)
  epithelium(env, { center, radius })
  const membrane = grid(80, 94, (u, v) => {
    const a = u * tau
    const end = PI * 0.5 * (Math.min(0, v - 0.127) / 0.127 + Math.max(0, v - 0.973) / 0.027)
    const r = radius(v) * cos(end) * (1 + 0.039 * cos(5 * a - 3 * v) + 0.053 * sin(3 * a + 4 * v))
    const h = v < 0.127 ? 0.127 * (1 + sin(end)) : v > 0.973 ? 0.973 + 0.027 * sin(end) : v
    return [center(v) + r * sin(a), 5 * h - 2.46, r * cos(a) + 0.09 * sin(5 * v)]
  })
  stain(membrane, (_, v) => new T.Color('#ee5796').lerp(new T.Color('#ffb4c6'), ease(v, 0.62, 1) * 0.9))
  mesh(
    root,
    membrane,
    tissue('#ffffff', {
      vertexColors: true,
      rim: 1.15,
      soft: true,
      texture: 2.1,
      opacity: 0.316,
      side: T.DoubleSide,
    }),
  ).renderOrder = 4
  const nucleus = grid(50, 39, (u, v) => {
    const a = u * tau,
      r = sin(PI * v) * (0.62 + 0.046 * cos(3 * a + 2 * v) + 0.027 * sin(6 * a - v * 6))
    return [
      0.144 + 0.11 * cos(v * 4) + r * sin(a),
      -0.057 - 0.819 * cos(PI * v) + 0.079 * sin(3 * a) * r,
      r * cos(a) - 0.23,
    ]
  })
  mesh(root, nucleus, tissue('#83367a', { soft: true, texture: 5.6, shine: 36 }))
  // Only the selected apex resolves into projections, against the continuous
  // border of its neighbours.
  const tuft = grid(18, 17, (u, v) => {
    const a = u * tau,
      theta = (PI * 0.5 * Math.max(0, v - 0.85)) / 0.15
    const r = (0.024 + 0.017 * (1 - ease(v, 0, 0.26))) * cos(theta)
    return [sin(a) * r + 0.025 * v * v, v * 0.28, cos(a) * r]
  })
  const brush = instances(root, tuft, 10, tissue('#ffb7c9', { soft: true, shine: 23 }))
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4,
      r = 0.143 * Math.sqrt(i / 10)
    brush.addAt(
      [center(1) + r * cos(a), 2.466, r * sin(a) - 0.083],
      '#ffa9bd',
      1,
      1 + 0.18 * sin(a),
      1,
      [0.2 * sin(a), a, -0.21 * cos(a)],
    )
  }
  brush.flush()

  // A few reserve packets in depth leave a clear sightline to the one
  // that moves. Keep its lumen around the peptide up to the basal face.
  const glass = tissue('#f986b5', { opacity: 0.36, rim: 0.96, shine: 54 })
  const fill = tissue('#d34180', { texture: 8, soft: true, opacity: 0.59 })
  for (const [x, y, z, r] of [
    [-0.49, -1.42, 0.15, 0.156],
    [0.45, -1.13, -0.21, 0.157],
    [-0.18, -1.81, -0.25, 0.23],
    [-0.49, -1.97, 0.17, 0.145],
    [0.49, -1.92, -0.32, 0.16],
    [0.03, -1.16, 0.36, 0.13],
    [0.694, -1.6, -0.12, 0.109],
  ]) {
    ell(root, glass, [x, y, z], r).renderOrder = 2
    ell(root, fill, [x - 0.028, y + 0.015, z], r * 0.68).renderOrder = 1
  }
  const packet = ell(root, tissue('#ffc0d8', { rim: 1, opacity: 0.41, shine: 53 }), [0, 0, 0], 0.307)
  packet.renderOrder = 3
  const path = curve(
    [-9, -3.46, 0.16],
    [-4.37, -3.29, -0.13],
    [-0.62, -3.51, -0.03],
    [1.78, -3.49, 0.27],
    [5, -3.14, 0.47],
    [9, -3.08, 0.12],
  )
  tube(root, tissue('#e6536d', { opacity: 0.37 }), path, 0.56, 108, 25)
  const red = flow(root, path, 0.358, 14, 16.7)
  const cargo = curve(
    [0.35, -1.52, 0.48],
    [0.18, -2.36, 0.22],
    [0.18, -2.63, 0.26],
    [0.41, -3.17, 0.31],
    [1.08, -3.47, 0.42],
    [2.57, -3.46, 0.47],
    [4.19, -3.26, 0.74],
  )
  const highlighted = group(root)
  const peptide = Array.from({ length: 19 }, (_, i) => [
    (i - 9) * 0.026,
    0.055 * cos(i * 0.86) + 0.024 * sin(i * 0.37),
    0.045 * sin(i * 0.86),
  ])
  tube(highlighted, tissue(rose, { glow: 0.44, rim: 0.63 }), peptide, 0.032, 70, 11)
  tube(highlighted, '#ffbed7', peptide.slice(0, 5), 0.033, 18, 11)
  light(highlighted, rose, 0.89)
  const flash = light(root, rose, 1.52, [0.18, -2.47, 0.19])
  const active = light(root, gold, 1.57, [-0.14, 2.63, 0.11])
  const nutrients = instances(root, hex, 86, tissue('#ffdd77', { glow: 0.31 }))
  const trail = instances(root, bead, 140, tissue('#fff1fa', { glow: 0.39 }))
  const dust = drift(root, 190, 13)
  return (t, { settings }) => {
    const time = settings.activity ? t : 0
    const u = ease(t, 18, 43)
    red(time)
    dust(time)
    env.visible = settings.anatomy
    active.material.opacity = 0.74 * span(t, 1, 6, 10, 14)
    flash.material.opacity = 0.63 * span(t, 14, 19, 26, 29)
    highlighted.position.copy(point(cargo, u))
    highlighted.rotation.z = 0.29 * sin(time * 0.7)
    highlighted.scale.setScalar(0.86 + 0.16 * ease(t, 21, 25))
    packet.position.copy(highlighted.position)
    const release = ease(u, 0.071, 0.128)
    packet.scale.set(0.307, 0.311 - 0.215 * release, 0.301)
    packet.material.opacity = 0.44 * (1 - release)
    packet.visible = release < 1
    nutrients.count = trail.count = 0
    for (let i = 0; i < 22; i++) {
      const x = loop(time * 0.061 + i * 0.31) * 9 - 4.5
      nutrients.addAt(
        [x, 3.38 + 0.37 * cos(i * 4 + time * 0.54), 1.15 * sin(i * 1.6)],
        gold,
        0.11,
        0.11,
        0.11,
        [0, 0.61 * cos(i), 0.25 * time + i],
      )
    }
    nutrients.flush()
    for (let i = 0; i < 7; i++) {
      const v = 0.12 + 0.88 * loop(i * 0.53 + 0.082 * time)
      const r = 0.032 * span(v, 0, 0.11, 0.93, 1) * ease(t, 24, 29)
      if (r < 0.001) continue
      const p = point(cargo, v).add(V(0.16 * cos(i * 6), 0.16 * sin(i * 11), 0.05))
      for (let j = 0; j < 5; j++) trail.addAt(p.clone().add(V(j * 0.033, 0.018 * sin(j), 0)), rose, r)
    }
    trail.flush()
    const view = shot(t, [
      [0, [-0.11, 0.51, 0.27], 8.81, 0.32, 0.23],
      [7, [-0.16, 2.55, 0.28], 3.68, -0.15, 0.21],
      [10, [0.07, 2.11, 0.21], 5.31, 0.19, 0.12],
      [14, [0.14, -0.18, 0.36], 6.62, 0.18, 0.16],
      [19, [0.15, -1.81, 0.51], 3.35, -0.31, 0.32],
      [24, [0.21, -2.33, 0.21], 3.84, 0.18, 0.13],
      [30, [0.41, -3.01, 0.26], 3.15, -0.09, 0.15],
      [36, [1.36, -3.44, 0.36], 2.73, 0.21, 0.12],
      [42, [3.97, -3.29, 0.62], 1.35, 0.26, 0.17],
    ])
    view.target.lerp(highlighted.position, 0.69 * ease(t, 23, 32))
    return {
      ...view,
      marks: {
        lcell: t < 9 ? [-0.15, 2.45, 0.08] : [0, 0.15, 0.4],
        nutrients: [0.24, 3.33, 0.41],
        granule: packet,
        glp1: highlighted,
        vessel: [1.29, -3.39, 0.26],
      },
      tint: '#49253c',
      backdrop: env,
      strip: t < 10 ? 'Gut lumen · nutrients' : t < 20 ? 'L cell · stored hormones' : 'GLP-1 → blood',
    }
  }
}

// Change molecules explicitly after the cleavage example. Keep this intact
// representative visible over one portal and cardiopulmonary route. The
// heart exterior is a separate fit; these paths show order, not a vessel mesh.
export function travel(root) {
  const body = abdomen(root)
  const venous = curve(
    point(gutToLiver, 1),
    [-37, 58, 29],
    [-27, 71, 8],
    [-23, 96, 4],
    [-19, 133, 14],
    [-15, 147, 16],
    [-7, 133, 36],
    [4, 142, 41],
    [0, 182, 26],
    [-32, 181, 0],
    [-63, 161, -17],
    [-86, 137, -28],
  )
  const arterial = curve(
    point(venous, 1),
    [-82, 127, -32],
    [-63, 136, -29],
    [-19, 152, -18],
    [15, 153, -13],
    [36, 135, 4],
    [21, 139, 12],
    [-4, 146, 15],
    [-16, 173, 13],
    [-6, 207, 1],
    [13, 215, -20],
    [27, 190, -59],
    [24, 145, -62],
    [13, 79, -43],
    [15, 36, -33],
    [9, 33, -2],
    [23, 33, 12],
    isletSite,
  )
  const tracks = [gutToLiver, venous, arterial]
  const drawn = [
    tube(root, tissue('#6eb7df', { opacity: 0.43 }), venous, 3.47, 149, 13),
    tube(root, tissue('#f8697f', { opacity: 0.42 }), arterial, 3.26, 181, 13),
  ]
  const crest = group(root)
  for (let i = 0; i < 8; i++)
    ell(
      crest,
      tissue(i < 2 ? '#ffad92' : rose, { glow: 0.44 }),
      [(i - 3.5) * 1.17, 0.82 * cos(i * 1.7), 0.67 * sin(i * 1.7)],
      1.25,
    )
  light(crest, rose, 29)
  const tail = instances(root, bead, 28, tissue('#ffb8df', { opacity: 0.87, glow: 0.37 }))
  for (const mesh of [...crest.children, tail]) {
    mesh.renderOrder = 27
    mesh.material.transparent = true
    mesh.material.depthWrite = false
    mesh.material.depthTest = false
  }
  const position = (t) => {
    const phase = t < 8 ? 0 : t < 15 ? 1 : 2
    const start = [0, 8, 15][phase],
      end = [8, 15, 25][phase]
    const u = (t - start) / (end - start)
    return point(tracks[phase], 0.68 * u + 0.32 * ease(u, 0, 1))
  }
  return (t, { settings }) => {
    const time = settings.activity ? t : 0
    const open = span(t, 4, 10, 19, 25)
    const end = ease(t, 19, 25)
    body.set(settings, {
      expose: 0.47 - 0.24 * open + 0.18 * end,
      portalLevel: 1 - ease(t, 8, 14),
      loopLevel: 0.16,
      focus: {
        liver: 0.51 - 0.36 * ease(t, 5, 12),
        pancreas: 0.24 + 0.63 * end,
        stomach: 0.071,
        heart: 0.84 * open,
        portal_vein: 0.43,
        aorta: 0.29 + 0.34 * open,
        intestine: 0.69 - 0.58 * ease(t, 1, 6),
      },
    })
    for (const [i, line] of drawn.entries())
      fade(line, (i ? 0.48 : 0.54) * span(t, 5 + 7 * i, 10 + 5 * i, 17 + 6 * i, 22 + 5 * i))
    const head = position(t)
    crest.position.copy(head)
    crest.rotation.set(time * 0.51, time * 0.27, 0.21 * sin(time * 0.66))
    crest.scale.setScalar(0.72 + 0.78 * open - 0.56 * ease(t, 24, 27))
    tail.count = 0
    for (let i = 1; i < 28; i++) {
      const tt = t - i * 0.077
      if (tt >= 0 && tt < 25) tail.addAt(position(tt), rose, (1.29 + 1.49 * open) * (1 - i / 28))
    }
    tail.flush()
    const view = shot(t, [
      [0, [24, -61, 40], 167, 0.39, 0.19],
      [4, [-3, -6, 39], 298, -0.17, 0.18],
      [8, [-39, 45, 25], 268, -0.31, 0.07],
      [12, [1, 117, 8], 464, 0.19, 0.14],
      [16, [-14, 126, -9], 465, -0.27, 0.11],
      [20, [11, 123, -18], 509, -0.49, 0.05],
      [23, [8, 57, 14], 303, -0.37, 0.13],
      [25, [14, 24, 40], 148, 0.11, 0.26],
      [27, isletSite, 26, 0.29, 0.14],
    ])
    view.target.lerp(head, 0.23)
    return {
      ...view,
      marks: {
        glp1: crest,
        portal: point(gutToLiver, 0.64),
        liver: [-47, 47, 32],
        heart: [13, 142, 24],
        lungs: [-77, 138, -21],
        pancreas: isletSite,
      },
      tint: '#21364d',
      pin: [52 + head.x * 0.118, 72 - head.y * 0.18],
      strip:
        t < 8
          ? 'Portal blood → liver'
          : t < 16
            ? 'Heart → lungs → heart'
            : 'Arterial supply → pancreas',
    }
  }
}

export function reach(root) {
  const island = isletModel(root)
  const path = curve(
    ...island.entryPath.getSpacedPoints(25).slice(0, -6),
    [-0.25, -0.02, 2.11],
    [-0.21, 0.14, 2.29],
  )
  const marker = group(root)
  for (let i = 0; i < 8; i++)
    ell(
      marker,
      i < 2 ? '#ffad92' : rose,
      [(i - 3.5) * 0.026, 0.026 * cos(i * 1.7), 0.023 * sin(i * 1.7)],
      0.031,
    )
  light(marker, rose, 0.73)
  return (t, { settings }) => {
    const u = ease(t, 0.5, 8.9)
    island.animate(t, settings, { focus: 0.71 * u })
    marker.position.copy(point(path, u))
    const view = shot(t, [
      [0, [0, 0.24, 0.1], 10.3, 0.32, 0.13],
      [4, [-0.18, 0.2, 1.55], 4.65, 0.14, 0.12],
      [9, [-0.21, 0.14, 2.29], 1.01, 0.25, 0.11],
    ])
    view.target.lerp(marker.position, 0.27)
    return {
      ...view,
      backdrop: island.around,
      marks: { islet: island.main, glp1: marker, beta: island.main },
      site: 'pancreas',
      tint: '#192f49',
      strip: 'Islet capillary → beta cell',
    }
  }
}
