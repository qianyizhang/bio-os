const assert = require('node:assert/strict')
const { story } = require('./story.ts')
const { selectIncretin } = require('./select.ts')
const check = require('../metabolism/check.cjs')
const bundle = require('../../../web/public/worlds/glp1.json')
const { points, cases } = selectIncretin(bundle)
check(story, async ({ p, seek, click, wait, time }) => {
  for (const [scene, options] of [
    ['response', cases],
    ['persistence', points],
  ]) {
    const beat = story.beats.find((b) => b.scene === scene)
    const start = beat.start + 2
    await seek(start)
    await click('#rate')
    for (const [i, value] of options.entries()) {
      await p.locator('#choices button').nth(i).click()
      await wait()
      const text = await p.textContent('#copy')
      await click('#sources')
      const detail = await p.textContent('#modelNotes')
      if (scene === 'response') {
        assert(detail.includes(value.descriptions.secretion_event))
        assert.equal(text.includes('not predicted'), value.secretion === 'not_predicted')
        assert(await p.locator('#modelNotes a[href*="8405741"]').count())
      } else {
        const amount = String(Math.round(10000 * value.fraction) / 100) + '%'
        assert(text.includes(amount))
        assert(detail.includes('Day ' + value.day + ' · ' + amount))
      }
      await click('#close')
    }
    await click('#back')
    assert.equal(await time(), start)
  }
})
