import {
  T,
  V,
  clamp,
  mesh,
  ell,
  group,
  tube,
  instances,
  rod,
  cube,
  bead,
  tissue,
  light,
  world,
  shot,
  seed,
  ease,
  sin,
  cos,
  PI,
  tau,
  span,
  appear,
  gold,
} from '../../../journeys/source/metabolism/art.js'
import { bilayer } from '../../../journeys/source/metabolism/membrane.js'
import { mitochondrion } from '../../../journeys/source/shared/mitochondrion.js'
import { trace } from '../art/proteins.js'
import { caption } from '../art/caption.js'
import { chloroplast } from '../art/energy.js'
import { cyanobacterium } from '../clock/actors.js'
import ribosome from '../../../journeys/source/assets/prepared/3J9M.json'

export function bacterium(root) {
  const g = group(root)
  const surface = mesh(
    g,
    new T.CapsuleGeometry(0.63, 1.14, 10, 40),
    tissue('#db7754', { opacity: 0.49, rim: 0.73, soft: true, texture: 9 }),
  )
  surface.rotation.z = PI / 2
  surface.renderOrder = 4
  const dna = Array.from({ length: 110 }, (_, k) => {
    const a = (k * tau) / 109
    return [
      0.661 * cos(a) + 0.12 * cos(7 * a),
      0.26 * sin(a) + 0.061 * sin(a * 19),
      0.19 * cos(a * 8),
    ]
  })
  tube(g, '#efba5e', dna, 0.03, 170, 6)
  const rng = seed(1789)
  const grains = instances(g, bead, 95)
  for (let k = 0; k < 95; k++) {
    const a = k * 2.4
    grains.addAt(
      [rng() * 1.66 - 0.83, 0.38 * cos(a), 0.4 * sin(a)],
      k % 2 ? '#e5ac7a' : '#8f624c',
      0.035 + 0.039 * rng(),
    )
  }
  grains.flush()
  return { g, surface }
}
function hostBody(root) {
  const g = group(root)
  const edge = ell(
    g,
    tissue('#58b5af', { opacity: 0.23, texture: 4, rim: 1.19, soft: true }),
    V(),
    2.47,
    2.28,
    1.98,
  )
  edge.renderOrder = 6
  const rng = seed(44),
    points = instances(g, bead, 630)
  for (let k = 0; k < 630; k++) {
    const y = rng() * 2 - 1,
      r = Math.sqrt(1 - y * y),
      a = k * 2.4
    const p = V(2.46 * r * cos(a), 2.27 * y, 1.97 * r * sin(a)).multiplyScalar(0.58 + 0.39 * rng())
    if (p.z > 0.69 && Math.abs(p.y) < 0.94) continue
    points.addAt(p, k % 2 ? '#619e9a' : '#7bc1ca', 0.017 + 0.059 * rng())
  }
  points.flush()
  return { g, edge, points }
}
export function origin(root) {
  const host = hostBody(root),
    b = bacterium(root)
  host.g.position.set(-1.68, 0, 0)
  b.g.position.set(2.49, 0.36, 0.23)
  return (t, { settings }) => {
    host.g.rotation.set(0.06 * t, 0.089 * t, 0)
    b.g.rotation.set(-0.11 * t, 0.39 * sin(t * 0.19), 0.36 + 0.19 * sin(0.43 * t))
    b.g.position.y = 0.29 * sin(0.39 * t)
    host.points.visible = settings.anatomy
    return {
      ...shot(t, [
        [0, [0.06, 0.21, 0], 10.94, 0.07, 0.17],
        [9, [1.84, 0.06, 0.18], 6.69, 0.21, 0.11],
        [15, [2.13, 0.09, 0], 5.21, -0.24, 0.08],
        [22, [0, 0, 0], 10.34, -0.11, 0.13],
      ]),
      marks: { partner: b.g, host: host.g },
      strip: 'Two lineages · appearance unknown',
      tint: '#143a45',
    }
  }
}
export function nested(root) {
  const host = hostBody(root),
    b = bacterium(host.g)
  b.g.rotation.z = 0.41
  b.g.position.set(0.31, 0.03, 0.42)
  return (t, { settings }) => {
    host.g.rotation.y = 0.38 * sin(t * 0.21)
    b.g.rotation.x = t * 0.19
    host.points.visible = host.edge.visible = settings.anatomy
    return {
      ...shot(t, [
        [0, [0, 0, 0], 8.46, -0.19, 0.11],
        [12, [0, 0, 0.42], 6.69, 0.24, 0.14],
        [20, [0.21, 0.09, 0.27], 4.38, -0.26, 0.21],
        [34, [0, 0, 0], 8.42, 0.19, 0.07],
      ]),
      marks: { partner: b.g, host: world(host.g, [-1.39, 0.93, 0.48]) },
      strip: 'Endosymbiosis · inferred relationship',
      tint: '#123a46',
    }
  }
}

export function traces(root) {
  const m = mitochondrion(root)
  // Keep the illustrative circle in the open matrix above the lower
  // fold at this location. A full spin would carry it through the crista.
  const loop = group(m.g, 1.207, 0.572, -0.062)
  const par = Array.from({ length: 93 }, (_, i) => {
    const a = (tau * i) / 92
    return [
      0.158 * cos(a) + 0.025 * sin(3 * a),
      0.025 * cos(2 * a) + 0.147 * sin(a),
      0.036 * cos(4 * a),
    ]
  })
  tube(loop, tissue('#ffcc64', { glow: 0.37 }), par, 0.014, 152, 7)
  light(loop, gold, 1.18, V(), 0.48)
  m.g.rotation.z = 0.13
  return (t, { settings }) => {
    m.folds.visible = m.rim.visible = settings.anatomy
    loop.rotation.set(0.08 * sin(0.4 * t), 0.31 * sin(0.278 * t), 0.13 * cos(0.385 * t))
    const pose = shot(t, [
      [0, [0, 0, 0], 9.11, -0.31, 0.26],
      [9, [0.41, 0.17, 0.11], 7.46, 0.12, 0.18],
      [17, [1.16, 0.64, -0.04], 1.53, 0.03, 0.14],
      [23, [1.16, 0.64, -0.04], 1.18, -0.19, 0.17],
    ])
    pose.target.lerp(world(loop), ease(t, 8, 17))
    return {
      ...pose,
      marks: { mito: m.g, genome: loop },
      strip: 'Human mitochondrion · DNA enlarged',
      tint: '#3c1f32',
    }
  }
}
export function inventory(root) {
  const g = group(root)
  const classes = [
    ['Protein', 13, '#e6af47'],
    ['tRNA', 22, '#54beae'],
    ['rRNA', 2, '#9f8be7'],
  ]
  const labels = group(g)
  const ring = group(g)
  const segments = classes.map(([label, n, paint], k) => {
    const start = [0, 13, 35][k]
    const cells = Array.from({ length: n }, (_, i) => {
      const a = PI / 2 - (tau * (start + i)) / 37
      const segment = mesh(ring, cube, tissue(paint, { rim: 0.33 }))
      segment.position.set(2.19 * cos(a), 2.19 * sin(a), 0)
      segment.rotation.z = a
      return segment
    })
    const tag = caption(labels, n + ' ' + label, [0, 0.57 * (1 - k), 0.17], 0.45, paint)
    return { cells, tag }
  })
  return (t, { settings }) => {
    const f = span(t, 3, 5, 10, 12)
    for (const [k, { cells }] of segments.entries())
      for (const o of cells) o.scale.set(0.54 + 0.244 * (k === 0 ? f : 1 - f), 0.293, 0.406)
    labels.visible = settings.anatomy
    g.rotation.y = 0.29 * sin(0.24 * t)
    ring.rotation.z = 0.11 * t
    return {
      ...shot(t, [
        [0, [0, 0, 0], 8.63, -0.17, 0.13],
        [8, [0, 0.13, 0], 7.76, 0.14, 0.04],
        [19, [0, 0, 0], 8.47, -0.19, 0.23],
      ]),
      marks: { genome: ring },
      strip: '37 human genes · grouped by product',
      tint: '#183044',
    }
  }
}

let reference
export function mitoribosome(root) {
  if (!reference) {
    const g = new T.Group(),
      protein = group(g),
      rna = group(g)
    protein.name = 'protein'
    rna.name = 'rna'
    const project = (x, y, z) => V(x - 201, y - 200, z - 223)
    for (const [entity, runs] of ribosome.traces) {
      if ([1, 2, 55].includes(entity)) {
        for (const xyz of runs) {
          const line = xyz.map((p) => project(...p.map((n) => n / 10)))
          tube(
            rna,
            entity === 1 ? '#ffb346' : entity === 2 ? '#ff7043' : '#ec925e',
            line,
            2.39,
            Math.min(3900, line.length * 3),
            7,
          )
        }
      } else
        trace(
          protein,
          runs,
          project,
          entity < 54
            ? ['#516ed5', '#7971ca', '#7958c1'][entity % 3]
            : ['#4abdb2', '#3a9dc4', '#6fb6c4'][entity % 3],
          1.76,
        )
    }
    g.scale.setScalar(0.021)
    reference = g
  }
  const g = reference.clone()
  root.add(g)
  function pose(t, proteins = true) {
    g.rotation.set(-0.29 + 0.41 * sin(0.24 * t), 0.22 * t, 0.42)
    g.getObjectByName('protein').visible = proteins
  }
  return { g, pose }
}
export function translate(root) {
  const m = mitoribosome(root)
  return (t, { settings }) => {
    m.pose(t, settings.anatomy)
    return {
      ...shot(t, [
        [0, [0, 0, 0], 10.42, 0.17, 0.19],
        [10, [0, 0, 0], 7.46, 0.13, 0.07],
        [18, [0, 0, 0], 8.61, -0.19, 0.23],
        [26, [0, 0, 0], 10.02, 0.08, 0.11],
      ]),
      marks: { ribosome: m.g, subunit: world(m.g, [10, 21, 0]) },
      strip: 'Mitochondrial ribosome · PDB 3J9M',
      tint: '#152f4b',
    }
  }
}

export function dependence(root) {
  const nucleus = group(root, -2.31, 0.16, 0)
  const nuclear = ell(
    nucleus,
    tissue('#886cc7', { opacity: 0.36, soft: true, texture: 4, rim: 0.71 }),
    V(),
    1.8,
  )
  nuclear.renderOrder = 4
  const dna = Array.from({ length: 170 }, (_, i) => {
    const a = i * 0.114
    return [1.42 * cos(a) * sin(0.71 * a), 1.41 * cos(0.73 * a), 1.41 * sin(0.71 * a) * sin(a)]
  })
  tube(nucleus, '#947dc4', dna, 0.101, 308, 7)
  const b = bacterium(root)
  b.g.position.set(2.37, 0.11, 0)
  b.g.rotation.z = 0.41
  const mark = group(root)
  for (let i = 0; i < 9; i++) ell(mark, gold, [(i - 4) * 0.087, 0.1 * sin(i * 0.76), 0], 0.081)
  const halo = light(mark, gold, 2.08, V(), 0.38)
  const copy = mark.clone()
  root.add(copy)
  const a = group(root)
  caption(a, 'Nuclear genome', [-2.34, -2.29, 0.19], 0.407)
  caption(a, 'Earlier partner', [2.36, -2.29, 0.19], 0.407)
  return (t, { settings }) => {
    const move = ease(t, 6.71, 17.54),
      loss = ease(t, 17.82, 23.11)
    const start = V(2.28, 0, 0.66),
      end = V(-1.86, 0.34, 1.01)
    mark.position.copy(start).lerp(end, move)
    mark.position.y += 1.29 * sin(PI * move)
    mark.rotation.z = 0.31 + 0.68 * move
    copy.position.copy(start)
    copy.rotation.z = 0.31
    appear(copy, 1 - loss)
    halo.material.opacity = 0.48 + 0.21 * cos(t * 2)
    nuclear.visible = b.surface.visible = settings.anatomy
    a.visible = settings.anatomy
    return {
      ...shot(t, [
        [0, [0, 0, 0], 11.22, 0.24, 0.13],
        [9, [0.26, 0.26, 0], 10.26, -0.19, 0.21],
        [19, [-0.41, 0, 0.1], 10.21, 0.13, 0.11],
        [27, [0, 0.04, 0], 11.36, -0.13, 0.21],
      ]),
      marks: { nucleus, transfer: mark, partner: b.g },
      strip: 'Gene history · across many generations',
      tint: '#272346',
    }
  }
}

export function delivery(root) {
  const envelope = group(root)
  const pores = []
  for (const d of [-1, 1]) {
    bilayer(envelope, {
      wide: 14,
      deep: 3.4,
      half: 0.396,
      y: d * 1.19,
      z: -1.27,
      slots: [[0, 0.81]],
      color: d > 0 ? '#5177aa' : '#d47349',
      inner: d > 0 ? '#428fbd' : '#ae4551',
    })
    const gate = group(root, 0, d * 1.19, 0)
    for (let i = 0; i < 10; i++) {
      const a = (i * tau) / 10
      const p = ell(
        gate,
        tissue(d > 0 ? '#6d89e4' : '#4da792', { texture: 6, soft: true, rim: 0.51 }),
        [0.66 * cos(a), 0, 0.66 * sin(a)],
        0.263,
        0.832,
        0.244,
      )
      p.rotation.z = 0.13 * sin(a)
    }
    pores.push(gate)
  }
  const molecule = instances(root, bead, 42, tissue('#f4d263', { rim: 0.47, glow: 0.23 }))
  const links = instances(root, rod, 42)
  const marker = group(root)
  return (t, { settings }) => {
    const u = ease(t, 4, 30)
    const f = ease(t, 26.31, 36)
    envelope.visible = settings.anatomy
    molecule.count = links.count = 0
    let prev
    for (let i = 0; i < 42; i++) {
      const d = 2.62 + 0.193 * i - 13.54 * u
      const onTop = Math.max(0, d - 2.51),
        onBottom = Math.max(0, -d - 2.47)
      const a = 0.64 * i + 0.47 * t
      const p = V(
        -0.617 * onTop + 0.71 * onBottom,
        0.53 * sin(0.31 * i) * ease(onTop + onBottom, 0, 1) +
          clamp(d, -2.67, 2.67) +
          0.09 * onTop -
          0.071 * onBottom,
        0.38 * sin(0.96 * i) * ease(onTop + onBottom, 0, 1),
      )
      p.lerp(
        V(1.03 + 0.64 * cos(a) * sin(0.09 * i), -3.22 + 0.71 * sin(0.39 * i), 0.64 * sin(a)),
        f,
      )
      if (i === Math.round(41 * u)) marker.position.copy(p)
      molecule.addAt(p, i < 6 ? '#6cfdcd' : '#ffce68', 0.128)
      if (prev) links.stick(prev, p, 0.064, gold)
      prev = p
    }
    molecule.flush()
    links.flush()
    return {
      ...shot(t, [
        [0, [-1.27, 1.48, 0.07], 10.39, -0.21, 0.23],
        [8, [-0.24, 0.62, 0], 11.12, 0.28, 0.14],
        [18, [0, 0, 0], 8.47, 0.14, 0.09],
        [26, [0.74, -1.07, 0], 10.34, -0.18, 0.14],
        [36, [1.08, -2.69, 0], 5.76, 0.14, -0.11],
        [39, [1.02, -2.81, 0], 6.1, 0.32, 0.21],
      ]),
      marks: { chain: marker, outer: pores[1], inner: pores[0] },
      strip: 'Protein import · matrix below',
      tint: '#25263f',
    }
  }
}

export function plastid(root) {
  const a = cyanobacterium(root),
    b = chloroplast(root)
  a.g.position.set(-2.67, 0.17, 0)
  a.g.scale.setScalar(0.776)
  b.g.position.set(2.71, 0.12, 0)
  b.g.scale.setScalar(0.74)
  const words = group(root)
  caption(words, 'Cyanobacterium', [-2.71, -1.86, 0], 0.44)
  caption(words, 'Chloroplast', [2.68, -1.86, 0], 0.44)
  return (t, { settings }) => {
    a.pose(0.71, 0.57)
    a.g.rotation.set(0.12 * sin(0.11 * t), 0.28 * sin(0.19 * t), 0.19)
    b.g.rotation.set(0.24 + 0.16 * sin(0.27 * t), -0.26 * cos(0.12 * t), 0.17)
    words.visible = settings.anatomy
    const pose = shot(t, [
      [0, [-1.31, 0.13, 0], 13.31, 0.15, 0.12],
      [10, [-2.43, 0.15, 0], 8.41, 0.09, 0.11],
      [23, [-0.21, 0.13, 0], 13.43, -0.21, 0.09],
      [34, [2.44, 0.07, 0.01], 8.84, 0.19, 0.17],
      [45, [1.11, 0.13, 0], 12.73, -0.11, 0.16],
      [55, [0, 0, 0], 14.61, 0.21, 0.14],
    ])
    return {
      ...pose,
      marks: { cyano: a.g, plastid: b.g },
      strip: 'Present-day examples · sizes independent',
      tint: '#0e3d36',
    }
  }
}
