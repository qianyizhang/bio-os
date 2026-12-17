import * as T from 'three'
import atlas from '../assets/heart.json'
import { V, group, ease, span, mix, clamp } from './geometry.js'
import { routeAt } from './route.js'
import { detailLevel } from '../shared/detail.ts'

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
    [-1.13, -0.1, 1],
    [-1.12, 0.96, 1],
    [-1.03, 1.47, 1],
    [-0.65, 0.79, 1],
    [-0.53, 0.24, 1],
    [-0.21, -0.89, 1],
    [-0.17, 0.13, 1],
    [-0.36, 1.17, 1],
    [-0.33, 1.9, 1],
    [-1.59, 2.22, 1],
  ]),
  left: line([
    [-1.37, 1.57, 1],
    [-0.24, 1.52, 1],
    [0.58, 1.4, 1],
    [0.55, 0.67, 1],
    [0.71, -0.18, 1],
    [1.02, -1.4, 1],
    [0.66, -0.15, 1],
    [0.32, 1.02, 1],
    [0.39, 2.2, 1],
    [0.93, 2.96, 1],
    [1.36, 2.37, 1],
    [1.42, 0.35, 1],
  ]),
}
const points = {
  right: [
    [0, 0],
    [0.18, 0.19],
    [0.38, 3 / 9],
    [0.52, 5 / 9],
    [0.67, 7 / 9],
    [0.87, 1],
    [1, 1],
  ],
  left: [
    [0, 0],
    [0.16, 2 / 11],
    [0.35, 3 / 11],
    [0.49, 5 / 11],
    [0.64, 7 / 11],
    [0.88, 1],
    [1, 1],
  ],
}
function curve(keys, t) {
  const i = Math.max(
    1,
    keys.findIndex(([u]) => u >= t),
  )
  return mix(keys[i - 1][1], keys[i][1], ease(t, keys[i - 1][0], keys[i][0]))
}
export function journeyState(p) {
  const { id, localSec, progress: u } = p
  const cue = scenes[id].findLast((v) => v[0] <= localSec)
  const [lead, end] = id === 'right' ? [0.22, 0.83] : [0.16, 0.81]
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
const decode = (s, Type) => new Type(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer)
function heart(parent) {
  const heart = group(parent)
  const meshes = atlas.parts.map(({ name, xyz, faces, weights, delta }, i) => {
    const g = new T.BufferGeometry()
    const positions = (s) =>
      new T.Float32BufferAttribute(
        Float32Array.from(decode(s, Int16Array), (x) => x / 4000),
        3,
      )
    g.setAttribute('position', positions(xyz))
    g.setIndex(new T.BufferAttribute(decode(faces, Uint16Array), 1))
    g.computeVertexNormals()
    if (delta) {
      g.morphAttributes.position = [positions(delta)]
      g.morphTargetsRelative = true
    }
    const valve = /valve/.test(name),
      vein = /vena cava|Pulmonary trunk|pulmonary artery/.test(name)
    const color = valve
      ? '#ffe5af'
      : vein
        ? '#458ca5'
        : i < 4
          ? ['#ae3546', '#903447', '#c4545b', '#9a485e'][i]
          : /trabecula|pectinate|papillary|band/.test(name)
            ? '#bf565b'
            : '#c64c54'
    const mat = new T.MeshPhongMaterial({
      color,
      side: T.DoubleSide,
      shininess: 29,
      specular: 0x45252b,
      transparent: true,
    })
    const m = new T.Mesh(g, mat)
    m.name = name
    heart.add(m)
    return {
      m,
      weights,
      valve,
      vein,
      detail: i >= 4 && !valve && !/artery|trunk|vena cava|pulmonary vein|Aorta/.test(name),
    }
  })
  return {
    heart,
    set(phase, side, focus, pixels) {
      const u = phase * 24,
        k = Math.floor(u)
      for (const { m, weights, valve, vein, detail } of meshes) {
        m.visible = !detail || detailLevel(pixels, false) === 'close'
        if (weights)
          m.morphTargetInfluences[0] = mix(weights[k], weights[Math.min(24, k + 1)], u - k)
        const active =
          side === 'right' ? /Tricuspid|Pulmonary/.test(m.name) : /Mitral|Aortic/.test(m.name)
        const front = /Pulmonary trunk|pulmonary artery|Aorta/.test(m.name)
        m.material.opacity = front ? 0.28 : valve && !active ? 0.55 : 1
        m.material.depthWrite = !front
        m.material.emissive.setHex(valve && active ? 0xa9500b : 0x000000).multiplyScalar(focus)
      }
    },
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
      { ...f, network: 0.88, leg: -1, descend: 0, focusKidney: 0, tour: true },
      settings,
      true,
    )
    body.g.visible = hView < 0.992
    body.g.traverse((o) => {
      if (o.material?.uniforms?.opacity)
        o.material.uniforms.opacity.value *= entry * (1 - ease(hView, 0.09, 0.67))
    })
    if (hView > 0.65 || entry < 0.05) body.g.visible = false
    const landing = id === 'return' ? ease(u, 0.84, 1) : 0
    body.g.position.set(
      -0.15 * hView,
      -1.8 * hView,
      -3 * (1 - landing) - 12 * hView - 27 * (1 - entry),
    )
    body.g.scale.setScalar(0.013 + 0.019 * hView)
    at.copy(point).multiplyScalar(body.g.scale.x).add(body.g.position)
    at.z = 2.14
    let r = 0.205
    rig.heart.visible = hView > 0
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
    const heartScale = mix(0.33, 1.16, hView)
    rig.heart.scale.setScalar(heartScale)
    rig.heart.position.set(0.12, 1.8 - 2.67 * hView, 1 - hView)
    const travel = active ? curve(points[id], u) : 0
    const zoom = steady ? 0 : hView * span(u, 0.23, 0.33, 0.69, 0.78)
    if (active) {
      rig.set(phase, id, zoom, viewHeight * hView)
      local.copy(heartPaths[id].getPoint(travel)).multiplyScalar(heartScale).add(rig.heart.position)
      at.lerp(local, hView)
      r += 0.023 * hView
    }
    const focus = V().lerp(at, zoom * 0.64)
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
    ring.position.copy(cell.position)
    ring.scale.setScalar(r * 1.33)
    ring.material.opacity = entry * (1 - landing)
    for (const [i, m] of trail.entries()) {
      const behind = travel - (i + 4) * 0.007
      m.visible = hView > 0.1 && behind >= 0
      if (!m.visible) continue
      m.position
        .copy(heartPaths[id].getPoint(behind))
        .multiplyScalar(heartScale)
        .add(rig.heart.position)
      m.scale.setScalar(0.035 * (1 - i / 44))
      m.material.opacity = hView * (1 - i / 34)
    }
    if (landing > 0) {
      // Leave the projected route over the spleen before the next local cutaway.
      const endFrame = body.update({ ...routeAt(460), tour: true }, settings, true)
      body.g.position.lerp(V(0, 0, -3), 1 - landing)
      body.g.scale.setScalar(mix(0.013, 16.7 / (12 / 0.016), landing))
      return { focus, d: mix(16.7, endFrame.d, landing), entry, landing }
    }
    return { focus, d: 16.7 - 5.6 * zoom, entry, landing }
  }
}
