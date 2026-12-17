import fs from 'node:fs'
import { build, transform } from 'esbuild'
const read = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8')
const films = {
  cycle: { name: 'Cell-division', title: 'One cell becomes two · Human cell cycle' },
  dna: { name: 'DNA-to-protein', title: 'DNA to protein · Human β-globin' },
  rbc: { name: 'RBC-lifecycle', title: 'Life of a red blood cell' },
}
const only = process.argv[2]
if (only && !films[only]) throw Error('Choose dna, rbc or cycle')
for (const [id, { name, title }] of Object.entries(films)) {
  if (only && only !== id) continue
  const { outputFiles } = await build({
    entryPoints: [id === 'rbc' ? 'rbc/boot.js' : id + '/movie.js'],
    bundle: true,
    write: false,
    minify: true,
    legalComments: 'none',
    target: 'es2021',
    loader: { '.txt': 'text', '.glsl': 'text' },
  })
  const variant = (f) => (fs.existsSync(id + '/' + f) ? read(id + '/' + f) : '')
  const css = await transform(read('shared/ui.css') + variant('style.css'), {
    loader: 'css',
    minify: true,
  })
  const parts = {
    TITLE: title,
    ID: id,
    BRAND: read(id + '/brand.html'),
    MAP: read(id + '/map.html'),
    EXTRA: variant('panels.html'),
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
  console.log(name, Buffer.byteLength(output), 'bytes')
}
