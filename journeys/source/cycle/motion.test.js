import assert from 'node:assert/strict'
import * as T from 'three'
import { division } from '../shared/division.js'
import { counts } from './lab.js'
import { blade, basePlate } from '../shared/forms.js'
import { batch } from '../shared/shapes.js'

const base = batch(new T.Group(), 1, basePlate())
base.geometry.computeBoundingBox()
for (const b of [
  [0, 1, 0],
  [0.13, 0.45, -0.5],
  [0.42, 0, 0],
  [0, 0, -0.8],
]) {
  const a = new T.Vector3(0.2, 0.35, 0.5),
    end = a.clone().add(new T.Vector3(...b))
  base.count = 0
  blade(base, a, end, 0.12, 0.09, '#ffffff')
  const matrix = new T.Matrix4()
  base.getMatrixAt(0, matrix)
  const { min, max } = base.geometry.boundingBox
  for (const [y, point] of [
    [min.y, a],
    [max.y, end],
  ])
    assert(new T.Vector3(0, y, 0).applyMatrix4(matrix).distanceTo(point) < 0.001, 'Detached DNA base')
}
for (const lite of [true, false]) {
  const m = division(new T.Group(), lite)
  assert.equal(m.pairs.length, 46)
  for (const t of [55, 227, 310, 405, 470, 580, 607, 632, 679, 735, 765, 780, 52]) {
    m.animate(t)
    const sides = m.pairs.flatMap((pair) => pair.sides.filter((s) => s.g.visible))
    if (t < 178 || t >= 301) assert.equal(sides.length, t < 178 ? 46 : 92)
    if (t > 740) {
      for (const p of m.pairs)
        assert(p.sides[0].anchor.position.x < 0 && p.sides[1].anchor.position.x > 0)
    }
    m.g.traverseVisible((o) => {
      if (o.isInstancedMesh) assert(o.count <= o.instanceMatrix.count)
      if (o.geometry) assert(o.geometry.attributes.position.array.every(Number.isFinite))
    })
  }
  m.animate(634)
  assert(!m.belt.visible)
  m.animate(649)
  const early = m.belt.children[0].material.opacity
  m.animate(663)
  assert(early > 0 && early < m.belt.children[0].material.opacity)
  m.animate(767, { error: 'unequal' })
  assert.equal(m.pairs.flatMap((p) => p.sides).filter((s) => s.anchor.position.x > 0).length, 47)
  assert.equal(counts(767, true).chromosomes, '45 / 47')
}
console.log(
  'Both spindle models preserve the chromosome complement and distinguish the unequal outcome.',
)

import { fragmentAt, replication, sliding } from './molecules.js'
import { factIcon } from '../shared/player.ts'
const fork = replication(new T.Group())
for (const t of [239, 249, 259]) {
  fork.animate(t, true)
  const before = fork.markers.primer.x
  fork.animate(t + 1, true)
  assert(fork.markers.primer.x < before, 'Primer must travel with the product')
  const open = fragmentAt(t + 4.7),
    sealed = fragmentAt(t + 6)
  assert.equal(open.sections[1].right, open.sections[1].left, 'Previous primer must be replaced')
  assert(open.front - open.join > 0.1, 'Missing nick')
  fork.animate(t + 4.9, true)
  assert(Math.abs(fork.markers.ligase.x - fragmentAt(t + 4.9).join) < 0.2, 'Ligase missed the join')
  assert(Math.abs(sealed.front - sealed.join) < 1e-8, 'Nick failed to seal')
  const reset = fragmentAt(t + 7)
  assert(
    Math.abs(reset.join - fragmentAt(t + 6.9999).start) < 0.001,
    'Completed fragment moved on restart',
  )
}
const motor = sliding(new T.Group())
const planted = new Map()
let contacts = 0
for (let i = 0; i < 240; i++) {
  motor.animate(500 + i / 8)
  for (const { foot, s } of motor.heads) {
    const rail = motor.rails[(s + 1) / 2]
    if (Math.abs(foot.position.y) < 0.33799999) {
      planted.delete(foot)
      continue
    }
    const relative = foot.position.x - rail.position.x
    if (planted.has(foot)) {
      assert(Math.abs(planted.get(foot) - relative) < 1e-7, 'Contact slipped relative to tubulin')
      contacts++
    }
    planted.set(foot, relative)
  }
}
assert(contacts > 300)
for (const rate of ['700 base pairs / min', '2,700 nanometers / min'])
  assert.equal(factIcon(rate), factIcon('1 hour'))
assert.equal(factIcon('25 nanometers'), factIcon('25 nm'))
console.log('Checked primer travel, nick sealing, planted motor heads and rate icons.')
