import assert from 'node:assert/strict'
import { chapters, duration, focus } from './cut.mjs'

// Use the actual standalone player. A blank interval between lines is an
// intentional part of the score, including the chapter cards and credits.
export async function checkFilm(browser, site) {
  const page = await browser.newPage({ offline: true, reducedMotion: 'reduce', locale: 'en-US' })
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 300))
  })
  page.on('request', (r) => {
    if (!r.url().startsWith(site.href)) errors.push('Remote request ' + r.url())
  })
  const time = () => page.inputValue('#scrub')
  const jump = (t) =>
    page.locator('#scrub').evaluate((el, t) => {
      el.value = t
      el.dispatchEvent(new Event('input'))
    }, t)
  const movie = page.frameLocator('#visit iframe')
  const cues = focus.flatMap(([, , lines]) => lines)
  async function journey(t, id, seconds, primary = false) {
    await jump(t)
    if (primary) await page.click('#deeper')
    else {
      await page.click('#sources')
      await page.click('#related')
    }
    await movie.locator('#heading:not(:empty)').waitFor()
    assert.equal(await movie.locator('#film').getAttribute('data-movie'), id)
    assert.equal(await movie.locator('#scrub').inputValue(), String(seconds))
    await page.click('#resume')
    assert.equal(await time(), String(t))
    await page.locator('#visit iframe').waitFor({ state: 'detached' })
  }
  async function verifyCues(column) {
    for (const [i, cue] of cues.entries()) {
      const [a, b] = cue
      await jump((a + b) / 2)
      assert.equal(await page.textContent('#copy'), cue[column], String(a))
      const next = cues[i + 1]?.[0] ?? duration
      if (next - b > 0.85) {
        await jump((b + next) / 2)
        assert.equal(await page.textContent('#copy'), '')
      }
    }
  }
  try {
    const film = new URL('film.html', site)
    await page.goto(new URL('index.html', site).href)
    await page.click('.primary')
    await page.locator('#subject:not(:empty)').waitFor({ state: 'attached' })
    assert.equal(page.url(), film.href)
    assert.equal(await time(), '0')
    assert.equal(await page.getAttribute('#steady', 'aria-pressed'), 'true')
    for (const chapter of chapters) {
      await jump((chapter.card[0] + chapter.card[1]) / 2)
      assert.equal(await page.textContent('#copy'), '')
      assert.equal(await page.textContent('#map span'), chapter.title[0])
    }
    const pausedAt = Number(await time())
    await page.locator('#scrub').press('ArrowRight')
    assert.equal(Number(await time()), pausedAt + 10)
    await page.locator('#scrub').press('ArrowLeft')
    await page.click('#steady')
    await verifyCues(2)
    // Render a visual fingerprint immediately after each synchronous seek
    // before the browser releases the WebGL back buffer. Exercise a return
    // across the alternate fate and a jump across two different sets.
    const fingerprints = await page.evaluate(() => {
      const target = document.createElement('canvas')
      target.width = 56
      target.height = 32
      const canvas = target.getContext('2d')
      const scrub = document.querySelector('#scrub')
      return [259, 295, 320, 343, 415, 449, 259, 295].map((t) => {
        scrub.value = t
        scrub.dispatchEvent(new Event('input'))
        canvas.drawImage(document.querySelector('#world'), 0, 0, 56, 32)
        return Array.from(canvas.getImageData(0, 0, 56, 32).data)
      })
    })
    const diff = (a, b) => a.reduce((sum, n, i) => sum + Math.abs(n - b[i]), 0) / a.length
    assert(diff(fingerprints[0], fingerprints[1]) > 4)
    assert(diff(fingerprints[0], fingerprints[6]) < 0.5)
    assert(diff(fingerprints[1], fingerprints[7]) < 0.5)
    await jump(duration)
    assert(await page.locator('#replay').isVisible())
    await page.click('#replay')
    await page.waitForFunction(
      () =>
        +document.querySelector('#scrub').value > 0.1 &&
        +document.querySelector('#scrub').value < 5,
    )
    await page.click('#play')
    await page.goto(film.href + '#chapter=river&offset=67.25')
    await page.waitForFunction(() => document.querySelector('#scrub').value === '67.25')
    await page.click('#sources')
    assert((await page.locator('#notes a[href^="https://"]').count()) > 0)
    assert.match(await page.textContent('#notes'), /mouse liver/)
    await page.click('#notes button')
    await movie.locator('#reader').waitFor()
    assert.equal(await movie.locator('.passage:target').getAttribute('id'), '03.turnover')
    await page.click('#resume')
    assert.equal(await time(), '67.25')
    await page.setViewportSize({ width: 390, height: 844 })
    await page.selectOption('#speed', { label: '1.25×' })
    await page.click('#language')
    await page.locator('html[lang="zh-Hans"] #copy:not(:empty)').waitFor({ state: 'attached' })
    assert.equal(await time(), '67.25')
    assert.equal(await page.inputValue('#speed'), '1.25×')
    assert.match(await page.textContent('#copy'), /[一-鿿]/)
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await verifyCues(3)
    await page.setViewportSize({ width: 320, height: 568 })
    await jump(duration)
    const again = await page.locator('#replay').boundingBox()
    const bar = await page.locator('.timeline').boundingBox()
    assert(again.y + again.height < bar.y)
    await page.setViewportSize({ width: 390, height: 844 })
    await journey(207, 'atp-synthase', 0, true)
    await journey(289, 'cell-death', 0, true)
    await journey(382, 'j10', 106, true)
    await journey(443, 'oxygenated-earth', 0, true)
    await journey(466, 'cell-identity', 0, true)
    await jump(67.25)
    assert(await page.locator('#deeper').isHidden())
    await journey(67.25, 'j04', 220)
    await journey(175, 'j03', 153)
    await journey(210, 'j03', 261)
    await journey(289, 'j07', 105)
    await journey(315, 'j07', 147)
    await journey(382, 'j10', 56)
    await journey(434, 'j11', 55)
    await journey(489, 'j12', 489)
    await page.goto(film.href + '?lang=en#chapter=daughters&offset=12')
    await page.click('#notice button')
    await page.locator('#notes button').last().click()
    await page.waitForSelector('#notice', { state: 'hidden' })
    assert.equal(await time(), String(chapters.at(-1).start))
    await page.goto(film.href + '?lang=en#chapter=engine&offset=999')
    await page.waitForSelector('#notice')
    assert.equal(await time(), '0')
    await page.click('#notice button')
    await page.locator('#notes button').first().click()
    await jump(chapters[1].start - 0.35)
    await page.click('#play')
    await page.waitForFunction(
      (t) => +document.querySelector('#scrub').value > t,
      chapters[1].start + 0.1,
    )
    assert.equal(await page.textContent('#map span'), chapters[1].title[0])
    await jump(202)
    await page.click('#play')
    await page.click('#deeper')
    await movie.locator('#heading:not(:empty)').waitFor()
    const paused = Number(await time())
    await page.click('#resume')
    await page.waitForFunction((t) => +document.querySelector('#scrub').value > t + 0.13, paused)
    await page.click('#play')
    await page.setViewportSize({ width: 844, height: 390 })
    await jump(299)
    await page.click('#read')
    await movie.locator('#reader').waitFor()
    assert.equal(await movie.locator('.passage:target').getAttribute('id'), '06.release')
    await page.keyboard.press('Escape')
    await page.waitForSelector('#visit', { state: 'hidden' })
    assert.equal(await time(), '299')
    assert.deepEqual(errors, [])
    console.log(
      'Central film passed both caption tracks, quiet holds, visual seek returns, links and resume, language, mobile and stale positions.',
    )
  } finally {
    await page.close()
  }
}
