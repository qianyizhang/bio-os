import { readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
const file = readFileSync(process.argv[2])
assert.equal(
  createHash('sha256').update(file).digest('hex'),
  '9e0729ee253ca7d7a5c4ae9395fb1902264c5377c52e224d13dd85010e2835d9',
)
const shapes = JSON.parse(file).features.map(({ geometry: g }) => {
  assert.equal(g.type, 'Polygon')
  return g.coordinates.map((ring) => ring.map((pair) => pair.map((x) => Math.round(x * 100))))
})
writeFileSync(new URL('land.json', import.meta.url), JSON.stringify(shapes) + '\n')
