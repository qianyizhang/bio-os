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
  merge,
  stain,
  grid,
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
import { protein, sugar, hex, drift, carrier } from './molecules.js'
import { bilayer } from './membrane.js'
import { flow } from './blood.js'
import { fusion } from './fusion.js'
import ir from '../assets/metabolism/6PXV.json'
import transport from '../assets/metabolism/7WSN.json'

// Adjacent fibers share a cross section. The low striations are in the
// envelope and end on the same sloping cut, without separate rings or pins.
function fascicle(front, back) {
  const random = seed(800)
  const sites = []
  for (let j = -2; j <= 2; j++)
    for (let k = 0; k < 4; k++) {
      const central = !j && !k
      sites.push({
        y: central ? 0 : j * 1.625 + (k % 2) * 0.762 + 0.172 * (random() - 0.5),
        z: central ? 0 : -k * 1.449 + 0.23 * (random() - 0.5),
        phase: random() * tau,
        central,
        k,
      })
    }
  const near = [],
    far = []
  const pearl = new T.Color('#f6baa1')
  for (const site of sites) {
    const { y, z, phase, k, central } = site
    const surfaces = k ? far : near
    const stops = sites.filter((q) => q !== site && Math.hypot(q.y - y, q.z - z) < 2.24)
    const count = k ? 28 : central ? 52 : 42
    const radius = Array.from({ length: count + 1 }, (_, i) => {
      const a = (i * tau) / count
      let r = (0.917 + 0.043 * cos(3 * a + phase) + 0.027 * sin(6 * a + phase)) ** -12
      for (const q of stops) {
        const dx = q.y - y,
          dz = q.z - z
        r += Math.max(0, (2 * (dx * cos(a) + dz * sin(a))) / (dx * dx + dz * dz)) ** 12
      }
      return r ** (-1 / 12)
    })
    const endpoint = 5.96 - 0.12 * k + 0.268 * sin(phase) + 0.19 * y
    function sweep(i, v, f = 1) {
      const a = (i * tau) / count
      const x = mix(-14.6, endpoint, v)
      const r =
        radius[i] *
        f *
        (1 +
          0.029 * sin(4 * a + 0.63 * x + phase) +
          0.018 * sin(9 * a - 0.46 * x) +
          0.012 * cos(3 * x + a * 3))
      return [
        x + 0.174 * r * cos(a) * v - 0.084 * ease(f, 0.87, 1) * v,
        y + r * cos(a) + 0.118 * sin(0.46 * x) + 0.041 * sin(x * 0.63 + phase),
        z + r * sin(a) - 0.012 * x * x + 0.045 * sin(0.78 * x + phase),
      ]
    }
    const base = new T.Color(central ? '#ee755d' : '#c65650').multiplyScalar(1 - 0.143 * k)
    const fibers = grid(count, k ? 63 : central ? 221 : 154, (u, v, i) => sweep(i, v))
    const tint = base.clone()
    surfaces.push(
      stain(fibers, (u, v) => {
        const a = u * tau
        const phaseShift = 0.38 * sin(a * 3 + 4 * v) + 0.35 * cos(a + 5 * v)
        const band = 0.5 + 0.5 * cos(phaseShift + v * tau * (k ? 18 : 35) + phase)
        const fine = 0.071 * cos(17 * a + 3 * v) + 0.054 * cos(22 * a + 6 * v + phase)
        const light = 0.59 + 0.32 * cos(a * 0.5 - 0.86) ** 2 + 0.267 * band - 0.047 * band ** 6 + fine
        return tint
          .copy(base)
          .multiplyScalar(light)
          .lerp(pearl, (0.13 + 0.12 * cos(a)) * ease(v, 0.99, 1))
      }),
    )
    for (const side of [0, 1]) {
      const end = grid(count, k ? 11 : 17, (u, v, i) => sweep(i, side, v), Boolean(side))
      surfaces.push(
        stain(end, (u, v) => {
          const y = v * cos(tau * u),
            z = v * sin(tau * u)
          const grain = 0.094 * sin(11 * y + 1.1 * sin(13 * z)) + 0.062 * cos(17 * z + 11 * y + phase)
          return tint
            .copy(base)
            .lerp(pearl, 0.29 + grain + 0.51 * ease(v, 0.856, 1))
            .multiplyScalar(0.91 - 0.115 * ease(v, 0.67, 0.84))
        }),
      )
    }
  }
  const muscle = tissue('#ffffff', {
    vertexColors: true,
    soft: true,
    texture: 3.45,
    shine: 35,
    rim: 0.22,
    specular: 0x391e21,
  })
  merge(front, muscle, near)
  merge(back, muscle, far)
}

export function fibers(root) {
  const tissueGroup = group(root),
    farFibers = group(tissueGroup)
  fascicle(tissueGroup, farFibers)
  const path = curve(
    [-14.6, 0.8, -1.92],
    [-9.8, 0.91, -0.61],
    [-6, 0.84, 0.36],
    [-5, 0.8, 0.68],
    [0.3, 0.92, 0.78],
    [3.5, 0.86, 0.81],
    [5.57, 0.69, 0.47],
    [5.98, -0.21, 0.6],
    [5.52, -0.83, 0.49],
    [4, -0.78, 0.52],
    [0, -0.82, 0.76],
    [-6, -0.68, 0.36],
    [-9.8, -0.73, -0.64],
    [-14.6, -0.81, -1.92],
  )
  tube(root, tissue('#d34f5c', { opacity: 0.39 }), path, 0.213, 135, 18)
  const moving = flow(root, path, 0.162, 22, 24)
  const glow = tracer(root, gold, 0.089, hex)
  const resting = new T.Quaternion().setFromEuler(new T.Euler(-0.42, 0.34, -0.22))
  const route = curve(
    [-4.55, 0.79, 0.714],
    [-2.37, 0.81, 0.68],
    [-0.47, 0.87, 0.77],
    [-0.06, 0.6, 0.91],
    [-0.06, 0.38, 1.02],
    [-0.06, 0.16, 0.99],
  )
  const others = instances(root, hex, 32, tissue('#ffffff', { glow: 0.2 }))
  return (t, { settings }) => {
    const time = settings.activity ? t : 0
    moving(time)
    tissueGroup.visible = settings.anatomy
    others.count = 0
    for (let i = 0; i < 15; i++)
      others.addAt(point(path, loop(time * 0.036 + i / 15)).add(V(0, 0.067, 0.115)), gold, 0.052)
    others.flush()
    const arrival = ease(t, 13.8, 16.9)
    const p = glow.move(route, ease(t, 2, 17), 1, 0.041 * (1 - arrival))
    glow.head.quaternion.slerp(resting, arrival)
    const view = shot(t, [
      [0, [1, 0.37, -0.33], 11.8, 0.71, 0.33, -0.26],
      [6, [2.2, 0.2, 0.09], 9.3, 0.53, 0.21, -0.13],
      [11, [0.25, 0.6, 0.77], 5.9, 0.21, 0.22, -0.06],
      [15, [-0.1, 0.46, 0.81], 2.87, -0.34, 0.11],
      [19, [-0.07, 0.14, 0.99], 0.97, 0.12, 0.3],
    ])
    view.target.lerp(p, span(t, 6, 12, 16, 19) * 0.53)
    return {
      ...view,
      marks: { muscle: [1.5, 0.2, 0.79], glucose: p, vessel: point(path, 0.34) },
      tint: '#3e2032',
      backdrop: farFibers,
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
    ...patch.section,
    slots: [[-3.64, 0.42], ...(baseline ? [[-1.87, 0.46]] : []), [1.65, patch.section.deep]],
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
