import assert from 'node:assert/strict'
import test from 'node:test'
import { T, V } from '../../../../journeys/source/metabolism/art.js'
import { fold } from './fold.mjs'

test('the mark follows the surface under a moved parent and reversed playback', () => {
  const parent = new T.Group()
  parent.rotation.y = 0.64
  parent.position.set(-3, 1, 2)
  const { wall, pose } = fold(parent)
  const positions = wall.geometry.attributes.position
  const mid = pose(0.5)
  const snapshot = positions.array.slice()
  assert(mid.distanceTo(pose(1)) > 0)
  const normal = V(0, 0, 1).applyQuaternion(parent.quaternion)
  let site
  for (const amount of [1, 0.2, 0, 0.5]) {
    const mark = pose(amount)
    const ray = new T.Raycaster(mark.clone().add(normal), normal.clone().negate())
    const hit = ray.intersectObject(wall)[0]
    assert(hit && hit.point.distanceTo(mark) < 1e-5, 'Floating mark at ' + amount)
    site ??= hit.uv
    assert(hit.uv.distanceTo(site) < 1e-5, 'Slipping along the wall at ' + amount)
  }
  assert.deepEqual(wall.geometry.attributes.position.array, snapshot)
})
