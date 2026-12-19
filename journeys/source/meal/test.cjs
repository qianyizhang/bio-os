const assert = require('node:assert/strict')
const { story } = require('./story.ts')
const check = require('../metabolism/check.cjs')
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
