import {
  T,
  V,
  mesh,
  ell,
  group,
  bar,
  tube,
  curve,
  point,
  instances,
  rod,
  bead,
  tissue,
  light,
  world,
  shot,
  seed,
  ease,
  sin,
  cos,
  PI,
  loop,
  appear,
  gold,
  mint,
  sky,
} from '../../../journeys/source/metabolism/art.js'
import { runner } from './animals.js'
import { earth, stars } from '../art/planet/globe.js'
import { caption } from '../art/caption.js'

// The ground moves by the distance sent to the feet. Two copies of the
// same prairie tile take turns behind the camera without changing the view.
function savanna(parent) {
  const g = group(parent),
    rng = seed(5291)
  const floor = mesh(
    g,
    new T.PlaneGeometry(460, 117),
    tissue('#7e5833', { texture: 2.9, shine: 2, rim: 0.028 }),
  )
  floor.rotation.x = -PI / 2
  const terrain = group(g)
  const blade = new T.CylinderGeometry(0.04, 1, 1, 4, 3)
  const vertices = blade.attributes.position
  for (let i = 0; i < vertices.count; i++)
    vertices.setX(i, vertices.getX(i) + 2.5 * (vertices.getY(i) + 0.5) ** 2)
  blade.computeVertexNormals()
  const straw = instances(terrain, blade, 9200)
  for (let j = 0; j < 2200; j++) {
    const x = rng() * 54 - 27,
      z = rng() * 19 - 15
    const h = (Math.abs(z) < 2.21 ? 0.15 : 0.43) * (0.36 + 0.68 * rng())
    for (let k = 0; k < 4; k++)
      straw.stick(
        [x, 0.004, z],
        [x + h * (0.92 * rng() - 0.35), h * (0.5 + 0.58 * rng()), z + h * (rng() - 0.5)],
        0.009 + 0.008 * rng(),
        k % 2 ? '#bd843e' : '#deaf5b',
      )
  }
  straw.flush()
  const plants = instances(terrain, bead, 212)
  for (let j = 0; j < 8; j++) {
    const x = rng() * 54 - 27,
      z = -5.6 - rng() * 8.21,
      h = 1.37 + 2.3 * rng()
    const tone = '#433031'
    tube(
      terrain,
      tone,
      [
        [x, 0, z],
        [x - 0.11, 0.64 * h, z],
        [x + 0.21, 0.77 * h, z],
      ],
      0.128,
      12,
      6,
    )
    for (let k = 0; k < 6; k++) {
      const d = rng() * 3.4 - 1.7
      bar(terrain, tone, [x, 0.67 * h, z], [x + d, 0.9 * h, z + d * 0.21], 0.071)
      plants.addAt(
        [x + d, 0.88 * h + 0.21 * rng(), z + d * 0.21],
        k % 2 ? '#4a492d' : '#4b4026',
        0.96,
        0.284,
        0.73,
      )
    }
  }
  plants.flush()
  const tiles = [terrain, terrain.clone(), terrain.clone()]
  g.add(...tiles.slice(1))
  // Layered ridgelines remain fixed beyond the scrolling foreground.
  for (let i = 0; i < 3; i++) {
    const ridge = new T.PlaneGeometry(96, 1, 240, 1)
    const p = ridge.attributes.position
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j) + 8.2 * i
      const h = 1.3 + 0.73 * i + 0.72 * sin(x * 0.27) + 0.34 * cos(0.71 * x) +
        0.12 * sin(x * 1.44) + rng() * 0.11
      p.setY(j, p.getY(j) > 0 ? h : -2)
    }
    mesh(g, ridge, new T.MeshBasicMaterial({ color: ['#513332', '#7d4640', '#9e5844'][i] }), [0, 0, -13 - i * 3])
  }
  light(g, '#ffb552', 27, [-3, 3.7, -8], 0.73)
  const sun = ell(
    g,
    new T.MeshBasicMaterial({ color: '#ffeb8c', fog: false }),
    [-5.36, 4.3, -10],
    0.99,
  )
  light(sun, '#ffb338', 8.33, V(), 0.68)
  return (distance, settings) => {
    g.visible = settings.anatomy
    for (let j = 0; j < 3; j++)
      tiles[j].position.x = 54 * (j - 1) - 54 * (loop(distance / 54 + 0.5) - 0.5)
    floor.position.x = -distance
    floor.visible = settings.anatomy
  }
}
export function nature(root) {
  const landscape = savanna(root)
  const herd = [
    [-2, 0.4],
    [1.93, -1.13],
    [3.1, -5.36],
    [-3.8, -4.11],
    [0.63, -6.23],
  ].map(([x, z], i) => {
    const m = runner(root, false)
    m.g.position.set(x, 0, z)
    m.g.rotation.y = i === 1 ? PI - 0.27 : i === 4 ? PI + 0.21 : 0.16
    m.g.scale.setScalar(i > 1 ? 0.88 : 1)
    return m
  })
  const grass = instances(root, new T.CylinderGeometry(0.06, 1, 1, 5), 121)
  const rng = seed(1788)
  for (let i = 0; i < 121; i++) {
    const x = 1.03 * rng() - 0.68,
      z = 0.19 + 0.71 * rng()
    grass.stick(
      [x, 0, z],
      [x + 0.17 * rng(), 0.12 + 0.39 * rng(), z + 0.14 * rng()],
      0.016,
      i % 2 ? '#bba248' : '#a7943d',
    )
  }
  grass.flush()
  return (t, { settings }) => {
    landscape(0, settings)
    for (const [i, m] of herd.entries()) {
      m.pose(0, 0, 0.32 * sin(0.53 * t + i * 1.34), t + i)
      if (i > 1) m.g.visible = settings.anatomy
    }
    return {
      ...shot(t, [
        [0, [-0.11, 1.58, 0.13], 10.78, -0.16, 0.126],
        [11, [-1.38, 1.4, 0.09], 7.09, 0.21, 0.19],
        [20, [0.07, 0.93, 0.26], 5.37, -0.1, 0.14],
        [31, [-1.62, 1.43, 0.31], 6.68, 0.27, 0.11],
        [42, [0, 1.37, 0], 9.64, 0.03, 0.18],
        [54, [0.67, 1.4, -2.6], 13.81, -0.27, 0.23],
        [61, [0.21, 1.21, 0], 10.34, -0.12, 0.13],
      ]),
      marks: { herd: herd[0].head, grass: V(0.16, 0.34, 0.51), rival: herd[1].head },
      strip: 'Grassland · an imagined encounter',
      dust: false,
      tint: '#82502e',
    }
  }
}

export function chase(root) {
  const ground = savanna(root)
  const cat = runner(root, true),
    prey = runner(root, false)
  cat.g.position.z = 0.25
  prey.g.position.z = -0.73
  return (t, { settings }) => {
    // Relative to a tracking camera. The ground and each animal advance by
    // different distances. Neither animal is a reconstruction of a hunt.
    const close = ease(t, 6.3, 21.27)
    const d = t * 3.57
    const x = -3.21 + 1.07 * close,
      y = 3.14 - 0.68 * close
    cat.g.position.x = x
    prey.g.position.x = y
    cat.pose(d + x + 5.92, 1, 0.08, t)
    prey.pose(d + y + 9.33, 1, -0.08, t)
    ground(d, settings)
    return {
      ...shot(t, [
        [0, [-1.34, 1.38, 0.12], 14.59, 0.11, 0.11],
        [6, [-3.17, 1.29, 0.2], 7.09, -0.13, 0.14],
        [12, [-2.62, 1.26, 0.23], 6.49, 0.23, 0.117],
        [21, [0.12, 1.31, 0], 12.91, 0.26, 0.21],
        [27, [2.11, 1.51, -0.61], 7.06, 0.22, 0.12],
        [33, [0.51, 1.52, -0.36], 10.72, -0.11, 0.17],
        [41, [0, 1.63, 0], 13.14, 0.08, 0.59],
      ]),
      marks: { cat: cat.head, prey: prey.head, stride: world(cat.g, [0.12, 1.46, 0.21]) },
      depth: 2.48,
      strip: 'A pursuit in slow motion · invented path',
      dust: false,
      tint: '#885632',
    }
  }
}

// One illustrative turn seen from overhead. A camera rotation has no
// biological meaning. The hunter follows later with a wider turn.
function tracks(root) {
  const course = group(root)
  const routes = [
    curve(
      [-4.5, 0, 0.64],
      [-1.92, 0, 0.64],
      [0.24, 0, 0.67],
      [1.04, 0, 0.21],
      [1.54, 0, -1.437],
      [2.39, 0, -2.221],
      [4.57, 0, -2.38],
    ),
    curve(
      [-4.92, 0, 0.79],
      [-2.71, 0, 0.69],
      [-0.6, 0, 0.47],
      [1.11, 0, 0.63],
      [2.27, 0, 0.53],
      [2.74, 0, -0.18],
      [2.64, 0, -1.47],
      [3.81, 0, -1.81],
    ),
  ]
  const models = routes.map((p, i) => {
    const a = runner(course, !!i),
      s = 0.38
    a.g.scale.setScalar(s)
    const line = mesh(
      course,
      new T.TubeGeometry(p, 140, 0.054, 8),
      tissue(i ? '#ffaa53' : '#7ae7ac', { glow: 0.39 }),
    )
    const beacon = ell(course, i ? gold : mint, V(), 0.104)
    const len = p.getLength()
    return (f, t, visible) => {
      const q = point(p, f),
        dir = p.getTangentAt(f)
      a.g.position.copy(q)
      a.g.rotation.y = -Math.atan2(dir.z, dir.x)
      a.pose((f * len) / s, 1, 0, t)
      line.geometry.setDrawRange(0, Math.floor(f * 140) * 48)
      a.g.visible = visible
      beacon.position.copy(q).add(V(0, 0.021, 0))
      return q
    }
  })
  return (t, settings) => {
    const prey = models[0](0.188 + 0.812 * ease(t, 0, 29.7), t, settings.anatomy)
    const hunter = models[1](0.03 + 0.93 * ease(t, 0, 33.1), t, settings.anatomy)
    return prey.clone().lerp(hunter, 0.5)
  }
}
export function bend(root) {
  const draw = tracks(root)
  return (t, { settings }) => {
    const avg = draw(t, settings)
    return {
      ...shot(t, [
        [0, [-1.04, 0, 0.11], 12.33, 0.15, 1.07],
        [11, [0, 0.11, 0.04], 10.16, 0.04, 1.47],
        [22, [1.31, 0.21, -0.59], 8.49, 0.08, 1.49],
        [32, [0, 0, -0.71], 12.22, 0.18, 1.18],
      ]),
      marks: { turn: avg },
      strip: 'Green · gazelle | Amber · cheetah',
      dust: false,
      tint: '#203238',
    }
  }
}
export function response(root) {
  const globe = earth(root),
    back = stars(root)
  const organism = group(root)
  const lines = instances(organism, rod, 163)
  const dots = instances(organism, bead, 130)
  const pulse = ell(root, tissue(gold, { glow: 0.54 }), V(), 0.11)
  light(pulse, gold, 8)
  const clock = group(organism)
  for (let i = 0; i < 24; i++) {
    const d = V(cos((i * PI) / 12), sin((i * PI) / 12), 0)
    ell(clock, i < 12 ? gold : sky, d.multiplyScalar(1.03), 0.094)
  }
  const hand = bar(clock, mint, V(), [0, 0.89, 0], 0.061)
  const a = group(root, -2.33, 0, 0)
  caption(a, 'Environment', [0, -2.03, 0], 0.43)
  const b = group(root, 2.33, 0, 0)
  caption(b, 'Population', [0, -2.03, 0], 0.43)
  return (t, { settings, experiment, variant }) => {
    const live = experiment ? variant : ease(t, 19.43, 24.31)
    const time = experiment ? 26.3 : t
    const v = loop(0.19 * time)
    appear(globe.g, 1 - live, 0.543)
    globe.g.position.x = -2.33
    globe.pose(t * 0.34, t, settings)
    back.visible = settings.activity && !live
    clock.position.x = 2.33
    appear(clock, 1 - live)
    hand.position.set(0.44 * cos(-time), 0.44 * sin(-time), 0)
    hand.rotation.z = -time - PI / 2
    lines.count = dots.count = 0
    if (live > 0)
      for (const d of [-1, 1]) {
        for (let i = 0; i < 18; i++) {
          const a = i * 2.4 + time * 0.21 * d
          const pos = V(
            2.33 * d + cos(a) * (0.24 + 0.19 * Math.sqrt(i)),
            sin(a) * (0.24 + 0.19 * Math.sqrt(i)),
            0.29 * cos(i * 3),
          )
          dots.addAt(pos, d > 0 ? mint : '#eb8c51', 0.184 * live)
        }
      }
    for (const d of [-1, 1]) {
      if (d < 0 && live === 0) continue
      const u = d < 0 ? live : 1,
        y = 0.37 * d
      lines.stick([-1.08, y, 0], [1.08, y, 0], 0.023 * u, d > 0 ? gold : mint)
      lines.stick([d * 1.08, y, 0], [d * 0.84, y + 0.14, 0], 0.037 * u, d > 0 ? gold : mint)
      lines.stick([d * 1.08, y, 0], [d * 0.84, y - 0.14, 0], 0.037 * u, d > 0 ? gold : mint)
    }
    const reverse = live > 0.92 && loop(time * 0.095) > 0.5
    pulse.position.set((v * 2 - 1) * 1.11 * (reverse ? -1 : 1), reverse ? -0.37 : 0.37, 0)
    lines.flush()
    dots.flush()
    return {
      ...shot(t, [
        [0, [0, 0, 0], 10.21, -0.14, 0.16],
        [13, [-0.21, 0, 0], 9.91, 0.19, 0.13],
        [26, [0.13, 0.09, 0], 10.69, -0.13, 0.11],
        [42, [0, 0.08, 0], 10.06, 0.09, 0.16],
        [63, [0, 0, 0], 11.26, -0.18, 0.11],
      ]),
      marks: { earth: a, feedback: pulse, prey: b, cat: a },
      strip: live ? 'Reciprocal selection · a possibility' : 'Daily light cycle · external cue',
      dust: false,
      tint: '#0e2941',
    }
  }
}
