import * as T from 'three'
import { heart } from './heart.js'
import { V, group, ease, span, mix } from './geometry.js'
import { routeAt } from './route.js'

// The marker follows a projected teaching path on the anterior section.
// No dimensions or physiological transit times are inferred from this path.
const scenes = {
  right: [
    [
      0,
      'Return to the heart',
      'Veins collect blood from many branches. Follow our red cell back toward the chest.',
      'Veins',
    ],
    [
      9,
      'Enter the right atrium',
      'The inferior vena cava brings blood from below the heart into the right atrium, a receiving chamber.',
      'Right atrium',
    ],
    [
      17,
      'Cross the tricuspid valve',
      'Three flaps open as blood enters the lower chamber, the right ventricle.',
      'Tricuspid valve',
    ],
    [
      25,
      'Fill the right ventricle',
      'The tricuspid valve closes as the ventricle contracts. This keeps blood from returning to the atrium.',
      'Right ventricle',
    ],
    [
      32,
      'Open the pulmonary valve',
      'The contracting ventricle pushes blood through a second valve into the pulmonary trunk.',
      'Pulmonary valve',
    ],
    [
      41,
      'Follow a lung branch',
      'The trunk divides. We take one pulmonary artery toward an air sac in the lung.',
      'Lungs',
    ],
  ],
  left: [
    [
      0,
      'Return from the lungs',
      'Pulmonary veins carry the oxygen-rich cell back to the heart.',
      'Pulmonary veins',
    ],
    [
      7,
      'Enter the left atrium',
      'Blood collects in the left atrium above the left ventricle.',
      'Left atrium',
    ],
    [
      14,
      'Pass the mitral valve',
      'The mitral valve has two flaps. They open to let blood fill the left ventricle.',
      'Mitral valve',
    ],
    [
      21,
      'Push blood onward',
      'As the thick ventricular wall contracts, the mitral valve closes behind the cell.',
      'Left ventricle',
    ],
    [
      28,
      'Cross the aortic valve',
      'The aortic valve opens. Our cell enters the aorta, the main artery to the body.',
      'Aortic valve',
    ],
    [
      36,
      'Take one of many paths',
      'Arteries branch again and again. Follow one branch to a tiny vessel in working muscle.',
      'Arteries',
    ],
  ],
  return: [
    [
      0,
      'Leave the muscle',
      'Small veins gather blood from capillaries. Watch the highlighted cell rejoin a larger vein.',
      'Muscle',
    ],
    [
      8,
      'Back toward the chest',
      'The lower body drains into the inferior vena cava. The upward leg returns us to the right heart.',
      'Veins',
    ],
    [
      16,
      'Complete the circuit',
      'Right heart, lungs, left heart, body. This loop repeats many times over the life of a red cell.',
      'Right heart',
    ],
    [
      23,
      'A later passage',
      'We skip ahead through many trips. This time the cell enters a branch leading to the spleen.',
      'Spleen',
    ],
  ],
}
const routes = {
  right: [
    [105, -265, 45],
    [83, -190, 64],
    [17, -134, 60],
    [-15, -85, 49],
    [-16, 60, 45],
    [-16, 145, 57],
    [-77, 187, 49],
  ],
  left: [
    [-77, 187, 49],
    [31, 157, 67],
    [34, 207, 55],
    [4, 184, 46],
    [7, -82, 40],
    [78, -187, 63],
    [111, -333, 48],
  ],
  return: [
    [110, -331, 47],
    [94, -211, 65],
    [32, -138, 55],
    [-16, -86, 45],
    [-16, 42, 45],
    [-16, 145, 57],
    [-77, 187, 49],
    [31, 157, 67],
    [6, 40, 45],
    [81, 72, -10],
  ],
}
const line = (pts) => new T.CatmullRomCurve3(pts.map((p) => V(...p)))
const tracks = Object.fromEntries(Object.entries(routes).map(([key, v]) => [key, line(v)]))
const heartPaths = {
  right: line([
    [-1.48, -0.48, 0.8],
    [-1.415, 0.54, 0.77],
    [-1.16, 1.326, 0.68],
    [-0.912, 1.02, 0.66],
    [-0.844, 0.65, 0.618],
    [-0.744, 0.03, 0.55],
    [-0.391, -0.805, 0.49],
    [-0.326, 0.07, 0.628],
    [-0.358, 1.175, 0.74],
    [-0.357, 1.789, 1.092],
    [-0.694, 2.18, 0.986],
    [-1.89, 2.354, 0.63],
  ]),
  left: line([
    [-1.99, 1.75, 0.58],
    [-0.24, 1.6, 0.655],
    [0.765, 1.4, 0.665],
    [0.835, 0.95, 0.66],
    [0.79, 0.574, 0.653],
    [0.714, -0.09, 0.568],
    [0.876, -1.225, 0.517],
    [0.49, -0.07, 0.649],
    [0.317, 1.045, 0.675],
    [0.254, 2.19, 1.106],
    [0.624, 2.929, 0.635],
    [1.162, 2.764, 0.54],
    [1.439, 1.79, 0.538],
    [1.525, 0.339, 0.567],
  ]),
}
const points = {
  right: [
    [0, 0],
    [0.243, 2 / 11],
    [0.374, 4 / 11],
    [0.494, 6 / 11],
    [0.637, 8 / 11],
    [0.763, 10 / 11],
    [0.872, 1],
    [1, 1],
  ],
  left: [
    [0, 0],
    [0.208, 2 / 13],
    [0.37, 4 / 13],
    [0.49, 6 / 13],
    [0.632, 8 / 13],
    [0.764, 10 / 13],
    [0.89, 1],
    [1, 1],
  ],
}
function curve(keys, t) {
  const i = Math.max(
    1,
    keys.findIndex(([u]) => u >= t),
  )
  const slope = (j) => (keys[j + 1][1] - keys[j][1]) / (keys[j + 1][0] - keys[j][0])
  const tangent = (j) => {
    if (!j || j + 1 >= keys.length) return 0
    const a = slope(j - 1),
      b = slope(j)
    return a * b > 0 ? (2 * a * b) / (a + b) : 0
  }
  const [start, a] = keys[i - 1],
    [end, b] = keys[i]
  const duration = end - start,
    f = (t - start) / duration
  return (
    mix(a, b, ease(t, start, end)) +
    f * (1 - f) * duration * ((1 - f) * tangent(i - 1) - f * tangent(i))
  )
}
export function journeyState(p) {
  const { id, localSec, progress: u } = p
  const cue = scenes[id].findLast((v) => v[0] <= localSec)
  const [lead, end] = id === 'right' ? [0.22, 0.843] : [0.16, 0.842]
  const dist =
    id === 'return'
      ? curve(
          [
            [0, 0],
            [0.56, 5 / 8],
            [0.66, 6 / 8],
            [0.76, 7 / 8],
            [0.94, 1],
            [1, 1],
          ],
          u,
        )
      : id === 'right'
        ? curve(
            [
              [0, 0],
              [lead, 5 / 6],
              [end, 5 / 6],
              [1, 1],
            ],
            u,
          )
        : curve(
            [
              [0, 0],
              [lead, 1 / 6],
              [end, 2 / 6],
              [1, 1],
            ],
            u,
          )
  const point = tracks[id].getPoint(dist)
  const map = [50 + point.x * 0.148, 65 - point.y * 0.139]
  const [start, finish] =
    id === 'right'
      ? [
          [62, 100],
          [35, 36],
        ]
      : id === 'left'
        ? [
            [35, 36],
            [63, 111],
          ]
        : [
            [63, 111],
            [65, 59],
          ]
  for (let k = 0; k < 2; k++)
    map[k] = mix(mix(start[k], map[k], ease(u, 0, 0.15)), finish[k], ease(u, 0.84, 1))
  return {
    id,
    u,
    cue,
    point,
    map,
    heart: id === 'return' ? 0 : span(u, 0.085, lead + 0.06, end - 0.055, 0.94),
  }
}
export function circuit(parent, body, cell) {
  const g = group(parent),
    rig = heart(g),
    ring = new T.Mesh(
      new T.TorusGeometry(1, 0.048, 8, 52),
      new T.MeshBasicMaterial({ color: '#ffde8c', depthTest: false, transparent: true }),
    )
  const trail = Array.from({ length: 34 }, (_, i) => {
    const m = new T.Mesh(
      new T.SphereGeometry(1, 8, 6),
      new T.MeshBasicMaterial({ color: '#ffd283', depthTest: false, transparent: true }),
    )
    m.renderOrder = 43
    g.add(m)
    return m
  })
  const loaded = new T.Color('#ff4638'),
    depleted = new T.Color('#be3043')
  const at = V(),
    local = V()
  ring.renderOrder = 46
  g.add(ring)
  return function show(p, settings, steady, viewHeight) {
    const { u, id, heart: h, point } = p
    g.visible = true
    const hView = steady ? Number(h > 0.5) : h
    const entry = steady ? 1 : id === 'return' ? ease(u, 0, 0.085) : span(u, 0, 0.085, 0.945, 1)
    const f = routeAt(24)
    body.update(
      {
        ...f,
        network: 0.88 * entry * (1 - ease(hView, 0.04, 0.45)),
        leg: -1,
        descend: 0,
        focusKidney: 0,
        tour: true,
      },
      settings,
      true,
    )
    body.g.visible = hView <= 0.65 && entry >= 0.05
    body.g.traverse((o) => {
      if (o.material?.uniforms?.opacity)
        o.material.uniforms.opacity.value *= entry * (1 - ease(hView, 0.09, 0.67))
    })
    const landing = id === 'return' ? ease(u, 0.84, 1) : 0
    body.g.position.set(
      -0.15 * hView,
      -(2.97 + 2.22 * hView) * hView,
      -3 * (1 - landing) - 12 * hView - 27 * (1 - entry),
    )
    body.g.scale.setScalar(0.013 + 0.019 * hView)
    at.copy(point).multiplyScalar(body.g.scale.x).add(body.g.position)
    at.z = 2.14
    let r = 0.165
    rig.heart.visible = hView > 0.001
    const active = id !== 'return'
    const phase = active
      ? curve(
          [
            [0, 0.68],
            [0.35, 0.93],
            [0.48, 1],
            [0.485, 1],
            [0.64, 1.31],
            [0.78, 1.53],
            [1, 1.68],
          ],
          u,
        ) % 1
      : 0
    const heartScale = mix(0.226, 1.09, hView) * ease(hView, 0, 0.19)
    rig.heart.scale.set(heartScale * 1.094, heartScale * 0.882, heartScale)
    rig.heart.position.set(0.12, 1.77 - 2.34 * hView, 1 - hView)
    rig.heart.rotation.set(
      steady ? 0 : 0.07 * Math.cos(u * 5),
      steady ? 0 : (id === 'right' ? 1 : -1) * (0.28 - 0.49 * u),
      steady ? 0 : 0.094 * hView,
      'YXZ',
    )
    const travel = active ? curve(points[id], u) : 0
    const zoom = steady ? 0 : hView * span(u, 0.23, 0.33, 0.69, 0.78)
    if (active) {
      rig.set(phase, id, zoom, viewHeight * hView)
      local
        .copy(heartPaths[id].getPoint(travel))
        .multiply(rig.heart.scale)
        .applyQuaternion(rig.heart.quaternion)
        .add(rig.heart.position)
      // Keep the highlighted cell on the local path while the surrounding
      // anatomy resolves. Join the body route at the actual selected branch.
      at.lerp(local, ease(hView, 0.08, 0.68))
      r -= 0.006 * hView
    }
    const focus = V().lerp(at, zoom * 0.236)
    focus.z = 0
    const amp = 1 - entry
    // Preserve the exact membrane pose and projection on both microscope boundaries.
    const pose = cell.rotation.clone()
    const scale = cell.scale.x
    cell.position.lerp(at, entry)
    cell.scale.setScalar(mix(r, scale, amp) * (1 - 0.94 * landing))
    cell.visible = true
    cell.deform()
    cell.material.transparent = false
    cell.material.opacity = 1
    cell.material.color.lerp(id === 'left' ? loaded : depleted, entry)
    cell.rotation.set(
      mix(pose.x, 0.48 + 0.18 * Math.sin(u * 11), entry),
      mix(pose.y, 0.13, entry),
      mix(pose.z, 0.12, entry),
    )
    ring.quaternion.copy(parent.quaternion).invert()
    ring.position.copy(cell.position)
    ring.scale.setScalar(r * 1.33)
    ring.material.opacity = entry * (1 - landing)
    const front = local
      .set(0, 0, 1)
      .applyQuaternion(rig.heart.quaternion)
      .applyQuaternion(parent.quaternion)
    const unobstructed = ease(front.z, -0.05, 0.6)
    if (hView > 0.01) ring.material.opacity *= unobstructed
    for (const [i, m] of trail.entries()) {
      const behind = travel - (i + 4) * 0.007
      m.visible = hView > 0.1 && behind >= 0
      if (!m.visible) continue
      m.position
        .copy(heartPaths[id].getPoint(behind))
        .multiply(rig.heart.scale)
        .applyQuaternion(rig.heart.quaternion)
        .add(rig.heart.position)
      m.scale.setScalar(0.035 * (1 - i / 44))
      m.material.opacity = hView * unobstructed * (1 - i / 34)
    }
    if (landing > 0) {
      // Leave the projected route over the spleen before the next local cutaway.
      const endFrame = body.update({ ...routeAt(460), tour: true }, settings, true)
      body.g.position.lerp(V(0, 0, -3), 1 - landing)
      body.g.scale.setScalar(mix(0.013, 16.7 / (12 / 0.016), landing))
      return { focus, d: mix(16.7, endFrame.d, landing), entry, landing }
    }
    return { focus, d: 16.7 - 3.26 * zoom, entry, landing }
  }
}
