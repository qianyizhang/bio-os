import assert from 'node:assert/strict'
import { check } from '../../../journeys/source/metabolism/check.cjs'
import { questions } from '../source/questions.mjs'
import { compileQuestion } from './compile.mjs'

export async function checkQuestions(site, only) {
  const failures = []
  for (const q of questions) {
    if (only && only !== q.slug) continue
    const { story, editorial } = await compileQuestion(q)
    for (const b of story.beats)
      for (const c of b.cues) {
        assert.doesNotMatch(c.text + c.title, /[一-鿿]/, q.slug + ' mixed captions')
      }
    const review = story.beats.find((b) => b.compare)
    try {
      const track = story.beats.find((b) => b.key === 'restore')
      const checkCarrier =
        track &&
        (async ({ p, seek }) => {
          // The add-back occurs in the right-hand sample throughout the cue.
          const { at, end } = track.cues.find((c) => c.focus === 'cyt')
          for (const t of [at + 1, end - 1]) {
            await seek(track.start + t)
            assert(await p.locator('.tag[data-key="cyt"]:visible').isVisible())
            const x = await p
              .locator('#leaders g:first-child circle')
              .evaluate((c) => Number(c.getAttribute('cx')) / c.ownerSVGElement.clientWidth)
            assert(x > 0.65, 'Carrier label left the sample receiving the protein')
          }
        })
      await check(story, checkCarrier, {
        url: new URL(story.id + '.html', site).href,
        label: story.title,
        related: [q.related + '.html', editorial.extra?.href, editorial.counterpart]
          .filter(Boolean)
          .sort(),
        review: review.start + review.compare.at,
        checkNotes(beat, hrefs) {
          const [url] = hrefs.map((h) => new URL(h, site))
          assert.equal(url.searchParams.get('back'), story.id + '.html#chapter=' + beat.key)
          assert.equal(url.hash, '#' + editorial.chapters[beat.index].refs[0])
        },
      })
    } catch (e) {
      console.error(q.slug, e)
      failures.push(q.slug)
    }
  }
  assert.deepEqual(failures, [])
}

// An invitation in the essay must leave the original paragraph in place,
// even across a language change and a nested visit to another question.
export async function checkReturns(browser, site) {
  const p = await browser.newPage({
    offline: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.setDefaultTimeout(12000)
  try {
    await p.goto(new URL('essay.html?lang=en#06.release', site).href)
    const a = p.locator('[id="06.release"] .invitation')
    await a.focus()
    const origin = await p.evaluate(() => scrollY)
    await a.press('Enter')
    const q = p.frameLocator('.detour iframe')
    await q.locator('#heading:not(:empty)').waitFor()
    assert.equal(await q.locator('#film').getAttribute('data-movie'), 'cell-death')
    await q.locator('#chapters button').last().click()
    await q.locator('#rate').click()
    await q.locator('#choices button').last().click()
    await q.locator('#language').click()
    await q.locator('html[lang="zh-Hans"] #choices button:last-child[aria-pressed=true]').waitFor()
    assert.match(await q.locator('#copy').textContent(), /[一-鿿]/)
    await q.locator('#back').click()
    await q.locator('#sources').click()
    await q.locator('#notes a[href*="biological-clock.html"]').click()
    await q.frameLocator('.detour iframe').locator('#heading:not(:empty)').waitFor()
    await q.locator('.detour button').click()
    await q.locator('#close').click()
    await q.locator('#companion').click()
    await q.locator('#return:visible').click()
    await q.locator('#heading:not(:empty)').waitFor()
    assert.equal(await q.locator('#scrub').inputValue(), '159')
    await p.click('.detour button')
    assert.equal(new URL(p.url()).hash, '#06.release')
    assert.equal(await p.locator('html').getAttribute('lang'), 'en')
    assert(Math.abs((await p.evaluate(() => scrollY)) - origin) <= 1)
    assert.deepEqual(errors, [])
  } finally {
    await p.close()
  }
}
