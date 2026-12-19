import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { session } from '../shared/runtime/session.ts'
import { advance, clocks } from '../shared/runtime/clock.ts'
import { blood, timeline } from '../shared/timeline.ts'
import { destinations, films } from '../shared/films.ts'
import { selectIncretin } from '../incretin/select.ts'
import { selectSignal } from './rehearsal/build.mjs'

let time = 0
const history = session(
  () => time,
  (t) => (time = t),
)
for (const first of ['inspect', 'experiment'])
  for (const second of ['inspect', 'experiment']) {
    history.enter(first)
    time = 10
    history.enter(second)
    time = 20
    history.back()
    assert.equal(history.mode, first)
    assert.equal(time, 10)
    history.back()
    assert.equal(time, 0)
    assert.equal(history.mode, 'watch')
  }
for (let i = 1; i <= 20; i++) {
  history.enter('inspect')
  time = i
}
assert.equal(history.depth, 8)
history.resume()
assert.equal(time, 0)
assert.equal(advance(2, -5, 1), 2)
assert.equal(advance(2, 3000, 5), 2.5)
assert.equal(clocks(10, 5).ambient, 10)
const insert = {
  id: 'visit',
  from: 2,
  to: 2,
  insert: true,
  seconds: 5,
  inspection: { title: 'Visit', closer: 'site', at: { site: 2 } },
}
const intro = { id: 'intro', from: 0, to: 2, seconds: 10 }
assert.equal(timeline([intro, insert]).target('site').time, 12)
assert.equal(timeline([{ ...intro, seconds: 6 }, insert]).target('site').time, 8)
assert.throws(() => timeline([intro, intro]))
assert.throws(() => timeline([{ ...insert, seconds: 2 }]))
const start = blood.start('right')
assert.equal(blood.sample(start + 2).stage, blood.sample(start).stage)
assert.equal(blood.sample(start + 2).ambient, start + 2)
assert.equal(new Set(Object.values(films).map((f) => f.name)).size, Object.keys(films).length)
for (const id of Object.keys(films))
  for (const link of destinations(id)) {
    assert(Number.isFinite(link.at(0)) && link.at(0) >= 0)
  }
const world = new URL('../../../web/public/worlds/glp1.json', import.meta.url)
if (process.argv.includes('--world')) {
  const bundle = JSON.parse(readFileSync(world))
  for (const mutate of [
    (b) => (b.entities = b.entities.filter((e) => e.id !== 'glp1r')),
    (b) => (b.mechanisms.find((e) => e.id === 'camp_signaling').claim_ids = []),
    (b) => (b.sources.find((e) => e.id === 's_reactome_glp1').url = 'javascript:void(0)'),
    (b) => (b.signal_cases = []),
  ]) {
    const broken = structuredClone(bundle)
    mutate(broken)
    assert.throws(() => selectSignal(broken))
    assert.throws(() => selectIncretin(broken))
  }
  assert.equal(selectSignal(bundle).revision, bundle.world.revision)
  const selected = selectIncretin(bundle)
  const scenario = (b, id) => b.scenarios.find((s) => s.id === id)
  const points = scenario(bundle, 'injection').persistence.points
  assert.deepEqual(
    selected.points,
    points.filter((p) => p.day % 7 === 0),
  )
  assert.deepEqual(selected.cases, selectSignal(bundle).cases)
  for (const change of [
    (b) => {
      scenario(b, 'oral').persistence.points.pop()
    },
    (b) => {
      scenario(b, 'injection').persistence = null
    },
    (b) => {
      scenario(b, 'oral').agent_id = 'native_glp1'
    },
    (b) => {
      b.signal_cases.find((c) => c.id === selected.cases[1].id).secretion = 'potentiation_supported'
    },
    (b) => {
      b.claims.find((c) => c.id === 'c_half_life').evidence = []
    },
  ]) {
    const broken = structuredClone(bundle)
    change(broken)
    assert.throws(() => selectIncretin(broken))
  }
}
console.log('Checked detours, clocks and companion destinations.')
