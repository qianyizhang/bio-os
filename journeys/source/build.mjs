import fs from 'node:fs'
import { build } from 'esbuild'
const read = (f) => fs.readFileSync(new URL(f, import.meta.url), 'utf8')
for (const [id, name] of Object.entries({ dna: 'DNA-to-protein', rbc: 'RBC-lifecycle' })) {
  if (process.argv[2] && process.argv[2] !== id) continue
  const { outputFiles } = await build({
    entryPoints: [id + '/movie.js'],
    bundle: true,
    write: false,
    minify: true,
    legalComments: 'none',
    target: 'es2021',
    loader: { '.txt': 'text' },
  })
  let page = read('shared/page.html')
  if (id === 'rbc') {
    page = page
      .replace(/<title>.*?<\/title>/, '<title>Life of a red blood cell</title>')
      .replace(
        /<div class=brand>.*?<\/div>/,
        '<div class=brand><svg viewBox="0 0 36 36" style="color:#ff8177;transform:rotate(-30deg)"><ellipse cx="18" cy="18" rx="16" ry="12" stroke-width="3"/><ellipse cx="18" cy="18" rx="8" ry="4"/></svg>Red cell life<span>Human circulation</span></div>',
      )
      .replace(/<button id=map[\s\S]+?<\/button>/, read('rbc/map.html'))
      .replace('<!--EXTRA-->', read('rbc/panels.html'))
  }
  fs.writeFileSync(
    '../' + name + '.html',
    page
      .replace('/*UI*/', () => read('shared/ui.css') + (id === 'rbc' ? read('rbc/style.css') : ''))
      .replace('/*LICENSE*/', () => read('node_modules/three/LICENSE'))
      .replace('/*APP*/', () => outputFiles[0].text.replaceAll('</script', '<\\/script')),
  )
}
