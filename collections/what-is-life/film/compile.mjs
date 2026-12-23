import assert from 'node:assert/strict'
import { scopes, references } from './context.mjs'
import { chapters, duration } from './cut.mjs'
import { catalogue } from '../source/releases.mjs'
import { passages } from '../source/passages.mjs'
import { titles } from '../source/titles.mjs'

// Keep the edit independent of the order in Explore. Only the build needs
// the old slugs and take boundaries. The browser gets resolved scene clocks.
export function compile(films, read) {
  const evidence = {},
    credits = {},
    builders = new Map(),
    cuts = []
  const sources = new Map()
  for (const { id, folder, stem, chapters: register } of catalogue) {
    const story = films.get(id)
    const locale = JSON.parse(read(folder + '/zh.json'))
    for (const b of story.beats) {
      const entry = register[b.index]
      sources.set(folder + '.' + b.key, { b, folder, stem, story, locale, passage: entry.refs[0] })
    }
  }
  function resolve(key) {
    const source = sources.get(key)
    assert(source, 'Missing source chapter ' + key)
    return source
  }
  const paths = chapters.map(({ cues, deeper, ...chapter }) => {
    const target = resolve(deeper)
    assert(passages.some((p) => p.id === chapter.passage))
    for (const [stamp, key, from, to, en, zh, original] of cues) {
      const [minutes, seconds] = stamp.split(':').map(Number)
      const start = minutes * 60 + seconds
      assert(seconds < 60 && start < duration && start > (cuts.at(-1)?.start ?? -1), stamp)
      assert(en && zh && from >= 0 && from < to, key)
      const { b, folder, stem, story, locale, passage } = resolve(key)
      const scene = b.takes?.findLast((t) => t.at <= from)
      if (!original) {
        assert(to <= b.seconds, 'Outside chapter at ' + stamp)
        assert(!b.takes?.some((t) => t.at > from && t.at < to), 'Crossed take at ' + stamp)
      }
      const name = original || folder + '.' + (scene?.scene ?? b.scene)
      builders.set(name, original ? ['original', original] : name.split('.'))
      const origin = original ? 0 : (scene?.at ?? 0)
      cuts.push({ start, key, scene: name, from: from - origin, to: to - origin, text: [en, zh] })
      if (!evidence[key]) {
        const chinese = locale.beats[b.key]
        evidence[key] = {
          title: [b.title, titles[stem].chapters[b.key]],
          passage: key === 'epilogue.question' ? '10.ai' : passage,
          scope: scopes[key] ?? [b.scope, chinese.scope],
          refs: (references[key] ?? b.sources).split(' ').map((id) => {
            const { title, note, url } = story.refs[id]
            assert(/^https?:$/.test(new URL(url).protocol) && locale.notes[id])
            return { title, url, note: [note, locale.notes[id]] }
          }),
        }
        credits[folder] = [story.credits, locale.credits]
      }
    }
    return {
      ...chapter,
      start: cuts.at(-cues.length).start,
      href: target.stem + '.html#chapter=' + target.b.key,
    }
  })
  assert.equal(paths[0].start, 0)
  assert.equal(new Set(paths.map((p) => p.key)).size, paths.length)
  for (const [i, cut] of cuts.entries()) {
    const next = cuts[i + 1]
    cut.end = next?.start ?? duration
    cut.seconds = cut.end - cut.start
    cut.dissolve = !next || (next.scene === cut.scene && next.from === cut.to) ? 0 : 0.85
    // Steady-camera playback samples a fixed view for each editorial cue.
    cut.cues = [{ at: 0, end: cut.seconds }]
  }
  return { paths, cuts, duration, evidence, credits, builders }
}

export function entry(films, read) {
  const { builders, ...edit } = compile(films, read)
  const folders = new Set([...builders.values()].map(([folder]) => folder))
  const imports = [...folders].map((folder) => {
    const module = folder === 'original' ? 'film' : folder
    return `import {builders as ${folder}} from './${module}/scenes.js'`
  })
  const fields = [...builders].map(([key, [folder, scene]]) => `'${key}':${folder}.${scene}`)
  return `import {screen} from './film/screen.js'
    ${imports.join('\n')}
    screen(${JSON.stringify(edit)}, {${fields.join(',')}})`
}
