import { films, destinations } from './shared/films.ts'
import fs from 'node:fs'
import { build, transform } from 'esbuild'
import { record } from './studio/impact.mjs'
import { verifyModels } from './studio/models.mjs'

verifyModels()
const extras = new Set()
function read(f) {
  extras.add(f)
  return fs.readFileSync(new URL(f, import.meta.url), 'utf8')
}
const only = process.argv[2]
if (only && !Object.hasOwn(films, only)) throw Error('Choose ' + Object.keys(films).join(', '))
for (const [id, { name, title, entry, rehearsal, series }] of Object.entries(films)) {
  if (only ? only !== id : rehearsal) continue
  destinations(id)
  if (rehearsal) {
    const { buildRehearsal } = await import('./studio/rehearsal/build.mjs')
    await buildRehearsal({ name, title, entry })
    continue
  }
  extras.clear()
  const define = {}
  if (id === 'incretin') {
    const { selectIncretin } = await import('./incretin/select.ts')
    const world = JSON.parse(read('../../web/public/worlds/glp1.json'))
    define.GUT_SIGNAL = JSON.stringify(selectIncretin(world))
    console.log('Selected GLP-1 model outputs from revision', world.world.revision)
  }
  const { outputFiles, metafile } = await build({
    metafile: true,
    define,
    entryPoints: [entry],
    bundle: true,
    write: false,
    minify: true,
    legalComments: 'none',
    target: 'es2021',
    loader: { '.txt': 'text', '.glsl': 'text' },
  })
  const variant = (f) => (fs.existsSync(id + '/' + f) ? read(id + '/' + f) : '')
  const base = series === 'Metabolism' ? read('metabolism/style.css') : ''
  const css = await transform(read('shared/ui.css') + base + variant('style.css'), {
    loader: 'css',
    minify: true,
  })
  const parts = {
    TITLE: title,
    ID: id,
    BRAND: read(id + '/brand.html'),
    MAP: series === 'Metabolism' ? read('metabolism/locator.html') : read(id + '/map.html'),
    EXTRA: (series === 'Metabolism' ? read('metabolism/panels.html') : '') + variant('panels.html'),
  }
  const page = read('shared/page.html').replace(
    /<!--(TITLE|ID|BRAND|MAP|EXTRA)-->/g,
    (_, key) => parts[key],
  )
  const output = page
    .replace('/*UI*/', () => css.code)
    .replace('/*LICENSE*/', () => read('node_modules/three/LICENSE'))
    .replace('/*APP*/', () =>
      outputFiles[0].text.replace(/[ \t]+$/gm, '').replaceAll('</script', '<\\/script'),
    )
  fs.writeFileSync('../' + name + '.html', output)
  record(id, metafile, [...extras])
  console.log(name, Buffer.byteLength(output), 'bytes')
}

if (!only) {
  const { collection } = await import('./collection.mjs')
  fs.writeFileSync('../index.html', await collection(read('collection.html')))
}
