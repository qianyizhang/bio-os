// Optional silent screening copy. Seek the published film in its own player,
// then print the current caption onto a separate, fixed-size video frame.
import { createRequire } from 'node:module'
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { strict as assert } from 'node:assert'
import { duration, chapters } from './film/cut.mjs'

const require = createRequire(new URL('../../journeys/source/package.json', import.meta.url))
const { chromium } = require('playwright')
const lang = process.argv.includes('--en') ? 'en' : 'zh'
const stills = process.argv.includes('--stills')
const work = fileURLToPath(new URL('../../.artifacts/life/film/', import.meta.url))
const releases = fileURLToPath(new URL('../../releases/', import.meta.url))
const fps = 24
const filename = 'what-is-life-' + lang + '.mp4'
const anchors = chapters.flatMap((ch) =>
  ch.cues.map(([stamp]) => stamp.split(':').reduce((a, b) => 60 * a + Number(b), 0)),
)
mkdirSync(work, { recursive: true })
mkdirSync(releases, { recursive: true })
const browser = await chromium.launch({ channel: 'chrome', headless: true })
let pipe
try {
  const page = await browser.newPage({
    offline: true,
    viewport: { width: 1280, height: 720 },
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
  url.hash = 'chapter=daughters'
  await page.goto(url.href)
  await page.waitForSelector('#copy:not(:empty)')
  await page.addStyleTag({
    content: '#film{grid-template-rows:0 592px 0 0} header,footer{display:none} #stage{grid-row:2}',
  })
  await page.evaluate(async (lang) => {
    await document.fonts.ready
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    const canvas = document.createElement('canvas')
    canvas.width = 1280
    canvas.height = 720
    const ctx = canvas.getContext('2d', { alpha: false })
    const world = document.querySelector('#world')
    const s = document.querySelector('#scrub')
    if (world.width !== 1280 || world.height !== 592) throw Error('Unexpected film dimensions')
    const gradient = ctx.createLinearGradient(0, 0, 0, 592)
    gradient.addColorStop(0, '#050e1799')
    gradient.addColorStop(0.14, '#050e1700')
    gradient.addColorStop(0.86, '#050e1700')
    gradient.addColorStop(1, '#050e17')
    const serif = 'Georgia, "Songti SC", serif'
    const typeset = (text, width) => {
      const size = ctx.measureText(text).width
      if (size <= width) return [text]
      let best = Infinity,
        lines = []
      for (let i = 1; i < text.length; i++) {
        if (lang === 'en' && text[i] !== ' ') continue
        if (
          /[，。？！、：；”）]/.test(text[i]) ||
          (/[a-zA-Z0-9]/.test(text[i - 1]) && /[a-zA-Z0-9]/.test(text[i]))
        )
          continue
        const a = text.slice(0, i).trim(),
          b = text.slice(i).trim()
        const w = ctx.measureText(a).width,
          h = ctx.measureText(b).width
        if (w > width || h > width) continue
        const diff = Math.abs(w - h) - (/[.。？！，,?]$/.test(a) ? 210 : 0)
        if (diff < best) {
          best = diff
          lines = [a, b]
        }
      }
      if (!lines.length) throw Error('Cannot fit caption ' + text)
      return lines
    }
    let prev, lines
    window.capture = (t) => {
      s.value = t
      s.dispatchEvent(new Event('input'))
      ctx.fillStyle = '#050e17'
      ctx.fillRect(0, 0, 1280, 720)
      ctx.drawImage(world, 0, 0)
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, 1280, 592)
      const text = document.querySelector('#copy').textContent
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      if (text) {
        ctx.font = '30px ' + serif
        if (text !== prev) lines = typeset(text, 1150)
        prev = text
        ctx.fillStyle = '#fff9eb'
        lines.forEach((line, i) => ctx.fillText(line, 640, 645 + (i - (lines.length - 1) / 2) * 46))
        ctx.textAlign = 'left'
        ctx.font = '550 17px system-ui'
        ctx.shadowColor = '#010c17'
        ctx.shadowBlur = 6
        ctx.fillStyle = '#bbecdf'
        ctx.fillText(document.querySelector('#map span').textContent, 34, 32)
        ctx.shadowBlur = 0
      } else {
        ctx.fillStyle = '#050e17b0'
        ctx.fillRect(0, 0, 1280, 720)
        ctx.font = '75px ' + serif
        ctx.fillStyle = '#fff9eb'
        ctx.fillText(document.querySelector('#credit h1').textContent, 640, 309)
        ctx.fillStyle = '#a0ecd6'
        ctx.font = '22px system-ui'
        ctx.fillText(document.querySelector('#credit p').textContent, 640, 401)
      }
      return canvas.toDataURL('image/jpeg', 0.945).split(',')[1]
    }
  }, lang)
  if (stills) {
    for (const sec of anchors) {
      const data = await page.evaluate((s) => window.capture(s + 1), sec)
      writeFileSync(work + lang + '-frame-' + sec + '.jpg', Buffer.from(data, 'base64'))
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
    assert.equal(Number(probe.streams[0].nb_frames), total)
    assert.equal(Number(probe.streams[0].duration), duration)
    renameSync(work + filename, releases + filename)
    console.log(releases + filename)
  }
} finally {
  if (pipe && pipe.exitCode === null) pipe.kill()
  await browser.close()
}
