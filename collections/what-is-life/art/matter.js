import {
  T,
  V,
  group,
  tissue,
  ell,
  light,
  instances,
  bead,
  seed,
  sin,
  cos,
  mix,
  ease,
  appear,
} from '../../../journeys/source/metabolism/art.js'

export function oxygen(root, r = 0.21, glow = true) {
  const g = group(root)
  g.scale.setScalar(r)
  for (const k of [-1, 1]) ell(g, '#f1504c', [k * 0.82, 0, 0], 1)
  if (glow) light(g, '#ff6a38', 6, V(), 0.38)
  return g
}

// Keep both oxygen atoms in view when moving from water to O2. The white
// symbols leave the close-up. The transfer of four electrons is omitted.
export function waterSplit(root) {
  const molecule = group(root)
  const red = [-1, 1].map((side) => {
    const g = group(molecule)
    ell(g, tissue('#e9544d', { rim: 0.36, shine: 44 }), V(), 0.63)
    const h = [-1, 1].map((d) => {
      const anchor = group(g, d * 0.32, 0.24, 0)
      ell(anchor, '#d0edff', [d * 0.31, 0.21, 0], 0.37)
      return { anchor, d }
    })
    return { g, h, side }
  })
  const shine = light(molecule, '#ff845d', 4, V(), 0.41)
  return {
    g: molecule,
    water: red[0].g,
    pose(u) {
      for (const { g, h, side } of red) {
        g.position.set(side * mix(1.79, 0.52, ease(u, 0.48, 0.88)), 0.54 * ease(u, 0.83, 1), 0)
        g.rotation.z = -side * 0.38 * (1 - u)
        for (const { anchor, d } of h) {
          anchor.position.set(d * (0.32 + 0.62 * u), 0.24 + ease(u, 0.06, 0.57) * 2, 0.03)
          appear(anchor, 1 - ease(u, 0.24, 0.59))
        }
      }
      shine.material.opacity = 0.44 * ease(u, 0.66, 0.98)
    },
  }
}

// A section of a mammalian egg. The two pronuclei are separate landmarks.
export function egg(parent) {
  const g = group(parent)
  const zona = ell(
    g,
    tissue('#b5e9ea', { texture: 0.85, rim: 1.8, soft: true, opacity: 0.23 }),
    V(),
    2.98,
  )
  zona.renderOrder = 4
  const cortex = group(g)
  const layer = ell(
    cortex,
    tissue('#e6ac82', { texture: 1.34, rim: 1.16, soft: true, opacity: 0.37 }),
    V(),
    2.68,
  )
  layer.renderOrder = 3
  ell(cortex, tissue('#ad5a45', { texture: 3, rim: 0.26, soft: true, side: T.BackSide }), V(), 2.64)
  const rng = seed(72)
  const count = 135
  const dots = instances(cortex, bead, count, tissue('#ffddce', { opacity: 0.48, soft: true }))
  for (let j = 0; j < count; j++) {
    const a = 2.39996 * j,
      h = (2 * (j + 0.5)) / count - 1,
      r = Math.sqrt(1 - h * h)
    const point = V(r * cos(a), h, r * sin(a)).multiplyScalar(j % 3 ? 1.4 + 1.11 * rng() : 2.57)
    if (point.z > 0 && Math.abs(point.y) < 0.94 && Math.abs(point.x) < 1.4) continue
    dots.addAt(
      point,
      ['#ffc17e', '#ed957e', '#8bc4c7', '#fde7b1'][j % 4],
      0.024 + 0.043 * rng() ** 2,
    )
  }
  dots.flush()
  const pronuclei = [-1, 1].map((sign, i) => {
    const n = group(g, sign * 0.76, 0.09 * sign, 0.33)
    ell(n, tissue(i ? '#8e8cce' : '#9673bd', { rim: 0.79, texture: 3, soft: true }), V(), 0.714)
    for (let j = 0; j < 5; j++) {
      const a = j * 2.399
      ell(n, i ? '#dbc5f4' : '#cab3e1', [0.32 * cos(a), 0.31 * sin(a), 0.63], 0.058 + 0.052 * rng())
    }
    return n
  })
  return { g, pronuclei, cortex, zona }
}
