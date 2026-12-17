import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { gzipSync } from 'node:zlib'
const here = path.dirname(fileURLToPath(import.meta.url))
const src = path.resolve(here, '../../source')
const require = createRequire(path.join(src, 'package.json'))
const { build } = require('esbuild')
const { MeshoptSimplifier: opt } = await import('file://' + require.resolve('meshoptimizer'))
const read = (name) => fs.readFileSync(path.resolve(here, name), 'utf8')
const packed = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64')
await opt.ready
const raw = execFileSync(process.env.PYTHON || 'python3', [path.join(here, 'volume.py')], {
  maxBuffer: 32 * 1024 * 1024,
})
const [n, ne, ...dimensions] = new Uint32Array(raw.buffer, raw.byteOffset, 5)
const vertices = new Float32Array(raw.buffer, raw.byteOffset + 20, n * 6)
const faces = new Uint32Array(raw.buffer, raw.byteOffset + 20 + 24 * n, ne)
const field = raw.subarray(20 + n * 24 + ne * 4)
const [indices] = opt.simplifyWithAttributes(
  faces,
  vertices,
  6,
  vertices.filter((_, i) => i % 6 >= 3),
  3,
  [0.024, 0.019, 0.014],
  null,
  3 * 86200,
  0.005,
  ['Regularize'],
)
const [map, size] = opt.compactMesh(indices)
if (size > 65535 || !size || dimensions.reduce((a, b) => a * b) !== field.length)
  throw Error('Unexpected wall dimensions')
const xyz = new Int16Array(size * 3),
  layers = new Uint8Array(size * 3)
for (let i = 0; i < map.length; i++) {
  const j = map[i]
  if (j >= size) continue
  for (let k = 0; k < 3; k++) {
    xyz[j * 3 + k] = Math.round(vertices[6 * i + k] * 4000)
    layers[j * 3 + k] = Math.round(vertices[6 * i + 3 + k] * 255)
  }
}
const model = {
  xyz: packed(xyz),
  layers: packed(layers),
  idx: packed(Uint16Array.from(indices)),
  field: packed(gzipSync(field)),
  dimensions,
}
console.log('Full wall:', size, 'vertices,', indices.length / 3, 'triangles')
const replace = (s, a, b) => {
  if (!s.includes(a)) throw Error('Check prototype adapter ' + a)
  return s.replace(a, b)
}
const bundle = await build({
  entryPoints: [path.join(here, 'player.js')],
  nodePaths: [path.resolve(require.resolve('three'), '../../..')],
  write: false,
  bundle: true,
  minify: true,
  target: 'es2022',
  legalComments: 'none',
  loader: { '.txt': 'text', '.glsl': 'text' },
  plugins: [
    {
      name: 'isolated-heart',
      setup(b) {
        b.onResolve({ filter: /^prototype:/ }, (a) => ({ path: a.path, namespace: 'review' }))
        b.onLoad({ filter: /.*/, namespace: 'review' }, () => ({
          contents: JSON.stringify(model),
          loader: 'json',
        }))
        // Adapt the reusable rig at build time without changing production code.
        b.onLoad({ filter: /rbc\/circuit\.js$/ }, (args) => {
          let s = read(args.path)
          s = replace(
            s,
            "import { heart } from './heart.js'",
            "import {heart,review} from '" + path.join(here, 'section.js') + "'",
          )
          s = replace(
            s,
            'rig.set(phase, id, zoom, viewHeight * hView)',
            'rig.set(phase, id, zoom, viewHeight * hView,heartPaths[id].getPoint(travel))',
          )
          s = replace(
            s,
            'light.value = entry * (1 - landing)',
            'light.value = entry * (1 - landing) * (review.baseline?1:1-.86*hView)',
          )
          s = replace(s, '* 0.77 * (1 - i / 34)', '* (review.baseline?.77:.15) * (1 - i / 34)')
          return { contents: s, loader: 'js' }
        })
      },
    },
  ],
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
