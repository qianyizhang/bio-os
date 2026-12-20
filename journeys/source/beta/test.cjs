const assert = require('node:assert/strict')
const { T, V } = require('../metabolism/art.js')
const { fusion } = require('../metabolism/fusion.js')
const check = require('../metabolism/check.cjs')
const { story } = require('./story.ts')

// Look out from the granule through its cut face, just behind the section
// plane. A bent leaflet must leave a real passage, including on a seek back.
const sac = fusion(new T.Group())
const exit = new T.Raycaster(V(0.034, -1.3, -0.031), V(0, 1, 0), 0, 3.4)
for (const [open, blocked] of [
  [0, true],
  [0.06, false],
  [0.47, false],
  [1, true],
  [0, true],
]) {
  sac.update(1, open)
  assert.equal(
    exit.intersectObject(sac.g).some((hit) => hit.object.visible),
    blocked,
    'Fusion at ' + open,
  )
}
check(story)
