import {
  T,
  V,
  group,
  mesh,
  merge,
  grid,
  curve,
  point,
  tube,
  bead,
  ell,
  bar,
  instances,
  rod,
  tissue,
  light,
  shot,
  gold,
  mint,
  cream,
  sky,
  coral,
  seed,
  cos,
  sin,
  tau,
  ease,
  span,
  loop,
  appear,
  fade,
} from '../metabolism/art.js'
import { envelope } from '../shared/forms.js'
import { packedCell } from '../metabolism/packing.js'
import { mitochondrion } from '../metabolism/cell.js'
import { abdomen } from '../metabolism/abdomen.js'
import { flow } from '../metabolism/blood.js'
import { hex, sugar, drift } from '../metabolism/molecules.js'

export function fasting(root) {
  const body = abdomen(root)
  const site = V(-69, 56, 59)
  const spot = light(root, gold, 113, site)
  const idle = light(root, sky, 77, [24, -64, 66])
  const route = curve(site, [-45, 64, 41], [-19, 68, 26], [-16, 84, 17])
  const cargo = instances(root, hex, 17, tissue('#ffdda6', { glow: 0.48 }))
  return (t, { settings }) => {
    const time = settings.activity ? t : 0
    const k = ease(t, 2, 9)
    body.set(settings, {
      expose: 0.32 + 0.46 * k,
      focus: {
        liver: 0.89 - 0.26 * k,
        stomach: 0.46 - 0.38 * k,
        intestine: 0.73 - 0.54 * k,
        pancreas: 0.26,
        portal_vein: 0.51,
      },
      loopLevel: 0.31 - 0.22 * k,
    })
    spot.material.opacity = 0.55 * k
    idle.material.opacity = 0.48 * (1 - k)
    cargo.count = 0
    for (let j = 0; j < 10; j++) {
      const u = loop(j * 0.1 + time * 0.166)
      const s = 2.59 * k * span(u, 0, 0.18, 0.78, 1)
      cargo.addAt(point(route, u), gold, s, s, s, [0.1, 0, u * 8])
    }
    cargo.flush()
    return {
      ...shot(t, [
        [0, [4, 44, 26], 599, 0.21, 0.11],
        [6, [-22, 6, 37], 346, -0.22, 0.21],
        [13, site, 113, -0.39, 0.16],
      ]),
      marks: { gut: [34, -48, 68], liver: site, glucose: point(route, 0.34) },
      tint: '#263948',
      strip: 'Between meals · glucose from within',
    }
  }
}

// A section across a liver cell facing a sinusoid. Independent paths join
// a common exit. A branch supplies stored units and glycerol represents
// one possible source of new carbon. Many reactions are omitted.
export function production(root) {
  const backdrop = group(root)
  const rand = seed(931)
  const plate = []
  for (let j = -3; j <= 3; j++)
    for (let i = -5; i <= 5; i++) {
      const p = V(
        4.03 * i + (j % 2) * 1.93 + rand() - 0.5,
        -1 + 3.72 * j + rand() - 0.5,
        -4.66 + 0.78 * rand(),
      )
      plate.push({ p, r: 1.81 + 0.52 * rand() })
    }
  const rows = plate.map((cell) => {
    const color = new T.Color('#a74955').multiplyScalar(0.56 + 0.28 * rand())
    return packedCell(cell, plate, color, { front: -2.27 + 0.18 * sin(cell.p.x) }).translate(
      ...cell.p.toArray(),
    )
  })
  merge(backdrop, tissue('#ffffff', { soft: true, vertexColors: true, texture: 1.7 }), rows)
  const shell = ell(
    root,
    tissue('#d88471', { opacity: 0.21, rim: 1.34, texture: 1.3 }),
    [0, -0.75, -0.24],
    4.21,
    2.74,
    2.37,
    packedCell({ p: V(), r: 1 }, [], new T.Color('#ffffff'), { detail: 11, fullness: 1 }),
  )
  shell.renderOrder = 6
  ell(
    root,
    tissue('#694782', { texture: 3, soft: true }),
    [-0.69, -2.1, -0.75],
    1.07,
    0.98,
    0.96,
    envelope(0.56),
  )
  const path = curve(
    [-10, 2.54, 0.14],
    [-3.35, 2.78, 0.1],
    [0.56, 2.44, 0],
    [3.77, 2.43, 0.28],
    [9, 2.28, 0.15],
  )
  tube(root, tissue('#dc5268', { opacity: 0.41 }), path, 0.62, 91, 26)
  const animate = flow(root, path, 0.46, 18, 14)
  const power = mitochondrion(backdrop)
  power.g.scale.setScalar(0.22)
  power.g.position.set(1.78, -2.09, 0.3)
  power.g.rotation.z = 0.24
  const line = instances(root, rod, 220)
  const grains = instances(root, hex, 219, tissue('#ffdda6', { glow: 0.09 }))
  const storage = V(-1.89, -0.27, 0.47)
  const getNode = (p, a, r) => {
    const b = p.clone().add(V(cos(a) * r, sin(a) * r, 0.077 * sin(a * 7)))
    grains.addAt(b, gold, 0.107, 0.107, 0.097, [a * 0.19, 0.15, a])
    line.stick(p, b, 0.034, cream)
    return b
  }
  for (let j = 0; j < 8; j++) {
    const a = (tau * j) / 8
    let p = storage
    for (let i = 0; i < 5; i++) {
      p = getNode(p, a + 0.18 * sin(j + i * 1.43), 0.219)
      if (i === 2) {
        let branch = p
        for (let k = 0; k < 2; k++) branch = getNode(branch, a + 1.08 - k * 0.43, 0.21)
      }
    }
  }
  grains.flush()
  line.flush()
  const glycerol = V(2.48, -0.74, 0.62)
  const entry = curve(glycerol, [1.22, -0.49, 0.56], [0.77, 0.12, 0.49], [0.24, 0.66, 0.53])
  const outflow = curve(
    [0.24, 0.66, 0.53],
    [0.04, 1.34, 0.43],
    [0.44, 2.41, 0.07],
    ...path.getSpacedPoints(38).slice(22),
  )
  const route = curve([-1.16, 0.57, 0.51], [-0.6, 0.49, 0.63], [0.24, 0.66, 0.53])
  const insulinPath = curve(
    ...path.getSpacedPoints(30).slice(6, 15),
    [-1.17, 1.89, 0.26],
    [-1.58, 1.673, 0.19],
  )
  const signal = light(root, mint, 2.19, [-1.58, 1.64, 0.25])
  const contact = ell(root, mint, [-1.58, 1.66, 0.25], 0.203, 0.118, 0.14)
  const hormones = instances(root, bead, 16, tissue('#9fffe7', { glow: 0.37 }))
  const fresher = instances(root, bead, 85, tissue('#e6e3ff', { glow: 0.17 }))
  const golds = instances(root, hex, 62, tissue('#ffcf6f', { glow: 0.37 }))
  const join = light(root, gold, 1.49, [0.24, 0.66, 0.53])
  const hero = sugar(root, gold, 0.136)
  light(hero.g, gold, 6.23)
  const dust = drift(root, 142, 12)
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    const response = experiment ? 1 : ease(t, 16, 23)
    const resistant = experiment ? variant : ease(t, 28, 34)
    const flux = 1 - 0.78 * response * (1 - resistant)
    backdrop.visible = settings.anatomy
    animate(time)
    dust(time)
    signal.material.opacity = 0.68 * response
    join.material.opacity = 0.32 * flux
    contact.visible = response > 0.001
    contact.scale.set(0.203 * response, 0.118 * response, 0.14 * response)
    fresher.count = golds.count = hormones.count = 0
    for (let i = 0; i < 14; i++) {
      const u = loop(i / 14 + time * 0.101)
      const w = span(u, 0, 0.11, 0.87, 1) * (0.055 + 0.056 * response)
      hormones.addAt(point(insulinPath, u), mint, w, w * 0.62, w)
    }
    for (let i = 0; i < 10; i++) {
      const u = loop(time * 0.144 + i / 10)
      const rate = i % 5 ? ease(flux, 0.22, 0.9) : 1
      const k = span(u, 0, 0.1, 0.86, 1) * rate
      if (k < 0.005) continue
      for (let j = -1; j < 2; j++) {
        const p = point(entry, u).add(V(0.057 * j, -0.091 * j, 0.03 * sin(i)))
        fresher.addAt(p, '#ae91ea', 0.069 * k)
      }
      const r = 0.074 * k
      golds.addAt(point(route, u), gold, r, r, r, [0, 0.1, 7 * u])
    }
    for (let i = 0; i < 23; i++) {
      const u = loop(time * 0.116 + i / 23)
      const r = 0.09 * span(u, 0, 0.07, 0.87, 1) * (i % 5 ? ease(flux, 0.22, 0.93) : 1)
      const p = point(outflow, u).add(V(0.12 * cos(i * 4), 0.22 * sin(4 * i), 0.22 * cos(2 * i)))
      if (r > 0.005) golds.addAt(p, gold, r, r, r, [0, 0.04, i + u * 6])
    }
    for (const batch of [fresher, golds, hormones]) batch.flush()
    const v = 0.56 * ease(t, 32, 44)
    hero.g.position.copy(point(outflow, v))
    hero.g.rotation.z = 0.34 * time
    appear(hero.g, span(t, 29, 32, 44, 46) * resistant, 0.142)
    const view = shot(t, [
      [0, [0.04, 0.25, 0.12], 11.1, 0.38, 0.24],
      [6, [-1.68, -0.09, 0.56], 4.82, -0.25, 0.14],
      [13, [1.29, 0.09, 0.41], 4.76, 0.1, 0.32],
      [19, [0.28, 1.23, 0.18], 6.49, 0.19, 0.16],
      [25, [-1.09, 1.76, 0.26], 4.83, -0.34, 0.18],
      [32, [0.14, 0.43, 0.32], 8.87, 0.12, 0.22],
      [39, [1.08, 2.09, 0.14], 4.57, -0.34, 0.16],
      [44, [3.99, 2.36, 0.16], 5.54, 0.12, 0.13],
    ])
    if (experiment)
      Object.assign(view, { target: V(-0.11, 0.34, 0.22), yaw: 0.11, pitch: 0.14, span: 8.14 })
    return {
      ...view,
      marks: {
        hepatocyte: [0.32, -0.35, 0.31],
        glycogen: storage,
        synthesis: point(entry, 0.47),
        glucose: t < 33 ? [0.24, 0.66, 0.53] : hero.g,
        liver: storage,
        vessel: [0.5, 2.44, 0.23],
        insulin: contact,
        output: [0.24, 1.92, 0.29],
      },
      tint: '#332442',
      backdrop,
      strip:
        t < 9
          ? 'Stored glucose → blood'
          : t < 18
            ? 'New glucose · many steps'
            : resistant < 0.56
              ? 'Insulin restrains release'
              : 'Less suppression · more leaves',
    }
  }
}

// Triglyceride is drawn as a three-carbon backbone with three schematic
// fatty-acid tails. Separate rates stand for multiple enzymatic steps.
export function adipose(root) {
  const rand = seed(806)
  const neighborhood = group(root)
  const hero = { p: V(0, 0, 0), r: 2.237 }
  const cells = [hero]
  for (let j = -5; j <= 5; j++) {
    for (let i = -8; i <= 8; i++) {
      const x = 2.27 * i + 0.88 * (j % 2) + 0.78 * (rand() - 0.5)
      const y = 2.03 * j + 0.78 * (rand() - 0.5)
      const p = V(x, y, -0.97 + 0.46 * (rand() - 0.5))
      const r = 1.08 + 0.39 * rand()
      if (p.length() < 2.78) continue
      cells.push({ p, r })
    }
  }
  const field = cells.slice(1).map((cell) => {
    const { p } = cell
    const color = new T.Color('#e5a152').lerp(new T.Color('#ffdda6'), 0.2 + rand() * 0.72)
    color.multiplyScalar(0.63 - 0.47 * ease(p.length(), 2.1, 10.8))
    return packedCell(cell, cells, color, { detail: 7, front: 0.12 + 0.19 * sin(p.x + p.y) }).translate(
      p.x,
      p.y,
      p.z,
    )
  })
  merge(
    neighborhood,
    tissue('#ffffff', {
      vertexColors: true,
      texture: 1.03,
      soft: true,
      shine: 42,
      rim: 0.28,
      specular: 0x613624,
    }),
    field,
  )
  mesh(
    neighborhood,
    grid(64, 48, (u, v) => {
      const x = (u - 0.5) * 38,
        y = (v - 0.5) * 25
      return [x, y, -2.92 + 0.21 * sin(x + y) + 0.22 * cos(y * 1.7)]
    }),
    tissue('#9a5741', { texture: 1.28, soft: true }),
  )
  const outline = packedCell(hero, cells, new T.Color('#fff1dc'), { detail: 18, fullness: 1.03 })
  const shell = mesh(
    root,
    outline,
    tissue('#ffc97a', {
      texture: 2.41,
      soft: true,
      opacity: 0.31,
      shine: 38,
      rim: 0.72,
      side: T.FrontSide,
    }),
  )
  const drop = mesh(
    root,
    outline,
    tissue('#f5a637', { texture: 1.85, soft: true, opacity: 0.94, shine: 56, rim: 0.68 }),
    [0, -0.085, 0],
  )
  drop.scale.set(0.908, 0.879, 0.915)
  // The flattened nucleus follows the narrow crescent outside the droplet.
  const ray = new T.Raycaster()
  const nucleus = grid(22, 28, (u, v) => {
    const a = u * tau,
      q = 1.958 + 0.656 * v
    const thickness = sin(v * Math.PI),
      elevation = 0.379 + 0.116 * thickness * sin(a)
    const normal = V(cos(q) * cos(elevation), sin(q) * cos(elevation), sin(elevation))
    ray.set(normal.clone().multiplyScalar(3), normal.clone().negate())
    const edge = ray.intersectObject(shell)[0]
    return normal.multiplyScalar(edge.point.length() - 0.127 + 0.081 * thickness * cos(a))
  })
  mesh(root, nucleus, tissue('#904c7c', { texture: 4, soft: true, side: T.DoubleSide }))
  const path = curve(
    [-10, 1.44, 1.11],
    [-3.36, 2.57, 0.41],
    [-1.6, 2.49, 0.76],
    [1.44, 2.58, 0.54],
    [3.48, 0.51, 0.73],
    [8.5, 0.1, -0.54],
  )
  tube(root, tissue('#ce5454', { opacity: 0.48 }), path, 0.22, 105, 24)
  const animate = flow(root, path, 0.158, 15, 16)
  const selected = group(root, 0.26, 0.63, 1.89)
  const chain = (g, ox, oy, n = 9, r = 0.043) => {
    const p = []
    for (let j = 0; j < n; j++)
      p.push([ox + r * 0.93 * j, oy + r * 0.32 * (j % 2) - 0.12 * ease(j, 4, 8), 0.012 * sin(j)])
    tube(g, cream, p, r * 0.49, n * 3, 9)
    for (const q of p) ell(g, tissue('#fa934b'), q, r * 0.67)
    ell(g, coral, [ox, oy, 0], r * 0.86)
  }
  // Keep the original three-carbon backbone in view as the fatty acids
  // separate. Its label follows the same object all the way to the vessel.
  const glycerol = group(root)
  const glow = light(glycerol, '#d293ff', 0.58)
  const stems = []
  for (let i = -1; i <= 1; i++) {
    ell(glycerol, '#b193ed', [0, 0.11 * i, 0], 0.057)
    const arm = group(selected, 0.001, i * 0.11, 0)
    chain(arm, 0, 0)
    const bridge = bar(selected, tissue(cream), [-0.11, 0.11 * i, 0], [0, 0.11 * i, 0], 0.019)
    stems.push({ arm, bridge, i })
  }
  bar(glycerol, '#c790fe', [0, -0.11, 0], [0, 0.11, 0], 0.026)
  const loose = instances(root, rod, 90, tissue('#ffd8ad', { glow: 0.19 }))
  const carbon = instances(root, bead, 80, tissue('#ebdeff', { glow: 0.35 }))
  const hormones = instances(root, bead, 20, tissue('#8dfccc', { glow: 0.35 }))
  const impulse = light(root, mint, 1.2, [-0.78, 2.09, 0.32])
  const split = light(selected, gold, 0.64)
  const route = curve(
    [0.26, 0.57, 1.93],
    [0.89, 1.75, 1.35],
    [0.58, 2.54, 0.64],
    ...path.getSpacedPoints(66).slice(37, 53),
  )
  const trail = curve(
    [0.15, 0.63, 1.89],
    [-0.16, 1.94, 1.1],
    [0.03, 2.59, 0.66],
    ...path.getSpacedPoints(66).slice(36, 55),
  )
  const lymph = curve(...path.getSpacedPoints(42).slice(10, 21), [-0.78, 2.09, 0.32])
  const dust = drift(root, 138, 7)
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    const separate = ease(t, 19, 27)
    const brake = experiment ? 1 : ease(t, 30, 36)
    const weak = experiment ? variant : ease(t, 41, 47)
    const remain = 1 - brake * (1 - weak)
    neighborhood.visible = settings.anatomy
    dust(time)
    animate(time)
    fade(drop, 0.92 - 0.57 * span(t, 6, 14, 27, 33))
    fade(shell, 0.43 - 0.32 * span(t, 6, 14, 27, 32))
    appear(selected, span(t, 9, 12, 25, 31))
    const journey = ease(t, 25, 41)
    const traveling = point(trail, 0.54 * journey)
    glycerol.position.copy(traveling)
    glycerol.position.x += 0.11 * (1 - ease(t, 9, 12))
    glycerol.rotation.z = journey * 2.59
    appear(glycerol, span(t, 9, 12, 39, 42), 1 - 0.36 * journey)
    glow.material.opacity = 0.64 * span(t, 23, 28, 37, 40)
    for (const { arm, bridge, i } of stems) {
      const cut = ease(t, 17 + (i + 1) * 1.58, 21.5 + (i + 1) * 1.58)
      arm.position.set(0.24 * cut, i * (0.11 + 0.17 * cut), 0.016 * sin(i))
      arm.rotation.z = cut * (i + 0.5) * 0.23
      fade(bridge, 1 - ease(cut, 0, 0.29))
    }
    split.material.opacity = 0.37 * span(t, 16, 18, 23, 25)
    impulse.material.opacity = 0.57 * brake
    loose.count = carbon.count = hormones.count = 0
    for (let i = 0; i < 14; i++) {
      const u = loop(i / 14 + time * 0.111)
      const mult = i % 4 ? remain : 1
      const r = mult * span(u, 0, 0.06, 0.95, 1) * separate
      if (r > 0.01) {
        const v = point(route, u)
        for (let a = 0; a < 3; a++)
          loose.addAt(
            v.clone().add(V(0.05 * a, 0.046 * sin(i + a), 0.12 * cos(i))),
            '#ff9a52',
            0.021 * r,
            0.155 * r,
            0.021 * r,
            [0.03, a * 0.7, a - 0.9],
          )
        const w = point(trail, u)
        for (let a = -1; a <= 1; a++)
          carbon.addAt(w.clone().add(V(0.043 * a, 0.046 * cos(i), a * 0.031)), '#b999f4', 0.031 * r)
      }
      if (brake > 0.01) hormones.addAt(point(lymph, u), mint, 0.056 * brake, 0.032, 0.049)
    }
    loose.flush()
    carbon.flush()
    hormones.flush()
    const view = shot(t, [
      [0, [0, 0, 0.24], 13.26, 0.44, 0.18],
      [6, [0, 0.33, 0.17], 7.61, -0.29, 0.32],
      [11, [0.23, 0.56, 1.45], 3.59, 0.24, 0.19],
      [16, [0.32, 0.64, 1.86], 1.17, 0.06, 0.13],
      [23, [0.45, 0.65, 1.89], 1.57, -0.14, 0.09],
      [28, [0.36, 1.05, 1.7], 2.95, 0.29, 0.19],
      [36, [-0.19, 1.96, 0.51], 3.57, -0.17, 0.28],
      [43, [-0.25, 1.45, 0.8], 5.43, -0.41, 0.23],
      [51, [0.46, 1.59, 0.73], 5.23, 0.29, 0.15],
      [56, [1.48, 1.73, 0.43], 8.8, 0.47, 0.22],
    ])
    if (experiment)
      Object.assign(view, { target: V(0, 1.53, 1.05), span: 5.29, yaw: 0.17, pitch: 0.22 })
    return {
      ...view,
      marks: {
        adipocyte: [-0.92, 0.83, 1.91],
        lipid: [0.31, 0.33, 1.96],
        triglyceride: selected,
        fatty: t < 27 ? stems[1].arm : point(route, 0.21),
        glycerol: experiment ? point(trail, 0.26) : glycerol,
        insulin: [-0.78, 2.09, 0.32],
        vessel: point(path, 0.53),
      },
      tint: '#472a37',
      backdrop: neighborhood,
      strip:
        t < 10
          ? 'White adipose tissue'
          : t < 26
            ? 'One triglyceride · enlarged'
            : t < 33
              ? 'Fatty acids + glycerol'
              : weak > 0.53
                ? 'Less restraint on fat release'
                : 'Insulin slows breakdown',
    }
  }
}
