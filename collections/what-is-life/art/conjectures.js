import {
  T,
  V,
  mesh,
  group,
  instances,
  grid,
  light,
  world,
  shot,
  seed,
  ease,
  sin,
  cos,
  tau,
  loop,
  gold,
} from '../../../journeys/source/metabolism/art.js'
import { print, type, line, grain, dial, ink, jade } from './writing.js'

let stock, card
function paper(c, w, h) {
  const gradient = c.createLinearGradient(0, 0, w, h)
  gradient.addColorStop(0, '#fff2cf')
  gradient.addColorStop(0.59, '#ead2a8')
  gradient.addColorStop(1, '#d1a17a')
  c.fillStyle = gradient
  c.fillRect(0, 0, w, h)
  grain(c, w, h, 27000)
  line(
    c,
    [
      [0, 88],
      [w, 88],
    ],
    '#9d4834',
    3,
  )
  for (let i = 0; i < 7; i++)
    line(
      c,
      [
        [0, 146 + i * 56],
        [w, 146 + i * 56],
      ],
      '#2a516623',
      2,
    )
}
function clock(c, w, h) {
  paper(c, w, h)
  type(c, 'A   Q U E S T I O N', 46, 52, 23, ink, 'system-ui', 'left')
  type(c, '01', 719, 51, 32)
  dial(c, 209, 295, 137)
  line(
    c,
    [
      [150, 261],
      [209, 295],
      [242, 200],
    ],
    ink,
    8,
  )
  const dark = jade
  type(c, 'A day', 520, 239, 80, dark, 'Georgia')
  type(c, 'without a cell?', 529, 339, 53, ink, 'Georgia')
}
function stockPaper(c, w, h) {
  paper(c, w, h)
  const rng = seed(55)
  for (let row = 0; row < 6; row++) {
    let x = 48
    for (let i = 0; i < 6; i++) {
      const width = 43 + rng() * 96
      if (x + width > w - 25) break
      line(
        c,
        [
          [x, 132 + row * 56],
          [x + width, 132 + row * 56],
        ],
        '#2f424897',
        11,
      )
      x += width + 24
    }
  }
  line(
    c,
    [
      [40, 58],
      [274, 58],
    ],
    ink,
    15,
  )
}
export function flurry(root) {
  stock ??= print(768, 480, stockPaper)
  card ??= print(768, 480, clock)
  const material = (map) =>
    new T.MeshStandardMaterial({
      map,
      side: T.DoubleSide,
      emissive: 0xffffff,
      emissiveMap: map,
      emissiveIntensity: 0.18,
      roughness: 0.95,
    })
  const geometry = grid(18, 5, (u, v) => [
    (u - 0.5) * 1.6,
    v - 0.5,
    0.048 * cos(5 * u + 2 * v) - 0.027 * sin(6 * u),
  ])
  const near = mesh(root, geometry, material(card))
  const back = group(root)
  const rng = seed(1943)
  const papers = instances(back, geometry, 1040, material(stock))
  const sheets = Array.from({ length: 1000 }, (_, i) => ({
    z: rng(),
    r: 2.35 + rng() ** 1.4 * 7.4,
    angle: rng() * tau,
    hue: ['#4e9da2', '#edb573', '#5bb9cf', '#ffd5a5', '#ecf1e3'][i % 5],
    size: 0.31 + rng() * 0.76,
  }))
  const halo = light(root, gold, 8, [0, 0.2, -0.3], 0.21)
  function flutter(t, settings, arrive) {
    const time = settings.activity ? t : 10
    papers.count = 0
    for (const s of sheets) {
      const z = loop(s.z + 0.023 * time)
      const a = s.angle + 0.45 * s.r + 2 * z + 0.19 * time
      const r = s.r * (1 - 0.35 * z) + 1.6 * arrive
      const l = s.size * ease(z, 0, 0.12) * (1 - ease(z, 0.9, 1))
      if (l < 0.002) continue
      papers.addAt(
        [cos(a) * r, sin(a) * r * 0.76, 15 * z - 16.3 + 0.52 * sin(a * 2.1)],
        s.hue,
        l,
        l,
        l,
        [sin(a * 3.4 + time * 0.6) * 0.89, 0.94 * cos(2.25 * a), a + 0.3 * sin(a * 0.64)],
      )
    }
    papers.flush()
    const f = 1 - arrive
    near.scale.setScalar(1.94 + 1.93 * arrive)
    near.rotation.set(
      -0.15 + f * 0.73 * sin(0.76 * time),
      f * 0.88 * sin(0.38 * time) - 0.06,
      f * 0.62 * cos(0.33 * time) - 0.04,
    )
    near.position.set(f * 1.32 * cos(0.42 * time), f * 0.92 * sin(0.43 * time), -0.35 * f)
    halo.visible = settings.activity
    back.visible = settings.anatomy
  }
  return { near, back, flutter }
}

export function conjectures(root) {
  const pile = flurry(root)
  return (t, { settings }) => {
    pile.flutter(t, settings, ease(t, 18, 35))
    return {
      ...shot(t, [
        [0, [0, 0, -2.3], 11.16, -0.26, 0.07, -0.22],
        [8, [0, 0, -2.74], 14.1, 0.1, 0.22, 0.08],
        [17, [0, 0, -1.79], 10.29, 0.26, -0.04, 0.19],
        [26, [0.26, 0, -0.2], 9.28, -0.18, 0.18, 0.06],
        [35, [0, 0, 0], 7.69, -0.031, -0.19, 0.01],
        [40, [0, 0, 0], 7.25, -0.04, -0.2, -0.04],
      ]),
      marks: {
        card: pile.near,
        cloud: V(-1.54, 1.33, -3.2),
        cycle: world(pile.near, [-0.363, -0.11, 0]),
      },
      dust: false,
      tint: '#214956',
      depth: 1.98,
      backdrop: pile.back,
      strip: t > 24 ? 'A question from the collection' : 'Wang Xiaodong · Opening reflection',
    }
  }
}
