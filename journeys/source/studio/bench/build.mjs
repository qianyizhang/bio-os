import { build, transform } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'

import { verifyModels } from '../models.mjs'

verifyModels()
const here = dirname(fileURLToPath(import.meta.url))
const read = (path) => readFileSync(resolve(here, path), 'utf8')
const [arg, ...extra] = process.argv.slice(2)
if (extra.length || ![undefined, '--pin', '--compare'].includes(arg))
  throw Error('Choose --pin to keep a reference or --compare to open a saved comparison')
const saved = resolve(here, '../../../.artifacts/studio')
const pin = resolve(saved, 'reference.js')
const compare = arg === '--compare'
if (compare && !existsSync(pin)) throw Error('No reference. Use --pin before changing the subject.')
const sample = await build({
  entryPoints: [resolve(here, 'samples.js')],
  bundle: true,
  write: false,
  globalName: 'Study',
  minify: true,
  legalComments: 'none',
  target: 'es2022',
  loader: { '.txt': 'text', '.glsl': 'text' },
})
const code = sample.outputFiles[0].text
const hash = createHash('sha256').update(code).digest('hex').slice(0, 8)
const version = '(()=>{' + code + 'return {...Study,version:"' + hash + '"}})()'
const ui = await transform(read('ui.js'), { minify: true, target: 'es2022', format: 'iife' })
const css = await transform(read('style.css'), { loader: 'css', minify: true })
if (arg === '--pin') {
  mkdirSync(saved, { recursive: true })
  writeFileSync(pin, version)
  console.log('Pinned studio reference', hash)
}
// The reference is executable code from our own local build. Never import
// external snapshots, personal journals or user-provided text into this slot.
const bundle =
  '/*' +
  read('../../node_modules/three/LICENSE') +
  '*/\n' +
  (compare ? 'const Pinned=' + readFileSync(pin, 'utf8') + ';\n' : '') +
  'const Current=' +
  version +
  ';\n' +
  ui.code
let html = read('index.html')
  .replace('/*STYLE*/', () => css.code)
  .replace('/*CODE*/', () => bundle.replaceAll('</script', '<\\/script').replace(/[ \t]+$/gm, ''))
if (compare)
  html = html.replace('<meta charset="utf-8">', '<meta charset="utf-8"><base href="../../">')
const path = compare ? resolve(saved, 'comparison.html') : resolve(here, '../../../studio.html')
writeFileSync(path, html)
console.log(path, hash, Buffer.byteLength(html), 'bytes')
