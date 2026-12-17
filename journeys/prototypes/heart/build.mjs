import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const here = path.dirname(fileURLToPath(import.meta.url))
const src = path.resolve(here, '../../source')
const require = createRequire(path.join(src, 'package.json'))
const { build } = require('esbuild')
const read = (name) => fs.readFileSync(path.resolve(here, name), 'utf8')
const bundle = await build({
  entryPoints: [path.join(here, 'player.js')],
  nodePaths: [path.resolve(require.resolve('three'), '../../..')],
  write: false,
  bundle: true,
  minify: true,
  target: 'es2022',
  legalComments: 'none',
  loader: { '.txt': 'text', '.glsl': 'text' },
})
const license = read(path.resolve(require.resolve('three'), '../../LICENSE'))
const credits = read(path.join(src, 'rbc/organ-notices.txt'))
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
const html = read('player.html')
  .replace('<!--CREDITS-->', () => credits)
  .replace(
    '<!--PLAYER-->',
    () =>
      '<script>/*' +
      license +
      '*/\n' +
      bundle.outputFiles[0].text.replace(/[ \t]+$/gm, '').replaceAll('</script', '<\\/script') +
      '</script>',
  )
fs.writeFileSync(path.join(here, 'Heart-review.html'), html)
console.log('Offline review', Buffer.byteLength(html))
