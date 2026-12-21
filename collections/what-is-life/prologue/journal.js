import {
  V,
  tube,
  curve,
  point,
  shot,
  ease,
  sin,
  cos,
  PI,
} from '../../../journeys/source/metabolism/art.js'
import { type, line, dial, ink, jade, rust, notebook } from '../art/writing.js'

function axes(c) {
  type(c, 'A day without a cell?', 695, 135, 88)
  type(c, 'P R E D I C T I O N S', 135, 60, 24, rust, 'system-ui', 'left')
  dial(c, 1200, 116, 63)
  line(
    c,
    [
      [1164, 104],
      [1200, 116],
      [1208, 64],
    ],
    ink,
    5,
  )
  for (let i = 0; i < 2; i++) {
    const y = 409 + i * 307
    line(
      c,
      [
        [209, y - 129],
        [209, y + 113],
        [1222, y + 113],
      ],
      ink,
      3,
    )
    type(c, i ? 'B' : 'A', 143, y, 58, i ? jade : rust)
    type(c, i ? 'persists' : 'fades', 1215, y - 117, 42, i ? jade : rust, 'Georgia', 'right')
  }
  type(c, 'time  →', 1214, 889, 33, ink, 'system-ui', 'right')
  type(c, 'clock signal', 219, 889, 33, ink, 'system-ui', 'left')
}
export function unease(root) {
  const { deskTop, clock, stylus } = notebook(root, axes)
  const traces = [0, 1].map((i) => {
    const data = Array.from({ length: 211 }, (_, j) => {
      const x = j / 210
      return V(
        -2.12 + 4.66 * x,
        (i ? -1.14 : 0.3) + 0.426 * sin(7.17 * PI * x - 0.32) * (i ? 1 : Math.exp(-4.6 * x)),
        0.014,
      )
    })
    return tube(root, i ? jade : rust, data, 0.021, 420, 7)
  })
  return (t, { settings, experiment, variant }) => {
    clock.run(t)
    const progress = [ease(t, 16, 24), ease(t, 26, 34)]
    for (let i = 0; i < 2; i++) {
      traces[i].geometry.setDrawRange(0, 42 * Math.round(progress[i] * 420))
      traces[i].visible = !experiment || variant === i
    }
    const move = ease(t, 24, 26)
    const pen = point(traces[0].userData.path, progress[0]).lerp(
      point(traces[1].userData.path, progress[1]),
      move,
    )
    pen.lerp(V(2.8, 1.41, 0.08), 1 - ease(t, 11, 16))
    pen.lerp(V(3.44, -2.37, 0.081), ease(t, 34, 38))
    pen.z += 0.63 * (sin(PI * move) + sin(PI * ease(t, 11, 16)) + sin(PI * ease(t, 34, 38)))
    stylus.position.copy(pen)
    stylus.rotation.set(0.57 + 0.07 * sin(t), 0, -0.87 + 0.26 * sin(t * 0.46))
    stylus.visible = settings.activity && !experiment
    deskTop.visible = settings.anatomy
    const compareY = variant ? -1.14 : 0.3
    const pose = experiment
      ? { target: V(0.19, compareY, 0.03), span: 5.56, yaw: 0, pitch: -0.11 }
      : shot(t, [
          [0, [2.43, 1, 0], 6.35, 0.36, -0.79, 0.07],
          [10, [0.84, 0.82, 0], 7.9, 0.22, -0.24, -0.05],
          [17, [-0.52, 0.48, 0], 6.9, -0.13, -0.23, 0.08],
          [24, [0.12, 0.29, 0], 5.75, 0.09, -0.33, 0.04],
          [32, [0.11, -0.77, 0], 6, 0.12, -0.24, -0.03],
          [39, [0, 0.11, 0], 7.59, 0.02, -0.076, -0.04],
          [46, [0, 0, 0], 8.84, -0.11, -0.44, -0.12],
        ])
    return {
      ...pose,
      marks: {
        cycle: V(2.48, 1.72, 0.03),
        page: V(0, 1.36, 0.03),
        still: V(-0.58, 0.323, 0.031),
        pulse: V(0.755, -0.75, 0.031),
      },
      strip: 'Two predictions · illustrative traces',
      dust: false,
      tint: '#452c2d',
    }
  }
}

export function margin(root) {
  const { deskTop, clock, stylus } = notebook(root, (c, w) => {
    type(c, 'The next question', w / 2, 176, 98)
    line(
      c,
      [
        [125, 272],
        [1218, 272],
      ],
      '#b06c45',
      3,
    )
    type(c, 'What stays?', 372, 383, 62, jade)
    type(c, 'What changes?', 967, 383, 62, rust)
    line(
      c,
      [
        [681, 341],
        [681, 791],
      ],
      '#ab8e64',
      3,
    )
    type(c, 'a pattern', 366, 566, 65, ink, 'cursive')
    type(c, 'the parts', 952, 566, 65, ink, 'cursive')
  })
  const path = curve(
    ...Array.from({ length: 32 }, (_, i) =>
      V(-1.41 - 1.05 * cos(i * 0.219), -0.406 + 0.449 * sin(i * 0.219) - 0.003 * i, 0.021),
    ),
  )
  const stroke = tube(root, jade, path, 0.017, 160, 8)
  return (t, { settings }) => {
    const q = ease(t, 3, 10),
      lift = ease(t, 10, 14)
    stroke.geometry.setDrawRange(0, 48 * Math.round(160 * q))
    stylus.position.copy(point(path, q)).lerp(V(-0.25, -1.83, 0.12), lift)
    stylus.position.z += 0.47 * sin(lift * PI) + 0.24 * (1 - ease(t, 0, 3))
    stylus.rotation.set(0.65 - 0.58 * lift, 0, -0.85 - 0.52 * lift)
    clock.run(t)
    stylus.visible = settings.activity
    deskTop.visible = settings.anatomy
    return {
      ...shot(t, [
        [0, [-0.69, -0.19, 0], 5.68, 0.31, -0.67, -0.08],
        [7, [-0.2, -0.04, 0], 6.59, -0.1, -0.31, -0.05],
        [13, [0, 0, 0], 7.79, 0.06, -0.19, 0.04],
        [17, [0, 0, 0], 8.61, 0.16, -0.24, 0.12],
      ]),
      marks: { reader: stylus, question: V(-1.41, -0.41, 0) },
      strip: 'A pattern · the parts',
      dust: false,
      tint: '#3c222b',
    }
  }
}
