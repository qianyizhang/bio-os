import {
  T,
  V,
  group,
  mesh,
  tissue,
  ell,
  instances,
  grid,
  curve,
  tube,
  bar,
  ring,
  bead,
  cube,
  light,
  span,
  shot,
  point,
  loop,
  seed,
  ease,
  appear,
  fade,
  sky,
  gold,
  cream,
  mint,
  blue,
  tau,
  sin,
  cos,
  PI,
} from '../metabolism/art.js'
import { disc, flow } from '../metabolism/blood.js'
import { hex, sugar, drift } from '../metabolism/molecules.js'

// A drop on the ridges of a fingertip. The camera moves through its surface
// into one suspended red cell. Gold and mint symbols are magnified separately.
export function drop(root) {
  const rand = seed(781)
  const field = group(root)
  const height = (x, z) => -0.074 * x * x - 0.096 * z * z - 0.83
  for (let j = -19; j <= 19; j++) {
    const ridge = []
    for (let i = 0; i <= 44; i++) {
      const x = (i - 22) * 0.22
      const z = j * 0.247 + sin(1.19 * x + 0.068 * j) * 0.41 + 0.23 * cos(0.29 * x + 0.39 * j)
      ridge.push([x, height(x, z) + 0.034 * sin(6 * x), z])
    }
    tube(
      field,
      tissue(j % 2 ? '#d68868' : '#df9071', { texture: 6.4, shine: 12 }),
      ridge,
      0.154,
      66,
      12,
    )
  }
  const wall = mesh(
    root,
    grid(112, 72, (u, v) => {
      const theta = v * 2.14
      const r = 1.54 * sin(theta) * (1 - 0.09 * cos(theta))
      return [r * cos(u * tau), 1.55 * cos(theta) + 0.05, r * sin(u * tau)]
    }),
    tissue('#ba1637', { glow: 0.19, rim: 0.86, shine: 100, opacity: 0.79, side: T.DoubleSide }),
  )
  wall.material.specular.set('#847581')
  wall.renderOrder = 8
  const glint = tube(
    root,
    tissue('#ffede5', { glow: 0.9, opacity: 0.69 }),
    [
      [-0.88, 0.95, 0.73],
      [-0.78, 1.16, 0.62],
      [-0.55, 1.28, 0.58],
      [-0.32, 1.34, 0.52],
    ],
    0.023,
  )
  glint.renderOrder = 9
  const cells = instances(root, disc, 150, tissue('#fff4ed', { glow: 0.079, rim: 0.38 }))
  const particles = instances(root, hex, 140, tissue('#ffca65', { glow: 0.31 }))
  const signals = instances(root, bead, 36, tissue('#dfffff', { glow: 0.33 }))
  const featured = ell(
    root,
    tissue('#df3347', { shine: 39, rim: 0.53, texture: 5 }),
    [0.09, 0.62, 0.57],
    0.31,
    0.29,
    0.31,
    disc,
  )
  const supply = []
  for (let j = 0; j < 1060 && supply.length < 128; j++) {
    const p = V(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).multiplyScalar(1.26)
    if (p.y < -0.46 || p.length() > 1.2 || p.distanceTo(featured.position) < 0.52) continue
    const r = 0.11 + 0.14 * rand()
    if (supply.some((q) => q.p.distanceTo(p) < (r + q.r) * 0.89)) continue
    supply.push({ p, r, phase: rand() * 6 })
  }
  const motion = Array.from({ length: 130 }, (_, j) => {
    const a = j * 2.399,
      b = rand() * 2 - 1
    return V(cos(a) * Math.sqrt(1 - b * b), b, sin(a) * Math.sqrt(1 - b * b)).multiplyScalar(
      1.27 * Math.cbrt(rand()),
    )
  }).filter((p) => p.y > -0.52)
  const marker = sugar(root, gold, 0.059)
  light(marker.g, gold, 5.72)
  const hormone = group(root, 0.41, 0.531, 0.88)
  ell(hormone, mint, [0, 0, 0], 0.079, 0.046, 0.061)
  ell(hormone, blue, [0.029, 0.024, 0.017], 0.033, 0.041, 0.047)
  light(hormone, mint, 0.38)
  const dust = drift(root, 198, 3.4)
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    const high = experiment ? variant : ease(t, 16, 26)
    const dive = ease(t, 4, 16)
    dust(time)
    fade(wall, 0.88 - 0.855 * dive)
    fade(glint, 0.46 * (1 - dive))
    field.visible = settings.anatomy && dive < 0.97
    cells.count = particles.count = signals.count = 0
    for (const { p, r, phase } of supply) {
      const q = p
        .clone()
        .add(
          V(
            0.012 * sin(phase + time * 0.39),
            0.011 * sin(phase + time * 0.27),
            0.017 * cos(phase + time * 0.28),
          ),
        )
      cells.addAt(q, '#e93b4d', r, r * 0.9, r, [
        phase + 0.09 * sin(time * 0.73),
        phase * 5,
        0.36 * cos(phase + time * 0.24),
      ])
    }
    cells.flush()
    featured.rotation.set(1.03 + 0.35 * sin(0.24 * time), 0.1, 0.31 * cos(0.29 * time))
    for (const [i, p] of motion.entries()) {
      const q = p
        .clone()
        .add(
          V(
            0.086 * sin(0.73 * time + i * 5),
            0.07 * cos(0.51 * time + i),
            0.052 * cos(0.34 * time + 5 * i),
          ),
        )
      const size = 0.027 * (i % 3 ? high : 1)
      if (i % 6 === 3) signals.addAt(q, mint, 0.036, 0.022, 0.027, [0, 0, i * 8])
      else if (size > 0.002) particles.addAt(q, gold, size, size, size, [0, 0, i + time * 0.26])
    }
    particles.flush()
    signals.flush()
    wall.material.opacity += 0.13 * ease(t, 42, 48)
    marker.g.position.set(
      -0.19 + 0.14 * sin(time * 0.34),
      0.63 + 0.097 * cos(0.28 * time),
      0.891 + 0.031 * cos(0.54 * time),
    )
    marker.g.rotation.set(0.32, 0.33, 0.43 * time)
    appear(hormone, experiment ? 1 : ease(t, 24, 30))
    const view = shot(t, [
      [0, [0, 0.15, 0.13], 6.94, 0.46, 0.18],
      [7, [0, 0.38, 0.17], 4.18, -0.18, 0.26],
      [15, [0.04, 0.56, 0.54], 1.88, -0.42, 0.28],
      [23, [-0.08, 0.53, 0.81], 1.44, 0.35, 0.19],
      [30, [0.19, 0.49, 0.74], 1.74, 0.17, 0.23],
      [36, [0.38, 0.58, 0.81], 0.97, 0.47, 0.11],
      [42, [0.12, 0.57, 0.62], 1.74, -0.13, 0.16],
      [48, [0.14, 0.48, 0.42], 3.51, -0.51, 0.22],
    ])
    if (experiment)
      Object.assign(view, { target: V(0, 0.08, 0.26), span: 3.68, yaw: 0.21, pitch: 0.16 })
    return {
      ...view,
      pin: [80, 77],
      marks: {
        sample: [-0.42, 0.91, 0.89],
        plasma: [-0.17, 0.78, 0.9],
        red: featured,
        glucose: marker.g,
        insulin: hormone,
      },
      strip:
        t < 11
          ? 'Before breakfast'
          : t < 27
            ? 'Glucose in plasma · enlarged'
            : 'Glucose and insulin can coexist',
      tint: '#3e2039',
    }
  }
}

// An oblique section of the skin with an implanted sensor filament and a
// separate vessel. Paths terminate in the tissue fluid around the filament.
export function sensor(root) {
  const rand = seed(430)
  const block = group(root)
  const bezel = group(root)
  const plate = (y, r, h, c) =>
    ell(bezel, tissue(c, { shine: 44 }), [0.76, y, -0.23], r, h, r, new T.CylinderGeometry(1, 1, 1, 64))
  plate(2.29, 1.31, 0.099, '#e5dec4')
  plate(2.51, 1.142, 0.36, '#dce8e4')
  plate(2.695, 1.061, 0.054, '#ebf3ed')
  plate(2.729, 0.33, 0.052, '#aebec5')
  ring(bezel, sky, [0.76, 2.757, -0.23], 0.24, 0.051).rotation.x = PI / 2
  bar(root, tissue('#ccdde5', { shine: 54 }), [0.76, 2.3, -0.23], [0.92, -0.6, 0.48], 0.074)
  const tip = V(0.92, -0.61, 0.48)
  ell(root, tissue(sky, { glow: 0.4 }), tip, 0.083, 0.22, 0.083)
  const halo = light(root, sky, 1.61, tip)
  ell(block, tissue('#ae5254', { texture: 6 }), [0, 1.45, -0.52], 8.8, 1.55, 3.47, cube)
  const cells = instances(block, bead, 1630, tissue('#ffeee0', { texture: 4, shine: 19 }))
  for (let l = 0; l < 8; l++)
    for (let j = 0; j < 5; j++)
      for (let i = -19; i <= 19; i++) {
        cells.addAt(
          [i * 0.222 + (l % 2) * 0.091, 2.18 - 0.082 * l + 0.06 * cos(i * 0.67), 1.24 - 0.24 * j],
          l < 3 ? '#d79b72' : '#ee9586',
          0.161,
          0.091,
          0.176,
          [0, rand(), 0.071 * rand()],
        )
      }
  cells.flush()
  for (let j = 0; j < 12; j++) {
    const f = []
    for (let i = 0; i < 45; i++)
      f.push([
        (i - 22) * 0.18,
        1.42 - 0.07 * j + 0.1 * sin(i * 0.71 + j * 0.87),
        1.31 + 0.044 * sin(2 * i + j),
      ])
    tube(block, j % 2 ? '#f18286' : '#f3ab93', f, 0.052, 82, 9)
  }
  const fat = instances(
    block,
    new T.IcosahedronGeometry(1, 2),
    213,
    tissue('#ffe1b7', { texture: 3, opacity: 0.73 }),
  )
  for (let i = -6; i <= 6; i++)
    for (let j = -1; j <= 3; j++)
      for (let k = 0; k < 3; k++) {
        const p = V(i * 0.671 + rand() * 0.27, -0.36 + j * 0.58 + rand() * 0.194, -0.57 - 0.53 * k)
        fat.addAt(p, j % 2 ? '#e0a75d' : '#f3c16e', 0.41, 0.41, 0.41, [i, rand(), k])
      }
  fat.flush()
  const path = curve(
    [-5, -1.3, 0.9],
    [-2, -1.01, 1.11],
    [0, -1.59, 1.14],
    [2.39, -1.27, 1.21],
    [5, -0.87, 0.5],
  )
  tube(root, tissue('#e66370', { opacity: 0.42 }), path, 0.37, 113, 23)
  const red = flow(root, path, 0.254, 14, 12.74)
  const route = curve(
    ...path.getSpacedPoints(32).slice(4, 17),
    [0.34, -1.53, 1.21],
    [0.39, -1.2, 1.26],
    [0.13, -0.96, 1.21],
    [0.31, -0.57, 1.11],
    [0.67, -0.69, 0.87],
    tip,
  )
  const feature = sugar(root, gold, 0.082)
  light(feature.g, gold, 6)
  const carrier = instances(root, hex, 112, tissue('#fff9e4', { glow: 0.4 }))
  const dust = drift(root, 188, 14)
  return (t, { settings, experiment, variant }) => {
    const clock = settings.activity ? t : 0
    const u = experiment ? (variant ? 0.967 : 0.51) : ease(t, 15, 42)
    const q = point(route, u)
    const track = experiment ? variant : ease(t, 28, 43)
    dust(clock)
    feature.g.position.copy(q)
    feature.g.rotation.z = clock * 0.25
    block.visible = settings.anatomy
    red(clock)
    halo.material.opacity = 0.08 + track * (0.63 + 0.15 * sin(clock * 3))
    carrier.count = 0
    for (let i = 0; i < 41; i++) {
      const f = loop(i * 0.31 + clock * 0.159)
      const p = point(path, f).add(V(0, 0.27 * sin(i * 2 + clock * 0.21), 0.24 * cos(3.6 * i)))
      carrier.addAt(p, gold, 0.049, 0.049, 0.049, [i, 0, clock * 0.13])
      const r = V(
        -0.41 + 1.55 * sin(i * 23) + 0.26 * sin(clock * 0.58 + i),
        -0.45 + 0.89 * cos(i * 3) + 0.23 * sin(clock * 0.45 + i * 0.32),
        0.88 + 0.37 * cos(i * 41),
      )
      if (i < 9 || track > 0.05)
        carrier.addAt(r, cream, 0.045 * (i < 9 ? 1 : track), 0.044, 0.045, [0.04, i, clock * 0.2])
    }
    carrier.flush()
    const view = shot(t, [
      [0, [0.18, 0.37, 0.14], 8.92, 0.51, 0.34],
      [9, [0.64, 1.64, 0.2], 5.76, -0.33, 0.48],
      [16, [0.71, 0.24, 0.76], 6.9, 0.23, 0.11],
      [23, [-1.41, -1.02, 1], 3.23, -0.21, 0.15],
      [30, [0.08, -1.31, 1.1], 2.68, 0.26, 0.17],
      [38, [0.65, -0.65, 0.87], 1.92, -0.18, 0.09],
      [46, [0.71, -0.49, 0.91], 4.59, 0.26, 0.16],
      [56, [0, -1.42, 1.15], 1.85, 0.2, 0.07],
    ])
    view.target.lerp(q, 0.72 * span(t, 17, 22, 38, 45))
    if (experiment)
      Object.assign(view, { target: V(0.19, -0.91, 0.71), span: 3.56, yaw: 0.12, pitch: 0.14 })
    return {
      ...view,
      marks: {
        sensor: t < 13 ? [0.76, 2.51, -0.2] : tip,
        fluid: [0.56, -0.51, 0.93],
        vessel: point(path, t < 25 ? 0.31 : 0.53),
        glucose: q,
        red: point(path, 0.51),
      },
      strip:
        t < 18
          ? 'Sensor under the skin'
          : t < 34
            ? 'Blood → tissue fluid'
            : 'Two locations · timing can differ',
      tint: '#342641',
    }
  }
}
