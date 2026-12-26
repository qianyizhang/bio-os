// Test the same controls the viewer uses. Model outputs and art direction
// have separate checks; a screenshot difference alone cannot validate a claim.
const { chromium } = require('playwright')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
const assert = require('node:assert/strict')
const layout = require('../shared/layout.cjs')
const { films, destinations } = require('../shared/films.ts')

async function check(story, extra, edition) {
  const { id, beats, terms, duration } = story
  const film = edition ?? films[id]
  const url = edition?.url ?? pathToFileURL(resolve(__dirname, '../../' + film.name + '.html')).href
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const faults = []
  try {
    const p = await browser.newPage({
      offline: true,
      viewport: { width: 1280, height: 800 },
      reducedMotion: 'no-preference',
    })
    p.setDefaultTimeout(8000)
    p.on('pageerror', (error) => faults.push(error.message))
    p.on('console', (m) => {
      if (m.type() === 'error' || /GL_INVALID|Shader Error/.test(m.text()))
        faults.push(m.text().slice(0, 240))
    })
    p.on('request', (r) => {
      if (!r.url().startsWith('file:')) faults.push(r.url().slice(0, 120))
    })
    const wait = () =>
      p.evaluate(
        () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
      )
    const click = async (s) => {
      await p.locator(s).first().click()
      await wait()
    }
    const time = async () => Number(await p.inputValue('#scrub'))
    const seek = async (t) => {
      await p.locator('#scrub').evaluate((el, t) => {
        el.value = t
        el.dispatchEvent(new Event('input'))
      }, t)
      await wait()
    }
    const still = () => p.locator('#world').screenshot({ animations: 'disabled' })
    await p.goto(url + (edition ? '#chapter=' + beats[0].key : '#journey=1&at=0'))
    await p.waitForSelector('#heading:not(:empty)')
    assert.equal(await p.locator('#chapters button').count(), beats.length)
    assert.equal(await p.locator('#scrub').getAttribute('max'), String(duration))
    for (const b of beats) {
      await click('#chapters button:nth-child(' + (b.index + 1) + ')')
      assert.equal(await time(), b.start)
      await click('#sources')
      assert(await p.locator('#notes a[href^="https://"]').count())
      const internal = await p
        .locator('#notes a:not([href^="https://"])')
        .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
      if (edition) {
        assert(internal.length)
        const reading = internal.filter((href) => href.startsWith('essay.html?') && href.includes('#'))
        assert(reading.length)
        assert.deepEqual(internal.filter((href) => !reading.includes(href)).sort(), edition.related ?? [])
        edition.checkNotes?.(b, reading)
      } else assert.deepEqual(internal, [])
      await click('#close')
      await click('#glossary')
      assert.equal(await p.locator('.def button').count(), b.vocab.split(' ').length)
      await click('#dismiss')
    }
    for (const [width, height] of [
      [1280, 800],
      [800, 650],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height })
      for (const b of beats) {
        const list = width === 1280 ? b.cues : [b.cues[0], b.cues.at(-1)]
        for (const c of list) {
          // A subject can cross the edge as the camera moves, even with a
          // perfect midpoint. The optical dissolve hides labels intentionally.
          const cut = c.end === b.seconds || b.takes?.some((t) => t.at === c.end)
          const span = c.end - c.at - (cut ? b.dissolve : 0)
          const samples = [(c.at + c.end) / 2]
          if (width === 1280 && span > 0) {
            samples.unshift(c.at + span / 6)
            samples.push(c.at + (span * 5) / 6)
          }
          const tag = c.focus.split(' ')[0]
          for (const offset of samples) {
            const t = b.start + offset
            await seek(t)
            assert.equal(await p.textContent('#heading'), c.title)
            if (b.takes?.some((take) => take.scale)) {
              const take = b.takes.findLast((take) => take.at <= offset)
              assert.equal(await p.textContent('#dimension'), take?.scale ?? b.scale)
            }
            await layout(p, [width, t])
            assert(
              await p.locator('.tag:visible[data-key="' + tag + '"]').isVisible(),
              width + ' missing ' + tag + ' at ' + t,
            )
          }
        }
        if (!b.compare) continue
        const start = await time()
        await click('#rate')
        const group = p.locator('#choices button')
        assert.equal(await group.count(), b.compare.options.length)
        const original = await still()
        for (let i = 1; i < b.compare.options.length; i++) {
          await group.nth(i).click()
          await wait()
          assert.equal(await time(), b.start + b.compare.at)
          assert.notEqual(await p.textContent('#copy'), '')
          assert(!(await still()).equals(original), 'Unchanged comparison ' + b.short + ' ' + i)
        }
        await click('#back')
        assert.equal(await time(), start)
        assert(await p.locator('#trial').isHidden())
      }
      await seek(film.review)
      await click('.tag:visible')
      assert(await p.locator('#back').isVisible())
      await click('#glossary')
      await p.getByRole('button', { name: 'All terms', exact: true }).click()
      assert.equal(await p.locator('.def button').count(), Object.keys(terms).length)
      await click('.def button')
      await click('#back')
      assert.equal(await p.locator('#film').getAttribute('data-activity'), 'inspect')
      await click('#back')
      assert.equal(await time(), film.review)
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    }
    await p.setViewportSize({ width: 1280, height: 800 })
    await seek(film.review)
    await click('#layers')
    assert(await p.locator('.closeUp').count())
    await click('#dismiss')
    await click('#map')
    await click('.row')
    assert.equal(await time(), 0)
    await seek(film.review)
    await p.mouse.move(1, 1)
    await wait()
    const initial = await still()
    await p.locator('#world').focus()
    await p.keyboard.press('ArrowRight')
    await wait()
    assert(!(await still()).equals(initial), 'Orbit did not change view')
    await click('#reset')
    await seek(duration - 0.5)
    await seek(film.review)
    await p.mouse.move(1, 1)
    await wait()
    assert((await still()).equals(initial), 'A backward seek changed the pose')
    if (extra) await extra({ p, seek, click, time, wait, still })
    for (const route of edition ? [] : destinations(id)) {
      await seek(film.review)
      await click('#companion')
      await click('[data-to="' + route.id + '"]')
      await p.waitForURL('**/' + route.file + '#*')
      await p.waitForSelector('#heading:not(:empty)')
      assert(Math.abs((await time()) - route.at(film.review)) < 0.02)
      await click('#companion')
      await click('[data-to="' + id + '"]')
      await p.waitForURL('**/' + film.name + '.html#*')
      await p.waitForSelector('#heading:not(:empty)')
      assert.equal(await time(), film.review)
    }
    await p.keyboard.press('c')
    await p.keyboard.press('c')
    assert(await p.locator('#story').isHidden())
    await p.keyboard.press('Escape')
    await click('#play')
    await p.waitForFunction((t) => +document.querySelector('#scrub').value > t, film.review)
    await click('#play')
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.goto(url + '?steady')
    await p.waitForSelector('#heading:not(:empty)')
    assert.equal(await time(), 0)
    assert.equal(await p.locator('#flight').getAttribute('aria-pressed'), 'false')
    for (const b of beats) await seek(b.start + b.seconds * 0.51)
    assert.deepEqual(faults, [])
    console.log(
      film.label +
        ' passed offline playback, inspection, scenarios, evidence, reversible seeks, responsive layout and destinations.',
    )
  } finally {
    await browser.close()
  }
}
module.exports = (story, extra) =>
  check(story, extra).catch((e) => {
    console.error(e)
    process.exitCode = 1
  })

module.exports.check = check
