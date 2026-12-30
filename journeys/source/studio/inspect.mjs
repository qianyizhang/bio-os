// Capture isolated evidence into a new directory. Run from journeys/source.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, resolve } from 'node:path'
import { buildSync } from 'esbuild'
import { chromium } from 'playwright'
import { verifyModels } from './models.mjs'

verifyModels()
const [dir, ...only] = process.argv.slice(2)
if (!dir) throw Error('Supply a fresh output directory')
const lock = JSON.parse(readFileSync('assets/med-assets.lock.json'))
const models = new Map()
for (const input of lock.inputs.filter((entry) => entry.stage === 'display')) {
  const key = basename(input.target).split('.')[0]
  if (models.has(key)) throw Error('Ambiguous inspection key: ' + key)
  models.set(key, input)
}
for (const key of only) if (!models.has(key)) throw Error('Unknown inspection key: ' + key)
const script = buildSync({
  entryPoints: ['studio/inspect.js'],
  globalName: 'Plate',
  bundle: true,
  write: false,
  loader: { '.txt': 'text', '.glsl': 'text' },
})
mkdirSync(dir)
const browser = await chromium.launch({ channel: 'chrome', headless: true })
try {
  const p = await browser.newPage({ offline: true })
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('console', (m) => {
    if (m.type() === 'error' || /GL_INVALID|Shader Error/.test(m.text()))
      errors.push(m.text().slice(0, 200))
  })
  await p.addScriptTag({ content: script.outputFiles[0].text })
  for (const [key, input] of models) {
    if (only.length && !only.includes(key)) continue
    const data = input.target.endsWith('.json')
      ? JSON.parse(readFileSync(resolve('../..', input.target)))
      : null
    const image = await p.evaluate(([key, data]) => Plate.render(key, data), [key, data])
    assert.deepEqual(errors, [])
    const bytes = Buffer.from(image, 'base64')
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP')
    writeFileSync(resolve(dir, key + '.webp'), bytes)
    console.log(key, bytes.length)
  }
} finally {
  await browser.close()
}
