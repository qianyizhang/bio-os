import {
  T,
  V,
  group,
  ell,
  light,
  tissue,
  tau,
  sin,
  cos,
  ease,
  span,
  clamp,
  curve,
  gold,
} from '../../../journeys/source/metabolism/art.js'
import { bilayer } from '../../../journeys/source/metabolism/membrane.js'
import { trace, cytochrome } from '../art/proteins.js'
import assemblies from '../../../journeys/source/assets/prepared/synthase.json'
import mammal from '../../../journeys/source/assets/prepared/6ZPO.json'
import plant from '../../../journeys/source/assets/prepared/6FKF.json'
import chain from '../../../journeys/source/assets/prepared/5GUP.json'

// A reference and a moving interpretation share the same origin. In the
// latter remove IF1 before rotating anything. Positive Y faces the head.
const prototypes = new Map()
function buildMotor(leaf) {
  const g = new T.Group()
  const rotor = group(g),
    head = group(g),
    stator = group(g),
    inhibitor = group(g)
  rotor.name = 'rotor'
  head.name = 'head'
  stator.name = 'stator'
  inhibitor.name = 'inhibitor'
  const data = leaf ? plant : mammal
  const spec = assemblies[leaf ? '6FKF' : '6ZPO']
  const [ox, oy, oz] = spec.origin
  const xyz = (x, y, z) => V(x - ox, z - oz, oy - y)
  const top = spec.head
  let blades = 0
  const sites = []
  for (const [e, runs] of data.traces) {
    const bound = e === spec.inhibitor
    const parent = bound
      ? inhibitor
      : top.includes(e)
        ? head
        : spec.rotor.includes(e)
          ? rotor
          : stator
    const shade = bound
      ? '#ff7196'
      : parent === rotor
        ? e === spec.ring
          ? blades++
            ? '#c27a31'
            : '#ffef88'
          : '#ffce50'
        : parent === head
          ? e === top[0]
            ? leaf
              ? '#3a9473'
              : '#418da5'
            : leaf
              ? '#84d477'
              : '#54daca'
          : e === (leaf ? 7 : 10)
            ? '#ceb6ff'
            : '#8476bd'
    // Keep the tracked gold blade and shaft readable against the stationary support.
    const accent = parent === rotor && (e !== spec.ring || blades === 1)
    const first = parent.children.length
    trace(parent, runs, xyz, shade, accent ? 1.88 : 1.62, 4)
    // Keep each ribbon traceable to its deposited entity during isolation.
    for (const ribbon of parent.children.slice(first)) ribbon.userData.entity = e
    if (e === top[1]) {
      const center = V()
      const points = runs.flat()
      for (const point of points) center.add(xyz(...point.map((v) => v / 10)))
      sites.push(center.divideScalar(points.length))
    }
  }
  for (const [i, site] of sites.entries()) {
    const target = group(head, ...site.toArray())
    target.name = 'site' + i
  }
  return g
}

export function motor(root, leaf = false) {
  if (!prototypes.has(leaf)) prototypes.set(leaf, buildMotor(leaf))
  const g = prototypes.get(leaf).clone()
  root.add(g)
  g.scale.setScalar(0.052)
  const find = (name) => g.getObjectByName(name)
  const rotor = find('rotor'),
    inhibitor = find('inhibitor')
  const sites = [0, 1, 2].map((i) => find('site' + i))
  const glints = sites.map((o) => light(o, '#80ffee', 74, [0, 0, 0], 0))
  const vane = group(rotor, leaf ? 25 : 16, 0, 0)
  ell(vane, tissue('#ffe492', { glow: 0.52 }), [0, 0, 0], 4.5)
  light(vane, gold, 31)
  const shaft = group(rotor, 0, 50, 0)
  const head = group(g, 0, 121, 0)
  // In the bovine view, follow the peripheral stalk at a 6ZPO entity 11 trace point.
  const fixed = leaf ? group(g, 0, 52, -60) : group(find('stator'), -54, 52.1, 17.9)
  const clampSite = group(g, -8, 86, 25)
  const gate = group(g, leaf ? 0 : -20, 0, leaf ? -31 : 7)
  function pose(angle, reference = false) {
    inhibitor.visible = reference && !leaf
    rotor.rotation.y = reference ? 0 : -angle
    vane.visible = !reference
    for (let i = 0; i < 3; i++)
      glints[i].material.opacity = reference
        ? 0
        : 0.48 * Math.pow(Math.max(0, cos(angle - (i * tau) / 3)), 3)
  }
  return { g, pose, rotor, shaft, head, fixed, gate, vane, sites, inhibitor: clampSite }
}

export function installed(root, leaf = false) {
  const model = motor(root, leaf)
  const membrane = bilayer(root, {
    wide: 28,
    half: 1.02,
    deep: 6.3,
    z: -2.84,
    slots: leaf
      ? [[0, (d) => 1.37 * ease(d, -3.1, -1.32)]]
      : [[-0.71, (d) => 1.53 * ease(d, -3.91, -1.02)]],
    profile: (x) => 0.15 * sin(x * 0.24),
    color: leaf ? '#71b876' : '#508baa',
    inner: leaf ? '#318467' : '#866a9e',
  })
  return { ...model, membrane: membrane.g }
}

const groups = [
  { x: -6.58, y: 243, z: 200, c: 248, paint: '#41bdc1' },
  { x: 1.76, y: 241, z: 291, c: 225, paint: '#9274d2' },
  { x: 8.38, y: 255, z: 335, c: 309, paint: '#da805a' },
]
let respirasome
function respire() {
  const root = new T.Group()
  const parts = groups.map((o) => group(root, o.x, 0, 0))
  for (const [e, runs] of chain.traces) {
    const i = e === 1 || e >= 56 ? 2 : e >= 45 ? 1 : 0
    const { c, y, z, paint } = groups[i]
    const tone = new T.Color(paint).multiplyScalar(0.73 + 0.13 * (e % 4))
    trace(parts[i], runs, (u, v, w) => V(u - c, w - y, z - v), tone, 1.49)
  }
  for (const part of parts) part.scale.setScalar(0.039)
  return root
}
export function respiratoryChain(root) {
  respirasome ??= respire()
  const proteins = respirasome.clone()
  root.add(proteins)
  const membrane = bilayer(root, {
    wide: 33,
    half: 0.85,
    deep: 6,
    z: -2.4,
    slots: [
      [-6.22, (d) => 2.86 * ease(d, -4, -1.69)],
      [1.77, (d) => 1.84 * ease(d, -3.21, -1.01)],
      [8.38, (d) => 1.26 * ease(d, -2.98, -0.92)],
    ],
  })
  const carrier = cytochrome(root)
  carrier.g.scale.setScalar(0.063)
  const quinone = ell(root, tissue('#f1b04a', { glow: 0.13 }), [0, 0, 0], 0.26)
  const electron = ell(root, tissue('#fff5b2', { glow: 0.89 }), [0, 0, 0], 0.129)
  light(electron, '#ffe24a', 8, V(), 0.88)
  const oxygen = group(root)
  for (const i of [-1, 1]) ell(oxygen, '#e2535a', [i * 0.24, 0, 0], 0.32)
  const route = curve(
    [-8.42, 5.85, 3.74],
    [-8.35, 3.75, 4.07],
    [-7.12, 1.38, 2.95],
    [-5.57, 0.08, 2.59],
    [-3.1, 0, 1.39],
    [-1.45, 0, 1.26],
    [1.11, 0.14, 2.87],
    [1.53, -1.06, 2.63],
    [2.28, -2.39, 2.34],
    [4.96, -2.77, 1.74],
    [7.48, -2.24, 1.68],
    [8.1, -0.52, 1.82],
  )
  const passage = (u) => route.getPointAt(u)
  const points = {
    one: V(-8.19, 3.6, 3.76),
    three: V(1.66, 0.23, 2.62),
    four: V(8.32, 0.2, 2.32),
    carrier: carrier.g,
    q: quinone,
    electron,
    oxygen,
  }
  function pose(progress, mode = 0) {
    quinone.position.copy(passage(clamp(progress, 0.35, 0.54)))
    carrier.g.position.copy(passage(clamp(progress, 0.69, 0.92)))
    carrier.g.rotation.set(-0.7, progress * 2, 0.1)
    carrier.glow.material.opacity = 0.18 + 0.72 * span(progress, 0.64, 0.73, 0.89, 0.98)
    electron.position.copy(passage(progress))
    electron.position.z += 0.25 + 0.46 * span(progress, 0.65, 0.69, 0.92, 0.97)
    electron.visible = mode === 0
    oxygen.position.set(9.84 - 1.21 * ease(progress, 0.85, 1), 0.65, 2.13)
    oxygen.rotation.z = 0.87
    oxygen.visible = mode === 0
  }
  return { proteins, membrane: membrane.g, points, pose }
}
