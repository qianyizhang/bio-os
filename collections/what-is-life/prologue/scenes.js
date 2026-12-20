import {
  V,
  group,
  tube,
  curve,
  point,
  instances,
  bead,
  tissue,
  shot,
  ease,
  sin,
  cos,
  tau,
  loop,
  span,
  gold,
  sky,
} from '../../../journeys/source/metabolism/art.js'
import { conjectures } from '../art/conjectures.js'
import { unease, margin } from './journal.js'
import { dublin } from './theatre.js'
import { duplex, lettersScene } from '../crystal/letters.js'
import { hepatocyte } from '../river/cells.js'

function boundary(root) {
  const body = hepatocyte(root)
  const fluid = group(root)
  const dots = instances(fluid, bead, 580, tissue('#fff', { glow: 0.39, opacity: 0.86 }))
  const landmarks = Array.from({ length: 21 }, (_, i) => {
    const a = (i * tau) / 21 + 0.29
    const outgoing = i % 2
    const start = V(1.39 * cos(a), 1.26 * sin(a), 0.49)
    const bend = V(2.34 * cos(a), 2.23 * sin(a), 0.87)
    const end = V(4.93 * cos(a - 0.41), 4.66 * sin(a - 0.41), 0.33)
    const path = curve(...(outgoing ? [start, bend, end] : [end, bend, start]))
    const pathLine = tube(fluid, tissue(outgoing ? sky : gold, { opacity: 0.32 }), path, 0.013)
    return { path, outgoing, pathLine }
  })
  return (t, { settings }) => {
    body.g.rotation.y = 0.19 * sin(0.38 * t)
    body.section(ease(t, 0, 6))
    body.surroundings.visible = settings.anatomy
    dots.visible = settings.activity
    dots.count = 0
    for (const [i, { path, outgoing, pathLine }] of landmarks.entries()) {
      pathLine.visible = settings.anatomy
      for (let j = 0; j < 22; j++) {
        const v = loop(0.47 * i + t * 0.226 - 0.0064 * j)
        const rad = 0.071 * (1 - (0.84 * j) / 22) * span(v, 0, 0.11, 0.89, 1)
        dots.addAt(point(path, v), outgoing ? '#8bddfd' : gold, rad)
      }
    }
    dots.flush()
    return {
      ...shot(t, [
        [0, [0, 0, 0], 7.73, -0.17, 0.12],
        [6, [0, 0, 0], 8.31, 0.1, -0.06],
        [12, [0.56, 0.17, 0.48], 6.57, 0.38, 0.17],
        [20, [0, 0, 0], 10.63, -0.06, 0.18],
      ]),
      marks: { cell: body.g, boundary: point(landmarks[2].path, 0.759) },
      tint: '#143c46',
      strip: 'Matter and energy · exchange is schematic',
    }
  }
}
function pair(root) {
  const body = hepatocyte(root)
  const dna = duplex(root)
  body.g.position.set(1.97, -0.47, 0.4)
  body.g.scale.setScalar(0.84)
  dna.g.position.set(-1.65, 0.48, -0.36)
  dna.g.scale.setScalar(0.102)
  return (t, { settings }) => {
    dna.g.rotation.set(0.15 * t, 0.08, 1.17)
    dna.bonds.visible = settings.anatomy
    body.g.rotation.y = 0.33 * sin(0.28 * t)
    body.surroundings.visible = settings.anatomy
    return {
      ...shot(t, [
        [0, [0, 0.03, 0], 9.02, -0.22, 0.12],
        [10, [0, 0, 0], 8.19, 0.18, 0.16],
      ]),
      marks: { cell: body.g, dna: dna.g },
      strip: 'Inheritance and upkeep · different scales',
      tint: '#1c3645',
    }
  }
}
function keep(root) {
  const body = hepatocyte(root)
  return (t, { settings }) => {
    body.g.rotation.y = 0.34 * sin(0.37 * t)
    body.surroundings.visible = settings.anatomy
    return {
      ...shot(t, [
        [0, [0, 0, 0], 7.14, -0.14, 0.06],
        [8, [1.043, -0.41, 0.54], 3.22, 0.12, 0.24],
      ]),
      marks: { cell: body.organelles[0] },
      tint: '#143c46',
      strip: 'A mitochondrion inside a liver cell',
    }
  }
}
export const builders = {
  conjectures,
  unease,
  dublin,
  puzzles: lettersScene,
  boundary,
  pair,
  later: lettersScene,
  keep,
  margin,
}
