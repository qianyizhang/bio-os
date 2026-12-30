import { questions } from '../source/questions.mjs'
import assert from 'node:assert/strict'
import { context, credits, notes } from './context.mjs'
import { chapters, focus, duration } from './cut.mjs'
import { catalogue } from '../source/releases.mjs'
import { passages } from '../source/passages.mjs'
import { titles } from '../source/titles.mjs'

// Resolve each detour once. The running film needs neither a journey's
// choreography nor its clock. A chapter change never retimes a performance.
export function compile(films, read) {
  const sources = new Map(),
    refs = {}
  for (const { id, folder, stem, chapters: register } of catalogue) {
    const story = films.get(id)
    const locale = JSON.parse(read(folder + '/zh.json'))
    for (const b of story.beats)
      sources.set(folder + '.' + b.key, {
        b,
        folder,
        stem,
        story,
        locale,
        title: register[b.index].title,
      })
  }
  const segments = focus.map(([start, key, lines], i) => {
    const end = focus[i + 1]?.[0] ?? duration
    assert(start < end && start >= 0, key)
    const { journey, passage, offset = 0, label, scope, refs: selected } = context[key]
    assert(sources.has(journey), 'Missing journey chapter ' + journey)
    const { b, folder, stem, story, locale, title } = sources.get(journey)
    assert(offset >= 0 && offset < b.seconds, journey)
    assert(
      passages.some((p) => p.id === passage),
      passage,
    )
    const ids = (selected ?? b.sources)
      .split(' ')
      .filter(Boolean)
      .map((id) => {
        const { title, note, url } = story.refs[id]
        assert(/^https?:$/.test(new URL(url).protocol) && locale.notes[id])
        const ref = folder + '.' + id
        refs[ref] = { title, url, note: notes[ref] ?? [note, locale.notes[id]] }
        return ref
      })
    const cues = lines.map(([at, out, en, zh], j) => {
      assert(at >= (lines[j - 1]?.[1] ?? start) && at < out && out <= end, key + ' ' + at)
      assert(en && zh)
      return { at, out, text: [en, zh] }
    })
    const deeper = questions.find((q) => q.watch === key)
    const invitation = deeper
      ? { title: deeper.question, href: deeper.slug + '.html#chapter=' + deeper.chapters[0][0] }
      : key === 'genome'
        ? {
            title: ['Who builds the mitochondrial ribosome?', '谁制造线粒体核糖体？'],
            href: 'j10.html#chapter=traces&offset=50',
          }
        : null
    return {
      invitation,
      start,
      end,
      key,
      cues,
      label,
      passage,
      ids,
      title: context[key].destination ?? [title, titles[stem].chapters[b.key]],
      scope: scope ?? [b.scope, locale.beats[b.key].scope],
      href: stem + '.html#chapter=' + b.key + (offset ? '&offset=' + offset : ''),
    }
  })
  assert.equal(segments[0].start, 0)
  assert.equal(new Set(segments.map((s) => s.key)).size, segments.length)
  assert.equal(chapters[0].start, 0)
  assert.equal(new Set(chapters.map((p) => p.key)).size, chapters.length)
  for (const [i, { start, card }] of chapters.entries()) {
    assert(segments.some((s) => s.start === start))
    assert(start <= card[0] && card[0] < card[1] && card[1] <= (chapters[i + 1]?.start ?? duration))
    assert(!segments.some((s) => s.cues.some(({ at, out }) => at < card[1] && out > card[0])))
  }
  return { chapters, segments, duration, refs, credits }
}

export function entry(films, read) {
  return `import {screen} from './film/screen.js'; screen(${JSON.stringify(compile(films, read))})`
}
