import {
  T,
  V,
  group,
  light,
  tissue,
  shot,
  ell,
  curve,
  tube,
  tracer,
  point,
  instances,
  rod,
  bead,
  dot,
  seed,
  mint,
  coral,
  gold,
  cos,
  sin,
  ease,
  span,
  loop,
  appear,
} from './art.js'
import { abdomen, isletSite } from './abdomen.js'
import { flow } from './blood.js'
import { hex, drift } from './molecules.js'

export function organ(root) {
  const body = abdomen(root)
  const beacon = light(root, mint, 34, isletSite)
  const face = ell(root, tissue(mint, { glow: 0.18 }), isletSite, 1.22)
  const enzymes = tracer(root, '#ffd987', 1.63)
  const site = group(root, ...isletSite.toArray())
  const cells = instances(site, bead, 84, tissue('#effff8', { rim: 0.5 }))
  const r = seed(371)
  for (let i = 0; i < 84; i++) {
    const a = 2.4 * i,
      q = (i / 84) * 2 - 1
    cells.addAt(
      [1.22 * Math.sqrt(1 - q * q) * cos(a), q, 1.19 * Math.sqrt(1 - q * q) * sin(a)],
      i % 5 ? mint : coral,
      0.225 + r() * 0.11,
    )
  }
  cells.flush()
  return (t, { settings }) => {
    const open = ease(t, 7, 21)
    const approach = ease(t, 32, 50)
    const section = span(t, 18, 24, 34, 40)
    body.set(settings, {
      expose: 0.27 + 0.71 * open,
      focus: {
        pancreas: 0.86 + 0.14 * open - 0.39 * section,
        stomach: 0.8 - 0.77 * open,
        liver: 0.37 - 0.36 * open,
        intestine: 0.82 - 0.79 * open,
        portal_vein: 0.39 * open,
      },
      ducts: section * 0.86,
      loopLevel: 0.68 - 0.46 * open,
    })
    const drop = enzymes.move(body.ductLine, ease(t, 21, 32), span(t, 18, 22, 31, 33))
    const h = span(t, 15, 22, 29, 33)
    beacon.material.opacity = 0.62 * ease(t, 28, 35) * (1 - approach)
    beacon.scale.setScalar(34 - 28 * approach)
    appear(face, ease(t, 27, 34), 1.14)
    appear(site, ease(t, 33, 44))
    const view = shot(t, [
      [0, [5, 64, 31], 592, 0.27, 0.1],
      [8, [6, 35, 34], 326, 0.45, 0.16],
      [15, [2, 19, 32], 212, 0.08, 0.17, -0.13],
      [22, [5, 4, 23], 176, -0.1, 0.06, -0.34],
      [32, [-7, 1, 31], 191, 0.23, 0.13, -0.28],
      [38, [9, 18, 31], 105, 0.21, 0.17, -0.07],
      [44, [14, 24, 40], 39, -0.19, 0.1],
      [52, isletSite, 4.52, -0.12, 0.16],
    ])
    return {
      ...view,
      tint: '#233950',
      marks: {
        pancreas: [10, 18, 32],
        stomach: [31, 45, 48],
        duct: h > 0.6 ? drop : point(body.ductLine, 0.55),
        islet: isletSite,
      },
      strip: t < 17 ? 'Behind the stomach' : t < 31 ? 'Duct → intestine' : 'Islet · enlarged example',
    }
  }
}

// The featured endocrine cells carry fixed positions relative to a winding
// capillary. Surrounding acini are radial clusters, with tiny apical granules.
export function isletModel(parent) {
  const random = seed(342)
  const around = group(parent)
  const acini = instances(around, bead, 1700, tissue('#e3a881', { texture: 4, shine: 36 }))
  const nuclei = instances(around, dot, 1700, tissue('#9f4462'))
  const ducts = instances(around, rod, 240)
  const sites = []
  for (let i = -5; i <= 5; i++)
    for (let j = -4; j <= 4; j++) {
      const x = i * 1.32 + random() * 0.34,
        y = j * 1.36 + random() * 0.44,
        z = -1.22 + random() * 0.78
      if (Math.hypot(x, y) < 3.48) continue
      const center = V(x, y, z)
      sites.push(center)
      const hue = new T.Color('#ef9973').multiplyScalar(0.5 + 0.27 * random())
      for (let k = 0; k < 13; k++) {
        const a = k * 2.4,
          v = ((k + 1) / 14) * 2 - 1
        const d = V(Math.sqrt(1 - v * v) * cos(a), Math.sqrt(1 - v * v) * sin(a), v)
        const cell = center.clone().addScaledVector(d, 0.48)
        acini.addAt(
          cell,
          hue,
          0.283,
          0.262,
          0.359,
          new T.Quaternion().setFromUnitVectors(V(0, 0, 1), d),
        )
        nuclei.addAt(cell.clone().addScaledVector(d, 0.26), '#b5858b', 0.112)
      }
      ducts.stick(center, center.clone().add(V(0.37, -0.58, -0.66)), 0.14, '#d0a065')
    }
  acini.flush()
  nuclei.flush()
  ducts.flush()
  const bloodPaths = [
    curve(
      [-7, 2.2, 0.1],
      [-3.11, 1, 1.03],
      [-2.02, 0.1, 1.55],
      [-1.17, -0.42, 2.09],
      [0, -0.24, 2.13],
      [1.33, -0.51, 1.84],
      [2.64, 0.38, 1.09],
      [3.45, 1.61, 0.03],
      [6, 1.3, -0.47],
    ),
    curve(
      [-3.11, 1, 1.03],
      [-1.96, 1.59, 0.81],
      [-1.24, 1.73, 1.01],
      [-0.37, 1.26, 1.58],
      [0.58, 1.34, 1.69],
      [1.49, 1.83, 0.75],
      [2.64, 0.38, 1.09],
    ),
    curve(
      [-2.02, 0.1, 1.55],
      [-2.22, -0.84, 0.59],
      [-1.88, -1.45, 0.48],
      [-0.86, -1.56, 1.21],
      [0.36, -1.86, 1.14],
      [1.75, -1.3, 0.66],
      [2.64, 0.38, 1.09],
    ),
    curve([0, -0.24, 2.13], [0.61, 0.02, 1.92], [0.97, 0.52, 1.71], [0.58, 1.34, 1.69]),
    curve([-1.17, -0.42, 2.09], [-0.97, -0.98, 1.85], [-0.86, -1.56, 1.21]),
    curve(
      [-0.37, 1.26, 1.58],
      [0.26, 1.67, 0.7],
      [0.57, 1.52, -0.82],
      [-0.19, 0.1, -1.5],
      [-0.7, -0.55, -0.81],
      [-0.86, -1.56, 1.21],
    ),
  ]
  const red = bloodPaths.map((path, i) => {
    const r = i === 0 ? 0.19 : i < 3 ? 0.128 : 0.09
    const tubeWall = tube(parent, tissue('#ff6071', { opacity: 0.38, rim: 0.47 }), path, r, 69, 16)
    tubeWall.renderOrder = 6
    return flow(
      parent,
      path,
      r * 0.794,
      Math.ceil(path.getLength() / (r * 4.1)),
      path.getLength() * 1.43,
    )
  })
  const pink = V(-1.57, 0.56, 1.26)
  const main = V(-0.215, 0.49, 1.86)
  const delta = V(1.27, 0.18, 1.37)
  const cells = [
    { p: main, r: 0.566, kind: 'beta' },
    { p: pink, r: 0.46, kind: 'alpha' },
    { p: delta, r: 0.376, kind: 'delta' },
  ]
  const vesselPoints = bloodPaths.flatMap((p) => p.getSpacedPoints(57))
  for (let i = 0; i < 2900; i++) {
    const r = 0.317 + random() * 0.185
    const v = V(random() * 2 - 1, random() * 2 - 1, random() * 2 - 1)
    if (v.length() > 1) continue
    v.multiplyScalar(2.34)
    if (
      vesselPoints.some((p) => p.distanceTo(v) < r + 0.096) ||
      cells.some((b) => b.p.distanceTo(v) < (r + b.r) * 0.91)
    )
      continue
    const kind = random() < 0.56 ? 'beta' : random() < 0.72 ? 'alpha' : 'delta'
    cells.push({ p: v, r, kind })
  }
  const shades = { beta: '#44cbb2', alpha: '#e56866', delta: '#c790db' }
  const env = instances(
    parent,
    new T.IcosahedronGeometry(1, 2),
    cells.length,
    tissue('#ffffff', { opacity: 0.63, shine: 32, texture: 4 }),
  )
  env.renderOrder = 2
  const dots = instances(parent, bead, cells.length)
  const inner = instances(parent, dot, cells.length * 36, tissue('#ffffff', { glow: 0.12 }))
  for (const cell of cells) {
    cell.granules = Array.from({ length: 36 }, (_, i) => {
      const v = (2 * (i + 0.5)) / 36 - 1,
        a = i * 2.39996
      return V(cos(a) * Math.sqrt(1 - v * v), sin(a) * Math.sqrt(1 - v * v), v).multiplyScalar(
        0.53 + 0.32 * random(),
      )
    })
  }
  const rim = light(parent, mint, 2.62, main)
  const hero = ell(parent, tissue('#66edec', { opacity: 0.22, rim: 1.32 }), main, 0.58)
  const alphaRim = light(parent, coral, 2.02, pink)
  const free = instances(parent, hex, 42, tissue('#fff2db', { glow: 0.6 }))
  const specks = drift(parent, 129, 13)
  const insulinPath = curve(
    main,
    [-0.26, 0.07, 1.97],
    [0, -0.24, 2.13],
    ...bloodPaths[0].getSpacedPoints(40).slice(21),
  )
  const entryPath = curve(
    ...bloodPaths[0].getSpacedPoints(40).slice(7, 20),
    [-0.37, -0.15, 2.13],
    [-0.26, 0.16, 2.06],
    main,
  )
  const insulin = tracer(parent, mint, 0.102)
  const sugar = tracer(parent, gold, 0.085, hex)
  let last = -1
  function build(fraction) {
    if (last === fraction) return
    last = fraction
    env.count = dots.count = inner.count = 0
    for (const [i, { kind, p, r, granules }] of cells.entries()) {
      const size =
        r * (kind === 'beta' ? 1 - ease(fraction, (i % 13) * 0.041, 0.63 + (i % 13) * 0.03) : 1)
      if (size < 0.008) continue
      const color = shades[kind]
      env.addAt(p, color, size, size * 1.04, size * 0.99)
      dots.addAt(
        p.clone().addScaledVector(V(-0.14, 0.17, -0.22), size),
        kind === 'beta' ? '#34638d' : '#824478',
        size * 0.44,
        size * 0.38,
        size * 0.464,
      )
      for (const q of granules) inner.addAt(p.clone().addScaledVector(q, size), color, size * 0.08)
    }
    for (const batch of [env, dots, inner]) batch.flush()
  }
  return {
    main,
    alpha: pink,
    delta,
    cells,
    vessels: bloodPaths,
    insulinPath,
    entryPath,
    animate(
      t,
      settings,
      { focus = 0, hormone = 0, arrival = 0, amount = 0, release = 0, loss = 0 } = {},
    ) {
      const time = settings.activity ? t : 0
      build(loss)
      specks(time)
      for (const step of red) step(time)
      around.visible = settings.anatomy
      hero.visible = loss < 0.3
      hero.material.opacity = focus * 0.28
      rim.material.opacity = focus * 0.56 * (1 - loss)
      alphaRim.material.opacity = hormone * 0.52
      free.count = 0
      for (let i = 0; i < 38; i++) {
        const path = bloodPaths[i % 3]
        const u = loop(i * 0.239 + time * 0.045)
        free.addAt(point(path, u).add(V(0.09, 0, 0.105)), i % 3 ? gold : '#ffcf72', 0.035, 0.037, 0.037)
      }
      free.flush()
      const glucose = sugar.move(entryPath, arrival, amount, 0.072)
      const message = insulin.move(insulinPath, release, Math.min(1, release * 8))
      return { glucose, message }
    },
  }
}

export function island(root) {
  const island = isletModel(root)
  return (t, { settings }) => {
    const focus = ease(t, 30, 42)
    const { glucose } = island.animate(t, settings, {
      focus,
      hormone: span(t, 19, 25, 28, 33),
      arrival: ease(t, 30, 51),
      amount: span(t, 29, 32, 50, 54),
    })
    const view = shot(t, [
      [0, [0, 0.05, 0.12], 5.66, -0.12, 0.16],
      [9, [0, 0, 0], 13.96, 0.39, 0.16],
      [15, [-2.12, 0.6, 0.66], 10.23, 0.27, 0.35],
      [20, [-0.18, 0.11, 1.1], 8.23, 0.2, 0.12],
      [29, [-0.24, 0.32, 1.53], 6.53, -0.29, 0.03],
      [38, [-0.82, 0.08, 1.95], 5.16, -0.19, 0.15],
      [46, [-0.13, 0.14, 2.09], 2.77, 0.29, 0.09],
      [54, island.main, 1.75, 0.09, 0.13],
    ])
    return {
      ...view,
      tint: '#103741',
      marks: {
        islet: [-0.35, 1.12, 1.15],
        acini: [-3.7, 1.37, -0.21],
        vessel: [-0.09, -0.24, 2.13],
        alpha: island.alpha,
        delta: island.delta,
        beta: island.main,
        glucose,
      },
      strip:
        t < 17
          ? 'Exocrine tissue · ducts'
          : t < 32
            ? 'Endocrine cells · shared capillaries'
            : 'Beta cell · follow the glucose',
    }
  }
}

export function pancreasReturn(root) {
  const body = abdomen(root)
  // The pancreatic venule joins the portal route. This is an illustrative
  // path over the same registered organ frame as the meal film.
  const path = curve(
    isletSite,
    [9, 14, 33],
    [1, 3, 24],
    [-6, 6, 19],
    [-15, 15, 14],
    [-31, 21, 10],
    [-40, 38, 26],
    [-38, 44, 36],
  )
  const bolus = tracer(root, mint, 2.33)
  // The teaching tracer is enlarged and visible through the organ silhouettes.
  for (const part of [bolus.head, ...bolus.head.children]) {
    part.renderOrder = 21
    part.material.transparent = true
    part.material.depthTest = false
    part.material.depthWrite = false
  }
  tube(root, tissue('#75adbf', { opacity: 0.5 }), path, 2.5)
  return (t, { settings }) => {
    const u = ease(t, 1, 20)
    const p = bolus.move(path, u, 0.42 + ease(t, 3, 14), 0.18)
    body.set(settings, {
      expose: 0.64,
      loopLevel: 0.18,
      focus: {
        liver: 0.66 - 0.37 * span(t, 3, 8, 16, 21),
        pancreas: 0.51,
        stomach: 0.06,
        portal_vein: 0.54,
        intestine: 0.12,
      },
      portalLevel: 0.64,
    })
    const view = shot(t, [
      [0, isletSite, 41, -0.09, 0.13],
      [7, [3, 8, 26], 116, 0.16, 0.21],
      [14, [-18, 21, 18], 182, -0.16, 0.21],
      [22, [-50, 49, 18], 255, 0.08, 0.07],
      [29, [-36, 43, 41], 85, 0.3, 0.04],
    ])
    return {
      ...view,
      marks: { pancreas: isletSite, insulin: p, liver: [-59, 40, 47], portal: [-32, 21, 11] },
      tint: '#133849',
      strip: 'Islet → portal circulation → liver',
    }
  }
}

// Different representatives enter the capillary as glucose conditions change.
// The populations are always present. No particle count measures secretion.
export function balance(root) {
  const islet = isletModel(root)
  const alphaRoute = curve(
    islet.alpha,
    [-1.58, 0.32, 1.49],
    [-1.49, -0.21, 1.93],
    [-0.67, -0.43, 2.11],
    [0, -0.24, 2.13],
    [1.33, -0.51, 1.84],
    [2.64, 0.38, 1.09],
    [3.45, 1.61, 0.03],
  )
  const other = instances(root, bead, 22, tissue('#ffffff', { glow: 0.29 }))
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    const low = experiment ? variant : span(t, 13, 26, 41, 52)
    islet.animate(t, settings, { focus: 1 - low, hormone: low })
    other.count = 0
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 2; j++) {
        const rate = j ? low : 1 - low
        const v = loop(time * 0.085 + 0.126 * i)
        const r = 0.083 * rate * span(v, 0, 0.07, 0.9, 1)
        if (r > 0.003) {
          const p = point(j ? alphaRoute : islet.insulinPath, v)
          other.addAt(p, j ? '#ff9175' : '#67ffcf', r, 0.68 * r, r)
        }
      }
    }
    other.flush()
    const view = shot(t, [
      [0, [1, 0, 1.23], 8.55, 0.24, 0.19],
      [11, [-0.32, 0.29, 1.72], 3.73, 0.24, 0.12],
      [18, [-0.78, 0.01, 1.63], 5.4, -0.14, 0.24],
      [29, islet.alpha, 3.2, -0.24, 0.15],
      [39, [-0.49, 0.2, 1.62], 6.14, 0.1, -0.11],
      [47, [-0.92, 0.36, 1.47], 5.81, -0.15, 0.11],
      [53, [0, 0, 0], 11.6, 0.15, 0.26],
    ])
    if (experiment)
      Object.assign(view, { target: V(-0.71, 0.21, 1.36), span: 5.6, yaw: 0, pitch: 0.14 })
    return {
      ...view,
      marks: {
        beta: islet.main,
        alpha: islet.alpha,
        glucagon: point(alphaRoute, 0.26),
        islet: [-0.6, 0, 1.4],
        insulin: point(islet.insulinPath, 0.16),
        vessel: [0, -0.24, 2.13],
      },
      tint: '#193b48',
      strip: low > 0.52 ? 'Glucagon · liver release' : 'Insulin · uptake and storage',
    }
  }
}
