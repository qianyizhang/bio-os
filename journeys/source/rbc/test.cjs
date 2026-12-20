const checkReveal = require('../shared/reveal.test.cjs')
const layout = require('../shared/layout.cjs')
const { gene, blood } = require('../shared/timeline.ts')
const { buildSync } = require('esbuild')
const { execFileSync } = require('node:child_process')
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
const offlineFile = pathToFileURL(resolve(__dirname, '../../RBC-lifecycle.html')).href
async function test() {
  const motion = buildSync({
    entryPoints: [resolve(__dirname, 'motion.test.js')],
    bundle: true,
    platform: 'node',
    loader: { '.txt': 'text', '.glsl': 'text' },
    write: false,
  })
  execFileSync(process.execPath, [], {
    input: motion.outputFiles[0].contents,
    stdio: ['pipe', 'inherit', 'inherit'],
  })
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  const errors = [],
    requests = []
  try {
    await require('../shared/connect.test.cjs')(browser)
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
    const seek = (t) => seekFilm(blood.at(t))
    async function seekFilm(t) {
      await el('#scrub').evaluate((e, v) => {
        e.value = v
        e.dispatchEvent(new Event('input'))
      }, t)
      await afterFrame()
    }
    await p.goto(offlineFile)
    await el('#heading:not(:empty)').waitFor()
    await click('#sources')
    assert.equal(await el('#notes details a[href*="/3V83"]').count(), 1)
    await click('#close')
    const chapters = el('#chapters button')
    assert.equal(await chapters.count(), 11)
    for (let i = 0; i < 11; i++) {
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
    for (const [t, word] of [
      [1, 'red blood cell (RBC)'],
      [13, 'erythropoietin (EPO)'],
      [111, 'deoxyribonucleic acid (DNA)'],
      [119, 'hemoglobin subunit beta (HBB)'],
      [126, 'messenger ribonucleic acid (mRNA)'],
    ]) {
      await seek(t)
      assert((await text('#copy')).includes(word), word)
      await click('#glossary')
      assert((await text('#panel')).toLowerCase().includes(word.toLowerCase()), word)
      await click('#dismiss')
    }
    const clock = () => el('#scrub').inputValue()
    // The body, section and cell are one timeline. Check the landmarks and
    // the return path to an intermediate frame, including a second seek.
    for (const [t, where, term] of [
      [1, 'Kidneys', 'Kidneys'],
      [20, 'Renal vein', 'Signal'],
      [36, 'Upper femur', 'Femur'],
      [44, 'Marrow', 'Marrow'],
      [57, 'Precursor', 'Precursor'],
    ]) {
      await seek(t)
      assert.equal(await text('#place'), where)
      assert.equal(await el('#ticks').isVisible(), t < 46)
      const marker = el('.tag:visible').filter({ hasText: term }).first()
      await marker.click()
      await afterFrame()
      assert(await el('#back').isVisible())
      await click('#back')
      await afterFrame()
      assert.equal(await clock(), String(t))
    }
    await seek(12.34)
    await p.keyboard.press('g')
    await el('#filter').fill('Trabeculae')
    await el('.def button').first().click()
    await afterFrame()
    assert.equal(await text('#heading'), 'Trabeculae')
    assert.equal(await clock(), '44')
    await click('#back')
    await afterFrame()
    assert.equal(await clock(), '12.34')
    await click('#sources')
    await click('#notes > details > summary')
    await click('#notes details details summary')
    assert((await text('#notes')).includes('TotalSegmentator contributors'))
    assert(await el('#notes a[href*="10047263"]').count())
    await click('#close')
    await seek(33)
    await el('#world').focus()
    await p.keyboard.press('ArrowRight')
    await afterFrame()
    assert.equal(await clock(), '33')
    await click('#reset')
    // Replay the same view after a scale change, expanded locator and orbit.
    await seek(50.25)
    const pin = () => el('#pin').evaluate((e) => [+e.getAttribute('cx'), +e.getAttribute('cy')])
    const beforeOrbit = await pin()
    await click('#map')
    assert.equal(await el('.routeOverview svg').count(), 1)
    assert((await text('.routeOverview')).includes('Marrow'))
    await click('#dismiss')
    await el('#world').focus()
    await p.keyboard.press('ArrowLeft')
    await afterFrame()
    assert.deepEqual(await pin(), beforeOrbit)
    await click('#reset')
    for (const edge of [63, 109, 149, 194, 237, 271, 359, 402, 455, 505]) {
      await seek(edge - 0.01)
      const [x, y] = await pin()
      await seek(edge + 0.01)
      const [xx, yy] = await pin()
      assert(Math.hypot(xx - x, yy - y) < 0.25, 'Locator jumped at ' + edge)
    }
    await seek(50.25)
    assert.deepEqual(await pin(), beforeOrbit)
    for (const clip of blood.clips.filter((s) => s.insert)) {
      for (const t of [clip.start, clip.end]) {
        await seekFilm(t - 0.01)
        const [x, y] = await pin()
        await seekFilm(t + 0.01)
        const [xx, yy] = await pin()
        assert(Math.hypot(xx - x, yy - y) < 0.3, 'Locator discontinuity at ' + t)
      }
      await seekFilm(clip.start + clip.seconds / 2)
      assert.match(await text('#tip'), /Layers/)
      assert.match(await el('#chapters button[aria-current=true]').textContent(), /^\d\d/)
      await click('#glossary')
      assert(await el('.def').count())
      await click('#dismiss')
    }
    for (const t of [290, 346, 382, 441, 445, 354]) await checkReveal(p, seekFilm, t)
    await checkReveal(p, seekFilm, 290, 'Interior detail')
    await checkReveal(p, seekFilm, 285, 'Open ahead')
    for (const [filter, title, destination, origin] of [
      ['Aorta', 'Left heart', 'left', 90],
      ['Heart valves', 'Right heart', 'right', 90],
      ['Pulmonary circulation', 'Left heart', 'left', 434],
    ]) {
      await seekFilm(origin)
      await click('#glossary')
      await p.getByText('All terms', { exact: true }).click()
      await el('#filter').fill(filter)
      await el('.def')
        .filter({ hasText: filter })
        .getByRole('button', { name: 'See in ' + title + ' →' })
        .first()
        .click()
      await afterFrame()
      assert.equal(blood.sample(Number(await clock())).id, destination)
      if (filter === 'Pulmonary circulation')
        assert.match(await text('#eyebrow'), /Pulmonary veins/i)
      assert.match(await text('#back'), /Back to film/)
      await click('#back')
      await afterFrame()
      assert.equal(await clock(), String(origin))
    }
    // Both passes through the heart share a fact even when their parent chapters differ.
    for (const t of [290, 434, 290]) {
      await seekFilm(t)
      assert((await text('#rate')).includes('Illustrative transit'))
    }
    await click('#layers')
    await click('.closeUp summary')
    await click('.closeUp button')
    await afterFrame()
    assert.equal(await text('#heading'), 'Heart valves')
    await click('#back')
    await afterFrame()
    assert.equal(await clock(), '290')
    await seek(315)
    await click('#glossary')
    await el('#filter').fill('o2')
    assert((await text('#panel')).includes('O₂'))
    await click('#dismiss')
    await seek(168.31)
    await click('#glossary')
    await p.getByText('All terms', { exact: true }).click()
    assert.equal(await el('.def').count(), await el('.def button').count())
    await el('#filter').fill('HBB')
    await el('.def button').first().click()
    await afterFrame()
    assert((await text('#copy')).includes('β-globin'))
    await click('#back')
    await afterFrame()
    assert.equal(await clock(), String(+blood.at(168.31).toFixed(2)))
    await click('#map')
    await el('#drawer .row').nth(6).click()
    await afterFrame()
    assert.equal(await text('#heading'), 'Pick up oxygen')
    await seek(328)
    assert.equal(await el('.sites .filled').count(), 4)
    await click('#oxygen')
    assert.equal(await text('#sat'), '97.8%')
    await click('[data-p="40"]')
    assert(Math.abs(parseFloat(await text('#sat')) - 75) < 1)
    await click('[data-p="27"]')
    assert(Math.abs(parseFloat(await text('#sat')) - 50) < 2)
    await click('#endLab')
    await seek(430)
    assert.equal(await el('.sites .filled').count(), 3)
    await click('#oxygen')
    assert.equal(await el('#pressure').inputValue(), '40')
    await p.keyboard.press('Escape')
    const openBundles = async (t) => {
      await seekFilm(t)
      await click('#compare')
      await el('#lowOxygen').press('End')
    }
    await checkReveal(p, openBundles, blood.at(377.19))
    assert((await text('#variant')).includes('sickle hemoglobin (HbS)'))
    await el('#lowOxygen').press('Home')
    assert((await text('#variantText')).includes('more oxygen'))
    await click('#glossary')
    await p.getByText('All terms', { exact: true }).click()
    await el('#filter').fill('Trabeculae')
    await el('.def button').first().click()
    assert.equal(await text('#heading'), 'Trabeculae')
    await click('#back')
    assert(await el('#variant').isVisible())
    assert.equal(await el('#lowOxygen').inputValue(), '0')
    await click('#leaveVariant')
    await afterFrame()
    assert.equal(await clock(), String(+blood.at(377.19).toFixed(2)))
    await seek(243)
    const width = () => el('#ticks').evaluate((e) => e.getBoundingClientRect().width)
    const before = await width()
    await click('#increase')
    await afterFrame()
    assert(before > 0 && before !== (await width()))
    await click('#scale')
    assert.equal(await el('#sizes a').count(), 4)
    await click('#close')
    await click('#layers')
    await p.getByLabel('Body locator').uncheck()
    await click('#dismiss')
    await click('#labels')
    await el('#speed').selectOption({ index: 3 })
    async function cross(file, t) {
      await click('#companion')
      await Promise.all([
        p.waitForURL((url) => url.pathname.endsWith(file + '.html')),
        click('[data-to="' + (file.startsWith('DNA') ? 'dna' : 'rbc') + '"]'),
      ])
      await afterFrame()
      assert.equal(await clock(), String(+(file.startsWith('DNA') ? gene : blood).at(t).toFixed(2)))
      assert(!(await el('.running').count()))
    }
    await cross('DNA-to-protein', 7)
    await cross('RBC-lifecycle', 243)
    assert(!(await el('#map').isVisible()))
    assert.equal(await el('#labels').getAttribute('aria-pressed'), 'false')
    assert.equal(await el('#speed').inputValue(), '1.5×')
    await seek(256)
    await cross('DNA-to-protein', 7)
    await cross('RBC-lifecycle', 256)
    await seek(332.76)
    await cross('DNA-to-protein', 280)
    await cross('RBC-lifecycle', 332.76)
    await p.goto(pathToFileURL(resolve(__dirname, '../../DNA-to-protein.html')).href)
    await seekFilm(gene.at(255.34))
    await cross('RBC-lifecycle', 328)
    await cross('DNA-to-protein', 255.34)
    await p.goto(offlineFile)
    await seek(378)
    await p.keyboard.press('c')
    await p.keyboard.press('c')
    for (let selector of ['header', '#life', '#map', '#actions', '#strip', '#story'])
      assert(!(await el(selector).isVisible()), selector)
    await p.keyboard.press('Space')
    await p.waitForTimeout(400)
    await p.keyboard.press('Space')
    assert(+(await clock()) > 378)
    await p.keyboard.press('Escape')
    await p.setViewportSize({ width: 390, height: 844 })
    for (let i of [0, 2, 6, 7, 9, 10]) {
      await chapters.nth(i).click()
      await afterFrame()
      assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
      await click('#glossary')
      await click('#dismiss')
      if (i === 6) {
        await click('#oxygen')
        await click('#endLab')
      }
      if (i === 7) {
        await click('#compare')
        await afterFrame()
        await layout(p, 'sickle comparison')
        await click('#leaveVariant')
      }
    }
    for (const t of [1, 45, 85, 120, 137, 175, 242, 286, 315, 375, 420, 476, 529, 534]) {
      await seek(t)
      await layout(p, t)
    }
    await p.setViewportSize({ width: 320, height: 800 })
    for (const i of [2, 6, 7]) {
      await chapters.nth(i).click()
      await afterFrame()
      await layout(p, 'narrow chapter ' + i)
    }
    await p.emulateMedia({ reducedMotion: 'reduce' })
    await p.reload()
    await afterFrame()
    assert.equal(await el('#flight').getAttribute('aria-pressed'), 'false')
    assert.equal(await clock(), '0')
    await seek(552.92)
    await click('#play')
    await p.waitForTimeout(650)
    assert.equal(await clock(), String(blood.length))
    await click('#play')
    await p.waitForTimeout(300)
    assert(+(await clock()) < 2)
    assert.deepEqual(errors, [])
    assert.deepEqual(requests, [])
    console.log(
      'Passed red cell chapters, glossary, curve, comparison, scale, two-way file links, mobile layout and playback offline.',
    )
  } finally {
    await browser.close()
  }
}
test().catch((e) => {
  console.error(e)
  process.exitCode = 1
})
