const assert = require('node:assert/strict')
const { story } = require('./story.ts')
const check = require('../metabolism/check.cjs')
const { T } = require('../metabolism/art.js')
const { projection } = require('../metabolism/mucosa.js')

// Follow the brush border back to its cell. The cutaway must expose
// the interior and leave the far wall intact, even when seeking back.
const fold = new T.Group()
const { primary, tip, normal, section } = projection(fold, '#ffd36a')
const height = tip.distanceTo(primary)
const inward = new T.Raycaster(tip, normal.clone().negate())
for (const open of [0, 1, 0.4, 0]) {
  section(open, 1, 1)
  const hits = inward.intersectObject(fold).filter((hit) => hit.object.visible)
  assert(hits.some((hit) => hit.distance > 2 * height), 'Missing far wall')
  assert.equal(
    hits.some((hit) => hit.point.distanceTo(primary) < height * 0.05),
    open === 0,
    'Villus surface at opening ' + open,
  )
}
check(story, async ({ p, seek, click, still, wait }) => {
  await seek(114)
  assert(await p.locator('#ticks').isVisible())
  const base = await still()
  await click('#layers')
  await p.getByLabel('See through obstructions').uncheck()
  await click('#dismiss')
  await wait()
  assert(!(await still()).equals(base), 'Amylase should obscure the chain with the window off')
  await click('#layers')
  await p.getByLabel('See through obstructions').check()
  await click('#dismiss')
  await click('#glossary')
  await p.getByRole('button', { name: 'All terms', exact: true }).click()
  for (const [query, name] of [
    ['SGLT1', 'Sodium–glucose cotransporter 1'],
    ['GLUT‑2', 'Glucose transporter 2'],
  ]) {
    await p.locator('#filter').fill(query)
    assert((await p.locator('.def strong').allTextContents()).includes(name))
  }
  await click('#dismiss')
  await seek(123)
  assert(await p.locator('#ticks').isHidden())
})
