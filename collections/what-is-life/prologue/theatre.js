import {
  T,
  V,
  mesh,
  ell,
  group,
  bar,
  instances,
  bead,
  tissue,
  ring,
  light,
  world,
  shot,
  seed,
  sin,
  cos,
  PI,
  gold,
  cream,
} from '../../../journeys/source/metabolism/art.js'
import { print, type, line, grain, surface, block, chalk } from '../art/writing.js'

function slate(c, w, h) {
  const rand = seed(812)
  const g = c.createRadialGradient(0.46 * w, 0.48 * h, 40, 0.45 * w, 0.5 * h, 0.71 * w)
  g.addColorStop(0, '#225051')
  g.addColorStop(1, '#0f252c')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 320; i++) {
    c.strokeStyle = i % 2 ? '#ddf8f60a' : '#071c1f14'
    c.lineWidth = rand() * 81
    c.lineCap = 'round'
    const x = rand() * w,
      y = rand() * h
    c.beginPath()
    c.moveTo(x, y)
    c.bezierCurveTo(
      x + 44,
      y + rand() * 76,
      x - 112,
      y + 45,
      x - 115 - rand() * 484,
      y + rand() * 66,
    )
    c.stroke()
  }
  type(c, 'What is Life?', 0.5 * w, 0.445 * h, 192, chalk, 'Georgia')
  line(
    c,
    [
      [273, 465],
      [714, 454],
      [1187, 448],
      [1235, 450],
    ],
    '#e0e5bbcc',
    6,
  )
  type(c, 'D U B L I N       /       1 9 4 3', w * 0.499, 0.785 * h, 36, '#f9db98', 'Georgia')
  grain(c, w, h, 264000, '#032728', 0.27)
  grain(c, w, h, 110000, '#caeff1', 0.1)
}
function room(root) {
  const room = group(root)
  const wall = tissue('#473132', { texture: 0.92, rim: 0.012, shine: 6 })
  const wood = tissue('#7a4525', { texture: 2, rim: 0.073, shine: 18 })
  const mahogany = tissue('#361b19', { texture: 3, rim: 0.014, shine: 14 })
  const rim = tissue('#b16c36', { texture: 4, rim: 0.1 })
  const brass = tissue('#af6c23', { shine: 90, rim: 0.21 })
  const pane = new T.MeshBasicMaterial({ color: '#ffdf9f' })
  const front = group(root)
  block(room, wall, [0, 3.73, -1.34], 19, 10, 0.4)
  block(room, mahogany, [0, -0.23, 6.6], 19, 0.42, 16)
  for (let j = -9; j < 10; j++) {
    const b = block(room, wood, [j, 0.64, -1.084], 0.973, 1.42, 0.25)
    block(b, mahogany, [0, 0, 0.123], 0.78, 1.14, 0.04)
  }
  for (const y of [1.34, 5.81, 5.98, 7.6]) block(room, wood, [0, y, -1.01], 18, 0.14, 0.45)
  // A pair of high leaded windows. The glass and lamps stay luminous even
  // when the studio's directional light is disabled.
  for (const sign of [-1, 1]) {
    block(room, wall, [sign * 8.68, 4.15, 7], 0.42, 9, 16.42)
    for (const x of [3.99, 7.14]) {
      block(room, wood, [x * sign, 3, -0.966], 0.36, 7, 0.41)
      for (const y of [1.32, 5.93, 6.23]) block(room, rim, [x * sign, y, -0.95], 0.61, 0.17, 0.59)
    }
    const side = group(room, 5.57 * sign, 3.78, -0.935)
    block(side, wood, [0, 0, 0], 2.48, 4.56, 0.43)
    const window = print(480, 928, (c, w, h) => {
      const ramp = c.createLinearGradient(0, 0, 0, h)
      ramp.addColorStop(0, '#7e9bb5')
      ramp.addColorStop(0.45, '#efae7c')
      ramp.addColorStop(0.85, '#ffda8d')
      ramp.addColorStop(1, '#a66a49')
      c.fillStyle = ramp
      c.fillRect(0, 0, w, h)
      const rng = seed(342)
      for (let i = 0; i < 160; i++) {
        const x = rng() * w,
          y = h * (0.62 + 0.32 * rng())
        line(
          c,
          [
            [x, h],
            [x + 0.16 * (x - w / 2), y],
          ],
          '#341e3019',
          22 * rng(),
        )
      }
      grain(c, w, h, 47000)
    })
    surface(side, 2.22, 4.22, [0, 0, 0.233], window, 0.41)
    for (let i = -1; i <= 1; i++) block(side, wood, [i * 0.55, 0, 0.25], 0.064, 4.33, 0.123)
    for (let j = -2; j <= 2; j++) block(side, mahogany, [0, j * 0.716, 0.26], 2.35, 0.081, 0.105)
    block(side, rim, [0, -2.25, 0.21], 2.83, 0.16, 0.78)
    light(side, '#ffc275', 6.94, [0, -0.86, 0.55], 0.35)
    // Pendant reading lamps and shadowed brass supports
    for (const z of [1.7, 6.3, 10.9]) {
      const lamp = group(room, sign * 3.52, 4.95 + 0.134 * z, z)
      bar(lamp, mahogany, [0, 0.27, 0], [0, 5.8, 0], 0.031)
      mesh(
        lamp,
        new T.CylinderGeometry(0.13, 0.67, 0.54, 32, 1, true),
        tissue('#42725d', { side: T.DoubleSide }),
        [0, 0.3, 0],
      )
      ring(lamp, brass, [0, 0.014, 0], 0.663, 0.031).rotation.x = PI / 2
      ell(lamp, pane, [0, -0.025, 0], 0.39, 0.23, 0.39)
      light(lamp, '#faba5a', 3.3, [0, -0.24, 0.28], 0.39)
    }
  }
  // Sloping theatre benches. Instance the repeating woodwork, retaining
  // curved rows and a center aisle rather than flattening the auditorium.
  const seats = instances(
    room,
    new T.BoxGeometry(1, 1, 1),
    1200,
    tissue('#fff', { rim: 0.095, texture: 3 }),
  )
  for (let j = 0; j < 7; j++) {
    const y = j * 0.35,
      z = 3.17 + j * 1.525
    seats.addAt([0, y - 0.13, z + 0.65], '#2c1c21', 17, 0.25, 1.61)
    for (let k = -5; k <= 5; k++) {
      if (!k) continue
      const x = Math.sign(k) * (0.57 + 1.35 * Math.abs(k)),
        a = x * 0.043
      const p = V(x, y, z - 0.022 * x * x)
      const rotation = new T.Euler(0, a, 0)
      const add = (clr, x, y, z, w, h, d, r = 0) =>
        seats.addAt(p.clone().add(V(x, y, z).applyEuler(rotation)), clr, w, h, d, [r, a, 0, 'YXZ'])
      add('#71371a', 0, 0.997, 0, 1.352, 0.093, 0.59, -0.062)
      add('#b37238', 0, 1.042, 0.27, 1.356, 0.067, 0.058)
      add('#482b21', 0, 0.5, -0.217, 1.34, 0.96, 0.14)
      add('#693822', 0, 0.53, 0.95, 1.345, 0.11, 0.69)
      add('#693820', 0, 0.94, 1.24, 1.341, 0.72, 0.1, 0.176)
      add('#b96f3a', 0, 1.303, 1.31, 1.356, 0.056, 0.129)
      if ((k + j) % 3 === 1) add('#ddae78', -0.11, 1.058, 0, 0.59, 0.03, 0.41, -0.062)
    }
  }
  seats.flush()
  const board = group(front, 0, 3.038, -0.516)
  block(board, mahogany, [0, 0, -0.15], 7.61, 3.91, 0.272)
  surface(board, 7.38, 3.69, [0, 0, 0], print(1536, 768, slate), 0.27)
  for (const i of [-1, 1]) {
    block(board, wood, [0, i * 1.894, 0.02], 7.67, 0.14, 0.22)
    block(board, rim, [0, i * 1.818, 0.073], 7.44, 0.032, 0.05)
    block(board, wood, [i * 3.76, 0, 0.01], 0.134, 3.75, 0.22)
  }
  block(board, rim, [0, -1.896, 0.232], 7.72, 0.098, 0.64)
  const stick = bar(board, '#fff9dc', [0.96, -1.802, 0.37], [1.32, -1.802, 0.41], 0.038)
  bar(board, chalk, [1.43, -1.807, 0.406], [1.69, -1.807, 0.332], 0.038)
  const eraser = block(board, '#352f29', [-2.63, -1.801, 0.22], 0.62, 0.094, 0.34)
  block(eraser, '#955427', [0, 0.088, 0], 0.57, 0.092, 0.3)
  const table = group(room, -1.74, 0, 1.54)
  block(table, wood, [0, 0.55, 0], 3.49, 1.46, 0.97)
  block(table, mahogany, [0, 1.251, 0], 3.83, 0.131, 1.28)
  block(table, rim, [0, 1.307, 0], 3.83, 0.05, 1.29)
  for (let i = -1; i <= 1; i++) block(table, mahogany, [i * 1.121, 0.653, 0.497], 1.04, 0.86, 0.067)
  for (let j = 0; j < 3; j++) {
    const book = group(table, -0.54, 1.34 + j * 0.144, 0.03)
    book.rotation.y = 0.18 * sin(j * 8)
    block(book, '#e5b47e', [0, 0.076, 0], 1, 0.114, 0.72)
    for (const q of [0.012, 0.143])
      block(book, j === 1 ? '#32444a' : '#6e2b24', [0, q, 0], 1.03, 0.025, 0.74)
  }
  return { room, board, stick, table }
}
export function dublin(root) {
  const stage = room(root)
  const rng = seed(919)
  const motes = instances(root, bead, 420, tissue('#fce084', { glow: 0.42, opacity: 0.47 }))
  const positions = Array.from({ length: 420 }, () =>
    V((rng() - 0.5) * 15, 5.7 * rng(), 0.8 + 7 * rng()),
  )
  return (t, { settings }) => {
    stage.room.visible = settings.anatomy
    motes.visible = settings.activity
    if (motes.visible) {
      motes.count = 0
      for (const [i, p] of positions.entries())
        motes.addAt(
          [p.x + 0.57 * cos(i + 0.29 * t), p.y + 0.35 * sin(i + 0.17 * t), p.z + 0.041 * t],
          i % 2 ? cream : gold,
          0.0041 + 0.0049 * sin(0.12 * t + i) ** 2,
        )
      motes.flush()
    }
    return {
      ...shot(t, [
        [0, [0, 2.44, 1.58], 11.16, 0.132, 0.236, -0.019],
        [9, [0.05, 2.32, 0.26], 9.71, -0.163, 0.213, 0.027],
        [17, [0, 3, -0.54], 7.91, -0.078, 0.136],
        [23, [0, 3, -0.53], 7.41, 0.064, 0.108],
        [28, [1.01, 1.451, -0.243], 1.72, -0.31, 0.42, 0.03],
        [32, [1.19, 1.39, -0.23], 1.48, 0.26, 0.31, -0.02],
        [37, [0.24, 2.86, -0.58], 7.84, 0.088, 0.137, 0.02],
        [42, [0, 3.22, -0.51], 6.41, 0.034, 0.113],
      ]),
      marks: { board: stage.board, hall: world(stage.table, [-0.54, 1.67, 0]), chalk: stage.stick },
      dust: false,
      tint: '#413334',
      strip: 'Trinity College · an imagined theatre',
    }
  }
}
