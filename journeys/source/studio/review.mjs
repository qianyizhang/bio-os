// Run from journeys/source. Keep captures out of the portable films.
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { mkdirSync, statSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { shots } from './shots.ts'
import { subjects, targets } from './catalogue.mjs'
import layout from '../shared/layout.cjs'
import assert from 'node:assert/strict'

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    'capture-only': { type: 'boolean' },
    before: { type: 'string' },
    at: { type: 'string' },
  },
})
const [target] = positionals
assert(positionals.length <= 1 && target !== '', 'Choose one film or collection')
const baseline = values.before
if (baseline !== undefined) assert(baseline.trim(), 'Supply a directory of earlier exports')
const focused = values.at !== undefined
if (focused) {
  assert(
    Object.hasOwn(targets, target) && !targets[target].rehearsal,
    '--at needs one released film ID',
  )
  assert(
    /^(\d+|\d*\.\d{1,2})$/.test(values.at) && Number.isFinite(Number(values.at)),
    'Use playback seconds, for example --at=62.5',
  )
}
const root = resolve('../../.artifacts/journeys')
const entire = !target || target === 'what-is-life'
const lifeHome = resolve('../../collections/what-is-life')
const ids = !target ? Object.keys(targets) : entire ? Object.keys(subjects) : [target]
for (const id of ids) assert(Object.hasOwn(targets, id), 'Unknown film ' + id)
const captureOnly = values['capture-only']
const run = (script, ...params) =>
  execFileSync(process.execPath, [script, ...params], { stdio: 'inherit' })
if (!captureOnly) {
  run('node_modules/typescript/bin/tsc', '-p', 'tsconfig.json')
  run('studio/contracts.test.mjs', ...(ids.includes('glp1') ? ['--world'] : []))
  for (const id of ids) if (!targets[id].life) run('build.mjs', id)
  if (ids.some((id) => targets[id].life)) {
    run(resolve(lifeHome, 'build.mjs'))
    run(resolve(lifeHome, 'test.mjs'), ...(entire ? [] : [targets[target].life]))
  }
}
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  for (const id of ids) {
    const { name, label, rehearsal, life, first } = targets[id]
    const review = focused ? Number(values.at) : targets[id].review
    const dir = resolve(root, id, focused ? 'at-' + review : '.')
    mkdirSync(dir, { recursive: true })
    const file = resolve(life ? resolve(lifeHome, 'site') : rehearsal ? root : '..', name + '.html')
    const size = (statSync(file).size / 1e6).toFixed(2)
    const errors = []
    const rows = new Map()
    if (focused) rows.set('motion', [])
    const clips = new Map()
    if (!captureOnly && !life) run(rehearsal ? 'studio/rehearsal/test.cjs' : id + '/test.cjs')
    async function capture(path, version) {
      const p = await browser.newPage({ offline: true, reducedMotion: 'no-preference' })
      p.setDefaultTimeout(10000)
      p.on('pageerror', (e) => errors.push(e.message))
      p.on('console', (m) => {
        if (m.type() === 'error' || /GL_INVALID|Shader Error/.test(m.text()))
          errors.push(m.text().slice(0, 200))
      })
      p.on('request', (r) => {
        if (!r.url().startsWith('file:')) errors.push(r.url().slice(0, 100))
      })
      const wait = () =>
        p.evaluate(
          () =>
            new Promise((done) =>
              requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(done))),
            ),
        )
      const scrub = p.locator('#scrub[max]')
      const seek = async (t) => {
        await scrub.evaluate((el, v) => {
          el.value = v
          el.dispatchEvent(new Event('input'))
        }, t)
        await wait()
        if (focused)
          assert(Math.abs(Number(await scrub.inputValue()) - t) < 0.006, 'Missed seek to ' + t)
      }
      async function still(key, caption) {
        await wait()
        await layout(p, key)
        const src = version + '-' + key + '.jpg'
        await p.screenshot({ path: resolve(dir, src), quality: 86 })
        const text = version + ' · ' + caption
        if (!rows.has(key)) rows.set(key, [])
        rows.get(key).push(
          `<figure><a href="${src}"><img loading="lazy" src="${src}" alt="${text}"></a>
          <figcaption>${text}</figcaption></figure>`,
        )
      }
      const wide = { width: 1280, height: 800 }
      await p.setViewportSize(wide)
      await p.goto(pathToFileURL(path).href + (life ? '#chapter=' + first : '#journey=1&at=0'))
      // The red cell player installs its clock after decoding the heart section.
      await scrub.waitFor()
      if (life) {
        await p.locator('#heading:not(:empty)').waitFor()
        assert(await p.locator('#stale').isHidden(), 'Opening chapter changed in ' + path)
      }
      const duration = Number(await scrub.getAttribute('max'))
      assert(review <= duration, version + ' film ends at ' + duration + ' s')
      if (focused) {
        await seek(review)
        await p.keyboard.press('c')
        await p.keyboard.press('c')
        await p.locator('#film.clean').waitFor()
      } else {
        const chapters = p.locator('#chapters button')
        for (let i = 0; i < (await chapters.count()); i++) {
          await chapters.nth(i).click()
          await still('chapter-' + i, 'Chapter ' + (i + 1))
        }
        for (const [i, point] of (shots[id] || []).entries()) {
          await seek(point.at)
          await still('event-' + i, point.label + ' · ' + point.at + ' s')
        }
        for (const offset of [-1, 0, 1]) {
          await seek(review + offset)
          await still('t' + offset, review + offset + ' s')
        }
      }
      // Cut the sample short at a film boundary instead of duplicating the end frame.
      const frames = []
      for (let i = -12; i < 12; i++) {
        const t = review + i / 12
        if (t < 0 || t > duration) continue
        await seek(t)
        const cover = focused && i === 0
        frames.push(
          await p.screenshot({
            type: 'jpeg',
            quality: cover ? 92 : 84,
            path: cover ? resolve(dir, version + '-clean.jpg') : undefined,
          }),
        )
      }
      clips.set(version, frames)
      if (focused) {
        await p.keyboard.press('Escape')
        await p.locator('#film.clean').waitFor({ state: 'detached' })
        await seek(review)
        await still('t0', 'Paused · ' + review + ' s')
      }
      await p.setViewportSize({ width: 390, height: 844 })
      await seek(review)
      await still('phone', 'Phone · ' + review + ' s')
      // Scrubbing preserves the orbit in some players. Turn only after the guided views.
      if (!rehearsal) {
        await p.setViewportSize(wide)
        await seek(review)
        await p.locator('#world').focus()
        await p.keyboard.press('ArrowRight')
        await still('orbit', 'Orbit · ' + review + ' s')
      }
      await p.close()
    }
    if (baseline && !rehearsal) await capture(resolve(baseline, name + '.html'), 'before')
    await capture(file, 'current')
    assert.deepEqual(errors, [])
    function encode(clip, caption, frames, paired = false) {
      execFileSync(
        'ffmpeg',
        [
          '-loglevel',
          'error',
          '-y',
          '-f',
          'image2pipe',
          '-framerate',
          paired ? '24' : '12',
          '-i',
          '-',
          ...(paired ? ['-vf', 'tile=2x1'] : []),
          '-pix_fmt',
          'yuv420p',
          '-vcodec',
          'libx264',
          resolve(dir, clip),
        ],
        { input: Buffer.concat(frames) },
      )
      const poster = focused ? `poster="${paired ? 'pair' : 'current'}-clean.jpg"` : ''
      const links = paired
        ? '<a href="before-clean.jpg">Before (left)</a> · <a href="current-clean.jpg">Current (right)</a>'
        : '<a href="current-clean.jpg">Clean frame</a>'
      if (!rows.has('motion')) rows.set('motion', [])
      rows.get('motion').push(
        `<figure><video controls loop muted playsinline ${poster} aria-label="${caption}" src="${clip}"></video>
        <figcaption>${focused ? links : caption} · Motion sampled at 12 fps</figcaption></figure>`,
      )
    }
    if (focused && baseline) {
      // Each pair shares one encoded frame and one playhead, even when scrubbing.
      const before = clips.get('before')
      const current = clips.get('current')
      const pairs = before.slice(0, current.length).flatMap((frame, i) => [frame, current[i]])
      // Show the requested instant before playback, even at either end of a film.
      execFileSync('ffmpeg', [
        '-loglevel', 'error', '-y',
        '-i', resolve(dir, 'before-clean.jpg'),
        '-i', resolve(dir, 'current-clean.jpg'),
        '-filter_complex', 'hstack', '-frames:v', '1', '-q:v', '2', resolve(dir, 'pair-clean.jpg'),
      ])
      encode('pair.mp4', 'Before on the left · Current on the right', pairs, true)
    } else {
      for (const [version, frames] of clips) encode(version + '.mp4', version, frames)
    }
    const title = label + (focused ? ' · ' + review + ' s' : '')
    const html = `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width"><title>${title} review</title>
<style>
  body{background:#071725;color:#dcebf4;font:16px/1.45 system-ui;max-width:1440px;margin:auto;padding:3%}
  header,section{display:flex;flex-wrap:wrap;gap:1rem;align-items:baseline;margin-bottom:1rem}
  header{justify-content:space-between}h1,p{margin:0}h1{letter-spacing:-.035em;font-size:1.7rem}
  section{align-items:start}figure{flex:1 1 300px;margin:0 0 1rem}
  img,video{display:block;width:100%;max-height:61vh;object-fit:contain;background:#04101a;border-radius:8px}
  p,figcaption{color:#b9cdda;font-size:.9rem}figcaption{margin-top:6px}a{color:#94ead5}
</style>
<header><h1>${title}</h1><p>${size} MB · ${captureOnly ? 'Capture only' : 'Interaction suite passed'}</p></header>
${[...rows.values()].map((row) => '<section>' + row.join('') + '</section>').join('\n')}`
    writeFileSync(resolve(dir, 'index.html'), html)
    console.log(id, size + ' MB', resolve(dir, 'index.html'))
  }
} finally {
  await browser.close()
}
