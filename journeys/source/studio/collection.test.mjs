import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { releases } from '../shared/films.ts'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const page = await browser.newPage({ offline: true })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (r) => {
    if (!r.url().startsWith('file:')) errors.push(r.url())
  })
  page.setDefaultTimeout(12000)
  await page.goto(new URL('../../index.html', import.meta.url).href)
  const jumps = []
  for (const [id, width] of [
    ['metabolism', 1280],
    ['red-cell', 390],
  ]) {
    await page.setViewportSize({ width, height: 844 })
    const tab = page.locator('nav a[href="#' + id + '"]')
    await tab.click()
    await page.locator('#' + id + ':visible').waitFor()
    const cards = page.locator('article:visible')
    const names = await cards.evaluateAll((items) => items.map((el) => el.dataset.film))
    const group = releases.filter(
      (f) => f.series === (id === 'metabolism' ? 'Metabolism' : 'The red cell'),
    )
    assert.deepEqual(
      names,
      group.map((f) => f.id),
    )
    assert(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          Array.from(document.images).every((m) => m.naturalWidth),
      ),
    )
    await page.locator('button.clip:visible').click()
    await page.waitForFunction(() => document.querySelector('video').currentTime > 0)
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => !document.querySelector('video').hasAttribute('src'))
    jumps.push(...(await cards.locator('.moment').evaluateAll((links) => links.map((a) => a.href))))
  }
  for (const target of jumps) {
    const vars = new URLSearchParams(new URL(target).hash.slice(1))
    await page.goto(target)
    await page.waitForSelector('#heading:not(:empty)')
    const at = Number(vars.get('at'))
    assert(Math.abs(Number(await page.locator('#scrub').inputValue()) - at) < 0.02, target)
    if (vars.has('compare')) {
      await page.locator('#choices button').last().click()
      await page.locator('#choices button:last-child[aria-pressed="true"]').waitFor()
      await page.locator('#back').click()
      await page.locator('#trial').waitFor({ state: 'hidden' })
      assert.equal(Number(await page.locator('#scrub').inputValue()), at)
    }
    await page.locator('#companion').click()
    assert.equal(await page.locator('.journeyRow a').count(), releases.length - 1)
  }
  assert.deepEqual(errors, [])
  console.log('Checked both series, local previews, moment links, comparisons and the film directory.')
} finally {
  await browser.close()
}
