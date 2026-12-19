import {
  T,
  V,
  group,
  ell,
  tube,
  curve,
  point,
  instances,
  light,
  bead,
  cube,
  tissue,
  shot,
  seed,
  sin,
  cos,
  ease,
  span,
  loop,
  appear,
  gold,
  mint,
  sky,
  coral,
} from '../metabolism/art.js'
import { abdomen, swallow } from '../metabolism/abdomen.js'
import { flow } from '../metabolism/blood.js'
import { drift, hex } from '../metabolism/molecules.js'
import { rice } from '../meal/rice.js'

const lilac = '#b692ff'
function entryField(root, oral) {
  const rand = seed(393)
  const tissueLayer = group(root)
  const shapes = instances(tissueLayer, cube, 720, tissue('#ffb6a0', { texture: 3.3, opacity: 0.76 }))
  const small = instances(tissueLayer, bead, 1240, tissue('#ffa38f', { texture: 3.3 }))
  const bodies = instances(
    tissueLayer,
    new T.IcosahedronGeometry(1, 2),
    117,
    tissue('#ffcb8e', { texture: 4, opacity: 0.68 }),
  )
  const nuclei = instances(tissueLayer, bead, 246, tissue('#934a8c'))
  if (oral) {
    // The upper side is the stomach lumen. A local formulation zone lies
    // against the gastric epithelium. The tablet itself does not enter blood.
    for (let j = -3; j <= 1; j++)
      for (let i = -12; i <= 12; i++) {
        const x = i * 0.481,
          z = -0.56 + j * 0.493,
          y = -0.22 + 0.07 * cos(x * 1.7)
        shapes.addAt([x, y, z], i % 2 ? '#f59675' : '#f27381', 0.489, 1.733, 0.491, [
          0,
          0,
          0.03 * cos(i),
        ])
        nuclei.addAt([x, y - 0.5, z + 0.04], '#905786', 0.145, 0.201, 0.124)
        for (let k = 0; k < 7; k++) {
          small.addAt(
            [x + rand() * 0.34 - 0.17, y + 0.58 + 0.26 * rand(), z + rand() * 0.31 - 0.156],
            '#ffd8ac',
            0.08,
            0.093,
            0.074,
          )
        }
      }
  } else {
    for (let j = 0; j < 5; j++)
      for (let i = -25; i <= 25; i++) {
        const x = i * 0.231
        shapes.addAt(
          [x, 2.43 - 0.109 * j + 0.045 * cos(x * 4), 0.39],
          j % 2 ? '#f2ae8a' : '#f89772',
          0.27,
          0.14,
          2.93,
        )
      }
    for (let j = 0; j < 12; j++) {
      const line = []
      for (let i = 0; i < 41; i++)
        line.push([
          0.28 * (i - 20),
          1.91 - 0.087 * j + 0.077 * cos(i * 0.66 + j * 0.58),
          0.32 + 0.141 * sin(j + 0.52 * i),
        ])
      tube(tissueLayer, j % 3 ? '#ea827b' : '#f6b091', line, 0.049, 80)
    }
    for (let i = -6; i <= 6; i++)
      for (let j = 0; j < 4; j++)
        for (let k = 0; k < 2; k++) {
          const x = i * 0.976 + (j % 2) * 0.49,
            y = 0.52 - 0.86 * j,
            z = -0.59 - k * 1.27
          bodies.addAt([x, y, z], (j + i) % 2 ? '#ecb14a' : '#ee9d4a', 0.61, 0.57, 0.621, [
            i,
            k,
            j * 0.2,
          ])
          nuclei.addAt([x + 0.45, y - 0.03, z + 0.33], '#dc8887', 0.061, 0.142, 0.113)
        }
  }
  for (const b of [shapes, nuclei, small, bodies]) b.flush()
  const form = group(root, -0.79, 1.13, 0.16)
  if (oral) {
    ell(
      form,
      tissue('#f8edde', { shine: 29, texture: 3 }),
      [0, 0, 0],
      1.3,
      0.38,
      0.71,
      new T.SphereGeometry(1, 44, 24),
    )
    ell(form, tissue('#e6f7ff', { opacity: 0.21, rim: 0.63 }), [0, -0.31, 0], 1.69, 0.59, 1.47)
  }
  const cap = curve(
    [-7, -2.5, 0.27],
    [-2.73, -2.37, 0.57],
    [0.26, -2.32, 0.66],
    [3.12, -2.01, 0.42],
    [7, -2.36, 0.23],
  )
  tube(root, tissue('#d74459', { opacity: 0.44 }), cap, 0.415, 92, 26)
  const cells = flow(root, cap, 0.27, 21, 15.94)
  const drug = instances(root, bead, 560, tissue('#fff5ff', { glow: 0.47 }))
  const snac = instances(root, hex, 90, tissue('#4cdbf9', { glow: 0.48 }))
  const depot = Array.from({ length: 80 }, () => [rand(), rand(), rand()])
  const path = curve(
    oral ? [-0.78, 1.06, 0.32] : [-0.74, -0.14, 0.24],
    ...(oral
      ? [
          [-0.68, 0.73, 0.24],
          [-0.51, 0.47, 0.13],
          [-0.48, -0.47, 0.08],
          [-0.37, -1.11, 0.24],
        ]
      : [
          [-0.57, -0.43, 0.38],
          [-0.85, -0.74, 0.19],
          [-0.71, -1.15, 0.36],
        ]),
    [-0.33, -1.57, 0.37],
    [0.02, -2.14, 0.63],
    [0.67, -2.29, 0.78],
    [1.74, -2.13, 0.81],
    [3.21, -2, 0.62],
  )
  const glow = light(root, lilac, 1.24)
  const diffused = light(root, sky, 2.48, [-0.58, 0.63, 0.51])
  const dots = drift(root, 128, 11)
  return (t, { settings, experiment }) => {
    const time = settings.activity ? t : 0
    tissueLayer.visible = settings.anatomy
    cells(time)
    dots(time)
    drug.count = snac.count = 0
    const progress = ease(t, 2, 20)
    const mixIn = oral ? ease(t, 0, 8) : 1
    appear(form, oral ? 1 - 0.92 * ease(t, 0.5, 11) : 0)
    for (const [i, [x, y, z]] of depot.entries()) {
      const p = oral
        ? V((x - 0.5) * 2.13 - 0.78, 0.78 + 0.38 * y, z * 0.47 + 0.52)
        : V((x - 0.5) * 1.92 - 0.77, (y - 0.5) * 0.86 - 0.14, 0.76 * z + 0.21)
      p.y += 0.043 * cos(time * 0.71 + i * 4)
      if (oral && i % 2)
        snac.addAt(p, sky, 0.073 * mixIn, 0.079 * mixIn, 0.079 * mixIn, [0, i, i + time * 0.16])
      else if (i % 7 || progress < 0.18) {
        const w = 0.063 * (oral ? mixIn : 1) * (0.75 + 0.17 * cos(i))
        drug.addAt(p, lilac, w, w * 0.61, w * 0.86)
      }
    }
    for (let i = 0; i < (oral ? 3 : 9); i++) {
      const u = loop(time * 0.084 + 0.19 * i) * ease(t, 0, 14)
      if (u <= 0.02) continue
      const q = point(path, u).add(V(0.071 * cos(i), 0.052 * sin(i * 2), 0.061))
      for (let j = 0; j < 5; j++)
        drug.addAt(q.clone().add(V(j * 0.031, 0.026 * cos(j * 2), 0.021 * sin(j))), lilac, 0.039)
    }
    const q = point(path, progress)
    for (let j = 0; j < 8; j++)
      drug.addAt(q.clone().add(V(j * 0.036, 0.037 * cos(j), 0.026 * sin(j))), lilac, 0.054)
    drug.flush()
    snac.flush()
    glow.position.copy(q)
    glow.material.opacity = 0.58
    diffused.material.opacity = oral ? 0.39 * mixIn : 0
    const view = shot(t, [
      [0, [-0.37, oral ? 0.56 : 0.26, 0.12], 8.84, 0.39, 0.28],
      [6, [-0.58, oral ? 0.49 : -0.14, 0.21], 4.78, -0.23, 0.18],
      [12, [-0.13, -1.174, 0.29], 4.71, 0.16, 0.18],
      [18, [1.14, -1.78, 0.46], 3.72, -0.22, 0.12],
      [22, [2, -1.41, 0.4], 6.97, -0.39, 0.28],
    ])
    if (experiment)
      Object.assign(view, { target: V(0, -0.1, 0.22), span: 7.69, yaw: 0.14, pitch: 0.13 })
    return {
      ...view,
      marks: {
        tablet: form,
        underSkin: [-0.84, 0.09, 0.49],
        snac: [-0.58, 0.84, 0.61],
        wall: [0.37, 0.15, 0.17],
        drug: q,
        blood: [1.24, -2.2, 0.75],
      },
      site: oral ? 'stomach' : 'fat',
      strip: oral ? 'Oral tablet · gastric absorption' : 'Subcutaneous · gradual entry',
      tint: '#37253f',
    }
  }
}
export function belowSkin(root) {
  return entryField(root, false)
}
export function oralRoute(root) {
  const a = group(root),
    b = group(root)
  const injected = entryField(a, false),
    oral = entryField(b, true)
  return (t, state) => {
    const byMouth = !state.experiment || state.variant === 1
    a.visible = !byMouth
    b.visible = byMouth
    return (byMouth ? oral : injected)(state.experiment ? 10 : t, state)
  }
}
export function stomach(root) {
  const body = abdomen(root)
  const tab = ell(root, tissue('#e7e6fa', { glow: 0.16, texture: 2 }), [0, 0, 0], 6.1, 3.8, 2.76)
  const path = curve([8, 119, -16], [13, 76, -3], [31, 65, 11], [39, 53, 32], [31, 40, 53])
  light(tab, lilac, 6.2)
  return (t, { settings }) => {
    const u = ease(t, 0, 8)
    tab.position.copy(point(path, u))
    tab.rotation.set(0.4, u * 3, u * 4)
    body.set(settings, {
      expose: 0.81,
      throatLevel: 0.68,
      peel: ease(t, 1, 6),
      bulge: u * 1.3,
      focus: { stomach: 0.84, liver: 0.23 - 0.21 * u, intestine: 0.31 - 0.21 * u },
      loopLevel: 0.27,
    })
    return {
      ...shot(t, [
        [0, [10, 77, 11], 352, 0.22, 0.09],
        [5, [27, 54, 28], 163, -0.19, 0.21],
        [10, [29, 36, 49], 91, 0.14, 0.12],
      ]),
      marks: { stomach: [28, 36, 49], tablet: tab },
      site: 'stomach',
      strip: 'A different formulation',
      tint: '#3b293c',
    }
  }
}

// A separate teaching view. Lettering faces the camera. Every row uses the
// same spatial unit. Fractions are supplied by the precomputed Python tail.
function sign(parent, caption, w, color) {
  const canvas = document.createElement('canvas')
  canvas.width = 384
  canvas.height = 100
  const g = canvas.getContext('2d')
  g.fillStyle = color
  g.textBaseline = 'middle'
  g.textAlign = 'center'
  g.font = '600 61px system-ui'
  g.fillText(caption, 192, 48)
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  const label = new T.Sprite(
    new T.SpriteMaterial({ map: texture, depthWrite: false, depthTest: false, transparent: true }),
  )
  parent.add(label)
  label.renderOrder = 21
  label.scale.set(w, w / 3.84, 1)
  return label
}

export const percent = ({ fraction }) => Number((100 * fraction).toFixed(2))
export function persistence(root, points) {
  const base = -2.29
  const markers = instances(
    root,
    new T.IcosahedronGeometry(1, 2),
    320,
    tissue('#eee7ff', { glow: 0.39 }),
  )
  const supports = instances(root, cube, 20)
  const holder = group(root)
  const beams = points.map(({ day, fraction }, i) => {
    const x = (i - 2) * 2.3
    const column = group(holder, x, base, 0)
    const vessel = ell(
      column,
      tissue('#796dcd', { rim: 0.65, opacity: 0.17, shine: 57 }),
      [0, 2.53, 0],
      1.91,
      5.41,
      0.51,
      cube,
    )
    const now = sign(column, percent({ fraction }) + '%', 3.24, '#f7ecff')
    const days = sign(column, 'Day ' + day, 3.04, '#c9deef')
    now.position.set(0, 5.78, 0.19)
    days.position.set(0, -0.62, 0.24)
    const count = Math.round(64 * fraction)
    const target = V(x, base + 0.15 + Math.floor((count - 1) / 4) * 0.31, 0.26)
    supports.addAt([x, base - 0.16, 0.02], '#7267bd', 2.02, 0.12, 0.54)
    const lit = light(column, lilac, 3.21, [0, 0.07, 0.13])
    return { x, column, now, days, count, vessel, lit, target }
  })
  supports.flush()
  return (t, { experiment, variant, settings }) => {
    const active = experiment ? variant : t < 12 ? 0 : t < 24 ? 1 : t < 34 ? 2 : t < 42 ? 3 : 4
    const showAll = experiment || t > 43

    markers.count = 0
    for (const [i, c] of beams.entries()) {
      const progress = showAll
        ? 1
        : ease(t, i === 0 ? -4 : [0, 9, 21, 30, 37][i], i === 0 ? 0 : [0, 13, 25, 34, 41][i])
      c.column.visible = progress > 0.005
      c.days.material.opacity = progress
      c.now.material.opacity = progress
      c.vessel.material.opacity = 0.04 + 0.13 * progress
      c.lit.material.opacity = i === active ? 0.47 : 0.11
      const color = i === active ? '#daa4ff' : '#8071db'
      for (let j = 0; j < c.count; j++) {
        const height = base + 0.15 + Math.floor(j / 4) * 0.31
        const size = 0.159 * progress
        if (size > 0.001)
          markers.addAt([c.x + ((j % 4) - 1.5) * 0.417, height, 0.32], color, size, size, size, [
            i,
            j,
            0.03 * t,
          ])
      }
    }
    markers.flush()
    const view = shot(t, [
      [0, [-4.11, 0.16, 0], 14.2, 0.32, 0.06],
      [9, [-3.72, 0.19, 0], 13.97, -0.21, 0.08],
      [16, [-3.36, 0.19, 0.13], 13.81, 0.12, 0.05],
      [25, [-2.08, 0.24, 0.23], 14.18, 0.17, 0.08],
      [35, [-1.03, 0.14, 0.15], 14.89, -0.09, 0.07],
      [42, [0, 0.19, 0.16], 15.96, 0.12, 0.04],
      [54, [0, 0.19, 0.13], 16.05, 0, 0.03],
    ])
    if (experiment)
      Object.assign(view, { target: V(0.02, -0.27, 0.11), span: 16.97, yaw: 0, pitch: 0.02 })
    const full = beams[0].target,
      seven = beams[1].target
    return {
      ...view,
      labelRow: 0.133,
      marks: { pool: full, half: seven, amount: beams[active].target, day: beams[active].target },
      tint: '#25214a',
      strip: 'Post-entry day ' + points[active].day + ' · ' + percent(points[active]) + '% left',
    }
  }
}
export function effects(root) {
  const body = abdomen(root)
  const lightA = light(root, mint, 73, [14, 24, 41])
  const lightB = light(root, gold, 94, [-59, 38, 55])
  const line = curve([14, 24, 41], [2, 5, 26], [-17, 15, 18], [-38, 29, 16], [-60, 44, 47])
  const insulin = instances(
    root,
    bead,
    63,
    tissue('#fbfff7', { glow: 0.56, opacity: 0.91, depthTest: false }),
  )
  insulin.renderOrder = 25
  return (t, { settings }) => {
    const time = settings.activity ? t : 0
    const change = ease(t, 6, 15)
    body.set(settings, {
      expose: 0.57,
      portalLevel: 0.52,
      focus: {
        pancreas: 0.84,
        liver: 0.28 + 0.49 * change,
        stomach: 0.08,
        portal_vein: 0.49,
        intestine: 0.14,
      },
      loopLevel: 0.23,
    })
    lightA.material.opacity = 0.57 - 0.23 * change
    lightB.material.opacity = 0.41 * change
    insulin.count = 0
    for (let i = 0; i < 21; i++) {
      const u = loop(i / 21 + time * 0.11)
      const p = point(line, u)
      const r = 2.06 * span(u, 0, 0.14, 0.91, 1)
      insulin.addAt(p, mint, r, r * 0.7, r)
      if (i % 2 === 0) {
        const s = r * (1 - 0.68 * change)
        insulin.addAt(p.clone().add(V(0.57, -3, 2)), coral, s, s, s)
      }
    }
    insulin.flush()
    return {
      ...shot(t, [
        [0, [6, 42, 21], 427, 0.36, 0.09],
        [7, [8, 17, 29], 152, -0.24, 0.16],
        [14, [-17, 18, 39], 198, 0.17, 0.04],
        [22, [-52, 46, 39], 223, -0.29, 0.13],
      ]),
      marks: {
        pancreas: [15, 24, 39],
        glucagon: point(line, 0.34),
        insulin: point(line, 0.26),
        liver: [-57, 36, 51],
      },
      strip: 'High glucose · two islet hormones',
      tint: '#26374c',
    }
  }
}
export function emptying(root) {
  const trace = swallow(root)
  return (t, state) => {
    const frame = trace(23 + t * 0.91, state)
    return { ...frame, strip: 'Early gastric emptying can slow', site: 'stomach' }
  }
}

export function table(root) {
  const start = rice(root)
  return (t, state) => {
    const frame = start(7.09 - 6.82 * ease(t, 0, 19), state)
    return {
      ...frame,
      marks: { ...frame.marks, appetite: frame.marks.rice },
      site: 'mouth',
      strip: t < 11 ? 'Eating behavior · a separate study' : 'After a meal · one connected response',
    }
  }
}
