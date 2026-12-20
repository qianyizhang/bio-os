import {
  T,
  V,
  ell,
  bar,
  light,
  group,
  tissue,
  instances,
  bead,
  grid,
  mesh,
  tube,
  ring,
  PI,
  tau,
  seed,
  sin,
  cos,
  ease,
  clamp,
  gold,
} from '../../../journeys/source/metabolism/art.js'
import { energy } from '../../../journeys/source/metabolism/molecules.js'

// Molecules are deliberately enlarged. The grouped + travels with the ion
// symbol, so a change of camera cannot detach charge from the marker.
export function ion(parent, r = 0.147, c = '#ffc24d') {
  const g = group(parent)
  g.scale.setScalar(r)
  ell(g, tissue(c, { glow: 0.4, rim: 0.41 }), V(), 1)
  for (const side of [-1, 1]) {
    bar(g, '#602e1e', [-0.56, 0, side], [0.56, 0, side], 0.1)
    bar(g, '#602e1e', [0, -0.55, side], [0, 0.55, side], 0.1)
  }
  light(g, c, 6.8, V(), 0.47)
  return g
}
export function pool(root, width = 20, depth = 4, n = 80) {
  const points = instances(root, bead, n, tissue('#ffcd6e', { glow: 0.52, rim: 0.19 }))
  const rand = seed(289)
  const rows = Array.from({ length: n }, (_, i) => [
    width * (rand() - 0.5),
    0.15 + rand() * depth,
    rand(),
    0.065 + 0.055 * rand(),
    i / (n - 1),
  ])
  return (clock, contrast = 1, visible = true) => {
    points.visible = visible
    if (!visible) return
    points.count = 0
    for (const [x, y, z, r, k] of rows) {
      const side = k < 0.5 ? 1 : -1
      const fade = side === -1 ? 1 : ease(1 - contrast, k - 0.1, k + 0.22)
      if (fade === 0) continue
      const angle = z * tau + clock * 0.41
      points.addAt(
        [x + 0.26 * cos(angle), side * (1.4 + y + 0.17 * sin(angle)), 1.63 + 1.76 * z],
        '#ffe6ab',
        r * fade,
      )
    }
    points.flush()
  }
}
export function nucleotide(root, size = 2) {
  const m = energy(root)
  m.g.scale.setScalar(size)
  const phosphate = ell(root, tissue(gold, { glow: 0.19 }), V(), 0.079 * size)
  const halo = light(phosphate, '#ffb53b', 5)
  m.outer.visible = false
  return {
    g: m.g,
    phosphate,
    pose(center, gap, angle = 0) {
      m.g.position.copy(center)
      m.g.rotation.z = angle
      m.g.updateWorldMatrix(true, false)
      phosphate.position
        .copy(m.outer.position)
        .multiplyScalar(size)
        .applyQuaternion(m.g.quaternion)
        .add(center)
        .add(gap)
      halo.material.opacity = 0.29 + 0.23 * clamp(gap.length())
    },
  }
}

export function chloroplast(parent) {
  const g = group(parent)
  const surface = (u, v) => {
    const a = u * tau,
      b = 0.45 * PI + 0.55 * PI * v
    return [3.31 * cos(a) * sin(b), 1.89 * sin(a) * sin(b), 1.52 * cos(b)]
  }
  mesh(
    g,
    grid(72, 28, surface),
    tissue('#2d805a', { texture: 4, soft: true, rim: 0.44, side: T.DoubleSide }),
  )
  const border = Array.from({ length: 61 }, (_, i) => surface(i / 60, 0))
  tube(g, '#87da95', border, 0.055, 110, 8)
  const stacks = []
  for (const [k, x] of [-2, -0.75, 0.58, 1.88].entries()) {
    const stack = group(g, x, 0.32 * sin(k * 4.1), -0.06)
    stack.rotation.x = 0.26
    const n = k === 2 ? 9 : 6
    for (let i = 0; i < n; i++) {
      const y = (i - (n - 1) / 2) * 0.148
      ell(stack, tissue('#396f3e', { texture: 9, soft: true }), [0, y, 0], 0.54, 0.087, 0.513)
      ring(stack, '#92cc62', [0, y, 0], 0.51, 0.041).rotation.x = PI / 2
    }
    stacks.push(stack)
  }
  for (let j = 0; j < 3; j++) {
    tube(
      g,
      '#729d52',
      [-2, -0.75, 0.58, 1.88].map((x, i) => [x, 0.29 * sin(i * 4.1) + 0.29 * (j - 1), -0.29]),
      0.066,
    )
  }
  return { g, stacks }
}
