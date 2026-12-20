// Run from journeys/source. Keep captures out of the portable films.
import { chromium } from 'playwright'
import { execFileSync } from 'node:child_process'
import { mkdirSync, statSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { shots } from './shots.ts'
import { subjects, targets } from './catalogue.mjs'
import layout from '../shared/layout.cjs'
import assert from 'node:assert/strict'

const args = process.argv.slice(2)
const target = args.find((arg) => !arg.startsWith('--'))
for (const arg of args) {
  if (arg !== target && arg !== '--capture-only' && !arg.startsWith('--before='))
    throw Error('Unexpected argument ' + arg)
}
const baseline = args.find((a) => a.startsWith('--before='))?.slice(9)
const root = resolve('../../.artifacts/journeys')
const entire = !target || target === 'what-is-life'
const lifeHome = resolve('../../collections/what-is-life')
const ids = !target ? Object.keys(targets) : entire ? Object.keys(subjects) : [target]
for (const id of ids) assert(Object.hasOwn(targets, id), 'Unknown film ' + id)
const captureOnly = args.includes('--capture-only')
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
    const { name, label, review, rehearsal, life, first } = targets[id]
    const dir = resolve(root, id)
    mkdirSync(dir, { recursive: true })
    const file = resolve(life ? resolve(lifeHome, 'site') : rehearsal ? root : '..', name + '.html')
    const size = (statSync(file).size / 1e6).toFixed(2)
    const errors = []
    const rows = new Map()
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
      const seek = async (t) => {
        await p.locator('#scrub').evaluate((el, v) => {
          el.value = v
          el.dispatchEvent(new Event('input'))
        }, t)
        await wait()
      }
      async function still(key, caption) {
        await wait()
        await layout(p, key)
        const src = version + '-' + key + '.jpg'
        await p.screenshot({ path: resolve(dir, src), quality: 86 })
        if (!rows.has(key)) rows.set(key, [])
        rows
          .get(key)
          .push(
            '<figure><img loading="lazy" src="' +
              src +
              '"><figcaption>' +
              version +
              ' · ' +
              caption +
              '</figcaption></figure>',
          )
      }
      await p.setViewportSize({ width: 1280, height: 800 })
      await p.goto(pathToFileURL(path).href + (life ? '#chapter=' + first : '#journey=1&at=0'))
      await p.locator('#scrub').waitFor()
      if (life) {
        await p.locator('#heading:not(:empty)').waitFor()
        assert(await p.locator('#stale').isHidden(), 'Opening chapter changed in ' + path)
      }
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
      if (!rehearsal) {
        await p.locator('#world').focus()
        await p.keyboard.press('ArrowRight')
        await still('orbit', 'Orbit')
      }
      // A deterministic two-second sample. Screenshots are individual seeks, not real-time video.
      const frames = []
      for (let i = 0; i < 24; i++) {
        await seek(review - 1 + i / 12)
        frames.push(await p.screenshot({ type: 'jpeg', quality: 84 }))
      }
      const clip = version + '.mp4'
      execFileSync(
        'ffmpeg',
        [
          '-loglevel',
          'error',
          '-y',
          '-f',
          'image2pipe',
          '-framerate',
          '12',
          '-i',
          '-',
          '-pix_fmt',
          'yuv420p',
          '-vcodec',
          'libx264',
          resolve(dir, clip),
        ],
        { input: Buffer.concat(frames) },
      )
      if (!rows.has('motion')) rows.set('motion', [])
      rows
        .get('motion')
        .push(
          '<figure><video controls loop src="' +
            clip +
            '"></video><figcaption>' +
            version +
            ' · sampled motion</figcaption></figure>',
        )
      await p.setViewportSize({ width: 390, height: 844 })
      await seek(review)
      await still('phone', 'Phone')
      await p.close()
    }
    if (baseline && !rehearsal) await capture(resolve(baseline, name + '.html'), 'before')
    await capture(file, 'current')
    assert.deepEqual(errors, [])
    const html =
      '<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width"><title>' +
      label +
      ' review</title><style>body{background:#071725;color:#dcebf4;font:16px system-ui;margin:3%}section{display:flex;flex-wrap:wrap;gap:1rem}figure{flex:1 1 300px;margin:0 0 1rem}img,video{width:100%;max-height:65vh;object-fit:contain;background:#04101a}figcaption{margin-top:6px}</style><h1>' +
      label +
      '</h1><p>' +
      size +
      ' MB · Offline capture · ' +
      (captureOnly ? 'Capture only' : 'Interaction suite passed') +
      '</p>' +
      [...rows.values()].map((row) => '<section>' + row.join('') + '</section>').join('')
    writeFileSync(resolve(dir, 'index.html'), html)
    console.log(id, size + ' MB', resolve(dir, 'index.html'))
  }
} finally {
  await browser.close()
}
