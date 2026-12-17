import assert from 'node:assert/strict'
import { T, disc, inner, passageAt, occupancy, V } from './geometry.js'
import { terms, chapters, refs, beats } from './story.js'
import { curve } from './atlas.json'
const cell = disc(new T.Group())
const points = cell.geometry.getAttribute('position')
let clearance = Infinity
const point = V()
// Include both tapers and the moving camera approach. Allow for the raised rim.
for (let i = 3370; i <= 3940; i++) {
  const { x, center, rx, pinch } = passageAt(i / 10)
  cell.deform(0, pinch, 0)
  for (let k = 0; k < points.count; k++) {
    point.fromBufferAttribute(points, k).multiplyScalar(1.98)
    const r = rx === 1 ? Math.hypot(point.y, point.z) : point.length()
    clearance = Math.min(clearance, inner(x - center + point.x) - r)
  }
}
assert(clearance > 0.16, 'minimum clearance ' + clearance)
assert.equal(occupancy(290), 0)
assert.equal(occupancy(315), 1)
assert.equal(occupancy(420), 0.75)
assert(curve[40] > 74 && curve[40] < 76 && curve[100] > 97 && curve[100] < 99)
assert(curve.every((v, i) => !i || v > curve[i - 1]))
for (const [i, chapter] of chapters.entries()) {
  for (const key of chapter[7].split(' ')) assert(refs[key], key)
  for (const term of beats[i].vocab.split(' ')) assert(refs[terms[term][4]], term)
}
console.log('Verified channel clearance, site sequence, reference curve and evidence keys.')

// Follow both the point on the vessel and its projected itinerary at every
// film frame. Frame changes are allowed for the local inset only.
import { routeAt, offset, openingEnd, site, nestUnit, vessels } from './route.js'
import { bodyMap } from './torso.js'
import { duration } from './story.js'
let prev = routeAt(0)
for (let f = 1; f <= duration * 24; f++) {
  const now = routeAt(f / 24)
  assert(
    Math.hypot(...now.bodyPoint.map((x, k) => x - prev.bodyPoint[k])) < 1.25,
    'Body pin continuity at ' + now.sec,
  )
  assert(
    Math.hypot(...now.localPoint.map((x, k) => x - prev.localPoint[k])) < 2,
    'Inset pin jump at ' + now.sec,
  )
  if (now.sec <= 34) {
    const traveled = now.point.distanceTo(prev.point)
    const lastLeg = vessels[prev.leg],
      leg = vessels[now.leg]
    const length =
      now.leg === prev.leg
        ? (leg?.getLength() || 0) * (now.u - prev.u)
        : (lastLeg?.getLength() || 0) * (1 - prev.u) + (leg?.getLength() || 0) * now.u
    assert(traveled <= length + 0.06, 'Signal left the path at ' + now.sec)
  }
  prev = now
}
assert.equal(routeAt(openingEnd).t, chapters[1][0] - offset)
assert(vessels.at(-1).getPointAt(1).distanceTo(site) < 1e-6)
assert.equal(routeAt(43).local, 'bone')
assert.equal(routeAt(58).local, 'cell')
assert(routeAt(39).cut > 0 && routeAt(39).approach === 0)
assert(routeAt(56).approach > routeAt(48).approach)
// Check the actual foreground opening along the guided sightline. The
// geometry used here has the same smoothing as the WebGL version.
import overview from '../assets/overview.json'
import { bodyMap as anatomy } from '../shared/anatomy.js'
import { blood, gene } from '../shared/timeline.ts'
import { journeyState } from './circuit.js'
for (const film of [blood, gene]) {
  let last = 0
  for (let f = 0; f <= film.length * 24; f++) {
    const s = film.sample(f / 24)
    assert(s.track >= last)
    if (!s.insert) assert(Math.abs(film.at(s.track) - s.elapsed) < 1e-6)
    last = s.track
  }
}
for (const c of blood.clips.filter((s) => s.insert)) {
  let prev
  for (let f = 0; f < c.seconds * 24; f++) {
    const shot = journeyState(blood.sample(c.start + f / 24))
    if (prev)
      assert(
        Math.hypot(...shot.map.map((v, k) => v - prev[k])) < 2.3,
        'Locator jump inside ' + c.id,
      )
    prev = shot.map
  }
}
for (const body of [bodyMap(new T.Group()), anatomy(new T.Group(), overview)]) {
  const ray = new T.Raycaster()
  for (let sec = 46; sec <= 58; sec += 0.5) {
    const pose = body.update(routeAt(sec), { anatomy: true, opacity: 20 }, false)
    body.g.updateMatrixWorld(true)
    const target = body.pin.getWorldPosition(V())
    const camera = V(0, 0, pose.d).applyEuler(new T.Euler(pose.tilt, pose.pan, 0, 'YXZ'))
    assert(target.distanceTo(pose.nestOrigin) < 1e-8)
    assert(Math.abs(pose.nestSize - body.g.scale.x * nestUnit) < 1e-9)
    ray.set(camera, target.clone().sub(camera).normalize())
    ray.far = camera.distanceTo(target)
    assert.equal(ray.intersectObject(body.struts).length, 0, 'Blocked gap at ' + sec)
  }
}
console.log('Verified continuous body route, circulation signal and scale handoffs.')

// The packed section must be one continuous, outward-facing shell after
// quantization. A detached vessel or an inverted front changes the cutaway.
import { heart, openings } from './section.js'
import { cutawayDefaults, revealPath } from '../shared/reveal.js'
const rig = heart(new T.Group(), revealPath(2))
const wall = rig.exterior
for (const [side, fill, eject, duration] of [
  ['right', 19.45, 33.12, 52],
  ['left', 17.02, 29.07, 46],
]) {
  assert.deepEqual(openings(0, side, true), [0, 0, 0])
  assert.deepEqual(openings(duration, side, true), [0, 0, 0])
  for (const [i, event] of [fill, eject].entries()) {
    for (const delta of [-1, 0, 1]) {
      const regions = openings(event + delta, side, true)
      assert(regions[i] >= (delta > 0 ? 0.85 : 1))
      assert.equal(regions[i + 1], 1)
    }
  }
}
const geo = wall.geometry,
  coords = geo.attributes.position
const links = new Int32Array(coords.count).map((_, i) => i)
function root(i) {
  while (links[i] !== i) i = links[i]
  return i
}
const edgeUse = new Map()
let signedVolume = 0
const a = V(),
  b = V(),
  c = V()
for (let i = 0; i < geo.index.count; i += 3) {
  const face = geo.index.array.subarray(i, i + 3)
  a.fromBufferAttribute(coords, face[0])
  b.fromBufferAttribute(coords, face[1])
  c.fromBufferAttribute(coords, face[2])
  signedVolume += a.dot(b.cross(c)) / 6
  for (let j = 0; j < 3; j++) {
    const x = face[j],
      y = face[(j + 1) % 3]
    links[root(x)] = root(y)
    const k = Math.min(x, y) * links.length + Math.max(x, y)
    edgeUse.set(k, (edgeUse.get(k) || 0) + 1)
  }
}
assert(signedVolume > 0, 'Section turned inside out')
assert.equal(new Set(links.map(root)).size, 1, 'Disconnected tissue')
assert(
  [...edgeUse.values()].every((count) => count === 2),
  'Broken or pinched tissue edge',
)
const leaflets = rig.heart.children.filter((m) => m.morphTargetInfluences)
const pose = (phase) => {
  rig.set(phase, 'right', 1, 650, V(), cutawayDefaults, 20 / 52)
  return [
    wall.material.uniforms.pump.value,
    wall.material.uniforms.fill.value,
    ...leaflets.map((m) => m.morphTargetInfluences[0]),
  ]
}
assert.deepEqual(pose(0), pose(1))
const open = pose(0.86)
const pumping = pose(0.32)
assert(leaflets.length > 0 && open.slice(2).every((value, i) => value !== pumping[i + 2]))
assert.deepEqual(pose(0.86), open, 'Seeking must restore the same valve state')
console.log('Verified joined heart section, valve motion and repeated seek.')
