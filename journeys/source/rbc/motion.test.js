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
