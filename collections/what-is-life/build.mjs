import { questions } from './source/questions.mjs'
import { compileQuestion, entry as questionEntry } from './explore/compile.mjs'
import { entry } from './film/compile.mjs'
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { record } from '../../journeys/source/studio/impact.mjs'
import { titles, seriesZh, displayId, takeScales } from './source/titles.mjs'
import { checkLocale } from './source/check-locale.mjs'
import { sections, passages, paragraphIds } from './source/passages.mjs'
import { explore, reader } from './source/pages.mjs'
import { clips, signature } from './source/preview.mjs'
import { catalogue, siteFiles } from './source/releases.mjs'

import { verifyModels } from '../../journeys/source/studio/models.mjs'

verifyModels()
const home = dirname(fileURLToPath(import.meta.url))
const studio = resolve(home, '../../journeys/source')
const require = createRequire(resolve(studio, 'package.json'))
const { build, transform } = require('esbuild')
const flags = process.argv.slice(2)
for (const flag of flags)
  if (!['--local', '--zip'].includes(flag)) throw Error('Unknown collection option ' + flag)
const local = flags.includes('--local')
const personal = resolve(home, '../../personal/what-is-life')
const output = resolve(local ? personal : home, 'site')
const read = (name) => readFileSync(resolve(home, name), 'utf8')
const shared = (name) => readFileSync(resolve(studio, name), 'utf8')
const films = new Map()
const body = () => {
  const text = read('source/article.md').replaceAll('\r\n', '\n')
  if (
    createHash('sha256').update(text).digest('hex') !==
    'aaef2b00d28038633269a0f7b3e3f0518bd18c4ad72ede1886c358b96cb0a0fd'
  )
    throw Error(
      'Unrecognized essay edition. Check the paragraph boundaries before reusing passage links.',
    )
  // The pinned download uses one line per paragraph. The header and two
  // illustration credits are typeset separately in the reader.
  const lines = text.split('\n').filter((line) => line && !/^[#>-]/.test(line))
  assert.equal(lines.length, paragraphIds.length)
  assert(paragraphIds.every((id, i) => !i || id > paragraphIds[i - 1]))
  assert.equal(passages[0].line, paragraphIds[0])
  assert(passages.every((p) => paragraphIds.includes(p.line)))
  return paragraphIds.map((id, i) => [id, lines[i]])
}
const essay = body()
const labels = Object.fromEntries(
  sections.flatMap((s) =>
    s.passages.map((p) => [p.id, (s.id === 'intro' ? 'Intro' : '§' + s.id) + ' · ' + p.topic]),
  ),
)
assert.equal(Object.keys(labels).length, passages.length)
assert(passages.every((p) => p.topic?.length))
assert.equal(new Set(Object.values(labels)).size, passages.length)
for (const p of passages) {
  if (!catalogue.some((j) => j.chapters.some((c) => c.refs.includes(p.id))))
    throw Error('Unreachable passage ' + p.id)
}
// Complete and validate the collection before replacing any playable page.
const pages = new Map()
const inputs = new Map()
const style = async (s) => (await transform(s, { loader: 'css', minify: true })).code
const filmCss = await style(
  shared('shared/ui.css') + shared('metabolism/style.css') + read('source/film.css'),
)
const template = shared('shared/page.html')
for (const [index, j] of catalogue.entries()) {
  const { id, folder } = j
  const next = catalogue[index + 1]
  const { story } = await import('./' + folder + '/story.ts')
  assert.equal(story.id, j.stem)
  assert.equal(j.title, story.title)
  assert.deepEqual(
    story.beats.map((b) => b.key || b.scene),
    j.chapters.map((c) => c.key),
  )
  for (const clip of clips.filter((c) => c.stem === story.id)) {
    const beat = story.beats.find((b) => b.key === clip.chapter)
    assert(
      beat &&
        clip.to <= beat.seconds &&
        !beat.takes?.some((t) => t.at > clip.from && t.at < clip.to),
      'Retimed preview cut in ' + story.title,
    )
  }
  const editorial = {
    series: j.series ?? id,
    next: next && { stem: next.stem, title: next.title, id: next.id },
    chapters: j.chapters.map(({ key, refs, title, extra }) => ({ key, refs, title, extra })),
    passageLabels: Object.fromEntries(
      j.chapters.flatMap((c) => c.refs.map((id) => [id, labels[id]])),
    ),
  }
  const locale = JSON.parse(read(folder + '/zh.json'))
  locale.scales = takeScales
  checkLocale(story, locale)
  const chinese = titles[j.stem]
  editorial.zh = {
    id: displayId(id),
    title: chinese.title,
    series: seriesZh[editorial.series],
    next: next && { stem: next.stem, id: displayId(next.id), title: titles[next.stem].title },
    chapters: editorial.chapters.map((c) => ({ ...c, title: chinese.chapters[c.key] })),
    passageLabels: Object.fromEntries(
      passages
        .filter((p) => Object.hasOwn(editorial.passageLabels, p.id))
        .map((p) => [p.id, p.prompt]),
    ),
  }
  const { outputFiles, metafile } = await build({
    stdin: {
      contents: `import {play} from './source/player.js'
      import {story} from './${folder}/story.ts'
      import {builders} from './${folder}/scenes.js'
      play(story,builders,${JSON.stringify(editorial)},${JSON.stringify(locale)})`,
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
  render(story, id, outputFiles, true)
  inputs.set(story.id, [
    metafile,
    [
      resolve(home, 'plan.md'),
      resolve(home, folder, 'zh.json'),
      resolve(home, 'source/catalogue.zh.json'),
      resolve(home, 'source/titles.mjs'),
      resolve(home, 'source/releases.mjs'),
      resolve(home, 'source/passages.mjs'),
      resolve(home, 'source/film.css'),
      resolve(studio, 'shared/ui.css'),
      resolve(studio, 'metabolism/style.css'),
      resolve(studio, 'shared/page.html'),
      resolve(studio, 'metabolism/panels.html'),
    ],
  ])
  films.set(id, story)
  console.log(story.id, story.title, story.duration + ' s')
}
function render(story, id, outputFiles, legacy) {
  const dots = story.beats
    .map((_, i) => `<circle cx="${9 + 10 * i}" cy="10" r="2.35" fill="#8aa6b0"/>`)
    .join('')
  const parts = {
    TITLE: story.title + ' · What Is Life?',
    ID: story.id,
    BRAND: `<a class="brand" href="index.html#${story.id}" aria-label="Back to all journeys"><svg viewBox="0 0 24 24"><path d="M16 4 8 12l8 8" stroke-width="2"/></svg>What Is Life?<span>${legacy ? id + ' · ' : ''}${story.title}</span></a>`,
    MAP: `<button id="map" aria-label="Chapter map"><svg viewBox="0 0 ${8 + 10 * story.beats.length} 20" aria-hidden="true">${dots}<g id="where"><circle id="spot" r="4" fill="#acebda"/></g></svg><span id="place"></span></button>`,
    EXTRA:
      shared('metabolism/panels.html') +
      '<div role="status" id="stale" hidden>That chapter is unavailable. <a href="index.html#' +
      story.id +
      '">Choose a chapter</a></div>',
  }
  const html = (
    legacy ? template : template.replace('<main id=film', '<main class=question id=film')
  )
    .replace(/<!--(TITLE|ID|BRAND|MAP|EXTRA)-->/g, (_, key) => parts[key])
    .replace('/*UI*/', () => (legacy ? filmCss : questionCss))
    .replace('/*LICENSE*/', () => shared('node_modules/three/LICENSE'))
    .replace('/*APP*/', () =>
      outputFiles[0].text.replaceAll('</script', '<\\/script').replace(/[ \t]+$/gm, ''),
    )
  pages.set(story.id + '.html', html)
}
const questionCss = await style(filmCss + read('explore/player.css') + read('explore/detour.css'))
for (const q of questions) {
  const cut = await compileQuestion(q)
  const { outputFiles, metafile } = await build({
    stdin: { contents: questionEntry(cut), resolveDir: home },
    nodePaths: [resolve(studio, 'node_modules')],
    bundle: true,
    write: false,
    metafile: true,
    target: 'es2022',
    minify: true,
    legalComments: 'none',
    loader: { '.glsl': 'text', '.txt': 'text' },
  })
  render(cut.story, q.slug, outputFiles, false)
  const paths = [
    'source/questions.mjs',
    'explore/cuts.mjs',
    'explore/compile.mjs',
    'explore/player.css',
    'explore/inserts.mjs',
    'source/film.css',
    'explore/detour.css',
    'film/cut.mjs',
    'source/passages.mjs',
    'source/direction.ts',
    ...cut.folders.flatMap((folder) => [folder + '/story.ts', folder + '/zh.json']),
  ]
  inputs.set(q.slug, [
    metafile,
    [
      ...paths.map((p) => resolve(home, p)),
      ...[
        'shared/page.html',
        'shared/ui.css',
        'metabolism/style.css',
        'metabolism/panels.html',
      ].map((p) => resolve(studio, p)),
    ],
  ])
  console.log(q.slug, cut.story.duration + ' s')
}
// The central film owns its performance and resolves detours against the register.
const central = await build({
  metafile: true,
  stdin: { contents: entry(films, read), resolveDir: home },
  nodePaths: [resolve(studio, 'node_modules')],
  bundle: true,
  write: false,
  target: 'es2022',
  minify: true,
  legalComments: 'none',
  loader: { '.glsl': 'text', '.txt': 'text' },
})
inputs.set('film', [
  central.metafile,
  [
    'film/compile.mjs',
    'film/context.mjs',
    'film/cut.mjs',
    'film/page.html',
    'film/style.css',
    'plan.md',
    'source/plan.mjs',
    'source/catalogue.zh.json',
    'source/direction.ts',
    '../../journeys/source/metabolism/evidence.ts',
    '../../journeys/source/metabolism/direction.ts',
    'source/questions.mjs',
    'source/releases.mjs',
    'source/passages.mjs',
    'source/titles.mjs',
    ...catalogue.flatMap(({ folder }) => [folder + '/story.ts', folder + '/zh.json']),
  ].map((name) => resolve(home, name)),
])
const centralStyle = await style(read('film/style.css'))
pages.set(
  'film.html',
  read('film/page.html')
    .replace('/*STYLE*/', () => centralStyle)
    .replace('/*LICENSE*/', () => shared('node_modules/three/LICENSE'))
    .replace('/*APP*/', () =>
      central.outputFiles[0].text.replaceAll('</script', '<\\/script').replace(/[ \t]+$/gm, ''),
    ),
)
async function pageScript(name) {
  const { outputFiles } = await build({
    entryPoints: [resolve(home, 'source/' + name + '.js')],
    bundle: true,
    minify: true,
    write: false,
    target: 'es2022',
  })
  return outputFiles[0].text
}
const css = await style(read('source/style.css') + read('explore/detour.css'))
pages.set('essay.html', reader(css, await pageScript('reader'), essay))
pages.set('index.html', explore(films, css, await pageScript('watch')))
const assets = siteFiles.filter((name) => !name.endsWith('.html'))
assert(
  readFileSync(resolve(home, 'site/preview.mp4')).includes(signature),
  'Preview cut list changed. Render the movie again.',
)
assert.deepEqual([...pages.keys(), ...assets].sort(), siteFiles.toSorted())
for (const name of assets) {
  if (!existsSync(resolve(home, 'site', name))) {
    if (local || flags.includes('--zip')) throw Error('Missing poster ' + name)
    console.warn('Capture the new poster with posters.mjs before packaging:', name)
  }
}
for (const [name, html] of pages) {
  assert.equal(html.split('mp.weixin.qq.com').length - 1, name === 'essay.html' ? 1 : 0)
  assert(!html.includes('file:///') && !html.includes(home), 'Nonportable address in ' + name)
}
mkdirSync(output, { recursive: true })
for (const [name, html] of pages)
  writeFileSync(resolve(output, name), html.replace(/[ \t]+$/gm, ''))
for (const [id, [metafile, extras]] of inputs) record(id, metafile, extras)
if (local)
  for (const name of assets) copyFileSync(resolve(home, 'site', name), resolve(output, name))
console.log('Original essay', output)
if (flags.includes('--zip')) {
  execFileSync(
    'python3',
    [resolve(home, 'archive.py'), ...(local ? ['--local'] : []), ...siteFiles],
    { stdio: 'inherit' },
  )
}
