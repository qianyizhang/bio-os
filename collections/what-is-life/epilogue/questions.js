import {
  V,
  mesh,
  ell,
  group,
  bar,
  tube,
  curve,
  point,
  instances,
  cube,
  bead,
  tissue,
  light,
  world,
  shot,
  ease,
  sin,
  cos,
  PI,
  tau,
  loop,
  span,
  gold,
  mint,
  sky,
  coral,
} from '../../../journeys/source/metabolism/art.js'
import { flurry } from '../art/conjectures.js'
import {
  type,
  ink,
  line,
  jade,
  rust,
  notebook,
  block,
  surface,
  print,
  grain,
} from '../art/writing.js'

export function abundance(root) {
  const deck = flurry(root)
  return (t, { settings }) => {
    deck.flutter(38 - t * 0.27, settings, 1 - 0.54 * ease(t, 11, 18))
    return {
      ...shot(t, [
        [0, [0, 0, 0], 8.62, -0.34, 0.21, 0.124],
        [7, [0, 0, 0], 7.69, -0.12, -0.15, 0.06],
        [13, [0, 0, -0.26], 8.14, 0.21, -0.08, -0.031],
        [18, [0, 0, -1.13], 11.37, 0.32, 0.21, -0.134],
      ]),
      marks: { card: deck.near },
      dust: false,
      tint: '#154253',
      strip: 'The card from the prologue',
      backdrop: deck.back,
    }
  }
}

function leaf(parent, ai) {
  const side = ai ? 1 : -1
  const g = group(parent, side * 1.91, 0, 0)
  const tone = ai ? sky : gold
  const outline = group(g)
  if (ai) {
    const bevel = mesh(outline, cube, tissue('#326784', { shine: 87, rim: 0.61 }))
    bevel.scale.set(3.38, 4.79, 0.24)
    ell(outline, sky, [0, -2.243, 0.128], 0.055)
  } else {
    for (let i = 0; i < 11; i++) {
      const page = block(
        outline,
        i % 2 ? '#f9d3a6' : '#9e6336',
        [0.013 * sin(3 * i), 0.023 * cos(i), 0.099 - 0.027 * i],
        3.27,
        4.48,
        0.025,
      )
      page.rotation.z = 0.012 * sin(i * 0.93)
    }
  }
  const sheet = print(768, 1024, (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, w, h)
    bg.addColorStop(0, ai ? '#1c4351' : '#fff3cb')
    bg.addColorStop(1, ai ? '#08192e' : '#d2a170')
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    const label = ai ? '#6df4ea' : rust
    type(c, ai ? 'A I   V O I C E' : 'R E A D E R', w / 2, 94, 34, label, 'system-ui')
    line(
      c,
      [
        [81, 166],
        [687, 166],
      ],
      label,
      3,
    )
    type(c, ai ? 'Clocks' : 'One flat', w / 2, 328, 103, ai ? '#d7ffff' : ink)
    type(c, ai ? 'stopped?' : 'line', w / 2, 459, 103, ai ? '#d7ffff' : ink)
    if (!ai) grain(c, w, h, 58000)
    for (let i = 0; i < 8; i++) {
      const x = 93 + i * 83
      line(
        c,
        [
          [x, 630],
          [x, 901],
        ],
        ai ? '#52e0ee20' : '#372c1925',
        3,
      )
    }
    for (let i = 0; i < 4; i++) {
      const y = 630 + i * 90
      line(
        c,
        [
          [93, y],
          [674, y],
        ],
        ai ? '#52e0ee20' : '#372c1925',
        3,
      )
    }
  })
  surface(g, 3.22, 4.42, [0, 0, 0.126], sheet, ai ? 0.46 : 0.17)
  const glow = light(g, tone, 5.26, [0, -0.55, -0.97], 0.21)
  const graph = group(g, 0, -1.112, 0.166)
  bar(graph, ai ? sky : rust, [-1.21, 0, 0], [1.21, 0, 0], 0.022)
  const alternating = [-1, 1].map((sign) => {
    const p = Array.from({ length: 67 }, (_, i) => [
      -1.21 + i * 0.03667,
      sign * 0.438 * sin((i * tau) / 22),
      0.05,
    ])
    return tube(
      graph,
      ai ? (sign === 1 ? mint : coral) : sign === 1 ? jade : rust,
      p,
      0.022,
      137,
      7,
    )
  })
  return { g, outline, glow, graph, alternating }
}
export function conversation(root) {
  const pair = [leaf(root, false), leaf(root, true)]
  const sparks = instances(root, bead, 100, tissue('#ffffff', { glow: 0.89 }))
  return (t, { settings }) => {
    const reply = span(t, 6.33, 11, 16, 21) + span(t, 25, 30, 35, 40)
    for (const [i, { g, outline, glow, alternating }] of pair.entries()) {
      const active = i ? reply : 1 - reply
      g.position.z = 0.92 * active * (1 - ease(t, 36, 41))
      g.position.y = (i ? -0.18 : 0.19) + 0.093 * sin(t * 0.403 + 4 * i)
      g.rotation.set(
        -0.13 + 0.051 * sin(0.49 * t),
        i ? -0.24 : 0.217,
        (i ? -0.04 : 0.035) + 0.041 * cos(0.31 * t + i),
      )
      glow.material.opacity = 0.11 + 0.52 * active
      glow.visible = settings.activity
      outline.visible = settings.anatomy
      const show = ease(t, 19 + i * 6, 25 + i * 6)
      for (const curve of alternating) curve.geometry.setDrawRange(0, 42 * Math.round(show * 137))
    }
    const p = world(pair[0].graph, [1.23, 0, 0])
    const q = world(pair[1].graph, [-1.23, 0, 0])
    const mid = p.clone().lerp(q, 0.5)
    mid.z += 1.22
    mid.y += 0.36
    const path = curve(p, mid, q)
    sparks.visible = settings.activity
    sparks.count = 0
    for (let i = 0; i < 64; i++) {
      const f = loop(0.29 * t + i / 64)
      const v = point(path, f)
      v.y += 0.058 * cos(22 * f + i)
      v.x += 0.021 * sin(i * 0.71)
      sparks.addAt(v, i % 2 ? gold : mint, 0.031 * (0.5 + sin(PI * f)))
    }
    sparks.flush()
    return {
      ...shot(t, [
        [0, [-0.67, 0.11, 0], 9.8, -0.22, 0.29, -0.094],
        [8, [-0.18, 0.031, 0.32], 8.88, 0.09, 0.12],
        [14, [1.49, 0, 0.79], 6.62, 0.28, -0.04, 0.06],
        [21, [-1.1, -0.24, 0.62], 7.13, -0.21, 0.09, -0.011],
        [31, [0.62, -0.52, 0.33], 8.27, 0.211, -0.06],
        [44, [0, 0, 0], 10.7, -0.04, 0.19, -0.04],
      ]),
      marks: { human: pair[0].g, other: pair[1].g },
      strip: 'Imagined dialogue · scripted',
      dust: false,
      tint: '#223040',
    }
  }
}

export function next(root) {
  const { deskTop, clock, stylus } = notebook(root, (c, w, h) => {
    type(c, 'A question to keep', w / 2, 144, 93)
    line(
      c,
      [
        [121, 224],
        [1215, 224],
      ],
      '#b06c45',
      3,
    )
    type(c, 'What looks steady?', 173, 362, 69, jade, 'Georgia', 'left')
    type(c, 'What could be changing?', 173, 538, 69, rust, 'Georgia', 'left')
    type(c, 'Where would you look?', 173, 714, 69, ink, 'Georgia', 'left')
    type(c, 'W H A T   I S   L I F E   ?', w - 104, h - 68, 26, ink, 'system-ui', 'right')
  })
  const rows = [2.05, 2.71, 2.53].map((x, i) => {
    const y = 0.27 - i * 0.823
    const path = curve(
      [-2.29, y, 0.019],
      [-0.72, y + 0.022, 0.023],
      [x - 1.23, y - 0.025, 0.018],
      [x - (i === 0 ? 0.87 : 0.41), y - 0.02, 0.017],
    )
    return { path, line: tube(root, i === 1 ? rust : jade, path, 0.018, 100, 7) }
  })
  return (t, { settings }) => {
    const tip = V()
    let at = 0
    for (const [i, row] of rows.entries()) {
      const p = ease(t, i * 9 + 2, i * 9 + 6)
      row.line.geometry.setDrawRange(0, 42 * Math.round(100 * p))
      if (t >= i * 9) at = i
    }
    const f = t - at * 9
    const q = point(rows[at].path, ease(f, 2, 6))
    tip.copy(q)
    if (f > 6 && at < 2) {
      const u = ease(f, 6, 9)
      tip.lerp(point(rows[at + 1].path, 0), u)
      tip.z += 0.673 * sin(u * PI)
    }
    const stop = ease(t, 24, 28)
    stylus.position.copy(tip).lerp(V(2.82, -1.96, 0.043), stop)
    stylus.rotation.set(0.62 - 0.43 * stop, 0, -0.91 + 0.11 * sin(t * 0.83) + 0.66 * stop)
    clock.run(t)
    deskTop.visible = settings.anatomy
    stylus.visible = settings.activity
    return {
      ...shot(t, [
        [0, [-0.9, 0.69, 0], 5.41, 0.33, -0.57, -0.14],
        [7, [0.11, 0.43, 0], 6.23, -0.091, -0.21, 0.04],
        [14, [0.021, 0, 0], 6.89, -0.25, -0.26, 0.13],
        [22, [0.31, -0.46, 0], 6.64, 0.19, -0.21, 0.05],
        [28, [0, 0, 0], 8.73, 0.13, -0.117, -0.02],
      ]),
      marks: { pencil: stylus, note: tip },
      strip: 'One question for the next reader',
      dust: false,
      tint: '#352631',
    }
  }
}
