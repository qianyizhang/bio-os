import {
  T,
  V,
  group,
  tissue,
  instances,
  bead,
  dot,
  ell,
  tube,
  light,
  curve,
  shot,
  seed,
  sky,
  blue,
  gold,
  PI,
  tau,
  sin,
  cos,
  ease,
  span,
  loop,
  appear,
} from './art.js'
import { bilayer, insulinPair, drift } from './molecules.js'
import { fusion } from './fusion.js'
import insulin from '../assets/metabolism/1TRZ.json'
import { band } from '../shared/forms.js'
import { flow } from './blood.js'

// One full-fusion example. A cross section keeps the opening visible. Crystal
// unpacking is abbreviated. No particle can enter the pore before it expands.
export function release(root) {
  const r = 1.53
  const sac = fusion(root, r)
  const plane = bilayer(root, {
    wide: 16,
    deep: 1.2,
    z: -0.47,
    step: 0.16,
    r: 0.081,
    half: 0.14,
    hole: (x) => Math.abs(x) < 3.16,
  })
  const zip = [-1, 1].map((sign) => {
    const group0 = group(root)
    const sides = []
    for (let i = 0; i < 3; i++)
      sides.push(band(group0, tissue(['#f29951', '#f76384', '#e9b9fc'][i]), 18))
    const link = ell(group0, '#ffc268', [0, 0, 0], 0.115, 0.156, 0.101)
    return { sign, g: group0, sides, link }
  })
  const reserve = group(root)
  const loose = instances(
    reserve,
    new T.IcosahedronGeometry(1, 1),
    120,
    tissue('#ffffff', { texture: 2.9, glow: 0.09 }),
  )
  const ligands = instances(reserve, bead, 130, tissue('#ffffff', { glow: 0.16 }))
  const rng = seed(451)
  const marks = Array.from({ length: 87 }, (_, i) => {
    const u = (2 * (i + 0.5)) / 87 - 1,
      s = Math.sqrt(1 - u * u)
    const start = V(cos(i * 2.399) * s, u, sin(i * 2.399) * s).multiplyScalar(i % 3 ? 0.728 : 0.56)
    const final = V((rng() - 0.5) * 6.13, 2.38 + 0.57 * sin(i * 0.56), -0.21 + 0.48 * sin(i * 2))
    return {
      start,
      final,
      offset: rng() * 0.29,
      color: new T.Color(i % 4 ? '#37c8a1' : '#78b4ce').multiplyScalar(0.75 + 0.3 * rng()),
    }
  })
  const gridwork = instances(
    root,
    new T.OctahedronGeometry(),
    128,
    tissue('#47d7bf', { shine: 47, rim: 0.45 }),
  )
  const grains = instances(root, dot, 116, tissue('#ffd695', { glow: 0.26 }))
  const ca = instances(root, bead, 80, tissue('#91f6ff', { glow: 0.47 }))
  const spark = light(root, sky, 2)
  const path = curve(
    [-5, 2.87, -0.62],
    [-2, 2.59, -0.36],
    [0.57, 2.8, -0.44],
    [3.8, 2.59, -0.61],
    [6.2, 2.8, -0.66],
  )
  const vessel = tube(root, tissue('#cf586a', { opacity: 0.34 }), path, 0.486, 84, 24)
  const red = flow(root, path, 0.34, 10, 11)
  const molecule = insulinPair(root, insulin, 0.046)
  const flashes = drift(root, 135, 14)
  return (t, { settings, experiment, variant }) => {
    if (experiment) t = variant ? 38 : 20
    const time = settings.activity ? t : 0
    flashes(time)
    const dock = ease(t, 1, 13)
    const calcium = span(t, 7, 12, 21, 28)
    const open = ease(t, 20, 47)
    const { center, aperture } = sac.update(dock, open)
    plane.g.visible = vessel.visible = settings.anatomy
    const hand = ease(t, 41, 51)
    for (const { sign, g, sides, link } of zip) {
      const a = V(sign * 0.672, -0.13, 0.17)
      const b = sac.attachment(0.855, sign).p
      b.z = 0.17
      const amount = span(t, 3, 8, 20, 25)
      g.visible = amount > 0.003
      link.position.lerpVectors(a, b, 0.45)
      link.scale.setScalar(0.13 * amount)
      for (const [i, ribbon] of sides.entries()) {
        const points = []
        for (let j = 0; j <= 18; j++) {
          const v = j / 18,
            angle = v * 9 + (tau * i) / 3
          const delta = (0.077 + 0.181 * (1 - dock)) * sin(v * PI)
          points.push(
            a
              .clone()
              .lerp(b, v)
              .add(V(delta * cos(angle), 0, delta * sin(angle))),
          )
        }
        ribbon.trace(points, 0.04 * amount, 0.033 * amount)
      }
    }
    ca.count = 0
    for (let i = 0; i < 53; i++) {
      const v = loop(i * 0.583 + time * 0.091)
      const x = -2.71 + 1.98 * v - 0.05 * sin(5 * i)
      if (calcium > 0.003)
        ca.addAt(
          [x, -0.34 - 0.5 * (1 - v) + 0.43 * sin(87 * i + 0.3 * time), sin(2 * i) * 0.75],
          sky,
          0.052 * calcium,
        )
    }
    ca.flush()
    spark.position.set(-0.687, -0.36, 0.3)
    spark.material.opacity = calcium * 0.54
    loose.count = ligands.count = gridwork.count = grains.count = 0
    let side
    for (const [i, { start, final, offset, color }] of marks.entries()) {
      const t0 = 28 + offset * 18
      const exit = ease(t, t0, t0 + 9.13)
      const dissolve = ease(t, 24 + offset * 9, t0 + 1.6)
      const collect = 1 - dissolve
      const p = center.clone().add(start)
      if (collect > 0.004)
        gridwork.addAt(p, color, 0.241 * collect, 0.201 * collect, 0.258 * collect, [i, 1.2 * i, 0.39])
      const diff = p.clone().lerp(V(0.121 * sin(i), -0.36, 0.015 * cos(i)), ease(exit, 0, 0.42))
      diff.y += 0.87 * ease(exit, 0.4, 0.72)
      diff.lerp(final, ease(exit, 0.72, 1))
      const ride = ease(t, t0 + 8, 56)
      diff.x += 4 * ride
      if (dissolve > 0.004) {
        loose.addAt(diff, color, 0.126 * dissolve, 0.073 * dissolve, 0.112 * dissolve, [
          i,
          time * 0.44,
          i * 0.63,
        ])
        ligands.addAt(diff.clone().add(V(0.04, 0.023, 0.003)), blue, 0.071 * dissolve)
      }
      const connection = center.clone().add(start.clone().multiplyScalar(1.38))
      connection.lerp(V(0.092 * cos(i * 1.7), 0, 0.066 * sin(i)), ease(exit, 0, 0.45))
      connection.lerp(final.clone().add(V(0.13, 0, 0.029)), ease(exit, 0.47, 1))
      connection.x += 4 * ride
      grains.addAt(connection, gold, 0.037)
      if (i === 6) side = connection
    }
    for (const batch of [ca, loose, ligands, gridwork, grains]) batch.flush()
    const pop = span(t, 40, 45, 55, 60)
    appear(molecule.g, pop, 0.045)
    molecule.g.position.set(0.22 + 0.23 * sin(t * 0.51), 0.61 + hand * 1.85, 0.26)
    molecule.g.rotation.set(0.32, time * 0.54, 0.17)
    red(time)
    const view = shot(t, [
      [0, [0, -1.4, 0.2], 9.18, -0.29, 0.22],
      [10, [0, -1.19, 0], 7.4, 0.19, 0.27],
      [17, [-0.45, -0.57, 0.08], 3.77, -0.13, 0.14],
      [23, [0, -0.38, 0.03], 3.51, 0.21, 0.1],
      [30, [0, -0.83, 0], 5.37, -0.08, 0.23],
      [38, [0, 0.04, 0.07], 7.7, 0.28, 0.33],
      [46, [0.3, 1.53, 0], 4.56, 0.15, 0.13],
      [50, [0.29, 2.17, 0.05], 3.38, -0.19, 0.01],
      [58, [1.55, 2.55, -0.3], 6.77, 0.21, 0.15],
    ])
    if (experiment)
      Object.assign(view, { target: V(0, -0.75, 0.06), span: 7.5, yaw: 0.18, pitch: 0.21 })
    const pore = V(aperture * 0.81, -0.128, 0.024)
    return {
      ...view,
      marks: {
        vesicle: center,
        core: center,
        snare: zip[0].link,
        calcium: [-1, -0.42, 0],
        opening: pore,
        membrane: [1.13, 0.03, 0],
        insulin: t < 40 ? V(0, 0.35, 0) : molecule.g,
        connector: side,
        vessel: [1.74, 2.76, -0.33],
      },
      tint: '#1e324e',
      strip:
        t < 13
          ? 'Ready at the membrane'
          : t < 22
            ? 'Calcium signal · primed granule'
            : t < 31
              ? 'Fusion pore opens'
              : t < 46
                ? 'Insulin + C-peptide'
                : 'Insulin · enlarged',
    }
  }
}
