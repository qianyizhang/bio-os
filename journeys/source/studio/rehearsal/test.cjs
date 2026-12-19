const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const { films } = require('../../shared/films.ts')
const bundle = require('../../../../web/public/worlds/glp1.json')
async function test() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const page = await browser.newPage({ offline: true })
    page.setDefaultTimeout(5000)
    const errors = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('request', (r) => {
      if (!r.url().startsWith('file:')) errors.push(r.url())
    })
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 844 })
      await page.goto(
        pathToFileURL(resolve('../../.artifacts/journeys', films.glp1.name + '.html')).href,
      )
      assert((await page.textContent('#revision')).includes(bundle.world.revision))
      await page.click('#inspect')
      assert.equal(
        await page.textContent('#name'),
        bundle.entities.find((e) => e.id === 'glp1r').label,
      )
      await page.keyboard.press('Escape')
      await page.click('#response')
      const time = await page.inputValue('#scrub')
      for (const glucose of ['unspecified', 'elevated']) {
        await page.selectOption('#glucose', glucose)
        const sample = bundle.signal_cases.find((c) => c.id === 'available_available_' + glucose)
        assert.equal(await page.textContent('#copy'), sample.descriptions.secretion_event)
        assert((await page.textContent('#result')).includes(sample.secretion.replaceAll('_', ' ')))
        await page.click('#sources')
        assert(await page.locator('dialog a[href^="https://"]').count())
        await page.click('#back')
        assert.equal(await page.inputValue('#scrub'), time)
        assert.equal(await page.inputValue('#glucose'), glucose)
      }
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await page.click('#play')
      await page.waitForFunction(
        (t) => Number(document.querySelector('#scrub').value) > t,
        Number(time),
      )
      await page.click('#play')
    }
    assert.deepEqual(errors, [])
    console.log(
      'GLP-1 rehearsal passed offline inspection, evidence, glucose changes and playback.',
    )
  } finally {
    await browser.close()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
