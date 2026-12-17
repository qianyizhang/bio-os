import fs from 'node:fs'
import { build } from 'esbuild'
const read = (f) => fs.readFileSync(f, 'utf8')
const { outputFiles } = await build({
  entryPoints: ['movie.js'],
  bundle: true,
  write: false,
  minify: true,
  legalComments: 'none',
  target: 'es2021',
})
fs.writeFileSync(
  '../../DNA-to-protein.html',
  read('page.html')
    .replace('/*UI*/', () => read('ui.css'))
    .replace('/*LICENSE*/', () => read('node_modules/three/LICENSE'))
    .replace('/*APP*/', () => outputFiles[0].text.replaceAll('</script', '<\\/script')),
)
