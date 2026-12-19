import {
  T,
  V,
  group,
  ell,
  instances,
  tube,
  curve,
  point,
  light,
  shot,
  seed,
  mix,
  bead,
  rod,
  tissue,
  gold,
  sky,
  mint,
  cream,
  PI,
  tau,
  cos,
  sin,
  ease,
  span,
  loop,
  world,
  appear,
  tracer,
} from './art.js'
import { protein, sugar, hex, drift, bilayer, carrier } from './molecules.js'
import { flow } from './blood.js'
import { fusion } from './fusion.js'
import ir from '../assets/metabolism/6PXV.json'
import transport from '../assets/metabolism/7WSN.json'

// Parallel striated fibers and the capillary between them. Cross sections
// show bundles continuing along the same anatomical axis as the whole cell.
export function fibers(root) {
  const tissueGroup = group(root)
  const r = seed(800)
  const bands = instances(
    tissueGroup,
    new T.CylinderGeometry(1, 1, 1, 36),
    600,
    tissue('#fff1dd', { rim: 0.25 }),
  )
  const fibers = instances(
    tissueGroup,
    new T.CylinderGeometry(1, 1, 1, 36),
    30,
    tissue('#ffcabb', { texture: 12 }),
  )
  const bundles = instances(tissueGroup, rod, 2300)
  const nuclei = instances(tissueGroup, bead, 360)
  const axis = new T.Quaternion().setFromAxisAngle(V(0, 0, 1), PI / 2)
  for (let j = -2; j <= 2; j++)
    for (let k = 0; k < 4; k++) {
      const z = -k * 1.46,
        y = j * 1.66 + (k % 2) * 0.82,
        x = 0.68 * sin(j * 2 + k)
      fibers.addAt([x, y, z], k ? '#913b49' : '#da695d', 0.78, 12, 0.78, axis)
      for (let n = 0; n < 23; n++) {
        bands.addAt(
          [x + (n - 11) * 0.51, y, z],
          n % 2 ? '#b4484b' : '#bd4a4f',
          0.784,
          0.128,
          0.784,
          axis,
        )
      }
      for (let n = 0; n < 65; n++) {
        const a = n * 2.39996,
          h = 0.69 * Math.sqrt(n / 65)
        const u = h * cos(a),
          v = h * sin(a)
        bundles.addAt(
          [x + 6.17, y + u, z + v],
          n % 2 ? '#e37664' : '#eb8b64',
          0.075,
          0.34 + r() * 0.14,
          0.075,
          axis,
        )
      }
      for (let n = 0; n < 15; n++) {
        const a = r() * tau
        nuclei.addAt(
          [x - 5.4 + r() * 10.8, y + 0.768 * cos(a), z + 0.768 * sin(a)],
          '#9d4e7a',
          0.19,
          0.06,
          0.06,
        )
      }
    }
  for (const m of [bands, fibers, bundles, nuclei]) m.flush()
  const path = curve(
    [-6, 0.84, 0.9],
    [-5, 0.8, 0.68],
    [0.3, 0.92, 0.78],
    [3.5, 0.86, 0.81],
    [6.34, 0.6, 0.87],
    [6.79, -0.24, 0.61],
    [6.74, -0.83, 0.13],
    [4, -0.78, 0.52],
    [0, -0.82, 0.76],
    [-9, -0.83, 0.72],
  )
  tube(root, tissue('#d34f5c', { opacity: 0.39 }), path, 0.213, 135, 18)
  const moving = flow(root, path, 0.162, 37, 24)
  const glow = tracer(root, gold, 0.089, hex)
  const route = curve(
    [-4.55, 0.79, 0.714],
    [-2.37, 0.81, 0.68],
    [-0.47, 0.87, 0.77],
    [-0.06, 0.6, 0.85],
    [-0.06, 0.38, 0.84],
    [-0.06, 0.16, 0.78],
  )
  const others = instances(root, hex, 32, tissue('#ffffff', { glow: 0.2 }))
  return (t, { settings }) => {
    const time = settings.activity ? t : 0
    moving(time)
    others.count = 0
    for (let i = 0; i < 23; i++)
      others.addAt(point(path, loop(time * 0.036 + i / 23)).add(V(0, 0.067, 0.115)), gold, 0.052)
    others.flush()
    const p = glow.move(route, ease(t, 2, 17), 1, 0.041)
    const view = shot(t, [
      [0, [1, 0.37, -0.33], 15.9, 1.02, 0.24, -0.22],
      [6, [2.2, 0.2, 0.09], 10.8, 0.55, 0.15, -0.13],
      [11, [0.25, 0.6, 0.77], 5.9, 0.21, 0.22, -0.06],
      [15, [-0.1, 0.46, 0.81], 2.87, -0.34, 0.11],
      [19, [-0.07, 0.14, 0.83], 0.97, -0.14, 0.3],
    ])
    view.target.lerp(p, span(t, 6, 12, 16, 19) * 0.53)
    return {
      ...view,
      marks: { muscle: [1.5, 0.2, 0.79], glucose: p, vessel: point(path, 0.26) },
      tint: '#3e2032',
      strip: 'Capillary → tissue fluid → muscle',
    }
  }
}

// A selected extracellular binding site from 6PXV. The two short stems
// continue from the last resolved receptor residues into an authored bilayer.
export function receptor(parent, scale = 0.027) {
  const g = group(parent)
  g.scale.setScalar(scale)
  const left = protein(g, ir.A, '#9670da', { shell: 0.36, steps: 2 })
  const right = protein(g, ir.C, '#b78ae8', { shell: 0.32, steps: 2 })
  const ligand = protein(g, ir.E, mint, { shell: 0.64 })
  const rods = group(g)
  for (const [i, unit] of [left, right].entries()) {
    const p = unit.markers[910]
    const q = V(i ? 13 : -13, -53, i ? 7 : -7)
    tube(rods, '#ae7fdc', [p, V(p.x, -14, p.z), q], 4.3)
    ell(rods, '#a970de', q, 10, 13, 9)
  }
  return {
    g,
    left,
    right,
    ligand,
    bind(progress, surface) {
      ligand.g.position.set((1 - progress) * 38, (1 - progress) * 78, (1 - progress) * 4)
      left.skin(surface ? 0.37 : 0.035)
      right.skin(surface ? 0.31 : 0.035)
      ligand.skin(surface ? 0.69 : 0.125)
    },
  }
}

export function delivery(root, { baseline = false } = {}) {
  const main = receptor(root, 0.026)
  main.g.position.set(-3.65, 0.48, 0)
  main.g.rotation.y = 0.29
  const membrane = group(root)
  const patch = fusion(membrane, 1.31)
  patch.g.position.x = 1.65
  bilayer(root, {
    wide: 17,
    deep: 1.2,
    z: -0.53,
    step: 0.149,
    r: 0.077,
    half: 0.129,
    hole: (x, z) =>
      Math.abs(x - 1.65) < 2.69 || Math.abs(x + 3.64) < 0.42 || (baseline && Math.abs(x + 1.87) < 0.46),
  })
  // The matched comparison includes a carrier that was already at the
  // surface. Failing to recruit one more vesicle cannot imply zero uptake.
  const existing = baseline ? carrier(root, '#4798ba', 0.405) : null
  existing?.g.position.set(-1.87, 0, 0)
  const stage = group(root)
  const carriers = []
  for (const sign of [-1, 1]) {
    const seat = group(stage)
    const model = protein(seat, transport.A, sky, { shell: 0.48 })
    model.g.scale.setScalar(0.018)
    const gate = carrier(seat, '#51bdd4', 0.525)
    carriers.push({ sign, seat, model, gate })
  }
  const signal = curve(
    [-3.27, -1, 0.21],
    [-2.87, -1.62, 0.18],
    [-1.71, -2.07, 0.08],
    [-0.2, -2.47, 0.03],
    [1.32, -2.87, 0.11],
  )
  const relay = instances(root, bead, 8)
  const star = light(root, mint, 1.9)
  const sugars = instances(root, hex, 36, tissue('#ffbd50', { glow: 0.38 }))
  const tracerSugar = sugar(root, gold, 0.14).g
  light(tracerSugar, gold, 5.5)
  const particles = drift(root, 146, 12)
  const stored = group(root)
  const reserve = instances(stored, hex, 150, tissue('#ffb94d', { glow: 0.09 }))
  const threads = instances(stored, rod, 145)
  for (let j = 0; j < 6; j++) {
    let last = V(2, -3.28, 0)
    for (let i = 0; i < 13; i++) {
      const q = last
        .clone()
        .add(
          V(
            0.159 * cos((tau * j) / 6 + 0.19 * sin(i)),
            0.144 * sin((tau * j) / 6 + 0.28 * cos(i)),
            0.093 * sin(i),
          ),
        )
      threads.stick(last, q, 0.016, cream)
      reserve.addAt(q, '#ffd891', 0.077, 0.077, 0.073, [i * 0.08, j, i * 0.32])
      last = q
    }
  }
  reserve.flush()
  threads.flush()
  return (t, { settings, variant, experiment, chapter }) => {
    const time = settings.activity ? t : 0
    const resistant = experiment ? variant === 1 : chapter.resistant
    const drive = resistant ? 0.29 : 1
    const bind = ease(t, 1, 7)
    const move = ease(t, 9, 14)
    const fuse = ease(t, 14, 20)
    const update = resistant ? 0 : ease(t, 19, 22)
    main.bind(bind, settings.surface)
    particles(time)
    const insulin = world(main.ligand.g, main.ligand.center)
    const spot = point(signal, ease(t, 6, 11))
    star.position.copy(spot)
    star.material.opacity = span(t, 5, 7, 11, 14) * drive
    relay.count = 0
    for (let i = 0; i < 8; i++) {
      const k = ease(t, 5.8 + i * 0.55, 6.8 + i * 0.55) * drive
      relay.addAt(
        point(signal, i / 8),
        new T.Color('#653885').lerp(new T.Color(mint), k),
        0.117,
        0.174,
        0.105,
        [0.2, i, 0.41 * i],
      )
    }
    relay.flush()
    patch.update(move * drive, resistant ? 0 : fuse)
    for (const [i, { sign, seat, model, gate }] of carriers.entries()) {
      const u = sign < 0 ? 0.24 : 0.35
      const anchor = patch.attachment(u, sign)
      seat.position.copy(anchor.p).add(patch.g.position)
      seat.rotation.z = anchor.angle
      model.fade(1 - update)
      if (!settings.surface) model.skin(0)
      appear(gate.g, update, 0.49)
      const wave = loop(t * 0.39 + i * 0.25)
      gate.pose(1 - ease(wave, 0.3, 0.46) + ease(wave, 0.92, 1), span(wave, 0.43, 0.55, 0.84, 0.94))
    }
    const highlight = carriers[1].seat.position
    sugars.count = 0
    for (let i = 0; i < 12; i++) {
      const u = loop(time * 0.18 + i * 0.185)
      const q = carriers[i % 2].seat.position
      let p = V(
        -0.54 + (i % 6) * 0.911 + 0.21 * sin(i),
        1.32 + 0.8 * sin(i * 2.99 + time * 0.31),
        0.1 + (i % 3) * 0.24,
      )
      if (t > 21 && !resistant && i < 8) {
        const settle = ease(t, 21, 23)
        p.lerp(V(q.x + 0.12 * sin(i) * Math.abs(2 * u - 1), 1.83 - u * 4.01, 0.13), settle)
      }
      sugars.addAt(p, gold, 0.09, 0.09, 0.09, [time * 0.21, i * 0.09, time * 0.34])
    }
    if (existing) {
      const phase = loop(time * 0.29)
      existing.pose(
        1 - ease(phase, 0.31, 0.43) + ease(phase, 0.82, 1),
        span(phase, 0.39, 0.53, 0.75, 0.9),
      )
      sugars.addAt([-1.87, 1.63 - phase * 3.4, 0.14], gold, 0.1, 0.1, 0.1, [0.12, 0.29, phase * 3])
    }
    sugars.flush()
    const travel = ease(t, 22, 28)
    const heroX = resistant ? 2.59 : highlight.x
    tracerSugar.position.set(heroX, 1.86 - 3.97 * travel * (resistant ? 0.12 : 1), 0.22)
    tracerSugar.rotation.z = sin(time) * 0.28
    tracerSugar.visible = t >= 18
    appear(stored, !baseline && t >= 21 && settings.anatomy ? ease(t, 21, 25) : 0)
    const view = shot(t, [
      [0, [-2.58, 4.5, 0], 5.49, 0.34, 0.28],
      [6, [-3.21, 3.03, 0], 6.58, -0.04, 0.22],
      [9, [-2.56, 0.57, 0.1], 11.97, 0.29, 0.21],
      [12, [0.61, -1.41, 0], 8.28, 0.16, 0.22],
      [16, [1.65, -1.17, 0], 6.63, -0.28, 0.2],
      [21, [1.65, 0.21, 0.04], 6.47, 0.29, 0.41],
      [24, [2.19, 0.04, 0.01], 4.68, 0.1, 0.13],
      [28.6, [-0.18, 0.83, 0], 13.12, 0.16, 0.16],
      [32, [-0.47, 1.08, 0], 13.61, 0.17, 0.19],
      [36, [-0.97, 1.18, 0], 14.4, 0.31, 0.24],
    ])
    if (baseline) {
      const end = ease(t, 8, 15)
      view.target.lerp(V(-0.46, 0.27, 0), end)
      view.span = mix(view.span, 13.48, end)
      view.yaw = mix(view.yaw, 0.16, end)
      view.pitch = mix(view.pitch, 0.14, end)
    }
    if (experiment)
      Object.assign(view, { target: V(-0.5, 0.17, 0), span: 13.44, yaw: 0.23, pitch: 0.18 })
    const gatePt = t < 12 ? carriers[0].seat.position : highlight
    return {
      ...view,
      tint: '#123849',
      marks: {
        insulin,
        receptor: [-3.65, 2.84, 0.21],
        glut4: gatePt,
        glucose: tracerSugar,
        vesicle: [1.66, -1.48, 0.09],
        muscle: [1.7, -0.2, 0.32],
        glycogen: [2, -3.28, 0],
        relay: spot,
        existing: existing?.g,
      },
      strip:
        t < 7
          ? 'Insulin binds outside'
          : t < 12
            ? 'Signal relayed inside'
            : resistant
              ? 'Weaker recruitment'
              : t < 20
                ? 'GLUT4 · carried in membrane'
                : t < 30
                  ? 'Glucose enters'
                  : 'Muscle can store glycogen',
    }
  }
}
