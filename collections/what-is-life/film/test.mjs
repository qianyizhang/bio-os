import assert from 'node:assert/strict'
import { chapters, duration } from './cut.mjs'

// Exercise the shipped movie offline, including the same route in both
// directions. A source chapter can have multiple takes and camera moves.
export async function checkFilm(browser, site) {
  const page = await browser.newPage({ offline: true, reducedMotion: 'reduce', locale: 'en-US' })
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 150))
  })
  page.on('request', (r) => {
    if (!r.url().startsWith(site.href)) errors.push('Remote request ' + r.url())
  })
  const time = () => page.inputValue('#scrub')
  const jump = async (t) =>
    page.locator('#scrub').evaluate((el, t) => {
      el.value = t
      el.dispatchEvent(new Event('input'))
    }, t)
  try {
    const film = new URL('film.html', site)
    await page.goto(new URL('index.html', site).href)
    await page.click('.primary')
    await page.waitForSelector('#copy:not(:empty)')
    assert.equal(page.url(), film.href)
    assert.equal(await time(), '0')
    assert.equal(await page.getAttribute('#steady', 'aria-pressed'), 'true')
    await page.click('#steady')
    const cues = chapters.flatMap((ch) => ch.cues)
    const start = (s) => s.split(':').reduce((a, b) => 60 * a + Number(b), 0)
    for (const [i, [at, , , , en]] of cues.entries()) {
      const end = cues[i + 1] ? start(cues[i + 1][0]) : duration
      await jump((start(at) + end) / 2)
      if (i < cues.length - 1) assert.equal(await page.textContent('#copy'), en)
      else assert(await page.locator('#credit').isVisible())
    }
    await jump(duration)
    assert(await page.locator('#replay').isVisible())
    await page.click('#replay')
    await page.waitForFunction(
      () =>
        +document.getElementById('scrub').value > 0.15 &&
        +document.getElementById('scrub').value < 5,
    )
    await page.click('#play')
    await page.goto(film.href + '#chapter=identity&offset=47.25')
    await page.waitForFunction(() => document.getElementById('scrub').value === '317.25')
    await page.click('#sources')
    assert((await page.locator('#notes a[href^="https://"]').count()) > 0)
    await page.click('#notes button')
    const child = page.frameLocator('#visit iframe')
    await child.locator('#reader').waitFor()
    assert.equal(await child.locator('.passage:target').getAttribute('id'), '03.turnover')
    await page.click('#resume')
    assert.equal(await time(), '317.25')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.click('#language')
    await page.waitForSelector('html[lang="zh-Hans"] #copy:not(:empty)')
    assert.equal(await time(), '317.25')
    assert.match(await page.textContent('#copy'), /[一-鿿]/)
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.click('#deeper')
    await child.locator('#heading:not(:empty)').waitFor()
    assert.equal(await child.locator('#film').getAttribute('data-movie'), 'j04')
    assert.equal(await child.locator('#scrub').inputValue(), '220')
    await page.click('#resume')
    assert.equal(await time(), '317.25')
    await page.goto(film.href + '?lang=en#chapter=__proto__&offset=99')
    await page.click('#notice button')
    await page.locator('#notes button').last().click()
    await page.waitForSelector('#notice', { state: 'hidden' })
    assert.equal(await time(), String(start(chapters.at(-1).cues[0][0])))
    await jump(89.7)
    await page.click('#play')
    await page.waitForFunction(() => +document.getElementById('scrub').value > 90.25)
    assert.equal(await page.textContent('#map span'), chapters[1].title[0])
    assert.deepEqual(errors, [])
    console.log(
      'Central film passed all cue seeks, playback, evidence, essay and journey returns, language and stale links.',
    )
  } finally {
    await page.close()
  }
}
