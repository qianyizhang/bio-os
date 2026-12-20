const checkReveal = require('../shared/reveal.test.cjs')
const layout = require('../shared/layout.cjs')
const { gene } = require('../shared/timeline.ts')
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
const offlineFile = pathToFileURL(resolve(__dirname, '../../DNA-to-protein.html')).href
async function test() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const errors = [],
    requests = []
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      offline: true,
      reducedMotion: 'no-preference',
    })
    p.setDefaultTimeout(4000)
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text().slice(0, 220))
    })
    p.on('request', (r) => {
      if (!r.url().startsWith('file:')) requests.push(r.url())
    })
    const el = (s) => p.locator(s),
      click = (s) => el(s).click(),
      text = (s) => el(s).innerText()
    const afterFrame = () =>
      p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    const seek = (t) => seekFilm(gene.at(t))
    async function seekFilm(t) {
      await el('#scrub').evaluate((e, v) => {
        e.value = v
        e.dispatchEvent(new Event('input'))
      }, t)
      await afterFrame()
    }
    await p.goto(offlineFile)
    await el('#heading').waitFor()
    await seekFilm(8)
    assert.match(await text('#tip'), /Layers/)
    await seekFilm(69)
    const leaders = () => el('#leaders').innerHTML()
    const original = await leaders()
    await click('#labels')
    await el('#world').focus()
    for (let i = 0; i < 5; i++) await p.keyboard.press('ArrowRight')
    await afterFrame()
    await p.keyboard.press('l')
    await afterFrame()
    assert.notEqual(await leaders(), original, 'Hidden labels did not reproject on resume')
    assert.equal(await el('#scrub').inputValue(), '69')
    await click('#glossary')
    await p.getByText('All terms', { exact: true }).click()
    assert.equal(await el('.def').count(), await el('.def button').count())
    await p.getByRole('button', { name: 'See in Red marrow →' }).click()
    await afterFrame()
    assert.equal(await text('#place'), 'Red marrow')
    assert.equal(await el('#scrub').inputValue(), '8')
    await click('#back')
    await afterFrame()
    assert.equal(await el('#scrub').inputValue(), '69')
    await click('#glossary')
    await p.getByText('All terms', { exact: true }).click()
    await p.getByRole('button', { name: 'See in Red marrow →' }).click()
    await click('#play')
    await p.waitForFunction(() => +document.querySelector('#scrub').value > 69)
    await click('#play')
    assert.equal(await el('#film').getAttribute('data-activity'), 'watch')
    const chapters = el('#chapters button')
    assert.equal(await chapters.count(), 12)
    for (let i = 0; i < 12; i++) {
      await chapters.nth(i).click()
      await afterFrame()
      assert.equal(await chapters.nth(i).getAttribute('aria-current'), 'true')
      assert((await text('#copy')).length > 8)
      await click('#glossary')
      assert((await el('.def').count()) > 0)
      assert.equal(await el('.def a:not([href^="https://"])').count(), 0)
      await click('#dismiss')
      await click('#rate')
      assert((await el('#notes p a').count()) > 1)
      await click('#close')
      assert.deepEqual(errors, [])
    }
    // Exercise both ends of the growing RNA as they reach the edge of
    // the translation model. Each seek must leave the film responsive.
    for (const t of [206.29, 206.31, 209, 210, 211.1, 211.2, 206.28]) {
      await seekFilm(t)
      assert.deepEqual(errors, [])
      assert.equal(await text('#time'), '3:' + (Math.floor(t) - 180))
    }
    // A named triplet stays highlighted for its whole caption, including
    // both lines when the coding strand is compared with the RNA.
    for (const at of [40.1, 44.9, 58.1, 63.9, 142.1, 161.1, 168.9, 220.1]) {
      await seek(at)
      const names = (await text('#copy')).match(/\b[ACGTU]{3}\b/g)
      assert(names?.length, 'Expected a named triplet at ' + at)
      const shown = await text('#strip .on')
      for (const triplet of names)
        assert(shown.includes(triplet), 'Expected ' + triplet + ' in ' + shown + ' at ' + at)
    }
    for (const t of [188, 374]) await checkReveal(p, seekFilm, t)
    for (const t of [252, 259, 260]) {
      await seek(t)
      assert(await el('.tag:visible').filter({ hasText: 'Heme' }).count())
    }
    await click('#layers')
    await p.getByLabel('Globin surface').uncheck()
    await click('.closeUp summary')
    await click('.closeUp button')
    await afterFrame()
    assert.equal(await text('#heading'), 'Heme')
    await click('#back')
    await afterFrame()
    assert.equal(await el('#scrub').inputValue(), String(+gene.at(260).toFixed(2)))
    await seekFilm(4)
    assert.equal(await text('#place'), 'Thighbone')
    await seekFilm(4.1)
    assert((await text('#copy')).includes('femur'))
    assert(await el('#ticks').isVisible())
    assert((await text('#dimension')).includes('mm'))
    await seekFilm(15)
    assert(!(await el('#ticks').isVisible()))
    assert.equal(await text('#place'), 'Enlarged cell')
    // First introductions must be understandable with the glossary closed.
    for (const [time, expansion] of [
      [1, 'Deoxyribonucleic acid (DNA)'],
      [8, 'hemoglobin subunit beta (HBB)'],
      [46, 'ribonucleic acid (RNA)'],
      [78, 'precursor messenger ribonucleic acid (pre-mRNA)'],
      [105, 'Messenger ribonucleic acid (mRNA)'],
      [137, 'Transfer ribonucleic acid (tRNA)'],
    ]) {
      await seek(time)
      assert((await text('#copy')).includes(expansion), expansion)
      await click('#glossary')
      assert((await text('#panel')).toLowerCase().includes(expansion.toLowerCase()))
      await click('#dismiss')
    }
    await seek(171.23)
    await click('#glossary')
    await el('#filter').fill('HBB')
    await el('.def')
      .filter({ hasText: 'Hemoglobin subunit beta (HBB)' })
      .first()
      .locator('button')
      .click()
    await afterFrame()
    assert((await text('#copy')).includes('β-globin'))
    await click('#back')
    await afterFrame()
    assert.equal(await el('#scrub').inputValue(), String(+gene.at(171.23).toFixed(2)))
    await seek(171.23)
    const at = await el('#scrub').inputValue()
    await click('#glossary')
    await el('#filter').fill('tRNA')
    await el('.def')
      .filter({ hasText: 'Transfer ribonucleic acid' })
      .first()
      .locator('button')
      .click()
    await afterFrame()
    assert(await el('#film.isolated').count())
    const width = async () => el('#ticks').evaluate((x) => x.getBoundingClientRect().width)
    const w = await width()
    await click('#scale')
    assert.equal(await el('#sizes a').count(), 8)
    assert((await text('#sizes .current')).includes('tRNA'))
    await click('#close')
    await click('#increase')
    await afterFrame()
    assert.notEqual(w, await width())
    await click('#back')
    await afterFrame()
    assert.equal(await el('#scrub').inputValue(), at)
    await p.keyboard.press('g')
    await p.getByText('All terms', { exact: true }).click()
    await el('#filter').fill('intron')
    await el('.def').filter({ hasText: 'Intron' }).first().locator('button').click()
    assert.equal(await text('#heading'), 'Intron')
    await click('#back')
    await afterFrame()
    assert.equal(await el('#scrub').inputValue(), at)
    await p.keyboard.press('d')
    await p.getByLabel('Cell locator').uncheck()
    assert(!(await el('#map').isVisible()))
    await p.getByLabel('Cell locator').check()
    await p.getByLabel('Surrounding anatomy').uncheck()
    await p.getByLabel('Surrounding anatomy').check()
    await p.keyboard.press('Escape')
    await click('#map')
    await el('#drawer .row').nth(4).click()
    assert.equal(await text('#heading'), 'Cross the boundary')
    await click('#sources')
    assert(await el('#notes a[href*="20844488"]').count())
    await click('#close')
    await p.keyboard.press('c')
    await p.keyboard.press('c')
    assert(!(await el('header').isVisible()) && !(await el('#map').isVisible()))
    await p.keyboard.press('Space')
    await p.waitForTimeout(460)
    await p.keyboard.press('Space')
    assert(+(await el('#scrub').inputValue()) > 113)
    await p.keyboard.press('Escape')
    await p.setViewportSize({ width: 390, height: 844 })
    for (let i of [0, 4, 6, 7, 11]) {
      await chapters.nth(i).click()
      await afterFrame()
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await click('#glossary')
      await click('#dismiss')
    }
    for (const t of [1, 37, 55, 98, 119, 155, 171, 209, 230, 256, 281]) {
      await seek(t)
      await layout(p, t)
    }
    await p.setViewportSize({ width: 320, height: 800 })
    // Jump past the marrow flight while paused. Labels must be measured
    // on the first visible frame, even if there is no second render.
    await seekFilm(8)
    await seekFilm(77)
    const labels = await el('.tag:visible').evaluateAll((items) =>
      items.map((e) => {
        const { left, right } = e.getBoundingClientRect()
        return left >= 0 && right <= innerWidth
      }),
    )
    assert(labels.length && labels.every(Boolean), 'Strand labels cropped after the marrow flight')
    for (const at of [20, 77, 234, 265]) {
      await seekFilm(at)
      await layout(p, at)
    }
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.reload()
    await el('#flight').waitFor()
    assert.equal(await el('#flight').getAttribute('aria-pressed'), 'false')
    await p.keyboard.press('m')
    assert.equal(await el('#flight').getAttribute('aria-pressed'), 'true')
    await seek(299.85)
    await click('#play')
    await p.waitForTimeout(900)
    assert.equal(await el('#scrub').inputValue(), String(gene.length))
    await click('#play')
    await p.waitForTimeout(300)
    assert(+(await el('#scrub').inputValue()) < 3)
    assert.deepEqual(errors, [])
    assert.deepEqual(requests, [])
    console.log(
      'Passed offline chapters, glossary returns, scales, layers, locator, sources, clean film, narrow layout, reduced motion and replay.',
    )
  } finally {
    await browser.close()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
