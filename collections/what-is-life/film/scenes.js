import {
  T,
  V,
  group,
  mesh,
  tissue,
  ell,
  grid,
  tube,
  curve,
  light,
  instances,
  bead,
  rod,
  shot,
  sin,
  cos,
  tau,
  ease,
  loop,
  seed,
  mix,
  mint,
  gold,
} from '../../../journeys/source/metabolism/art.js'
import { flurry } from '../art/conjectures.js'
import { print, type, grain, line, jade, ink, rust } from '../art/writing.js'
import { caption } from '../art/caption.js'
import { hepatocyte, brainCell } from '../river/cells.js'
import { choose } from '../source/language.js'

// Let the actual sheet carry the title as it turns out of the cloud of ideas.
function folio(root) {
  const pile = flurry(root)
  const paper = print(1536, 960, (c, w, h) => {
    const grad = c.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, '#fff5dc')
    grad.addColorStop(1, '#e9c390')
    c.fillStyle = grad
    c.fillRect(0, 0, w, h)
    grain(c, w, h, 110000)
    line(
      c,
      [
        [102, 130],
        [1434, 130],
      ],
      rust,
      3,
    )
    type(c, 'B I O   O S', 105, 82, 34, ink, 'system-ui', 'left')
    type(c, '1943    /    2026', 1428, 82, 35, ink, 'Georgia', 'right')
    for (let i = -8; i <= 8; i++) {
      const points = Array.from({ length: 190 }, (_, n) => {
        const x = n / 189
        return [110 + x * 1316, 320 + (78 + i * 4) * sin(tau * x + i * 0.07) + i * 4]
      })
      line(c, points, i < 0 ? '#1e6c62aa' : '#b25928aa', 2.5)
    }
    type(
      c,
      choose('What Is Life?', '生命是什么？'),
      w / 2,
      587,
      166,
      ink,
      'Georgia, "Songti SC", serif',
    )
    type(
      c,
      choose('After an essay by Wang Xiaodong', '缘起于王晓东的同名文章'),
      w / 2,
      780,
      50,
      jade,
      'system-ui',
    )
  })
  pile.near.material.map = pile.near.material.emissiveMap = paper
  return (t, { settings }) => {
    pile.flutter(t * 0.85 + 8, settings, ease(t, 1, 9))
    return {
      ...shot(t, [
        [0, [0, 0, -1], 10.8, -0.15, 0.04, -0.12],
        [5, [0, 0, -0.5], 8.9, 0.12, -0.06, 0.05],
        [10, [0, 0, 0], 6.5, -0.05, 0.1, -0.035],
        [15, [0, 0, 0], 5.7, -0.03, 0.12, -0.035],
      ]),
      backdrop: pile.back,
      tint: '#1b4151',
      depth: 2,
      marks: {},
      dust: false,
    }
  }
}

// Independent cell scales. The letters are a shared illustrative fragment,
// not a measurement, a complete gene or the location of a chromosome.
function pair(root) {
  const cells = [hepatocyte(root), brainCell(root), hepatocyte(root)]
  const labels = cells.map((_, i) => {
    const g = group(root)
    caption(
      g,
      i === 1 ? choose('Neuron', '神经细胞') : choose('Liver cell', '肝细胞'),
      [0, 2.03, 0],
      0.43,
    )
    caption(g, 'A C G T A C', [0, -1.97, 0], 0.46, '#99efd8')
    return g
  })
  const traces = [0, 2].map((i) => {
    const g = group(labels[i])
    const path = curve([-0.5, 0, 0], [-0.23, 0.22, 0.08], [0.09, -0.12, 0], [0.51, 0.12, 0.04])
    const strand = tube(g, tissue(gold, { glow: 0.7 }), path, 0.036, 64)
    const pen = ell(g, '#ffe4ad', V(), 0.079)
    g.position.set(0, -1.46, 0.66)
    return { strand, pen, path }
  })
  return (t) => {
    const add = ease(t, 0.5, 6)
    const returnToDaughters = ease(t, 16, 21)
    const x = 1.98 + 1.94 * returnToDaughters
    const xs = [-x, mix(1.98, 0, returnToDaughters), x]
    for (const [i, cell] of cells.entries()) {
      const visible = i === 0 ? 1 : i === 1 ? add : ease(t, 18, 22)
      cell.g.position.set(xs[i], 0.15, 0)
      cell.g.scale.setScalar((i === 1 ? 0.65 : 0.59) * Math.max(0.001, visible))
      cell.g.rotation.y = 0.2 * sin(t * 0.34 + i)
      labels[i].position.x = xs[i]
      labels[i].visible = cell.g.visible = visible > 0.18
    }
    for (const [i, { strand, pen, path }] of traces.entries()) {
      const progress = ease(t, 21 + i, 26 + i)
      strand.geometry.setDrawRange(0, Math.floor(progress * 64) * 60)
      pen.visible = progress > 0
      pen.position.copy(path.getPointAt(progress))
    }
    return {
      ...shot(t, [
        [0, [-1.98, 0.1, 0], 5.38, 0.12, 0.03],
        [6, [0, 0, 0], 6.15, 0, 0],
        [16, [0, 0, 0], 6.07, -0.05, 0],
        [22, [0, 0, 0], 8.22, 0, 0],
        [32, [0, 0, 0], 8.07, 0.035, 0],
        [35, [0, 0, 0], 8.21, 0, 0],
      ]),
      tint: '#123b49',
      marks: {},
    }
  }
}

// Gold crosses the cell. The mint strand connects successive generations.
// Lines represent two directions of explanation, with no units or rates.
function currents(root) {
  const cell = hepatocyte(root)
  cell.g.scale.setScalar(0.57)
  const history = group(root)
  const dots = instances(root, bead, 600, tissue('#fff', { glow: 0.65 }))
  const rails = instances(history, rod, 170, tissue('#fff', { glow: 0.36 }))
  const label = caption(root, choose('Energy', '能量'), [-3.65, 0.81, 0], 0.47, '#ffda88')
  caption(history, choose('Inheritance', '遗传信息'), [2.16, 2.84, 0], 0.41, '#afffe1')
  const field = (x, i) => V(x, (i - 2) * 0.115 + 0.12 * sin(x * 2 + i * 0.36), 0.13 * cos(x + i))
  for (let i = 0; i < 5; i++)
    for (const d of [-1, 1]) {
      const path = Array.from({ length: 38 }, (_, n) => field(d * (1.15 + n / 8), i))
      tube(
        root,
        tissue(d < 0 ? '#ffb643' : '#ed8462', { opacity: 0.36, glow: 0.75 }),
        path,
        0.013,
        52,
        6,
      )
    }
  for (const dir of [-1, 1]) {
    const other = group(history, 0, dir * 2.94, 0)
    const shell = ell(
      other,
      tissue('#3faca5', { texture: 6, opacity: 0.58, rim: 1.4 }),
      V(),
      0.75,
      0.71,
      0.66,
    )
    shell.renderOrder = 3
    ell(other, tissue('#9882df', { texture: 6 }), V(), 0.35)
    light(other, '#4fffd2', 2.95, [0, 0, -0.62], 0.29)
    for (let k = 0; k < 2; k++) {
      const helix = (i) =>
        V(
          0.119 * cos(i * 0.34 + k * Math.PI),
          dir * (1.06 + i * 0.034),
          0.119 * sin(i * 0.34 + k * Math.PI),
        )
      for (let i = 0; i < 36; i++) rails.stick(helix(i), helix(i + 1), 0.023, mint)
    }
  }
  rails.flush()
  return (t) => {
    const rise = ease(t, 8.5, 14)
    history.scale.setScalar(0.01 + 0.99 * rise)
    history.visible = rise > 0.04
    label.visible = true
    cell.g.rotation.y = 0.22 * sin(t * 0.32)
    dots.count = 0
    for (let i = 0; i < 5; i++)
      for (let j = 0; j < 54; j++) {
        const x = 11 * (loop(t * 0.14 + i * 0.18 + j / 54) - 0.5)
        if (Math.abs(x) < 1.16) continue
        const r = (j % 9 ? 0.023 : 0.06) * (1 - ease(Math.abs(x), 4.65, 5.5))
        dots.addAt(field(x, i), x < 0 ? gold : '#fb8666', r * 1.45, r, r)
      }
    for (const y of [-2.29, 1.08]) {
      const u = loop(t * 0.52)
      dots.addAt([0, y + 1.21 * u, 0], mint, 0.085 * rise * sin(u * Math.PI))
    }
    dots.flush()
    return {
      ...shot(t, [
        [0, [0, 0, 0], 7.64, -0.16, 0.09],
        [10, [0, 0, 0], 8.15, 0.08, 0.01],
        [16, [0, 0, 0], 9.19, 0.15, 0.08],
        [25, [0, 0, 0], 8.59, -0.08, 0.09],
        [36, [0, 0, 0], 9.01, -0.12, 0],
      ]),
      tint: '#103944',
      marks: {},
    }
  }
}

// An aerial analogy for Wang’s river. Every current follows the same bends
// as the banks. The visible streaks turn over while the shoreline persists.
function course(root) {
  const bend = (x) => 1.04 * sin(x * 0.79) + 0.29 * sin(x * 1.6 + 1)
  const width = (x) => 0.78 + 0.2 * cos(x * 1.35) + 0.06 * sin(x * 4)
  const land = group(root)
  const rng = seed(851)
  const water = (x, v) => V(x, bend(x) + v * width(x), 0.05 * sin(x + v * 2))
  mesh(
    land,
    grid(250, 40, (u, v) => water(22 * u - 11, 2 * v - 1)),
    tissue('#187984', { texture: 4, side: T.DoubleSide }),
  )
  for (const d of [-1, 1]) {
    const bank = (x, y) =>
      V(
        x,
        bend(x) + d * (width(x) + y),
        0.06 + 0.14 * y + 0.19 * sin(x * 1.8 + y * 3) * Math.min(1, y),
      )
    mesh(
      land,
      grid(300, 80, (u, v) => bank(22 * u - 11, 9 * v)),
      tissue('#265c52', { texture: 8, side: T.DoubleSide }),
    )
    for (let j = 0; j < 16; j++) {
      const y = j ** 1.66 * 0.035
      const points = Array.from({ length: 140 }, (_, i) => bank(i / 7 - 10, y))
      tube(
        land,
        tissue(j < 3 ? '#ddb472' : '#93afa0', { opacity: j < 3 ? 0.75 : 0.32 }),
        points,
        j < 2 ? 0.023 : 0.009,
        200,
        6,
      )
    }
  }
  const flow = instances(land, rod, 920, tissue('#fff', { glow: 0.52 }))
  const glints = Array.from({ length: 890 }, () => [
    rng(),
    1.86 * rng() - 0.93,
    0.025 + 0.28 * rng(),
    rng(),
  ])
  return (t) => {
    flow.count = 0
    for (const [u, v, l, s] of glints) {
      const x = 18 * loop(u + t * (0.09 - 0.042 * v * v)) - 9
      const a = water(x, v),
        b = water(x + l, v)
      a.z += 0.044
      b.z += 0.044
      flow.stick(a, b, 0.004 + 0.009 * s, s > 0.95 ? '#ffce7b' : '#93ede4')
    }
    flow.flush()
    return {
      ...shot(t, [
        [0, [-1.2, -0.65, 0], 3.7, 0.09, -0.62, -0.16],
        [6, [0, 0, 0], 6.1, -0.1, -0.41, 0.09],
        [12, [1, 0.32, 0], 8.75, 0, -0.1, 0.19],
      ]),
      marks: {},
      dust: false,
      tint: '#244a4e',
    }
  }
}
export const builders = { folio, pair, currents, course }
