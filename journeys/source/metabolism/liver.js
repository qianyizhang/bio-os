import {
  T,
  V,
  group,
  mesh,
  tissue,
  tube,
  curve,
  point,
  ell,
  bar,
  ring,
  instances,
  seed,
  rod,
  bead,
  dot,
  PI,
  cos,
  sin,
  sqrt,
  shot,
  ease,
  span,
  loop,
  clamp,
  v3,
  light,
  gold,
  coral,
  mint,
  cream,
  appear,
  tracer,
  placeBar,
} from './art.js'
import { hex, sugar, drift } from './molecules.js'
import { disc } from './blood.js'

// Cross-section of a classic lobule. The hexagon marks the model boundary.
// The same radial channels carry both the through and the uptake example.
export function lobule(root) {
  const rng = seed(316)
  const polar = (a, r, h = 0) => V(r * cos(a), h, r * sin(a))
  const border = group(root),
    channels = group(root),
    surround = group(root)
  const slab = new T.CylinderGeometry(1, 1, 1, 6)
  const hepatocyte = new T.CylinderGeometry(1, 0.93, 1, 6)
  const plate = instances(
    root,
    hepatocyte,
    1150,
    tissue('#ffffff', { texture: 4, rim: 0.22, shine: 22 }),
  )
  const nuclei = instances(root, dot, 1150, tissue('#c18ab5', { opacity: 0.72 }))
  const matrix = instances(surround, hepatocyte, 3800, tissue('#fff0df', { texture: 3.7 }))
  const sinuses = [],
    junctions = []
  function lobuleRing(o, x, z, r, c) {
    const wall = mesh(
      o,
      new T.CylinderGeometry(r, r, 1.32, 32, 1, true),
      tissue(c, { side: T.DoubleSide }),
      [x, -0.48, z],
    )
    const lip = ring(o, c, [x, 0.18, z], r, 0.062)
    lip.rotation.x = PI / 2
    mesh(o, new T.CylinderGeometry(r * 0.9, r * 0.9, 0.08, 32), tissue('#38132b'), [x, -0.28, z])
    return wall
  }
  for (let i = 0; i < 6; i++) {
    const a = (i * PI) / 3
    const p = polar(a, 4.65, 0.03),
      q = polar(a + PI / 3, 4.65, 0.03)
    bar(border, '#f49c6c', p, q, 0.034)
    lobuleRing(channels, p.x, p.z, 0.21, '#5686bd')
    const adj = polar(a, 0.38)
    lobuleRing(channels, p.x + adj.x, p.z + adj.z, 0.105, '#e6544e')
    const bile = polar(a - 0.09, 4.75)
    lobuleRing(channels, bile.x, bile.z, 0.108, '#74bca0')
    const branch = curve(
      p.clone().add(adj),
      p.clone().lerp(q, 0.05).setY(0.22),
      polar(a + 0.018, 4, 0.12),
    )
    tube(channels, coral, branch, 0.053, 12)
    const edge = polar(a + PI / 6, 8.07, -0.29)
    const layer = mesh(surround, slab, tissue('#6c2c3b', { texture: 3 }), edge)
    layer.rotation.y = PI / 6
    layer.scale.set(4.6, 1.02, 4.6)
    lobuleRing(surround, edge.x, edge.z, 0.42, '#433c6d')
    for (let j = 0; j < 516; j++) {
      const u = j * 2.4 + sin(j) * 0.02
      const t = 0.58 + sqrt(j / 516) * 3.47
      const pos = polar(u, t, -0.26 + rng() * 0.15).add(edge)
      matrix.addAt(pos, new T.Color('#a44c44').multiplyScalar(0.5 + rng() * 0.36), 0.21, 0.8, 0.21, [
        0,
        u,
        0,
      ])
    }
    for (let sub = -1; sub <= 1; sub++) {
      const theta = a + (sub * PI) / 9
      const path = curve(
        p,
        polar(a + 0.1 * sub, 3.8, 0.07),
        polar(a + 0.235 * sub, 3.12, 0.1),
        polar(theta - 0.02, 2.2, 0.11),
        polar(theta + 0.043, 1.41, 0.09),
        polar(theta, 0.68, 0.08),
        polar(theta, 0.44, 0.03),
      )
      sinuses.push(path)
      tube(channels, tissue('#645693', { opacity: 0.54, shine: 35 }), path, 0.124, 52)
      for (let k = 0; k < 9; k++) {
        const u = (k + 0.5) / 9
        const coordinate = point(path, u)
        const d = path.getTangentAt(u)
        const n = V(-d.z, 0, d.x).normalize()
        for (let side of [-1, 1]) {
          if (k < 2 && side === -1 && sub === 0) continue
          const position = coordinate.clone().addScaledVector(n, (0.27 + 0.04 * rng()) * side)
          position.y = -0.25 + rng() * 0.066
          const s = 0.194 + rng() * 0.045
          const shade = new T.Color('#d5634f')
            .lerp(new T.Color('#9e4750'), u * 0.66)
            .multiplyScalar(0.77 + 0.24 * rng())
          plate.addAt(position, shade, s, 0.625 + 0.07 * rng(), s, [0, rng(), 0])
          nuclei.addAt(position.clone().setY(0.095), '#914265', 0.067, 0.028, 0.067)
        }
      }
    }
  }
  for (let i = 0; i < sinuses.length; i++) {
    const path = sinuses[i],
      next = sinuses[(i + 1) % sinuses.length]
    for (let k = 0; k < 3; k++) {
      const start = point(path, 0.26 + 0.207 * k)
      const end = point(next, 0.32 + 0.205 * k)
      const branch = curve(
        start,
        start
          .clone()
          .lerp(end, 0.42)
          .add(V(0.06, 0.056, 0.05)),
        end,
      )
      tube(channels, '#755687', branch, 0.041, 13, 6)
      junctions.push(branch)
    }
  }
  const base = mesh(root, slab, tissue('#99474d', { texture: 5 }), [0, -0.99, 0])
  base.scale.set(4.63, 0.81, 4.63)
  base.rotation.y = PI / 6
  lobuleRing(channels, 0, 0, 0.465, '#5e82ad')
  plate.flush()
  nuclei.flush()
  matrix.flush()
  const blood = instances(root, disc, 150)
  const focus = sinuses[1],
    material = tissue('#f6ae55', { texture: 5, shine: 25 })
  const cellPoint = point(focus, 0.48).add(V(0.03, -0.11, 0.264))
  const cell = mesh(root, hepatocyte, material, cellPoint)
  cell.scale.set(0.236, 0.44, 0.232)
  const uptake = curve(
    ...focus.getSpacedPoints(40).slice(0, 19),
    point(focus, 0.471).setY(0.2),
    cellPoint.clone().setY(0.22),
  )
  const through = curve(
    ...focus.getSpacedPoints(36),
    [0.18, 0.14, 0],
    [0.04, 0.07, 0],
    [0.01, -0.52, 0],
  )
  const traveler = tracer(root, gold, 0.076, hex)
  const sheen = light(root, gold, 1.05, cellPoint)
  const phosphate = ell(root, mint, [0, 0, 0], 0.031)
  const bond = bar(root, cream, [0, 0, 0], [0, 1, 0], 0.009)
  const delivery = instances(root, hex, 40, tissue('#ffe399', { glow: 0.37 }))
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    const stay = experiment ? variant === 1 : t >= 36
    const u = experiment ? (stay ? 0.995 : 0.85) : stay ? ease(t, 36, 45) : ease(t, 24, 35.7)
    const visible = experiment ? 1 : stay ? ease(t, 36, 37) : span(t, 21, 24, 35, 36)
    const p = traveler.move(stay ? uptake : through, u, visible)
    traveler.head.position.y += 0.092
    const mark = ease(t, 47, 51)
    const dest = p.clone().add(V(0.14, 0.066, 0))
    phosphate.position.copy(dest).add(V(-0.31, 0.32, 0.21).multiplyScalar(1 - mark))
    phosphate.visible = bond.visible = mark > 0.001
    placeBar(bond, p, phosphate.position, 0.009 * mark)
    material.emissive.set('#d58727').multiplyScalar(0.08 + 0.1 * sin(time * 1.1))
    sheen.material.opacity = 0.25 * ease(t, 18, 24)
    border.visible = t < 21
    surround.visible = settings.anatomy
    blood.count = delivery.count = 0
    for (const [i, path] of sinuses.entries()) {
      for (let j = 0; j < 7; j++) {
        const v = loop(j / 7 + time / 12 + i * 0.123)
        blood.addAt(point(path, v), '#f34c59', 0.078, 0.068, 0.073, [0.6 * sin(i + t), i * 2, 0.6])
      }
      for (let j = 0; j < 2; j++) {
        const v = loop(0.17 + j * 0.5 + time / 10 + i * 0.12)
        delivery.addAt(point(path, v).add(V(0, 0.093, 0)), gold, 0.04, 0.04, 0.04, [
          0.89,
          i + time * 0.2,
          0.1,
        ])
      }
    }
    blood.flush()
    delivery.flush()
    const view = shot(t, [
      [0, [0, 0, 0], 16.3, 0.14, 1.23],
      [9, [0, 0, 0], 13.7, 0.64, 1.17],
      [15, [1.08, 0, 0], 10.5, 1.11, 0.88],
      [23, [2.62, 0.16, 0.08], 4.31, 0.29, 0.73],
      [29, [2.76, 0.12, 0.15], 5.13, -0.32, 0.69],
      [35, [0.18, 0.13, 0], 3.29, 0.08, 0.94],
      [38, [2.92, 0.12, 0.03], 5.16, 0.31, 0.69],
      [45, cellPoint, 1.72, 0.23, 0.55],
      [54, [cellPoint.x, 0.22, cellPoint.z], 1.15, -0.33, 0.26],
    ])
    if (!experiment)
      view.target.lerp(p, span(t, 24, 26, 34, 35) * 0.79 + span(t, 36, 38, 44, 47) * 0.74)
    else Object.assign(view, { target: V(2, 0.12, 0.09), span: 6.5, pitch: 0.96, yaw: 0.08 })
    return {
      ...view,
      tint: '#3d2331',
      marks: {
        lobule: [3.52, 0.12, 1.9],
        sinus: experiment ? p : point(focus, 0.61),
        cell: cellPoint,
        glucose: p,
      },
      strip:
        t < 19
          ? 'Portal edge → central vein'
          : t < 36
            ? 'Through the liver'
            : t < 47
              ? 'Into a hepatocyte'
              : 'Glucose + phosphate → glucose 6-phosphate',
    }
  }
}

// A shortened glycogen tree. Every side chain has a parent and a named
// attachment. During the branch shot an existing segment changes attachment.
export function store(root) {
  const dots = drift(root, 160, 12)
  const nodes = []
  const units = instances(root, hex, 520, tissue('#ffffff', { shine: 35, glow: 0.09 }))
  const bonds = instances(root, rod, 520, tissue('#fff0ce', { shine: 34 }))
  const edges = instances(root, bead, 140, tissue('#fff4bf', { shine: 31, glow: 0.38 }))
  const core = ell(root, '#b076b4', [-3.5, -1, 0], 0.34)
  const flash = light(root, mint, 1.5, [0, 0, 0])
  const color = '#e99b3d'
  function add(parent, point, born, level = 0) {
    const cell = { parent, point, born, level, tip: true }
    if (parent) parent.tip = false
    nodes.push(cell)
    return cell
  }
  const backbone = Array.from({ length: 19 }, (_, i) =>
    V(-3 + i * 0.335, -1 + 0.136 * sin(i * 0.9), 0.135 * cos(i * 0.9)),
  )
  let tail
  for (let i = 0; i < 19; i++) tail = add(tail, backbone[i], i < 9 ? -1 : 9 + (i - 9) * 0.99)
  const tip = nodes[12]
  const attach = nodes[6]
  const branch = backbone
    .slice(13)
    .map((_, i) =>
      attach.point.clone().add(V(0.152 * (i + 1), 0.37 + i * 0.317, 0.075 + 0.081 * sin(i))),
    )
  const grow = (origin, angle, depth, n, level, born) => {
    let parent = origin
    for (let i = 0; i < n; i++) {
      const a = angle + 0.18 * sin(i * 1.1 + depth * 3)
      parent = add(
        parent,
        parent.point.clone().add(V(0.32 * cos(a), 0.32 * sin(a), depth + 0.058 * sin(i))),
        born + i * 0.54,
        level,
      )
    }
    if (level < 3) {
      grow(parent, angle + 0.61, depth + 0.128, 5, level + 1, born + n * 0.54)
      grow(parent, angle - 0.55, depth - 0.17, 5, level + 1, born + n * 0.54)
    }
  }
  for (let j = 0; j < 4; j++) {
    grow(
      nodes[2 + 3 * j],
      [2.22, -1.99, -1.22, 0.93][j],
      [-0.04, -0.05, 0.06, -0.035][j],
      5,
      1,
      29 + j * 0.48,
    )
  }
  const attached = add(null, branch.at(-1), 999)
  grow(attached, 1.47, 0.04, 4, 1, 30.4)
  const free = sugar(root, gold, 0.164).g
  const phos = ell(root, mint, [0, 0, 0], 0.078)
  const tether = bar(root, cream, [0, 0, 0], [0, 1, 0], 0.026)
  const branchEnzyme = group(root)
  const rand = seed(811)
  for (let i = 0; i < 26; i++) {
    const a = i * 0.47
    ell(
      branchEnzyme,
      i % 2 ? '#7654a1' : '#9c74bc',
      [(rand() - 0.5) * 1.95, -0.21 + 0.27 * cos(a), -0.24 + 0.27 * sin(a)],
      0.22,
      0.27,
      0.33,
      bead,
    )
  }
  return (t, { settings, experiment, variant }) => {
    const feeding = experiment ? variant === 0 : t < 41
    const time = settings.activity ? t : 0
    const clock = experiment ? (feeding ? 36 : 46) : t
    const progress = ease(clock, 22, 28)
    const shed = ease(clock, 41, 51)
    const current = clock < 41 ? clock : 41 - 10 * shed
    const travel = span(clock, 20, 22, 28, 31)
    const pos = nodes[9].point.clone()
    const acc = ease(t, 2, 9)
    free.position.copy(pos).add(V(0.004, 1.48 * (1 - acc), 0.58 * (1 - acc)))
    const release = ease(t, 48, 55)
    const last = tip.point.clone().lerp(V(4, 0.38, 0.5), release)
    if (t >= 41) free.position.copy(last)
    free.visible = !experiment && (t < 9 || t >= 48)
    phos.position.copy(free.position).add(V(0.25, 0.14, 0))
    phos.visible = t < 6 && !experiment
    tether.visible = phos.visible
    placeBar(tether, free.position, phos.position, 0.026)
    const a = backbone[15].clone().lerp(branch[2], progress)
    branchEnzyme.position.copy(a).add(V(0, 0.18 + 0.57 * sin(progress * PI), -0.13))
    branchEnzyme.rotation.z = progress * 1.08
    appear(branchEnzyme, travel)
    units.count = bonds.count = edges.count = 0
    const move = V(0, 0.54 * sin(progress * PI), 0.29 * sin(progress * PI))
    flash.position.copy(progress > 0.5 ? attach.point : tip.point)
    flash.material.opacity = 0.69 * travel
    for (const [i, node] of nodes.entries()) {
      if (node === attached || node.born > current) continue
      const p = node.point.clone()
      if (i === 12 && !experiment && t >= 48) continue
      const fork = i >= 13 && i < 19
      const parent = i === 0 ? core.position : node.parent.point
      let prev = parent.clone()
      if (fork) {
        p.lerp(branch[i - 13], progress).add(move)
        if (i > 13) prev.lerp(branch[i - 14], progress).add(move)
        if (i === 13 && progress > 0.5) prev.copy(attach.point)
      }
      const size = i === 9 || node.born < 0 ? 1 : clamp((current - node.born) / 0.41)
      const tint = fork ? mint : node.level ? '#e9a840' : color
      const scale = 0.153 * size
      if (!size) continue
      units.addAt(p, tint, scale, scale, scale, [0.44 * sin(i), 0.31 * cos(i), 0.36 * i])
      if (i !== 13 || progress < 0.01 || progress > 0.98)
        bonds.stick(prev, p, 0.044 * size, fork ? mint : cream)
      if (i < 19 || node.tip) edges.addAt(p.clone().add(V(0, 0, 0.07)), cream, 0.047 * size)
    }
    units.flush()
    bonds.flush()
    edges.flush()
    dots(time)
    const view = shot(clock, [
      [0, [-0.062, 0.44, 0.59], 1.45, -0.17, 0.35],
      [7, [0, -0.46, 0.1], 4.47, -0.21, 0.13],
      [15, [0.15, -0.87, 0], 6.44, 0.15, 0.36],
      [21, [1.05, -0.73, 0], 4.82, -0.22, 0.23],
      [28, [-0.51, 0.02, 0.16], 5.4, 0.15, 0.1],
      [37, [-0.49, -0.4, 0.3], 13, 0.34, 0.3],
      [45, [-0.5, -0.38, 0], 12.92, -0.38, 0.18],
      [50, [2.55, -0.81, 0.03], 6.3, -0.21, 0.18],
      [57, [4, 0.38, 0.5], 1.7, 0.27, 0.21],
    ])
    return {
      ...view,
      tint: '#45283d',
      marks: { glucose: free.position, glycogen: tip.point, branch: attach.point },
      strip:
        clock < 8
          ? 'Several steps · condensed'
          : clock < 21
            ? 'Add a unit'
            : clock < 30
              ? 'Transfer a segment'
              : feeding
                ? 'Net storage'
                : 'Net breakdown',
    }
  }
}
