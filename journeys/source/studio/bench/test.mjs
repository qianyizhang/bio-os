import assert from 'node:assert/strict'
import { chromium } from 'playwright'

const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const p = await browser.newPage({ offline: true, viewport: { width: 1300, height: 790 } })
  p.setDefaultTimeout(10000)
  const faults = []
  p.on('pageerror', (e) => faults.push(e.message))
  p.on('request', (req) => {
    if (!req.url().startsWith('file:')) faults.push(req.url())
  })
  p.on('console', (m) => {
    if (m.type() === 'error') faults.push(m.text().slice(0, 200))
  })
  const snap = (s = '#live') => p.locator(s).screenshot()
  const url = new URL('../../../studio.html', import.meta.url).href
  await p.goto(url + '#mitochondrion')
  const first = await snap()
  await p.click('#layer')
  assert(!(await snap()).equals(first))
  await p.click('#layer')
  assert((await snap()).equals(first))
  await p.click('#compare')
  await p.selectOption('#diff', 'layer')
  const a = await snap('#left canvas')
  const b = await snap()
  assert(!a.equals(b))
  await p.focus('#live')
  await p.keyboard.press('ArrowLeft')
  assert(!(await snap('#left canvas')).equals(a))
  assert(!(await snap()).equals(b))
  await p.click('#activity')
  await p.locator('#time').press('ArrowLeft')
  const turned = [await snap('#left canvas'), await snap()]
  await p.click('#share')
  const link = await p.inputValue('#address')
  assert(link.startsWith(url + '#mitochondrion?'))
  await p.goto('about:blank')
  await p.goto(link)
  await p.waitForSelector('#left:visible')
  assert.equal(await p.inputValue('#time'), '2.99')
  assert.equal(await p.inputValue('#diff'), 'layer')
  assert(!(await p.isChecked('#activity')))
  assert((await snap('#left canvas')).equals(turned[0]))
  assert((await snap()).equals(turned[1]))
  await p.click('#activity')
  await p.locator('#time').press('ArrowRight')
  await p.click('#reset')
  assert((await snap('#left canvas')).equals(a))
  assert((await snap()).equals(b))
  await p.click('#views button:nth-child(2)')
  assert.match(p.url(), /#mitochondrion-beta-sensing$/)
  await p.click('#uses a:first-child')
  await p.waitForSelector('#heading:not(:empty)')
  assert.equal(await p.inputValue('#scrub'), '249')
  await p.goBack()
  await p.waitForSelector('#title:not(:empty)')
  for (const button of await p.locator('#subjects button').all()) {
    await button.click()
    await p.waitForFunction(
      (el) => el.getAttribute('aria-pressed') === 'true',
      await button.elementHandle(),
    )
    for (const view of await p.locator('#views button').all()) {
      const title = await view.textContent()
      await view.click()
      await p.waitForFunction(
        (title) => document.querySelector('#views [aria-pressed=true]')?.textContent === title,
        title,
      )
      const initial = await snap()
      await p.locator('#time').press('Home')
      const start = await snap()
      assert(!start.equals(initial))
      await p.click('#play')
      await p.waitForFunction(() => Number(document.querySelector('#time').value) > 0.1)
      await p.click('#play')
      await p.locator('#time').press('Home')
      assert((await snap()).equals(start), 'Playback changed the starting pose ' + p.url())
    }
  }
  await p.fill('#find', 'j09')
  assert.equal(
    await p.locator('#subjects button:visible').filter({ hasText: 'Cheetah' }).count(),
    1,
  )
  await p.fill('#find', 'absent-subject')
  assert(await p.isVisible('#empty'))
  await p.fill('#find', '')
  await p.goto(url + '#flows?t=-23&zoom=0&compare=missing')
  await p.waitForFunction(() => document.querySelector('#title').textContent === 'Two flows')
  assert.equal(await p.inputValue('#time'), '42')
  assert.equal(await p.getAttribute('#compare', 'aria-pressed'), 'false')
  await p.goto(url + '#unavailable')
  await p.waitForFunction(() => document.querySelector('#title').textContent === 'Mitochondrion')
  assert.equal(await p.textContent('#title'), 'Mitochondrion')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.click('#compare')
  assert(
    await p.evaluate(
      () =>
        document.documentElement.scrollWidth <= innerWidth &&
        document.querySelector('#left').getBoundingClientRect().bottom <=
          document.querySelector('#live').getBoundingClientRect().top,
    ),
  )
  if (process.argv.includes('--compare')) {
    await p.setViewportSize({ width: 1300, height: 790 })
    await p.goto(new URL('../../../.artifacts/studio/comparison.html', import.meta.url).href)
    await p.waitForSelector('#past:visible')
    const previous = await snap('#past')
    await p.locator('#time').press('End')
    assert(!(await snap('#past')).equals(previous))
    await p.selectOption('#diff', 'light')
    assert(await p.isHidden('#past'))
    await p.selectOption('#diff', 'revision')
    await p.locator('#time').press('Home')
    assert(await p.isVisible('#past'))
  }
  assert.deepEqual(faults, [])
  console.log(
    'Verified review cameras, playback, layers, context, links and narrow layout offline.',
  )
} finally {
  await browser.close()
}
