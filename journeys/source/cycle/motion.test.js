import assert from 'node:assert/strict'
import * as T from 'three'
import { division } from '../shared/division.js'
import { counts } from './lab.js'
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
  m.animate(767, { error: 'unequal' })
  assert.equal(m.pairs.flatMap((p) => p.sides).filter((s) => s.anchor.position.x > 0).length, 47)
  assert.equal(counts(767, true).chromosomes, '45 / 47')
}
console.log(
  'Both spindle models preserve the chromosome complement and distinguish the unequal outcome.',
)
