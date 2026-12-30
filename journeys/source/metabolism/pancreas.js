import {
  T,
  V,
  group,
  light,
  tissue,
  shot,
  curve,
  tube,
  tracer,
  point,
  instances,
  grid,
  stain,
  mesh,
  tau,
  bead,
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
import { organelles } from './cell.js'
import { packedCell } from './packing.js'
import { abdomen, isletSite } from './abdomen.js'
import { flow } from './blood.js'
import { hex, drift } from './molecules.js'

const insetScale = 0.785
const isletEntry = [0, 0.05, 0.12]
const isletSpan = 5.66

export function organ(root) {
  const body = abdomen(root)
  const beacon = light(root, mint, 34, isletSite)
  const enzymes = tracer(root, '#ffd987', 1.63)
  const site = group(root, ...isletSite.toArray())
  const miniature = isletModel(site, true)
  // Recess the display surface in the organ's own frame. The chamber
  // stays behind the cluster and the two vessel ends dive back into tissue.
  const outer = body.pieces.pancreas
  const intact = outer.geometry.clone()
  outer.geometry = intact
  const recess = intact.clone()
  const pos = recess.attributes.position
  const tint = new T.BufferAttribute(new Float32Array(pos.count * 3).fill(1), 3)
  intact.setAttribute('color', tint.clone())
  for (let i = 0; i < pos.count; i++) {
    const offset = V().fromBufferAttribute(pos, i).sub(isletSite)
    const cover = ease(offset.z, -7, -3) * (1 - ease(Math.hypot(offset.x, offset.y), 1.48, 4.16))
    pos.setZ(i, pos.getZ(i) - cover * (3.47 + offset.z * 0.42))
    tint.setXYZ(i, 1 - 0.71 * cover, 1 - 0.88 * cover, 1 - 0.53 * cover)
  }
  recess.computeVertexNormals()
  intact.morphAttributes = { position: [pos], normal: [recess.attributes.normal], color: [tint] }
  outer.material.vertexColors = true
  outer.updateMorphTargets()
  return (t, { settings, chapter }) => {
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
    outer.morphTargetInfluences[0] = ease(t, 32, 43)
    // Recess the small inset until the vessel ends reach the surrounding
    // wall. Scaling at a fixed depth left both ends suspended during entry.
    site.position.z = isletSite.z - 1.3 * (1 - ease(t, 37, 40))
    appear(site, ease(t, 34, 44), insetScale)
    // The next scene is held at its opening pose during the dissolve.
    // Match the camera and flow clock before the two images overlap.
    const entry = chapter ? chapter.seconds - chapter.dissolve : 52
    if (site.visible) miniature.animate(Math.min(0, t - entry), settings)
    const view = shot(t, [
      [0, [5, 64, 31], 592, 0.27, 0.1],
      [8, [6, 35, 34], 326, 0.45, 0.16],
      [15, [2, 19, 32], 212, 0.08, 0.17, -0.13],
      [22, [5, 4, 23], 176, -0.1, 0.06, -0.34],
      [32, [-7, 1, 31], 191, 0.23, 0.13, -0.28],
      [38, [9, 18, 31], 105, 0.21, 0.17, -0.07],
      [44, [14, 24, 40], 39, -0.19, 0.1],
      [
        entry,
        isletSite.clone().addScaledVector(V(...isletEntry), insetScale),
        isletSpan * insetScale,
        -0.12,
        0.16,
      ],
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
      strip:
        t < 17 ? 'Behind the stomach' : t < 31 ? 'Duct → intestine' : 'Islet · enlarged example',
    }
  }
}

// Shape one piece of exocrine tissue around the islet. The low ridges
// converge on the branching ducts. No markers cover the individual acini.
function acinarField() {
  const parent = new T.Group()
  const random = seed(891)
  const centers = Array.from({ length: 19 }, (_, i) =>
    Array.from({ length: 17 }, (_, j) => [
      1.52 * (i - 9 + 0.74 * random()),
      1.47 * (j - 8 + 0.77 * random()),
      random() * tau,
    ]),
  )
  const sample = (x, y) => {
    const px = Math.max(-11.8, Math.min(12.2, x + 0.15 * sin(2 * y + 0.49 * x))),
      py = Math.max(-10.8, Math.min(11.1, y + 0.135 * cos(2.4 * x + 0.36 * y)))
    let best = Infinity,
      second = Infinity,
      phase = 0,
      angle = 0
    // Jitter stays within one grid square. Two rings contain both
    // nearest sites, even at the edge of the sampled tissue.
    const ix = Math.floor(px / 1.52) + 9,
      iy = Math.floor(py / 1.47) + 8
    for (let i = Math.max(0, ix - 2); i <= Math.min(18, ix + 2); i++) {
      for (let j = Math.max(0, iy - 2); j <= Math.min(16, iy + 2); j++) {
        const [ox, oy, seed] = centers[i][j]
        const a = px - ox,
          b = py - oy,
          d = a * a + b * b
        if (d < best) {
          second = best
          best = d
          phase = seed
          angle = Math.atan2(b, a)
        } else if (d < second) second = d
      }
    }
    const lobe = ease(second - best, 0, 0.71)
    const crest =
      (0.055 * cos(angle * 5 + phase) + 0.031 * sin(3 * angle - phase)) * ease(best, 0.018, 0.28)
    const dist = Math.hypot(x, y * 1.12) + 0.18 * sin(2 * x + y) + 0.19 * sin(x - 2 * y)
    const shelf = ease(dist, 1.68, 3.94)
    const z =
      -3.42 +
      3.19 * shelf +
      0.26 * sin(0.77 * x + 1.16 * y) +
      0.21 * cos(0.89 * y - 0.33 * x) -
      0.16 * best +
      0.26 * lobe +
      crest +
      0.043 * cos(7 * x - 4 * y + phase) * lobe
    const value =
      (0.1 + 0.51 * shelf) * (0.76 + 0.18 * lobe + crest - 0.084 * best + 0.064 * sin(phase))
    return { z, value }
  }
  const shade = new T.Color('#a5493e')
  const colors = []
  const g = grid(280, 104, (u, v) => {
    const r = 21 * (0.38 * v + 0.62 * v * v)
    const x = r * cos(tau * u),
      y = r * sin(tau * u)
    const { z, value } = sample(x, y)
    colors.push(value)
    return [x, y, z]
  })
  let i = 0
  stain(g, () => shade.clone().multiplyScalar(Math.max(0.055, colors[i++])))
  mesh(
    parent,
    g,
    tissue('#ffffff', {
      soft: true,
      vertexColors: true,
      texture: 3.14,
      shine: 27,
      rim: 0.17,
      side: T.DoubleSide,
    }),
  )
  const wall = tissue('#d08e64', { texture: 2.4, soft: true, rim: 0.28 })
  const duct = (knots, r) => {
    const line = curve(...knots.map(([x, y]) => [x, y, 0]))
    const points = line.getSpacedPoints(48)
    // Let each duct settle below the lobules as it recedes.
    for (const [i, p] of points.entries()) p.z = sample(p.x, p.y).z + 0.105 - 0.49 * ease(i, 37, 48)
    for (let i = 1; i < points.length - 1; i++)
      points[i].z = (points[i - 1].z + 2 * points[i].z + points[i + 1].z) * 0.25
    tube(parent, wall, points, r, 96, 12)
  }
  duct(
    [
      [-11, 3.63],
      [-7, 2.84],
      [-5.62, 2.64],
      [-4.38, 2.98],
      [-3.66, 2.69],
    ],
    0.089,
  )
  duct(
    [
      [-5.62, 2.64],
      [-5.34, 3.43],
      [-4.52, 3.91],
      [-3.94, 5.23],
    ],
    0.061,
  )
  duct(
    [
      [-5.62, 2.64],
      [-6.27, 1.76],
      [-6.07, 1.58],
      [-5.24, 1.53],
    ],
    0.052,
  )
  duct(
    [
      [9, -4.1],
      [6.17, -3.91],
      [5.29, -2.72],
      [4.31, -1.37],
      [4.06, -0.66],
    ],
    0.086,
  )
  duct(
    [
      [5.29, -2.72],
      [4.76, -2.93],
      [3.6, -2.64],
    ],
    0.053,
  )
  return parent
}

// Prepare the static outer tissue once before playback. Each scene
// keeps its own visibility and pose while sharing the buffers.
let acinarModel

// The same cell layout and blood paths persist through the approach,
// glucose response and loss of beta cells.
export function isletModel(parent, inset = false) {
  const random = seed(342)
  const around = group(parent)
  if (!inset) {
    acinarModel ??= acinarField()
    around.add(acinarModel.clone())
  }
  // Both scales use one path, including the buried ends. Changing its length
  // between scenes would shift every cell that follows arc length.
  const bloodPaths = [
    curve(
      [-9.61, -1.76, -3.18],
      [-5.87, 0.12, 0.853],
      [-3.11, 1, 1.03],
      [-2.02, 0.1, 1.55],
      [-1.17, -0.42, 2.09],
      [0, -0.24, 2.13],
      [1.33, -0.51, 1.84],
      [2.64, 0.38, 1.09],
      [3.45, 1.33, 0.48],
      [5.86, 1.48, 0.867],
      [9.16, 3.64, -4.58],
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
  const clearance = bloodPaths.map((path, i) => ({
    points: path.getSpacedPoints(76),
    radius: i === 0 ? 0.19 : i < 3 ? 0.128 : 0.09,
  }))
  const vesselWall = tissue('#fe5468', { opacity: 0.46, rim: 0.63, shine: 46, vertexColors: true })
  const red = bloodPaths.map((path, i) => {
    const r = clearance[i].radius
    const tubeWall = tube(parent, vesselWall, path, r, i === 0 ? 136 : 78, 20)
    // Fade side branches into the parent wall over one vessel radius.
    // A hard end cap would draw a line across the lumen.
    const uv = tubeWall.geometry.attributes.uv
    const length = path.getLength()
    const colors = new T.BufferAttribute(new Float32Array(uv.count * 4), 4)
    for (let j = 0; j < uv.count; j++) {
      const u = uv.getX(j),
        distance = Math.min(u, 1 - u) * length
      const wash = 0.96 + 0.115 * cos(tau * uv.getY(j) + 0.72 * sin(u * 9 + i))
      colors.setXYZW(j, wash, wash, wash, i ? ease(distance, 0, r * 1.56) : 1)
    }
    tubeWall.geometry.setAttribute('color', colors)
    tubeWall.renderOrder = 6
    return flow(parent, path, r * 0.794, Math.ceil(length / (r * 6.14)), length * 1.43)
  })
  const pink = V(-1.57, 0.56, 1.26)
  const main = V(-0.215, 0.49, 1.86)
  const delta = V(1.27, 0.18, 1.37)
  const cells = [
    { p: main, r: 0.566, kind: 'beta' },
    { p: pink, r: 0.46, kind: 'alpha' },
    { p: delta, r: 0.376, kind: 'delta' },
  ]
  for (let i = 0; i < 2900; i++) {
    const r = 0.327 + random() * 0.201
    const v = V(random() * 2 - 1, random() * 2 - 1, random() * 2 - 1)
    if (v.length() > 1) continue
    v.multiply(V(2.36, 2.07, 2.01))
    if (
      clearance.some(({ points, radius }) =>
        points.some((p) => p.distanceTo(v) < r * 0.92 + radius),
      ) ||
      cells.some((b) => b.p.distanceTo(v) < (r + b.r) * 0.94)
    )
      continue
    const kind = random() < 0.56 ? 'beta' : random() < 0.72 ? 'alpha' : 'delta'
    cells.push({ p: v, r, kind })
  }
  const shades = { beta: '#32b4a4', alpha: '#df6961', delta: '#aa80d3' }
  const material = tissue('#ffffff', {
    soft: true,
    texture: 4.3,
    vertexColors: true,
    shine: 33,
    rim: 0.26,
  })
  const lead = tissue('#ffffff', {
    soft: true,
    texture: 3.7,
    vertexColors: true,
    shine: 39,
    rim: 0.74,
    opacity: 0.7,
  })
  const bodies = cells.map((cell, i) => {
    const { p, kind } = cell
    const tone = new T.Color(shades[kind])
    tone.multiplyScalar(
      i < 3 ? 1.14 : (0.61 + 0.21 * random()) * (0.44 + 0.55 * ease(p.z, -1.76, 1.66)),
    )
    const geometry = packedCell(cell, cells, tone, {
      clearance,
      detail: inset ? 4 : i < 3 ? 13 : 7,
      fullness: 1.42,
    })
    const body = mesh(parent, geometry, i === 0 ? lead : material, p)
    if (i === 0 && !inset) {
      // An opaque back wall keeps the adjacent cells outside this section.
      mesh(body, geometry, tissue('#397e88', { side: T.BackSide, texture: 3, soft: true }))
      const inside = group(body)
      // The final islet view spans 1.75 units, the next view spans 11.35.
      inside.scale.setScalar(1.75 / 11.35)
      organelles(inside)
      body.renderOrder = 4
    }
    return body
  })
  const rim = light(parent, mint, 1.82, main.clone().add(V(0, 0, 0.36)))
  const alphaRim = light(parent, coral, 1.76, pink.clone().add(V(0, 0, 0.43)))
  const free = instances(parent, hex, 42, tissue('#fff2db', { glow: 0.6 }))
  const specks = drift(parent, 129, 13)
  // Sample the exposed reach by its authored branch points. A longer
  // buried vessel end should never move a hormone or its label.
  const conduit = bloodPaths[0].points
  const insulinPath = curve(main, [-0.26, 0.07, 1.97], [0, -0.24, 2.13], ...conduit.slice(6, 9))
  const entryPath = curve(
    ...conduit.slice(2, 5),
    [-0.37, -0.15, 2.13],
    [-0.105, -0.048, 2.401],
    [0.087, 0.076, 2.457],
  )
  const insulin = tracer(parent, mint, 0.102)
  const sugar = tracer(parent, gold, 0.085, hex)
  const resting = new T.Quaternion().setFromEuler(new T.Euler(-0.37, 0.35, -0.116))
  return {
    main,
    around,
    alpha: pink,
    delta,
    vessels: bloodPaths,
    insulinPath,
    entryPath,
    animate(
      t,
      settings,
      { focus = 0, hormone = 0, arrival = 0, amount = 0, release = 0, loss = 0 } = {},
    ) {
      const time = settings.activity ? t : 0
      for (const [i, body] of bodies.entries()) {
        if (cells[i].kind !== 'beta') continue
        const size = 1 - ease(loss, (i % 13) * 0.041, 0.63 + (i % 13) * 0.03)
        body.visible = size > 0.012
        body.scale.setScalar(size)
      }
      specks(time)
      for (const step of red) step(time)
      around.visible = settings.anatomy
      lead.opacity = 0.963 - 0.638 * focus
      rim.material.opacity = focus * 0.33 * (1 - loss)
      alphaRim.material.opacity = hormone * 0.52
      free.count = 0
      for (let i = 0; i < 16; i++) {
        const path = bloodPaths[i % 3]
        const u = loop(i * 0.239 + time * 0.045)
        free.addAt(
          point(path, u).add(V(0.09, 0, 0.105)),
          i % 3 ? gold : '#ffcf72',
          0.035,
          0.037,
          0.037,
        )
      }
      free.flush()
      const glucose = sugar.move(entryPath, arrival, amount, 0.072 * (1 - ease(arrival, 0.924, 1)))
      sugar.head.quaternion.slerp(resting, ease(arrival, 0.85, 1))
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
      [0, isletEntry, isletSpan, -0.12, 0.16],
      [9, [0, 0, 0], 11.08, 0.39, 0.16],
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
      backdrop: island.around,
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
    [3.45, 1.33, 0.48],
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
      backdrop: islet.around,
      strip: low > 0.52 ? 'Glucagon · liver release' : 'Insulin · uptake and storage',
    }
  }
}
