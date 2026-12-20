import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { record } from '../../journeys/source/studio/impact.mjs'
import { plan } from './source/plan.mjs'
import { sections, passages } from './source/passages.mjs'
import { explore, reader } from './source/pages.mjs'
import { releases } from './source/releases.mjs'

const home = dirname(fileURLToPath(import.meta.url))
const studio = resolve(home, '../../journeys/source')
const require = createRequire(resolve(studio, 'package.json'))
const { build, transform } = require('esbuild')
const local = process.argv.includes('--local')
const personal = resolve(home, '../../personal/what-is-life')
const output = resolve(local ? personal : home, 'site')
const read = (name) => readFileSync(resolve(home, name), 'utf8')
const shared = (name) => readFileSync(resolve(studio, name), 'utf8')
const films = new Map()
const body = () => {
  const text = read(resolve(personal, 'essay.json'))
  if (
    createHash('sha256').update(text).digest('hex') !==
    '6b8052c94e780540618b024e4972b26f7e4848ecc04960136ad60a18ce4ac80a'
  )
    throw Error(
      'Unrecognized essay edition. Check the paragraph boundaries before reusing passage links.',
    )
  return JSON.parse(text)
}
const essay = local ? body() : undefined
const labels = Object.fromEntries(
  sections.flatMap((s) =>
    s.passages.map((p) => [p.id, (s.id === 'intro' ? '' : '§' + s.id + ' ') + s.title]),
  ),
)
assert.equal(Object.keys(labels).length, passages.length)
for (const p of passages) {
  if (!plan.some((j) => j.chapters.some((c) => c.refs.includes(p.id))))
    throw Error('Unreachable passage ' + p.id)
}
mkdirSync(output, { recursive: true })
const write = (name, data) => writeFileSync(resolve(output, name), data.replace(/[ \t]+$/gm, ''))
const style = async (s) => (await transform(s, { loader: 'css', minify: true })).code
const filmCss = await style(
  shared('shared/ui.css') + shared('metabolism/style.css') + read('source/film.css'),
)
const template = shared('shared/page.html')
for (const [id, folder] of Object.entries(releases)) {
  const j = plan.find((x) => x.id === id)
  const { story } = await import('./' + folder + '/story.ts')
  assert.equal(story.id, 'j' + id)
  assert.equal(j.title, story.title)
  assert.deepEqual(
    story.beats.map((b) => b.key || b.scene),
    j.chapters.map((c) => c.key),
  )
  const editorial = {
    id,
    series: j.series,
    chapters: j.chapters.map(({ key, refs, title }) => ({ key, refs, title })),
    passageLabels: labels,
  }
  const { outputFiles, metafile } = await build({
    stdin: {
      contents: `import {play} from './source/player.js'
      import {story} from './${folder}/story.ts'
      import {builders} from './${folder}/scenes.js'
      play(story,builders,${JSON.stringify(editorial)})`,
      resolveDir: home,
    },
    nodePaths: [resolve(studio, 'node_modules')],
    metafile: true,
    write: false,
    bundle: true,
    target: 'es2022',
    minify: true,
    legalComments: 'none',
    loader: { '.glsl': 'text', '.txt': 'text' },
  })
  const dots = story.beats
    .map((_, i) => `<circle cx="${9 + 10 * i}" cy="10" r="2.35" fill="#8aa6b0"/>`)
    .join('')
  const parts = {
    TITLE: story.title + ' · What Is Life?',
    ID: story.id,
    BRAND: `<a class="brand" href="index.html#j${id}" aria-label="Back to all journeys"><svg viewBox="0 0 24 24"><path d="M16 4 8 12l8 8" stroke-width="2"/></svg>What Is Life?<span>${id} · ${story.title}</span></a>`,
    MAP: `<button id="map" aria-label="Chapter map"><svg viewBox="0 0 ${8 + 10 * story.beats.length} 20" aria-hidden="true">${dots}<g id="where"><circle id="spot" r="4" fill="#acebda"/></g></svg><span id="place"></span></button>`,
    EXTRA:
      shared('metabolism/panels.html') +
      '<div role="status" id="stale" hidden>That chapter is unavailable. <a href="index.html#j' +
      id +
      '">Choose a chapter</a></div>',
  }
  const html = template
    .replace(/<!--(TITLE|ID|BRAND|MAP|EXTRA)-->/g, (_, key) => parts[key])
    .replace('/*UI*/', () => filmCss)
    .replace('/*LICENSE*/', () => shared('node_modules/three/LICENSE'))
    .replace('/*APP*/', () =>
      outputFiles[0].text.replaceAll('</script', '<\\/script').replace(/[ \t]+$/gm, ''),
    )
  assert(!html.includes('mp.weixin.qq.com'), 'Link to essay.html for the essay')
  write(story.id + '.html', html)
  record(story.id, metafile, [
    resolve(home, 'plan.md'),
    resolve(home, 'source/film.css'),
    resolve(studio, 'shared/ui.css'),
    resolve(studio, 'metabolism/style.css'),
    resolve(studio, 'shared/page.html'),
    resolve(studio, 'metabolism/panels.html'),
  ])
  films.set(id, story)
  console.log(story.id, story.title, story.duration + ' s')
}
const css = await style(read('source/style.css'))
write('essay.html', reader(films, css, read('source/reader.js'), essay))
write('index.html', explore(films, css))
for (const name of [...films.values()]
  .map((f) => f.id + '.webp')
  .concat(films.has('04') ? ['cover.webp'] : [])) {
  const file = resolve(home, 'site', name)
  if (local && existsSync(file)) copyFileSync(file, resolve(output, name))
}
console.log(local ? 'Private reading copy' : 'Reading guide', output)
