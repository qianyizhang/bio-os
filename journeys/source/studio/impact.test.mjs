// Run after a full build. Unit tests on a clean checkout need no capture cache.
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { targets } from './catalogue.mjs'
import { affected } from './impact.mjs'

const ids = [...Object.keys(targets).filter((id) => !targets[id].rehearsal), 'film']
for (const name of readdirSync('assets/prepared')) {
  if (name === '.DS_Store') continue
  assert(affected(['assets/prepared/' + name], ids).length, 'No film uses ' + name)
}
for (const source of [
  'assets/prepared/6ZPO.json',
  '../../collections/what-is-life/source/catalogue.zh.json',
]) {
  assert.deepEqual(affected([source], ['film']), ['film'])
}
const crystal = affected(['assets/prepared/models.json'], ids)
for (const id of ['dna', 'j01', 'dna-copying'])
  assert(crystal.includes(id), 'Missing expression geometry in ' + id)
