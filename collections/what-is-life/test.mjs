import { checkQuestions, checkReturns } from './explore/test.mjs'
import { questions } from './source/questions.mjs'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { releases, catalogue, siteFiles } from './source/releases.mjs'
import { clips, previewLength } from './source/preview.mjs'
import { readPlan } from './source/plan.mjs'
import { passages, paragraphIds } from './source/passages.mjs'
import { checkFilm } from './film/test.mjs'
import { check } from '../../journeys/source/metabolism/check.cjs'

const require = createRequire(new URL('../../journeys/source/package.json', import.meta.url))
const { chromium } = require('playwright')
const local = process.argv.includes('--local')
const only = process.argv.slice(2).find((a) => !a.startsWith('--'))
const directory = process.argv.find((a) => a.startsWith('--site='))?.slice(7)
const site = directory
  ? pathToFileURL(resolve(directory) + '/')
  : new URL(local ? '../../personal/what-is-life/site/' : './site/', import.meta.url)
const html = (name) => new URL(name + '.html', site)
const markup = readFileSync(new URL('./plan.md', import.meta.url), 'utf8')
assert.throws(() => readPlan(markup.replace('03.river', '03.missing')), /Unknown passage/)
assert.throws(() => readPlan(markup.replace('| numbers |', '| motion |')), /repeated key/)
const question = questions.find((q) => q.slug === only)
assert(!only || question || Object.hasOwn(releases, only), 'Select a released film')
if (!process.argv.includes('--pages') && (!only || question)) await checkQuestions(site, only)
for (const { id, folder, chapters } of catalogue) {
  if (process.argv.includes('--pages') || (only && id !== only)) continue
  const { story } = await import('./' + folder + '/story.ts')
  const review = story.beats.find((b) => b.compare) ?? story.beats[0]
  const when = review.start + (review.compare?.at ?? 4)
  await check(story, null, {
    url: html(story.id).href,
    review: when,
    label: story.title,
    checkNotes(beat, hrefs) {
      const { refs, key } = chapters[beat.index]
      assert.deepEqual(
        hrefs.map((href) => {
          const link = new URL(href, site)
          assert.equal(link.searchParams.get('back'), story.id + '.html#chapter=' + key)
          return link.hash.slice(1)
        }),
        refs,
      )
    },
  })
}
if (!process.argv.includes('--pages')) console.log('Directed film suite passed')
// Treat both editions as opaque static folders. Observe all requests while
// offline. Check every editorial address, then follow an actual round trip.
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  if (!only) {
    await checkFilm(browser, site)
    await checkReturns(browser, site)
  }
  const p = await browser.newPage({
    offline: true,
    locale: 'en-US',
    viewport: { width: 1270, height: 800 },
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(10000)
  const errors = []
  assert.deepEqual(
    readdirSync(site)
      .filter((s) => !s.startsWith('.'))
      .sort(),
    siteFiles.toSorted(),
  )
  p.on('request', (r) => {
    if (!r.url().startsWith(site.href)) errors.push('Remote resource ' + r.url())
  })
  p.on('requestfailed', (r) => {
    // Seeking to another GOP or leaving the page cancels the old range read.
    if (
      r.url() === new URL('preview.mp4', site).href &&
      r.failure()?.errorText === 'net::ERR_ABORTED'
    )
      return
    errors.push(r.url())
  })
  p.on('pageerror', (e) => errors.push(e.message))
  const reader = html('essay')
  await p.goto(reader.href)
  assert.equal(await p.locator('a[href^="https://mp.weixin.qq.com/"]').count(), 1)
  assert(await p.locator('.copyright').isVisible())
  assert.match(await p.textContent('.copyright'), /remove it at the request of the author/)
  const contents = await p.locator('.text p').allTextContents()
  const original = readFileSync(new URL('./source/article.md', import.meta.url), 'utf8')
    .split(/\r?\n---\r?\n/)[1]
    .trim()
    .split(/\r?\n\r?\n/)
    .filter((block) => !block.startsWith('## ') && !block.startsWith('> '))
  assert.deepEqual(contents, original)
  assert.deepEqual(
    await p.locator('.text p[lang="zh-Hans"]').evaluateAll((ps) => ps.map((p) => p.id)),
    paragraphIds.map((id) => 'p' + id),
  )
  const index = await p.locator('.passage').evaluateAll((divs) => divs.map((d) => d.id))
  assert.deepEqual(
    index,
    passages.map((p) => p.id),
  )
  // A tall list of related chapters must not stretch the target accent below the text.
  await p.setViewportSize({ width: 1440, height: 850 })
  assert(
    await p.locator('.passage .text').evaluateAll((blocks) =>
      blocks.every((block) => {
        const last = block.lastElementChild
        return (
          block.getBoundingClientRect().bottom <=
          last.getBoundingClientRect().bottom + parseFloat(getComputedStyle(last).marginBottom) + 1
        )
      }),
    ),
  )
  await p.setViewportSize({ width: 1270, height: 800 })
  assert.equal(await p.locator('.invitation').count(), 11)
  assert.equal(await p.locator('.jump:visible').count(), 0)
  const extensions = catalogue.flatMap((j) => j.chapters.filter((ch) => ch.extra))
  assert.equal(await p.locator('.jump em').count(), extensions.flatMap((ch) => ch.refs).length)
  const links = await p
    .locator('.jump')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  const expected = []
  for (const j of catalogue)
    for (const c of j.chapters)
      for (const ref of c.refs) expected.push(j.stem + '.html#chapter=' + c.key + '&read=' + ref)
  assert.deepEqual(links.sort(), expected.sort())
  await p.goto(html('index').href)
  assert(
    await p.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0)),
  )
  assert.deepEqual(
    await p.locator('.journey').evaluateAll((rows) => rows.map((r) => r.id)),
    catalogue.map((j) => j.stem),
  )
  assert.deepEqual(
    await p.locator('.chapters a').evaluateAll((as) => as.map((a) => a.getAttribute('href'))),
    catalogue.flatMap((j) => j.chapters.map((c) => j.stem + '.html#chapter=' + c.key)),
  )
  assert.equal(await p.locator('.primary').getAttribute('href'), 'film.html')
  assert.deepEqual(
    await p
      .locator('#questions .start')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href'))),
    questions.map((q) => q.slug + '.html'),
  )
  assert.deepEqual(
    await p
      .locator('#questions details a')
      .evaluateAll((links) => links.map((a) => a.getAttribute('href'))),
    questions.flatMap((q) => q.chapters.map(([key]) => q.slug + '.html#chapter=' + key)),
  )
  assert.equal(await p.locator('.chapters em').count(), extensions.length)
  assert.equal(
    await p.locator('.buttons a[href="essay.html"]').textContent(),
    'Read the essay in Chinese ↗',
  )
  for (const href of await p
    .locator('a[href^="essay.html#"]')
    .evaluateAll((as) => as.map((a) => a.hash.slice(1))))
    assert(index.includes(href))
  // Follow the preview on the same offline origin. Seek every cut with
  // the visible slider and verify that the scene link uses its own clock.
  const video = p.locator('#preview video')
  await p.click('#watch')
  await p.waitForFunction(() => document.querySelector('video').currentTime > 0.13)
  await p.click('#pause')
  assert.equal(await video.evaluate((v) => v.duration), previewLength)
  assert.equal(await video.evaluate((v) => v.videoWidth), 1280)
  for (const cut of clips) {
    const at = (cut.start + cut.end) / 2
    await p.locator('#transport input').evaluate((el, t) => {
      el.value = t
      el.dispatchEvent(new Event('input'))
    }, at)
    await p.waitForFunction((t) => {
      const v = document.querySelector('video')
      return !v.seeking && !v.error && v.readyState >= 2 && Math.abs(v.currentTime - t) < 0.04
    }, at)
    assert.equal(
      await p.getAttribute('#enter', 'href'),
      cut.stem + '.html#chapter=' + cut.chapter + '&offset=' + ((cut.from + cut.to) / 2).toFixed(2),
    )
    assert.equal(await p.textContent('#current-film'), cut.id + ' · ' + cut.title)
  }
  await p.click('#expand')
  await p.waitForSelector('#preview.fit')
  assert(
    await p.evaluate(() => {
      const r = document.querySelector('#screen').getBoundingClientRect()
      return Math.abs(r.width - innerWidth) < 2 && Math.abs(r.height - innerHeight) < 2
    }),
  )
  await p.click('#expand')
  await p.waitForFunction(
    () => !document.fullscreenElement && !document.querySelector('#preview.fit'),
  )
  await p.keyboard.press('Escape')
  await p.waitForSelector('#preview', { state: 'hidden' })
  await p.setViewportSize({ width: 390, height: 844 })
  await p.click('#watch')
  await p.click('#preview summary')
  const middle = clips.find((c) => c.stem === 'j04')
  await p.click('#preview [data-start="' + middle.start + '"]')
  await p.waitForFunction((t) => {
    const v = document.querySelector('video')
    return v.currentTime > t && v.currentTime < t + 2 && !v.seeking
  }, middle.start)
  await p.click('#pause')
  assert(await p.locator('#media-error').isHidden())
  assert(
    await p.evaluate(
      () =>
        document.querySelector('#preview').scrollWidth <=
        document.querySelector('#preview').clientWidth + 1,
    ),
  )
  const paused = await video.evaluate((v) => ({ sec: v.currentTime, paused: v.paused }))
  assert(paused.paused)
  const jumpOffset =
    middle.from +
    ((middle.to - middle.from) * (paused.sec - middle.start)) / (middle.end - middle.start)
  const entry = await p.getAttribute('#enter', 'href')
  assert.equal(
    entry,
    middle.stem + '.html#chapter=' + middle.chapter + '&offset=' + jumpOffset.toFixed(2),
  )
  await p.click('#enter')
  await p.waitForSelector('#heading:not(:empty)')
  assert.equal(p.url(), new URL(entry, site).href)
  assert(await p.locator('#stale').isHidden())
  const active = question ? '04' : (only ?? '04')
  const path = catalogue.find((j) => j.id === active)
  const { story } = await import('./' + releases[active] + '/story.ts')
  const chapter = path.chapters.find((c) => c.refs.length > 1) ?? path.chapters[0]
  const beat = story.beats.find((b) => b.key === chapter.key)
  const ref = chapter.refs.at(-1)
  for (const [width, height] of [
    [1270, 800],
    [390, 844],
  ]) {
    await p.setViewportSize({ width, height })
    await p.goto(reader.href + '#' + ref)
    const a = p.locator(
      '[id="' + ref + '"] a[href^="' + path.stem + '.html#chapter=' + chapter.key + '&"]',
    )
    await p.check('#legacy-links')
    await a.focus()
    await a.press('Enter')
    await p.waitForSelector('#heading:not(:empty)')
    assert.equal(await p.inputValue('#scrub'), String(beat.start))
    assert.equal(await p.getAttribute('#flight', 'aria-pressed'), 'false')
    await p.click('#sources')
    const related = await p.locator('.passage-links a').allTextContents()
    assert.equal(related.length, chapter.refs.length)
    assert.equal(new Set(related).size, related.length)
    assert(related.every((label) => label.trim().length > 0 && !label.includes('undefined')))
    await p.click('#close')
    await p.locator('#scrub').evaluate((s, v) => {
      s.value = v
      s.dispatchEvent(new Event('input'))
    }, beat.start + 2.15)
    await p.click('#companion')
    await p.waitForSelector('#return:visible')
    assert.equal(new URL(p.url()).hash, '#' + ref)
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await p.click('#return')
    await p.waitForSelector('#heading:not(:empty)')
    assert.equal(await p.inputValue('#scrub'), String(beat.start + 2.15))
    assert.equal(new URLSearchParams(new URL(p.url()).hash.slice(1)).get('read'), ref)
    await p.click('#companion')
    await p.waitForSelector('#return:visible')
    assert.equal(new URL(p.url()).hash, '#' + ref)
    await p.click('#return')
    await p.waitForSelector('#heading:not(:empty)')
    await p.click('.brand')
    await p.waitForSelector('#' + path.stem)
    assert.equal(new URL(p.url()).hash, '#' + path.stem)
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await p.goto(reader.href + '?back=https%3A%2F%2Fexample.com&offset=100')
  assert(await p.locator('#return').isHidden())
  const back = path.stem + '.html#chapter=' + chapter.key
  await p.goto(reader.href + '?back=' + encodeURIComponent(back) + '&offset=1#missing')
  assert(await p.locator('#return').isHidden())
  await p.goto(html(path.stem).href + '#chapter=__proto__&offset=100000')
  await p.waitForSelector('#stale:visible')
  await p.click('#stale a')
  await p.waitForSelector('#' + path.stem)
  await p.goto(html(path.stem).href + '#chapter=' + chapter.key + '&offset=100000')
  await p.waitForSelector('#heading:not(:empty)')
  assert.equal(await p.inputValue('#scrub'), String(beat.start))
  assert(await p.locator('#onward').isHidden())
  await p.locator('#scrub').evaluate((s) => {
    s.value = s.max
    s.dispatchEvent(new Event('input'))
  })
  await p.waitForSelector('#onward:visible')
  await p.click('#companion')
  await p.click('#return')
  await p.waitForSelector('#heading:not(:empty)')
  assert.equal(await p.inputValue('#scrub'), String(story.duration))
  const next = catalogue[catalogue.indexOf(path) + 1]
  await p.click('#onward')
  await p.waitForURL(next ? html(next.stem).href : reader.href + '#10.ai')
  await p.waitForSelector(next ? '#heading:not(:empty)' : '#reader')
  // These two long comparisons exercised the tightest phone layouts.
  for (const [width, height, film, chapter] of [
    [320, 568, 'j07', 'aging'],
    [568, 320, 'j10', 'labor'],
  ]) {
    await p.setViewportSize({ width, height })
    await p.goto(html(film).href + '#chapter=' + chapter + '&compare=1')
    await p.waitForSelector('#trial:visible')
    const issue = await p.evaluate(() => {
      const controls = ['#story', '#trial', '#facts', '#chapters', '#controls'].map((s) =>
        document.querySelector(s),
      )
      for (const [i, el] of controls.entries()) {
        const r = el.getBoundingClientRect()
        if (
          r.bottom > innerHeight + 1 ||
          r.right > innerWidth + 1 ||
          el.scrollWidth > el.clientWidth + 2
        )
          return el.id
        for (const other of controls.slice(i + 1)) {
          const s = other.getBoundingClientRect()
          if (
            Math.min(r.bottom, s.bottom) > Math.max(r.top, s.top) + 2 &&
            Math.min(r.right, s.right) > Math.max(r.left, s.left) + 2
          )
            return el.id + ' overlaps ' + other.id
        }
      }
      return ''
    })
    assert.equal(issue, '', film + ' at ' + width)
  }
  // Exercise real offline navigation, including file: origins with separate storage.
  await p.setViewportSize({ width: 390, height: 844 })
  await p.goto(html('index').href)
  await p.click('#language')
  await p.waitForSelector('html[lang="zh-Hans"]')
  assert.equal(await p.textContent('.lead h1'), '生命是什么？')
  await p.click('#watch')
  await p.waitForSelector('#current-film:not(:empty)')
  assert.match(await p.textContent('#current-film'), /序章/)
  assert.match(await p.getAttribute('#enter', 'href'), /lang=zh#chapter=/)
  await p.keyboard.press('Escape')
  await p.click('.buttons a[href^="essay.html"]')
  await p.waitForSelector('#reader')
  assert.deepEqual(await p.locator('.text p').allTextContents(), contents)
  assert.match(await p.textContent('.copyright'), /版权.*撤下原文/)
  await p.check('#legacy-links')
  await p.click('a.jump[href^="j04.html?lang=zh#chapter=genome"]')
  await p.waitForSelector('#heading:not(:empty)')
  assert.match(await p.textContent('#copy'), /[一-鿿]/)
  await p.locator('#scrub').evaluate((el) => {
    el.value = '11.35'
    el.dispatchEvent(new Event('input'))
  })
  await p.click('#sources')
  assert.match(await p.textContent('#notes h2'), /来源/)
  assert.match(await p.getAttribute('.passage-links a', 'href'), /lang=zh#/)
  await p.click('#close')
  await p.click('#companion')
  await p.waitForSelector('#return:visible')
  await p
    .locator('.passage')
    .nth(18)
    .evaluate((a) => a.scrollIntoView())
  await p.click('#language')
  await p.waitForSelector('html[lang=en] #return:visible')
  await p.click('#language')
  await p.waitForSelector('html[lang="zh-Hans"] #return:visible')
  await p.click('#return')
  await p.waitForSelector('#heading:not(:empty)')
  assert.equal(await p.inputValue('#scrub'), '11.35')
  await p.click('#language')
  await p.waitForSelector('html[lang=en] #heading:not(:empty)')
  assert.equal(await p.inputValue('#scrub'), '11.35')
  assert.match(await p.textContent('#heading'), /nucleus/)
  await p.goto(html('j07').href + '?lang=en#chapter=aging&compare=1')
  await p.click('#choices button:nth-child(2)')
  const at = await p.inputValue('#scrub')
  await p.click('#language')
  await p.waitForSelector('html[lang="zh-Hans"] #trial:visible')
  assert.equal(await p.inputValue('#scrub'), at)
  assert.equal(await p.getAttribute('#choices button:nth-child(2)', 'aria-pressed'), 'true')
  await p.click('#back')
  await p.click('#glossary')
  await p.fill('#filter', 'MLKL')
  await p.waitForSelector('.def')
  assert.match(await p.textContent('.def p'), /[一-鿿]/)
  assert.deepEqual(errors, [])
  console.log(
    'Offline preview, reader, chapter links, return offset and stale link recovery passed.',
    site.href,
  )
} finally {
  await browser.close()
}
