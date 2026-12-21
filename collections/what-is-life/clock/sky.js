import {
  T,
  V,
  mesh,
  ell,
  group,
  light,
  bar,
  instances,
  ring,
  tissue,
  shot,
  sin,
  cos,
  seed,
  ease,
  PI,
  tau,
  appear,
  gold,
  mint,
  sky,
} from '../../../journeys/source/metabolism/art.js'
import { earth, stars } from '../art/planet/globe.js'
import { cyanobacterium, dial } from './actors.js'
import { nucleotide } from '../art/energy.js'
export function planet(root) {
  const globe = earth(root)
  const point = group(globe.g, 2.528, 0.14, 0)
  const marker = ell(point, tissue('#ffbf56', { glow: 0.78 }), V(), 0.058)
  light(marker, gold, 10)
  const sky = stars(root)
  return (t, { settings }) => {
    const angle = -1.51 + t * 0.223
    globe.pose(angle, t, settings)
    sky.visible = settings.activity
    return {
      ...shot(t, [
        [0, [0, 0, 0], 8.45, -0.18, 0.09],
        [10, [0, 0, 0], 7.24, 0.14, 0.16],
        [19, [0.36, 0.15, 0.34], 6.88, 0.2, 0.23],
        [31, [0, 0, 0], 8.04, -0.2, 0.17],
        [42, [-0.53, 0.33, 1], 5.74, -0.24, 0.19],
        [48, [0.13, 0.11, 2.26], 1.93, -0.09, 0.06],
      ]),
      dust: false,
      tint: '#071427',
      marks: { planet: V(-0.7, 0.16, 2.36), edge: V(0.48, 0.04, 2.44) },
      strip: 'Earth · rotation accelerated',
    }
  }
}
export function anticipation(root) {
  const microbe = cyanobacterium(root)
  const rand = seed(206)
  const background = group(root)
  for (let j = 0; j < 15; j++) {
    const o = mesh(
      background,
      new T.CapsuleGeometry(0.61, 1.44, 6, 18),
      tissue('#2a7767', { texture: 7, soft: true }),
      [rand() * 15 - 7.5, rand() * 8 - 4, -3 - rand() * 5],
    )
    o.rotation.set(rand() * PI, rand(), rand() * PI)
  }
  return (t, { settings, reduce }) => {
    background.visible = settings.anatomy
    const time = settings.activity && !reduce ? t : 0
    microbe.g.rotation.set(
      0.13 * sin(time * 0.27),
      -0.11 * cos(time * 0.25),
      0.23 + 0.06 * sin(time * 0.51),
    )
    microbe.pose(0.1 + 0.9 * ease(t, 18, 34), 1 - ease(t, 36, 41))
    return {
      ...shot(t, [
        [0, [0, 0, 0], 11.49, -0.17, 0.28],
        [10, [0, 0, 0], 7.73, 0.39, 0.28],
        [20, [0.49, 0, 0], 5.35, -0.16, 0.19],
        [30, [0, 0, 0.09], 4.84, 0.26, 0.28],
        [42, [0, 0, 0], 8.73, 0.11, 0.25],
        [52, [0, 0, 0], 12.48, -0.07, 0.14],
      ]),
      backdrop: background,
      tint: t < 40 ? '#143e4a' : '#0e253a',
      marks: { cell: microbe.g, reserve: microbe.spot },
      strip: t < 40 ? 'Before nightfall · storage' : 'Night · what would happen in constant light?',
    }
  }
}
export function constant(root) {
  const rng = seed(776)
  const culture = group(root)
  const well = mesh(
    culture,
    new T.CylinderGeometry(2.37, 2.3, 0.28, 84),
    tissue('#165171', { texture: 6, shine: 88 }),
    [0, -0.37, 0],
  )
  ring(culture, tissue('#98cadb', { opacity: 0.61 }), [0, -0.1, 0], 2.33, 0.06).rotation.x = PI / 2
  culture.rotation.x = 1.18
  culture.position.x = -0.89
  const dots = instances(
    culture,
    new T.CapsuleGeometry(0.072, 0.13, 5, 8),
    72,
    tissue(mint, { glow: 0.55 }),
  )
  for (let j = 0; j < 72; j++) {
    const a = j * 2.4,
      r = 2.07 * Math.sqrt(j / 72)
    dots.addAt([r * cos(a), -0.159, r * sin(a)], '#bcf9cb', 0.78, 0.72, 0.78, [
      PI / 2,
      rng() * PI,
      0,
    ])
  }
  dots.flush()
  const glare = light(culture, mint, 8, [0, 0.27, 0], 0.5)
  const lamp = group(root, 0, 3.25, 0)
  bar(lamp, sky, [-3.9, 0, 0], [3.9, 0, 0], 0.071)
  const pool = light(lamp, sky, 9, V(), 0.21)
  const meter = dial(root, sky)
  meter.g.position.set(2.77, 0, 0.18)
  meter.g.scale.setScalar(0.92)
  return (t, { settings }) => {
    const angle = (t * tau) / 10
    const signal = 0.5 + 0.5 * cos(angle)
    const input = t < 18 ? 0.58 + 0.42 * cos(angle) : 1
    dots.material.emissive.set(mint).multiplyScalar(signal * 0.81)
    glare.material.opacity = 0.12 + signal * 0.66
    lamp.visible = settings.anatomy
    pool.material.opacity = 0.31 * input
    lamp.children[0].material.color.set(sky).multiplyScalar(input)
    appear(meter.g, ease(t, 18, 24), 0.96)
    meter.point(angle)
    return {
      ...shot(t, [
        [0, [-0.89, 0, 0], 7.31, -0.12, 0.08],
        [10, [-0.19, 0.6, 0.23], 10.35, 0.22, 0.09],
        [22, [0, 0.4, 0.12], 10.78, 0.05, 0.05],
        [37, [0, 0, 0.05], 9.81, -0.11, 0.06],
        [55, [-0.31, 0, 0], 10.26, 0.13, 0.18],
      ]),
      tint: '#132e45',
      marks: { readout: glare, cell: well, period: meter.g },
      strip: t < 18 ? 'Blue input · green reporter' : 'Steady input · rhythmic output',
    }
  }
}
export function setting(root) {
  const a = dial(root, sky),
    b = dial(root, mint)
  a.g.position.set(-1.9, 0, 0)
  b.g.position.set(1.9, 0, 0)
  const symbol = nucleotide(root, 3.91)
  return (t, { experiment, variant }) => {
    const pulse = experiment ? variant : ease(t, 19, 25)
    const phase = t * 0.37
    a.point(phase)
    b.point(phase + pulse * 1.6)
    symbol.pose(V(-0.35, 2.46, 0), V(0.7, 0.23, 0).multiplyScalar(ease(t, 11, 16)))
    symbol.g.visible = symbol.phosphate.visible = t > 8 && t < 28 && !experiment
    return {
      ...shot(t, [
        [0, [0, 0, 0], 9.36, -0.13, 0.04],
        [10, [0, 1.18, 0.04], 9.59, 0.09, 0.14],
        [19, [0, 1.12, 0], 9.96, -0.1, 0.06],
        [31, [0, 0, 0], 9.12, 0, 0],
        [49, [0, 0, 0], 9.28, 0, 0],
        [57, [0, 0, 0.11], 10.48, 0.18, 0.14],
      ]),
      marks: { period: a.g, phase: b.tip, adp: symbol.g },
      tint: '#14293a',
      strip: t < 10 ? 'One reference · one clock' : 'Blue · reference | Green · oscillator',
    }
  }
}
