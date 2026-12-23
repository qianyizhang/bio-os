// Silent screening copy. Both layers come from the offline player at the
// same film time. No substitute title card, typography or camera track.
import { createRequire } from 'node:module'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'
import { duration, chapters, focus } from './film/cut.mjs'

const require = createRequire(new URL('../../journeys/source/package.json', import.meta.url))
const { chromium } = require('playwright')
const lang = process.argv.includes('--en') ? 'en' : 'zh'
const stills = process.argv.includes('--stills')
const work = fileURLToPath(new URL('../../.artifacts/life/continuity-film/', import.meta.url))
const releases = fileURLToPath(new URL('../../releases/', import.meta.url))
const fps = 24,
  width = 1920,
  height = 1080
const filename = 'what-is-life-' + lang + '.mp4'
const anchors = [
  3,
  ...chapters.map(({ card: [start, end] }) => (start + end) / 2),
  ...focus.flatMap(([, , lines]) =>
    lines.map(([start, end]) => Math.round(((start + end) * fps) / 2) / fps),
  ),
  duration - 4,
].sort((a, b) => a - b)
mkdirSync(work, { recursive: true })
mkdirSync(releases, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
let pipe
try {
  const page = await browser.newPage({
    offline: true,
    viewport: { width, height },
    deviceScaleFactor: 1,
    reducedMotion: 'no-preference',
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const url = new URL('site/film.html', import.meta.url)
  url.searchParams.set('lang', lang)
  url.hash = 'chapter=' + chapters[0].key
  await page.goto(url.href)
  await page.locator('#subject:not(:empty)').waitFor({ state: 'attached' })
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    const canvas = document.createElement('canvas')
    canvas.width = innerWidth
    canvas.height = innerHeight
    const ctx = canvas.getContext('2d', { alpha: false })
    const world = document.querySelector('#world')
    const text = document.querySelector('#print')
    const s = document.querySelector('#scrub')
    for (const layer of [world, text])
      if (layer.width !== innerWidth || layer.height !== innerHeight)
        throw Error('Unexpected film dimensions')
    window.capture = (t) => {
      s.value = t
      s.dispatchEvent(new Event('input'))
      ctx.drawImage(world, 0, 0)
      ctx.drawImage(text, 0, 0)
      return canvas.toDataURL('image/jpeg', 0.966).split(',')[1]
    }
  })
  if (stills) {
    for (const sec of anchors) {
      const data = await page.evaluate((s) => window.capture(s), sec)
      writeFileSync(
        work + lang + '-frame-' + Math.round(sec * fps) + '.jpg',
        Buffer.from(data, 'base64'),
      )
      assert.deepEqual(errors, [])
    }
    console.log(anchors.length, 'caption layouts rendered')
  } else {
    const total = duration * fps
    pipe = spawn(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'image2pipe',
        '-vcodec',
        'mjpeg',
        '-framerate',
        String(fps),
        '-i',
        'pipe:0',
        '-an',
        '-c:v',
        'libx264',
        '-threads',
        '4',
        '-crf',
        '18',
        '-preset',
        'veryfast',
        '-vf',
        'scale=in_range=full:out_range=limited:out_color_matrix=bt709',
        '-colorspace',
        'bt709',
        '-color_trc',
        'bt709',
        '-color_primaries',
        'bt709',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        '+faststart',
        '-metadata',
        'title=What Is Life? · 生命是什么？',
        '-metadata',
        'artist=Bio OS',
        work + filename,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'] },
    )
    const done = once(pipe, 'close')
    const start = Date.now()
    for (let frame = 0; frame < total; frame += 6) {
      const data = await page.evaluate(
        ([f, fps]) => Array.from({ length: 6 }, (_, i) => window.capture((f + i) / fps)),
        [frame, fps],
      )
      assert.deepEqual(errors, [])
      for (const str of data) {
        if (!pipe.stdin.write(Buffer.from(str, 'base64'))) await once(pipe.stdin, 'drain')
      }
      if (frame % (fps * 30) === 0)
        console.log(
          frame / fps,
          'of',
          duration,
          'film seconds,',
          Math.round((Date.now() - start) / 1000),
          's elapsed',
        )
    }
    pipe.stdin.end()
    assert.equal((await done)[0], 0)
    const probe = JSON.parse(
      execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', work + filename]),
    )
    assert.equal(probe.streams.length, 1)
    assert.equal(probe.streams[0].codec_name, 'h264')
    assert.equal(probe.streams[0].width, width)
    assert.equal(probe.streams[0].height, height)
    assert.equal(Number(probe.streams[0].nb_frames), total)
    assert.equal(Number(probe.streams[0].duration), duration)
    renameSync(work + filename, releases + filename)
    console.log(releases + filename)
  }
} finally {
  if (pipe && pipe.exitCode === null) pipe.kill()
  await browser.close()
}
