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
  for (const term of beats[i][10].split(' ')) assert(refs[terms[term][4]], term)
}
console.log('Verified channel clearance, site sequence, reference curve and evidence keys.')
