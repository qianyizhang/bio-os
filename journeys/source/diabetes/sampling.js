import {
  T,
  V,
  group,
  mesh,
  tissue,
  ell,
  instances,
  grid,
  stain,
  curve,
  tube,
  bar,
  ring,
  bead,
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
import { skinSection } from '../metabolism/subcutis.js'
import { disc, flow } from '../metabolism/blood.js'
import { hex, sugar, drift } from '../metabolism/molecules.js'

// A drop on the ridges of a fingertip. The camera moves through its surface
// into one suspended red cell. Gold and mint symbols are magnified separately.
export function drop(root) {
  const rand = seed(781)
  const field = group(root)
  // A single contact surface. Whorls follow the curvature of the finger
  // and the foot of the drop casts a soft shadow onto the ridges.
  const pad = grid(212, 288, (u, v) => {
    const x = (u - 0.5) * 11,
      z = (0.5 - v) * 10
    const r = Math.hypot(0.83 * x + 0.27 * sin(0.93 * z) + 0.74, z + 0.2 * cos(1.14 * x) + 0.83)
    const ridge = 0.019 * sin(tau * (4.13 * r + 0.19 * cos(2.55 * x + z) + 0.28 * cos(1.53 * r)))
    return [x, -0.787 - 0.061 * x * x - 0.069 * z * z + ridge, z]
  })
  const dermis = new T.Color('#e19178')
  stain(pad, (u, v) => {
    const x = (u - 0.5) * 11,
      z = (0.5 - v) * 10
    const r = Math.hypot(x - 0.084, z + 0.086)
    return dermis
      .clone()
      .multiplyScalar((0.28 + 0.72 * ease(r, 1.12, 1.91)) * (1 - 0.68 * ease(r, 2.42, 5.5)))
  })
  mesh(
    field,
    pad,
    tissue('#ffffff', {
      vertexColors: true,
      texture: 5.41,
      soft: true,
      shine: 29,
      rim: 0.18,
      specular: 0x341f22,
    }),
  )
  const wall = mesh(
    root,
    grid(112, 72, (u, v) => {
      const theta = v * 2.32
      const r = 1.604 * sin(theta) * (1 - 0.076 * cos(theta) + 0.022 * sin(3 * tau * u) * v)
      return [r * cos(u * tau), 1.346 * cos(theta) + 0.043 - 0.151 * ease(v, 0.55, 1), r * sin(u * tau)]
    }),
    tissue('#ad102e', { glow: 0.079, rim: 0.54, shine: 108, opacity: 0.79, side: T.DoubleSide }),
  )
  wall.material.specular.set('#442835')
  wall.renderOrder = 8
  // The highlight is a reflection on the changing surface, including in orbit.
  const shader = wall.material.onBeforeCompile
  wall.material.customProgramCacheKey = () => 'blood-drop'
  wall.material.onBeforeCompile = (s) => {
    shader(s)
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 ref=reflect(-normalize(vViewPosition),normal);
      vec3 offset=ref-normalize(vec3(-.61,.71,.3));
      float band=dot(offset,vec3(.65,.71,-.21))+.56*dot(offset,offset);
      float softbox=exp(-band*band*286.)*(1.-smoothstep(.17,.52,length(offset)));
      float bounce=exp(-7.*dot(offset,offset));
      outgoingLight*=vec3(.73,.53,.53)+.27*normal.y;
      outgoingLight+=vec3(1.,.86,.76)*softbox*.91+vec3(.2,.024,.014)*bounce;
      outgoingLight+=vec3(.152,.038,.017)*smoothstep(.45,.98,-normal.y);
      #include <opaque_fragment>`,
    )
  }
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
  for (let j = 0; j < 1060 && supply.length < 54; j++) {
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
  const dust = drift(root, 96, 3.4)
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    const high = experiment ? variant : ease(t, 16, 26)
    const dive = ease(t, 4, 16)
    dust(time)
    fade(wall, 0.939 - 0.915 * dive)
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
  const block = group(root)
  const bezel = group(root)
  const plate = (y, r, h, c) =>
    ell(bezel, tissue(c, { shine: 44 }), [0.76, y, -0.23], r, h, r, new T.CylinderGeometry(1, 1, 1, 64))
  plate(2.29, 1.31, 0.099, '#e5dec4')
  plate(2.51, 1.142, 0.36, '#dce8e4')
  plate(2.695, 1.061, 0.054, '#ebf3ed')
  plate(2.729, 0.33, 0.052, '#aebec5')
  ring(bezel, sky, [0.76, 2.757, -0.23], 0.24, 0.051).rotation.x = PI / 2
  bar(root, tissue('#ccdde5', { shine: 54 }), [0.76, 2.3, -0.23], [0.903, -0.36, 0.424], 0.069)
  const tip = V(0.92, -0.61, 0.48)
  const probe = tip.clone().add(V(0, -0.116, 0.029))
  bar(root, tissue(sky, { glow: 0.48 }), V(0.906, -0.38, 0.428), probe, 0.079)
  bar(root, '#92b0c6', V(0.9, -0.32, 0.414), V(0.906, -0.38, 0.428), 0.086)
  const halo = light(root, sky, 1.61, tip)
  skinSection(block, true)
  const path = curve(
    [-5, -1.3, 0.9],
    [-2, -1.01, 1.11],
    [0, -1.59, 1.14],
    [2.39, -1.27, 1.21],
    [5, -0.87, 0.5],
  )
  tube(root, tissue('#e66370', { opacity: 0.42 }), path, 0.37, 113, 23)
  const red = flow(root, path, 0.247, 11, 12.74)
  const route = curve(
    ...path
      .getSpacedPoints(32)
      .slice(4, 17)
      .map((p) => p.add(V(0, 0, 0.267))),
    [0.34, -1.53, 1.377],
    [0.39, -1.2, 1.352],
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
    for (let i = 0; i < 24; i++) {
      const f = loop(i * 0.31 + clock * 0.159)
      const p = point(path, f).add(V(0, 0.27 * sin(i * 2 + clock * 0.21), 0.24 * cos(3.6 * i)))
      carrier.addAt(p, gold, 0.049, 0.049, 0.049, [i, 0, clock * 0.13])
      const r = V(
        -0.41 + 1.55 * sin(i * 23) + 0.26 * sin(clock * 0.58 + i),
        -0.45 + 0.89 * cos(i * 3) + 0.23 * sin(clock * 0.45 + i * 0.32),
        0.88 + 0.37 * cos(i * 41),
      )
      const size = 0.046 * (i < 6 ? 1 : track)
      if (size > 0.002)
        carrier.addAt(r, cream, size, size, size, [0.24, 0.4 * sin(i), i + clock * 0.17])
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
      backdrop: block,
    }
  }
}
