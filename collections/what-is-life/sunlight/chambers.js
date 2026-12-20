import {
  T,
  V,
  mesh,
  ell,
  group,
  bar,
  instances,
  cube,
  bead,
  tissue,
  ring,
  light,
  shot,
  seed,
  ease,
  mix,
  sin,
  cos,
  PI,
  tau,
  loop,
  span,
  appear,
  gold,
  sky,
} from '../../../journeys/source/metabolism/art.js'
import { hepatocyte } from '../river/cells.js'
export function order(root) {
  const body = hepatocyte(root)
  const rim = ring(root, tissue(sky, { glow: 0.58 }), V(), 2.68, 0.012)
  const dots = instances(root, bead, 64, tissue('#eeeeee', { glow: 0.34 }))
  const rng = seed(45)
  const paths = Array.from({ length: 64 }, (_, k) => [k % 2, rng(), rng() * tau, rng() - 0.5])
  return (t, { settings }) => {
    body.section(ease(t, 6, 14))
    body.g.rotation.y = -0.07 + 0.24 * sin(0.16 * t)
    body.surroundings.visible = settings.anatomy
    dots.count = 0
    const exchanges = ease(t, 33, 37)
    appear(rim, exchanges)
    rim.rotation.y = body.g.rotation.y
    if (exchanges)
      for (const [dir, phase, a, z] of paths) {
        const f = loop(0.17 * t + phase),
          r = mix(1.66, 3.9, dir ? f : 1 - f)
        dots.addAt(
          [r * cos(a), r * sin(a), z + 0.68],
          dir ? '#fe8561' : '#80d5f3',
          0.051 * exchanges * span(f, 0, 0.14, 0.81, 1),
        )
      }
    dots.flush()
    return {
      ...shot(t, [
        [0, [0, 0, 0], 6.85, -0.3, 0.16],
        [15, [0, 0, 0], 6.06, 0.08, 0.16],
        [21, [0.81, -0.1, 0.32], 4.22, 0.23, 0.08],
        [29, [1.24, -0.33, 0.42], 2.16, 0.08, 0.13],
        [38, [0, 0, 0], 8.86, -0.17, 0.11],
        [54, [0, 0, 0], 10.5, 0.26, 0.24],
      ]),
      marks: { cell: body.core, fold: body.organelles[0], boundary: V(2.62, 0.32, 0.46) },
      strip: exchanges ? 'Amber out · blue in · paths illustrative' : 'Hepatocyte · cutaway',
      tint: '#103e43',
    }
  }
}

export function isolation(root) {
  const walls = group(root)
  const frame = new T.LineSegments(
    new T.EdgesGeometry(new T.BoxGeometry(8.4, 5.18, 2.7)),
    new T.LineBasicMaterial({ color: '#79acdd', transparent: true, opacity: 0.61 }),
  )
  walls.add(frame)
  function panel(y, h, d = 2.7, z = 0) {
    const p = mesh(walls, cube, tissue('#74bccf', { rim: 0.55, opacity: 0.48 }), [0, y, z])
    p.scale.set(0.18, h, d)
  }
  panel(1.524, 2.1)
  panel(-0.824, 1.5)
  panel(-2.39, 0.4)
  panel(0.205, 0.56, 0.91, 0.887)
  panel(0.205, 0.56, 0.91, -0.887)
  const gate = mesh(walls, cube, '#60accb', [0, 0.205, 0])
  gate.scale.set(0.19, 0.59, 1)
  const pump = group(root, 0, -1.887, 0)
  const hub = group(pump)
  for (const d of [-1, 1]) ring(pump, '#c496f2', [0, 0, d * 0.32], 0.52, 0.095)
  for (let j = 0; j < 6; j++) {
    const a = (j * PI) / 3
    bar(hub, '#9562c5', [0, 0, 0], [0.43 * cos(a), 0.43 * sin(a), 0], 0.11)
  }
  const wire = bar(root, tissue(gold, { glow: 0.6 }), [0, -4.1, 0], [0, -2.34, 0], 0.068)
  const energy = ell(root, tissue(gold, { glow: 1 }), V(), 0.12)
  light(energy, gold, 10)
  const solute = instances(root, bead, 152, tissue('#c2ebff', { rim: 0.55 }))
  const rng = seed(741)
  const starts = Array.from({ length: 152 }, (_, k) => ({
    origin: k < 10 ? (k % 2 ? 1 : -1) : k < 144 ? -1 : 1,
    reach: k >= 62 && k < 125,
    phase: rng(),
    speed: 0.34 + rng() * 0.42,
    pos: V(0.49 + 3.28 * rng(), 4.13 * rng() - 2.08, rng() * 1.87 - 0.92),
  }))
  const chamber = (i, t, side) =>
    V(
      side * (i.pos.x + 0.23 * sin(i.phase * t + i.pos.y)),
      i.pos.y + 0.21 * cos(i.speed * t),
      i.pos.z + 0.13 * sin(t + i.phase),
    )
  // Approach the aperture before traversing the thickness of the wall.
  function through(from, to, height, w) {
    const side = Math.sign(from.x),
      a = V(0.36 * side, height, 0),
      b = V(-0.36 * side, height, 0)
    return w < 0.4
      ? from.lerp(a, w / 0.4)
      : w < 0.6
        ? a.lerp(b, (w - 0.4) / 0.2)
        : b.lerp(to, (w - 0.6) / 0.4)
  }
  return (t, { experiment, variant, settings }) => {
    const powered = experiment ? variant === 1 : t >= 27
    const time = experiment ? 43 : t
    gate.position.y = mix(0.21, 0.96, ease(time, 7, 9))
    wire.visible = energy.visible = powered
    walls.visible = settings.anatomy
    hub.rotation.z = powered ? (time - 27) * 1.84 : 0
    energy.position.y = -4.1 + 1.75 * loop(0.84 * time)
    solute.count = 0
    starts.forEach((i, k) => {
      let p = chamber(i, time, i.origin)
      if (i.reach) {
        const here = chamber(i, time, -1),
          there = chamber(i, time, 1)
        if (powered && time >= 27)
          p = through(there, here, -1.85, ease(time, 27 + i.phase * 8, 32 + i.phase * 8))
        else p = through(here, there, 0.21, ease(time, 8 + i.phase * 8, 13 + i.phase * 8))
      }
      if (k < 10 && time > 20) {
        // Paired forward and reverse crossings persist even at equilibrium.
        const start = 20 + k * 0.36,
          elapsed = Math.max(0, time - start) / 5,
          lap = Math.floor(elapsed)
        const a = i.origin * (lap % 2 ? -1 : 1)
        const wheel = powered && a > 0 && start + lap * 5 >= 27
        p = through(chamber(i, time, a), chamber(i, time, -a), wheel ? -1.85 : 0.21, elapsed - lap)
      }
      solute.addAt(p, '#7fdefa', 0.112)
    })
    solute.flush()
    return {
      ...shot(time, [
        [0, [0, 0, 0], 11.86, -0.41, 0.27],
        [9, [0, 0.19, 0], 10.64, 0.15, 0.19],
        [21, [0, 0, 0], 11.03, -0.19, 0.14],
        [33, [0, -0.57, 0.42], 10.45, 0.13, 0.17],
        [48, [0, -0.49, 0], 12.7, 0.31, 0.23],
        [56, [0, 0, 0], 13.9, 0.12, 0.16],
      ]),
      marks: { boundary: V(3.6, 2.58, 1.1), pump, solute: V(-1.69, 0.29, 0.85) },
      strip: powered ? 'External work · powered return' : 'Isolated · passive path',
      tint: '#0a384f',
    }
  }
}
