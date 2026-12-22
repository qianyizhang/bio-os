import {
  T,
  V,
  clamp,
  group,
  curve,
  instances,
  bead,
  tissue,
  world,
  shot,
  seed,
  ease,
  mix,
  sin,
  cos,
  PI,
  tau,
  span,
} from '../../../journeys/source/metabolism/art.js'
import { greenCell, volvox } from '../art/alga.js'

export function individual(root) {
  const single = greenCell(root)
  const colony = volvox(root)
  const rng = seed(754)
  const dots = instances(root, bead, 355)
  for (let j = 0; j < 355; j++)
    dots.addAt([25 * rng() - 11, 14 * rng() - 7, -3 - 6 * rng()], '#79b4a3', 0.012 + 0.018 * rng())
  dots.flush()
  return (t, { settings }) => {
    const transition = ease(t, 16.23, 23.35)
    single.pose(t, settings.anatomy)
    single.g.rotation.set(
      0.11 + 0.14 * sin(0.13 * t),
      -0.19 + 0.22 * sin(0.17 * t),
      -0.19 + 0.09 * cos(0.64 * t),
    )
    single.g.position.set(-3.24 * transition, 0.13 * sin(0.74 * t), -0.13)
    single.g.scale.setScalar(1 - 0.43 * transition)
    dots.visible = settings.activity
    dots.position.y = 1.01 * sin(0.11 * t)
    colony.g.position.set(mix(7.81, 1.18, transition), 0.16 * cos(0.4 * t), 0)
    colony.pose(t, { activity: settings.activity })
    colony.g.rotation.set(0.22, 0.26 * t, 0.19)
    colony.g.visible = transition > 0.001
    colony.g.scale.setScalar(0.14 + 0.86 * transition)
    const pose = shot(t, [
      [0, [0, 0.64, 0], 9.49, -0.17, 0.13],
      [8, [0, 1.11, 0], 7.96, 0.29, 0.19],
      [15, [0, 0.47, 0], 7.37, -0.26, 0.08],
      [24, [-0.24, 0.13, 0], 11.38, 0.17, 0.23],
      [36, [1.09, 0.18, 0], 8.75, -0.17, 0.12],
      [42, [1.28, 0.62, 1.71], 4.63, 0.27, 0.14],
      [51, [0.67, 0.03, 0.46], 9.93, -0.11, 0.14],
      [58, [-0.03, 0.06, 0], 12.78, 0.19, 0.19],
    ])
    return {
      ...pose,
      marks: {
        single: single.g,
        flagella: world(single.g, [0.77, 2.36, 0]),
        colony: world(colony.g, [0, 0, 0]),
        surface: V(1.81, 0.75, 2.37),
      },
      strip: transition
        ? 'Living relatives · different scales'
        : 'Chlamydomonas · one swimming cell',
      tint: '#0b403c',
    }
  }
}

export function labor(root) {
  const body = volvox(root)
  return (t, { settings, experiment, variant }) => {
    const section = experiment ? variant : ease(t, 11.28, 19.86)
    const outside = section < 0.36 && settings.anatomy
    body.pose(t, { surface: settings.anatomy, section, activity: settings.activity })
    body.g.rotation.set(-0.21, 0.55 + 0.19 * t, -0.37)
    const pose = shot(t, [
      [0, [0, 0, 0], 8.6, 0.23, 0.13],
      [10, [0.21, 0.81, 1.69], 4.59, 0.08, 0.14],
      [18, [0, 0, 0], 8.27, -0.08, 0.17],
      [26, [0.35, 0.14, 0], 6.91, 0.18, 0.23],
      [32, [0, 0, 0.33], 5.13, 0.15, 0.11],
    ])
    if (experiment) {
      pose.target.set(0, 0, 0)
      pose.span = 8.71
    } else pose.target.lerp(world(body.gonia[2].c), 0.66 * ease(t, 23, 31))
    return {
      ...pose,
      marks: { surface: V(0.63, 0.89, 2.23), gonidium: body.gonia[2].c, colony: body.g },
      strip: outside ? 'Somatic cells · beating flagella' : 'Interior view · reproductive cells',
      tint: '#0d3a35',
    }
  }
}

// A meridional section from posterior pole to the four anterior lips.
// Interpolate the section through a returning fold. Each marker remains
// on the same side of the sheet as its normal reverses relative to the ball.
// This is an illustrative deformation, not a fitted elastic shell.
const profiles = [
  [
    0,
    [
      [0, -1.91],
      [0.63, -1.81],
      [1.18, -1.48],
      [1.66, -0.92],
      [1.88, -0.25],
      [1.84, 0.54],
      [1.54, 1.17],
      [0.98, 1.61],
      [0.34, 1.83],
    ],
  ],
  [
    0.25,
    [
      [0, -1.87],
      [0.64, -1.77],
      [1.19, -1.41],
      [1.59, -0.87],
      [1.76, -0.16],
      [1.59, 0.63],
      [1.37, 1.26],
      [1.86, 1.56],
      [2.39, 1.28],
    ],
  ],
  [
    0.52,
    [
      [0, -1.66],
      [0.67, -1.49],
      [1.16, -1.04],
      [1.35, -0.42],
      [1.27, 0.31],
      [1.62, 0.87],
      [2.16, 0.71],
      [2.48, 0.02],
      [2.4, -0.89],
    ],
  ],
  [
    0.72,
    [
      [0, 0.01],
      [0.68, -0.07],
      [1.1, -0.031],
      [1.42, 0.31],
      [1.96, 0.15],
      [2.23, -0.41],
      [2.22, -1.09],
      [1.96, -1.67],
      [1.4, -2.11],
    ],
  ],
  [
    0.88,
    [
      [0, 1.28],
      [0.72, 1.16],
      [1.26, 0.96],
      [1.66, 0.46],
      [1.91, -0.05],
      [1.89, -0.7],
      [1.69, -1.26],
      [1.3, -1.76],
      [0.85, -2.04],
    ],
  ],
  [
    1,
    [
      [0, 1.88],
      [0.71, 1.73],
      [1.33, 1.33],
      [1.72, 0.74],
      [1.89, 0],
      [1.74, -0.74],
      [1.32, -1.36],
      [0.77, -1.75],
      [0.127, -1.88],
    ],
  ],
]
export function inversion(root) {
  const g = group(root)
  const cells = instances(g, bead, 1490, tissue('#a8e5a5', { soft: true, rim: 0.39 }))
  const poles = instances(g, bead, 1490, tissue('#ffc460', { glow: 0.24 }))
  const selected = group(g)
  const X = V(0, 0, 1)
  return (t, { settings }) => {
    const stage = ease(t, 1.68, 22.37)
    const idx = Math.max(
      0,
      profiles.findLastIndex(([v]) => v < stage),
    )
    const [start, a] = profiles[idx],
      [end, b] = profiles[idx + 1]
    const paths = a.map(([x, y], i) =>
      V(mix(x, b[i][0], ease(stage, start, end)), mix(y, b[i][1], ease(stage, start, end)), 0),
    )
    const line = curve(...paths)
    cells.count = poles.count = 0
    for (let k = 0; k < 25; k++) {
      const u = (k + 0.3) / 25
      const p = line.getPoint(u),
        d = line.getTangent(u)
      const circumference = 2 * Math.PI * profiles[0][1][Math.round(u * 8)][0]
      const count = Math.max(1, Math.round(Math.max(circumference, 0.46) / 0.21 / 4))
      const opening = ease(u, 0.55, 1) * span(stage, 0.036, 0.34, 0.86, 1)
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < count; i++) {
          const angle =
            (PI / 2) * (j + 0.5 + ((i + 0.5) / count - 0.5) * (1 - 0.52 * opening)) + 0.17
          const normal = V(-d.y * cos(angle), d.x, -d.y * sin(angle))
          const pos = V(p.x * cos(angle), p.y, p.x * sin(angle))
          if (settings.anatomy && sin(angle) > 0.39 && Math.abs(cos(angle)) < 0.87) continue
          const q = new T.Quaternion().setFromUnitVectors(X, normal)
          const r = clamp(((p.x * tau) / (4 * count)) * 0.62, 0.061, 0.225)
          cells.addAt(pos, j % 2 ? '#5bb995' : '#75c09b', r, 0.148, 0.115, q)
          const apex = pos.clone().addScaledVector(normal, 0.115)
          poles.addAt(apex, '#ffdd88', r * 0.81, 0.035, 0.026, q)
          if (j === 2 && k === 21 && i === Math.floor(count / 2)) selected.position.copy(apex)
        }
    }
    cells.flush()
    poles.flush()
    g.rotation.y = 0.18 * sin(t * 0.29)
    g.rotation.x = 0.23 + 0.38 * span(t, 3, 9, 13, 18)
    return {
      ...shot(t, [
        [0, [0, 0, 0], 6.49, -0.27, 0.17],
        [8, [0, 0.22, 0], 7.25, 0.18, 0.49],
        [14, [0, 0, 0], 8.71, 0.13, 0.25],
        [21, [0, 0, 0], 6.97, -0.18, 0.11],
        [25, [0, 0, 0], 7.67, 0.27, 0.09],
      ]),
      marks: { sheet: selected },
      strip: 'Volvox carteri · inversion in section',
      tint: '#104035',
    }
  }
}
export function juvenile(root) {
  const body = volvox(root)
  return (t, { settings }) => {
    body.pose(t, { surface: settings.anatomy, juveniles: 1, activity: settings.activity })
    body.g.rotation.set(0.12, t * 0.23, 0.32)
    return {
      ...shot(t, [
        [0, [0, 0, 0], 7.89, -0.35, 0.12],
        [12, [0, 0.12, 0], 8.82, 0.31, 0.16],
      ]),
      marks: { colony: body.g },
      strip: 'Daughter spheroids · parent in section',
      tint: '#113b37',
    }
  }
}
