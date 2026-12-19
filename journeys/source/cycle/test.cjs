const { chromium } = require('playwright')
const { buildSync } = require('esbuild')
const { execFileSync } = require('node:child_process')
const { resolve } = require('node:path')
const { pathToFileURL } = require('node:url')
const assert = require('node:assert/strict')
const layout = require('../shared/layout.cjs')
const { beats, terms, refs } = require('./story.ts')
for (const b of beats) {
  assert.equal(b.cues[0].at, b.start)
  for (const k of b.sources.split(' ')) assert(refs[k], k)
  for (const k of b.vocab.split(' ')) assert(terms[k], k)
  for (const c of b.cues) assert(terms[c.key])
}
const check = buildSync({
  entryPoints: [resolve(__dirname, 'motion.test.js')],
  platform: 'node',
  bundle: true,
  write: false,
})
execFileSync(process.execPath, [], {
  input: check.outputFiles[0].contents,
  stdio: ['pipe', 'inherit', 'inherit'],
})
async function test() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      offline: true,
      reducedMotion: 'no-preference',
    })
    const errors = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('console', (m) => {
      if (m.type() === 'error' || /GL_INVALID|Shader Error/.test(m.text()))
        errors.push(m.text().slice(0, 250))
    })
    p.on('request', (r) => {
      if (!r.url().startsWith('file:')) errors.push(r.url().slice(0, 120))
    })
    p.setDefaultTimeout(6500)
    // A deterministic frame clock for the three accelerated comparisons.
    await p.addInitScript(() => {
      const raf = window.requestAnimationFrame.bind(window)
      let delta = 0
      window.requestAnimationFrame = (fn) => raf((t) => fn(t + delta))
      window.advance = () => (delta += 150)
    })
    const file = pathToFileURL(resolve(__dirname, '../../Cell-division.html')).href
    await p.goto(file)
    const el = (s) => p.locator(s)
    const wait = () =>
      p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))))
    const seek = async (t) => {
      await el('#scrub').evaluate((e, t) => {
        e.value = t
        e.dispatchEvent(new Event('input'))
      }, t)
      await wait()
    }
    const at = async () => Number(await p.inputValue('#scrub'))
    const click = async (s) => {
      await p.click(s)
      await wait()
    }
    await el('#heading:not(:empty)').waitFor()
    assert.equal(await el('#chapters button').count(), beats.length)
    for (const [i, b] of beats.entries()) {
      await click('#chapters button:nth-child(' + (i + 1) + ')')
      assert.equal(await at(), b.start)
      await click('#glossary')
      assert.equal(await el('.def button').count(), b.vocab.split(' ').length)
      await click('#dismiss')
      await click('#sources')
      assert(await el('#notes a[href^="https:"]').count())
      await click('#close')
    }
    await seek(598)
    await click('#glossary')
    await p.getByRole('button', { name: 'All terms' }).click()
    assert.equal(await el('.def button').count(), Object.keys(terms).length)
    await el('#filter').fill('helicase')
    await click('.def button')
    assert.equal(await at(), terms.helicase.time)
    await click('#back')
    assert.equal(await at(), 598)
    for (const [t, a, b] of [
      [72, 46, 46],
      [304, 46, 92],
      [610, 46, 92],
      [612, 92, 92],
      [735, 92, 92],
      [743, 46, 46],
      [785, 46, 46],
    ]) {
      await seek(t)
      assert.deepEqual(await el('#strip strong').allTextContents(), [String(a), String(b)])
    }
    await click('#strip')
    assert.equal(await el('[data-slot]').count(), 46)
    await click('[data-slot="11"]')
    assert.match(await el('#heading').textContent(), /Chromosome 6/)
    await click('#glossary')
    await el('#filter').fill('helicase')
    await click('.def button')
    assert.equal(await at(), terms.helicase.time)
    assert.equal(await el('#heading').textContent(), 'Helicase')
    assert(await el('.tag[data-key="helicase"]').isVisible())
    await click('#back')
    assert.equal(await at(), 580)
    assert.match(await el('#heading').textContent(), /Chromosome 6/)
    await click('#back')
    assert.equal(await at(), 785)
    await p.setViewportSize({ width: 390, height: 844 })
    await click('#strip')
    await click('[data-slot="11"]')
    await click('#glossary')
    await el('#filter').fill('helicase')
    await click('.def button')
    await layout(p, 'nested phone inspection')
    await click('#resume')
    await p.waitForFunction(() => +document.querySelector('#scrub').value > 785)
    await click('#play')
    assert(await el('#back').isHidden())
    await p.setViewportSize({ width: 1440, height: 900 })
    await seek(100)
    await click('#compare')
    await click('[data-trial="unattached"]')
    await click('#play')
    await click('.tag[data-key="kinetochore"]')
    assert.match(await el('#eyebrow').textContent(), /Inspect/)
    await click('#play')
    assert((await at()) >= 100 && (await at()) < 110)
    assert.doesNotMatch(await el('#rate').textContent(), /Comparison/)
    assert(!(await el('#normal').isVisible()))
    await seek(401)
    assert.match(await el('#eyebrow').textContent(), /Prometaphase/)
    await seek(473)
    const clip = { clip: { x: 590, y: 158, width: 670, height: 475 } }
    // A frame callback can precede presentation of the new canvas. Require
    // two identical captures, independently of the image being tested.
    async function still() {
      let prior = await p.screenshot(clip)
      for (let attempt = 0; attempt < 4; attempt++) {
        await wait()
        const current = await p.screenshot(clip)
        if (current.equals(prior)) return current
        prior = current
      }
      assert.fail('Paused frame did not settle at ' + (await at()))
    }
    const a = await still()
    await seek(777)
    await seek(473)
    assert(a.equals(await still()), 'Scrubbing changed the model')
    await click('#layers')
    await p.getByLabel('Isolate the gold chromosome').check()
    await click('#dismiss')
    assert(!a.equals(await still()))
    await click('#layers')
    await p.getByLabel('Isolate the gold chromosome').uncheck()
    await click('#dismiss')
    await el('#world').focus()
    await p.keyboard.press('ArrowRight')
    await wait()
    assert(!a.equals(await still()))
    await click('#reset')
    const before = await el('#ticks').evaluate((e) => e.offsetWidth)
    await click('#increase')
    assert.notEqual(await el('#ticks').evaluate((e) => e.offsetWidth), before)
    await click('#reset')
    for (const [trial, t] of [
      ['damage', 395],
      ['unattached', 650],
      ['unequal', 767],
    ]) {
      await click('#compare')
      await click('[data-trial="' + trial + '"]')
      await p.evaluate(async () => {
        for (let i = 0; i < 260 && document.querySelector('.running'); i++) {
          window.advance()
          await new Promise((r) => requestAnimationFrame(r))
        }
      })
      await wait()
      assert.equal(await at(), t)
      const chapter = () => el('#chapters [aria-current="true"]').textContent()
      if (trial === 'damage') assert.match(await chapter(), /Check/)
      if (trial === 'unattached') assert.match(await chapter(), /Align/)
      if (trial === 'unequal') assert.match(await el('#strip').innerText(), /45 \/ 47/)
      const example = await still()
      await click('#normal')
      assert(!example.equals(await still()), trial)
      if (trial === 'damage') assert.match(await chapter(), /Fold/)
      if (trial === 'unattached') assert.match(await chapter(), /Separate/)
      await click('#back')
      assert.equal(await at(), 473)
    }
    for (const [width, height] of [
      [1440, 900],
      [1280, 800],
      [1024, 640],
      [800, 650],
      [390, 844],
    ]) {
      await p.setViewportSize({ width, height })
      for (const t of [1, 24, 77, 135, 208, 240, 286, 393, 484, 515, 519, 574, 636, 733, 770]) {
        await seek(t)
        await layout(p, [width, t])
        if (t >= 68) {
          const badge = el('#strip small')
          assert(await badge.isVisible(), 'Missing counter scope at ' + width)
          assert.equal(
            await badge.textContent(),
            t >= 743 ? 'Per daughter' : t >= 612 ? 'One cell · two sets' : 'One cell',
          )
        }
        if (t === 240 || t === 515) {
          const [a, b] = await p
            .locator('#leaders g path')
            .evaluateAll((paths) =>
              paths.map((p) => p.getAttribute('d').slice(1).split(/[ L]+/).map(Number)),
            )
          assert.equal(a.length, 4)
          assert.equal(b.length, 4)
          const cross = ([x, y, u, v], p, q) => (u - x) * (q - y) - (v - y) * (p - x)
          const straddles = (a, b) => cross(a, b[0], b[1]) * cross(a, b[2], b[3]) < 0
          assert(!(straddles(a, b) && straddles(b, a)), 'Crossed leaders at ' + t)
        }
      }
      await click('#companion')
      assert(await el('#journeys').evaluate((e) => e.scrollWidth <= e.clientWidth + 1))
      await click('.closeJourney')
    }
    await p.setViewportSize({ width: 1280, height: 800 })
    for (const [id, dest] of [
      ['rbc', 'RBC-lifecycle'],
      ['dna', 'DNA-to-protein'],
    ]) {
      await seek(694)
      await click('#layers')
      await p.getByLabel('Fine structural detail').uncheck()
      await p.getByLabel('Isolate the gold chromosome').check()
      await click('#dismiss')
      await click('#companion')
      await Promise.all([p.waitForURL('**/' + dest + '.html#*'), p.click('[data-to="' + id + '"]')])
      await el('#heading:not(:empty)').waitFor()
      await click('#companion')
      await Promise.all([p.waitForURL('**/Cell-division.html#*'), p.click('[data-to=cycle]')])
      await el('#heading:not(:empty)').waitFor()
      assert.equal(await at(), 694)
      await click('#layers')
      assert(!(await p.getByLabel('Fine structural detail').isChecked()))
      assert(await p.getByLabel('Isolate the gold chromosome').isChecked())
      await click('#dismiss')
    }
    await p.keyboard.press('c')
    await p.keyboard.press('c')
    await wait()
    assert(!(await el('header').isVisible()) && !(await el('#strip').isVisible()))
    await p.keyboard.press('Escape')
    await seek(540)
    await click('#play')
    await p.waitForTimeout(700)
    await click('#play')
    assert((await at()) > 540)
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.goto(file + '?steady')
    await el('#heading:not(:empty)').waitFor()
    assert.equal(await el('#flight').getAttribute('aria-pressed'), 'false')
    assert.equal(await at(), 0)
    for (const t of [95, 150, 211, 475, 510, 651, 760]) await seek(t)
    assert.deepEqual(errors, [])
    console.log(
      'Cell division passed navigation, evidence, labels, layers, inheritance, outcomes, playback and responsive checks.',
    )
  } finally {
    await browser.close()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
