import { questions } from './source/questions.mjs'
// Capture the real, clean film stage. Requires Chrome with WebP.
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { catalogue } from './source/releases.mjs'
const { chromium } = createRequire(new URL('../../journeys/source/package.json', import.meta.url))(
  'playwright',
)

const times = {
  ...Object.fromEntries(questions.map((q) => [q.slug, q.poster])),
  Prologue: ['dublin', 15],
  Epilogue: ['next', 26],
  12: ['moment', 4],
  10: ['individual', 32],
  '09': ['chase', 20],
  '07': ['release', 49],
  '06': ['oocyte', 35],
  '05': ['elephant', 3],
  '02': ['photon', 25],
  '01': ['letters', 8],
  11: ['earth', 15],
  '03': ['turn', 16],
  '04': ['genome', 45],
  '08': ['tube', 38],
}
const all = [...catalogue, ...questions.map((q) => ({ id: q.slug, stem: q.slug }))]
const ids = process.argv.length > 2 ? process.argv.slice(2) : all.map((f) => f.id)
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const p = await browser.newPage({ offline: true, reducedMotion: 'no-preference' })
  p.setDefaultTimeout(8000)
  async function capture(stem, name, [chapter, offset], width, height) {
    const url = new URL('site/' + stem + '.html', import.meta.url)
    await p.setViewportSize({ width, height })
    await p.goto('about:blank')
    await p.goto(url.href + '#chapter=' + chapter + '&offset=' + offset)
    await p.waitForSelector('#heading:not(:empty)')
    assert(!(await p.locator('#stale').isVisible()))
    await p.keyboard.press('c')
    await p.keyboard.press('c')
    await p.waitForSelector('#film.clean')
    await p.mouse.move(0, 0)
    await p.evaluate(
      () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
    )
    const frame = await p.locator('#world').screenshot()
    const data = await p.evaluate(async (png) => {
      const img = new Image()
      img.src = 'data:image/png;base64,' + png
      await img.decode()
      const frame = document.createElement('canvas')
      frame.width = img.width
      frame.height = img.height
      frame.getContext('2d').drawImage(img, 0, 0)
      return frame.toDataURL('image/webp', 0.91)
    }, frame.toString('base64'))
    assert(data.startsWith('data:image/webp;base64,'))
    writeFileSync(
      fileURLToPath(new URL('site/' + name + '.webp', import.meta.url)),
      Buffer.from(data.split(',')[1], 'base64'),
    )
  }
  for (const id of ids) {
    const film = all.find((j) => j.id === id)
    assert(film, 'Unknown film ' + id)
    await capture(film.stem, film.stem, times[id], 960, 600)
    if (id === '04') await capture(film.stem, 'cover', ['river', 6], 1650, 1100)
  }
} finally {
  await browser.close()
}
