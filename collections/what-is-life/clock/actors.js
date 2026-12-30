import {
  T,
  V,
  group,
  mesh,
  ell,
  instances,
  bead,
  bar,
  tube,
  light,
  grid,
  ring,
  tissue,
  seed,
  sin,
  cos,
  PI,
  tau,
  clamp,
  gold,
  mint,
} from '../../../journeys/source/metabolism/art.js'
import { trace } from '../art/proteins.js'
import coordinates from '../../../journeys/source/assets/prepared/1tf7.json'

let prototype
const point = (x, y, z) => {
  const a = y - 66.83,
    b = z - 31.67
  return V(x - 100.3, 0.46 * a - 0.8879 * b, 0.8879 * a + 0.46 * b)
}
function assembly() {
  const g = new T.Group()
  const colors = [mint, '#5e91dd', '#7068c6', '#39a9ab', '#7399db', '#967ade']
  coordinates.forEach((pts, i) => {
    const subunit = group(g)
    trace(subunit, [pts], point, colors[i], 1.79)
  })
  return g
}
export function kaiC(root) {
  prototype ??= assembly()
  const g = prototype.clone()
  g.scale.setScalar(0.043)
  g.rotation.y = -0.74
  root.add(g)
  const selected = g.children[0]
  const sides = g.children.slice(1)
  const markers = group(selected)
  const [ser, thr] = [431, 432].map((n, i) => {
    const pos = point(...coordinates[0][n - 14].map((v) => v / 10))
    const s = ell(markers, tissue(i ? '#8ceaff' : '#c18aff', { glow: 0.64 }), pos, 2.06)
    light(s, i ? '#7cc9ff' : '#e586ee', 8)
    return s
  })
  const pair = group(selected, ...ser.position.clone().lerp(thr.position, 0.5).toArray())
  const pivot = group(selected, 20, 0, 26)
  // Copies share geometry. Give each study its own material for isolation.
  for (const side of sides) side.children[0].material = side.children[0].material.clone()
  function pose(opacity, show = true) {
    for (const side of sides) {
      side.visible = opacity > 0.005
      const m = side.children[0].material
      m.transparent = opacity < 1
      m.opacity = opacity
      m.depthWrite = opacity === 1
    }
    markers.visible = show
  }
  return { g, pair, ser, thr, pivot, pose, ribbon: selected.children[0] }
}

export function cyanobacterium(parent) {
  const g = group(parent)
  const body = group(g)
  // The section removes the front quadrant from nested thylakoid sheets.
  const tones = ['#1c7e70', '#3b9359', '#26897e', '#228787', '#40955e']
  const sheets = []
  for (let i = 0; i < 5; i++) {
    const r = 1.23 - i * 0.123
    const path = (u, v) => {
      const a = 0.83 + u * (tau - 1.68)
      const t = (v - 0.5) * PI
      const short = clamp(2.85 * t, -PI / 2, PI / 2)
      const R = r * cos(t) * (1 + 0.033 * cos(4 * a + 13 * v + i))
      return V(1.52 * sin(short) + r * sin(t), R * sin(a), R * cos(a))
    }
    const layer = group(body)
    mesh(
      layer,
      grid(60, 59, path),
      tissue(tones[i], { texture: 4, side: T.DoubleSide, soft: true, rim: 0.71 }),
    )
    for (const side of [0, 1])
      tube(
        layer,
        i ? '#8dd97f' : '#90e5d4',
        Array.from({ length: 52 }, (_, j) => path(side, j / 51)),
        0.037,
        94,
        7,
      )
    sheets.push(layer)
  }
  const rand = seed(6593)
  const granules = instances(g, bead, 320, tissue('#ffc356', { glow: 0.13 }))
  const centers = Array.from({ length: 32 }, (_, k) =>
    k === 0
      ? V(0.22, 0.15, 0.37)
      : V((rand() - 0.5) * 3.84, (rand() - 0.5) * 0.77, 0.11 + rand() * 0.26),
  )
  for (let i = 0; i < 10; i++)
    for (const p of centers)
      granules.addAt(
        p.clone().add(V(0.09 * cos(i * 2.4), 0.09 * sin(i * 2.4), 0.023 * sin(i * 6))),
        gold,
        0.053,
      )
  granules.flush()
  const path = Array.from({ length: 60 }, (_, i) => [
    -2.06 + i * 0.07,
    0.41 * sin(i * 0.54),
    -0.14 + 0.26 * cos(i * 0.42),
  ])
  tube(body, '#9cadae', path, 0.042, 132, 7)
  const spot = group(g, ...centers[0].toArray())
  const halo = light(g, '#f1d693', 11, [-2.42, 2.5, -0.9], 0.18)
  return {
    g,
    sheets,
    spot,
    body,
    pose(fill, bright = 1) {
      granules.count = Math.floor(320 * fill)
      granules.visible = fill > 0.02
      halo.material.opacity = 0.27 * bright
    },
  }
}

export function dial(root, color) {
  const g = group(root),
    hand = group(g)
  ring(g, tissue(color, { glow: 0.2 }), [0, 0, 0], 1.38, 0.038)
  ring(g, '#54788e', [0, 0, -0.13], 1.2, 0.013)
  for (let i = 0; i < 12; i++) {
    const angle = (i * tau) / 12
    bar(
      g,
      color,
      V(sin(angle), cos(angle), 0).multiplyScalar(i % 3 ? 1.12 : 0.98),
      V(sin(angle), cos(angle), 0).multiplyScalar(1.27),
      0.023,
    )
  }
  bar(hand, color, [0, 0, 0], [0, 1.17, 0], 0.054)
  ell(hand, color, V(), 0.135)
  const tip = ell(hand, color, [0, 1.17, 0], 0.15)
  light(tip, color, 9, V(), 0.51)
  return {
    g,
    tip,
    point(angle) {
      hand.rotation.z = -angle
    },
  }
}
