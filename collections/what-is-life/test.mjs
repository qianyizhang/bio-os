import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { releases } from './source/releases.mjs'
import { plan, readPlan } from './source/plan.mjs'
import { passages } from './source/passages.mjs'
import { check } from '../../journeys/source/metabolism/check.cjs'

const require = createRequire(new URL('../../journeys/source/package.json', import.meta.url))
const { chromium } = require('playwright')
const local = process.argv.includes('--local')
const only = process.argv.slice(2).find((a) => !a.startsWith('--'))
const site = new URL(local ? '../../personal/what-is-life/site/' : './site/', import.meta.url)
const html = (name) => new URL(name + '.html', site)
const markup = readFileSync(new URL('./plan.md', import.meta.url), 'utf8')
assert.throws(() => readPlan(markup.replace('03.river', '03.missing')), /Unknown passage/)
assert.throws(() => readPlan(markup.replace('| numbers |', '| motion |')), /repeated key/)
assert(!only || only in releases, 'Select a released film')
for (const [id, folder] of Object.entries(releases)) {
  if (process.argv.includes('--pages') || (only && id !== only)) continue
  const { story } = await import('./' + folder + '/story.ts')
  const review = story.beats.find((b) => b.compare) ?? story.beats[0]
  const when = review.start + (review.compare?.at ?? 4)
  await check(story, null, { url: html(story.id).href, review: when, label: story.title })
}
console.log('Directed film suite passed')
// Treat both editions as opaque static folders. Observe all requests while
// offline. Check every editorial address, then follow an actual round trip.
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const p = await browser.newPage({
    offline: true,
    viewport: { width: 1270, height: 800 },
    reducedMotion: 'reduce',
  })
  p.setDefaultTimeout(10000)
  const errors = []
  const movieNames = Object.keys(releases).flatMap((id) => ['j' + id + '.html', 'j' + id + '.webp'])
  assert.deepEqual(
    readdirSync(site)
      .filter((s) => !s.startsWith('.'))
      .sort(),
    ['index.html', 'essay.html', 'cover.webp', ...movieNames].sort(),
  )
  p.on('request', (r) => {
    if (!r.url().startsWith(site.href)) errors.push('Remote resource ' + r.url())
  })
  p.on('requestfailed', (r) => errors.push(r.url()))
  p.on('pageerror', (e) => errors.push(e.message))
  const reader = html('essay')
  const openReader = async () => {
    await p.goto(reader.href)
  }
  await openReader()
  const contents = await p.locator('.text p').allTextContents()
  if (local) {
    const original = JSON.parse(readFileSync(new URL('../essay.json', site), 'utf8'))
    assert.deepEqual(contents, Object.values(original))
  } else
    assert.deepEqual(
      contents,
      passages.map((p) => p.prompt),
    )
  const index = await p.locator('.passage').evaluateAll((divs) => divs.map((d) => d.id))
  assert.deepEqual(
    index,
    passages.map((p) => p.id),
  )
  const links = await p
    .locator('.jump')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')))
  const expected = []
  for (const j of plan.filter((j) => j.id in releases))
    for (const c of j.chapters)
      for (const ref of c.refs)
        expected.push('j' + j.id + '.html#chapter=' + c.key + '&read=' + ref)
  assert.deepEqual(links.sort(), expected.sort())
  await p.goto(html('index').href)
  assert(
    await p.evaluate(() => [...document.images].every((i) => i.complete && i.naturalWidth > 0)),
  )
  assert.equal(await p.locator('.journey.available').count(), Object.keys(releases).length)
  for (const href of await p
    .locator('a[href^="essay.html#"]')
    .evaluateAll((as) => as.map((a) => a.hash.slice(1))))
    assert(index.includes(href))
  const active = only ?? '04'
  const path = plan.find((j) => j.id === active)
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
    const a = p.locator('[id="' + ref + '"] a[href*="chapter=' + chapter.key + '&"]')
    await a.focus()
    await a.press('Enter')
    await p.waitForSelector('#heading:not(:empty)')
    assert.equal(await p.inputValue('#scrub'), String(beat.start))
    assert.equal(await p.getAttribute('#flight', 'aria-pressed'), 'false')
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
    await p.click('.brand')
    await p.waitForSelector('#j' + active)
    assert.equal(new URL(p.url()).hash, '#j' + active)
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  }
  await p.goto(reader.href + '?back=https%3A%2F%2Fexample.com&offset=100')
  assert(await p.locator('#return').isHidden())
  await p.goto(html('j' + active).href + '#chapter=__proto__&offset=100000')
  await p.waitForSelector('#stale:visible')
  await p.click('#stale a')
  await p.waitForSelector('#j' + active)
  assert.deepEqual(errors, [])
  console.log(
    'Offline reader, complete local navigation, return offset and stale link recovery passed.',
    site.href,
  )
} finally {
  await browser.close()
}
