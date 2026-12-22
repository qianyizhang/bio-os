import { sceneText } from '../source/scene-text.js'
import {
  T,
  mesh,
  ell,
  group,
  bar,
  tissue,
  ring,
  seed,
  sin,
  cos,
  PI,
  tau,
} from '../../../journeys/source/metabolism/art.js'

// Objects in the two framing films share one paper stock, drawing ink and
// pencil. Printed diagrams travel with the surface as the camera orbits.
export const ink = '#183841',
  chalk = '#cce8d9',
  rust = '#af4629',
  jade = '#00665c'
export function print(width, height, painter) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const c = canvas.getContext('2d')
  painter(c, width, height)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}
export function type(c, txt, x, y, size, color = ink, face = 'Georgia', align = 'center') {
  c.fillStyle = color
  c.font = size + 'px ' + face
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillText(sceneText(txt), x, y)
}
export function line(c, pts, tone = ink, w = 2) {
  c.strokeStyle = tone
  c.lineWidth = w
  c.beginPath()
  for (const [x, y] of pts) c.lineTo(x, y)
  c.stroke()
}
export function surface(parent, width, height, pos, texture, glow = 0.14) {
  const mat = new T.MeshStandardMaterial({
    map: texture,
    roughness: 0.9,
    emissiveMap: texture,
    emissive: 0xffffff,
    emissiveIntensity: glow,
  })
  return mesh(parent, new T.PlaneGeometry(width, height), mat, pos)
}
export function block(parent, c, p, w, h, d) {
  return mesh(parent, new T.BoxGeometry(w, h, d), c, p)
}
export function grain(c, w, h, n, stroke = '#153737', amount = 0.08) {
  const r = seed(5781)
  c.fillStyle = stroke
  for (let i = 0; i < n; i++) {
    c.globalAlpha = r() * amount
    c.fillRect(w * r(), h * r(), 1 + r() * 5, r() + 0.8)
  }
  c.globalAlpha = 1
}
let oak
export function desk(root) {
  oak ??= print(1536, 1024, (c, w, h) => {
    const r = seed(971)
    const g = c.createRadialGradient(1080, 490, 112, 900, 450, 840)
    g.addColorStop(0, '#a45d33')
    g.addColorStop(0.45, '#6a3722')
    g.addColorStop(1, '#231820')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 5100; i++) {
      const y = r() * h,
        s = r() * 1.3
      c.globalAlpha = r() * 0.24
      line(
        c,
        Array.from({ length: 58 }, (_, j) => [
          j * 28,
          y + s * sin(j * 0.33) + 7.3 * sin(j * 0.09 + y * 0.024),
        ]),
        i % 4 ? '#20131b' : '#e7a865',
        r() * 1.5,
      )
    }
    c.globalAlpha = 1
    for (let j = 1; j < 6; j++)
      line(
        c,
        [
          [0, j * 182],
          [w, j * 182],
        ],
        '#29151c',
        3,
      )
  })
  return surface(root, 19, 12.7, [0, 0, -0.29], oak, 0.03)
}

export function pencil(root) {
  const g = group(root)
  const part = (a, b, y, height, tone, n = 12) =>
    mesh(g, new T.CylinderGeometry(a, b, height, n), tone, [0, y, 0])
  const brass = tissue('#e59b39', { shine: 73, rim: 0.28 })
  part(0.021, 0.002, 0.062, 0.124, '#2b2428')
  part(0.118, 0.022, 0.322, 0.396, '#e8b174', 18)
  part(0.118, 0.118, 2.03, 3.04, '#cf6417', 6)
  part(0.116, 0.116, 3.53, 0.28, brass)
  part(0.105, 0.105, 3.79, 0.25, '#af3644')
  part(0.106, 0.106, 3.919, 0.018, '#efb79b')
  for (const i of [-1, 0, 1]) part(0.123, 0.123, 3.53 + i * 0.087, 0.026, '#794325')
  for (let i = 0; i < 6; i++) {
    const u = (tau * i) / 6
    bar(
      g,
      '#ffe184',
      [0.117 * sin(u), 0.52, 0.117 * cos(u)],
      [0.117 * sin(u), 3.38, 0.117 * cos(u)],
      0.005,
    )
  }
  return g
}
let watch
export function dial(c, x, y, r, inkColor = jade) {
  c.save()
  c.translate(x, y)
  c.strokeStyle = inkColor
  for (const a of [1, 0.76]) {
    c.beginPath()
    c.lineWidth = a === 1 ? 4 : 1.6
    c.arc(0, 0, r * a, 0, tau)
    c.stroke()
  }
  for (let i = 0; i < 48; i++) {
    const a = (i * tau) / 48
    line(
      c,
      [
        [r * 0.98 * cos(a), r * 0.98 * sin(a)],
        [r * (i % 4 ? 0.9 : 0.77) * cos(a), r * (i % 4 ? 0.9 : 0.77) * sin(a)],
      ],
      inkColor,
      i % 4 ? 2 : 4,
    )
  }
  c.restore()
}
export function timepiece(root) {
  const g = group(root)
  watch ??= print(512, 512, (c) => {
    c.fillStyle = '#f0debd'
    c.fillRect(0, 0, 512, 512)
    dial(c, 256, 256, 249, ink)
    for (let i = 1; i <= 12; i++) {
      const a = (tau * i) / 12
      type(c, i, 256 + 157 * sin(a), 256 - 157 * cos(a), 41)
    }
  })
  const brass = tissue('#d58233', { shine: 90 })
  const caseBody = mesh(g, new T.CylinderGeometry(1.13, 1.12, 0.24, 80), brass)
  caseBody.rotation.x = PI / 2
  ring(g, brass, [0, 0, 0.116], 1.064, 0.094)
  ring(g, brass, [0, 1.41, 0], 0.205, 0.045)
  mesh(g, new T.CylinderGeometry(0.13, 0.14, 0.29, 16), brass, [0, 1.19, 0])
  mesh(g, new T.CircleGeometry(1, 80), new T.MeshStandardMaterial({ map: watch }), [0, 0, 0.126])
  const hands = [0.5, 0.73, 0.88].map((len, i) => {
    const hand = group(g, 0, 0, 0.152 + i * 0.04)
    bar(hand, i === 2 ? rust : ink, [0, -0.11, 0], [0, len, 0], i === 2 ? 0.015 : 0.029)
    return hand
  })
  ell(g, brass, [0, 0, 0.25], 0.073)
  return {
    g,
    run(t) {
      hands[0].rotation.z = 0.91 - t * 0.005
      hands[1].rotation.z = -1.31 - t * 0.06
      hands[2].rotation.z = -t * 3.6
    },
  }
}
export function notebook(root, paint) {
  const deskTop = group(root)
  desk(deskTop)
  const cover = group(deskTop)
  block(cover, '#171722', [0, -0.073, -0.268], 6.67, 4.95, 0.026)
  block(cover, '#573129', [0, 0, -0.213], 6.55, 4.86, 0.095)
  block(cover, '#ceb999', [0.022, -0.05, -0.084], 6.31, 4.65, 0.16)
  for (let i = 0; i < 7; i++)
    block(
      cover,
      i % 2 ? '#c8a680' : '#f5e4bc',
      [0.023 - i * 0.003, -0.046 + i * 0.003, -0.146 + i * 0.021],
      6.33 - 0.011 * i,
      4.64 - 0.008 * i,
      0.018,
    )
  const page = print(1344, 960, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h)
    g.addColorStop(0, '#ecdab3')
    g.addColorStop(0.55, '#fff0cd')
    g.addColorStop(1, '#e4cb9c')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 20; i++)
      line(
        c,
        [
          [0, 42 + 47 * i],
          [w, 42 + 47 * i],
        ],
        '#405f720f',
        2,
      )
    grain(c, w, h, 77000)
    line(
      c,
      [
        [66, 0],
        [66, 960],
      ],
      '#ba6d5259',
      3,
    )
    paint(c, w, h)
  })
  surface(cover, 6.3, 4.5, [0, 0, 0], page)
  for (let i = -9; i <= 9; i++) {
    const staple = ring(cover, '#544039', [-3.09, i * 0.22, -0.056], 0.153, 0.029)
    staple.rotation.x = 1.39
  }
  const clock = timepiece(deskTop)
  clock.g.position.set(4.82, 0.93, -0.153)
  clock.g.rotation.z = -0.29
  const stylus = pencil(root)
  return { deskTop, cover, clock, stylus }
}
