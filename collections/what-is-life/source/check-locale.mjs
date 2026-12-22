import assert from 'node:assert/strict'
import { localize } from './localize.mjs'
import { titles } from './titles.mjs'
import { sections } from './passages.mjs'
import guide from './guide.en.json' with { type: 'json' }

function sameKeys(record, keys) {
  assert.deepEqual(Object.keys(record).sort(), keys.toSorted())
}
function text(value) {
  assert(typeof value === 'string' && value.trim() && !/[<>]/.test(value), 'Check localized text ' + value)
}
function marked(value, source) {
  const tags = /<([brgacv])>([^<>]+)<\/\1>/g
  text(value.replace(tags, '$2'))
  const colors = (s) => [...s.matchAll(tags)].map((m) => m[1]).sort()
  assert.deepEqual(colors(value), colors(source), 'Mismatched highlight in ' + value)
}

sameKeys(guide, sections.flatMap((s) => [s.id, ...s.passages.map((p) => p.id)]))
Object.values(guide).forEach(text)

export function checkLocale(story, locale) {
  const title = titles[story.id]
  text(title.title)
  text(title.question)
  const keys = story.beats.map((b) => b.key)
  sameKeys(title.chapters, keys)
  Object.values(title.chapters).forEach(text)
  sameKeys(locale.beats, keys)
  sameKeys(locale.terms, Object.keys(story.terms))
  sameKeys(locale.notes, Object.keys(story.refs))
  text(locale.scope)
  text(locale.credits)
  for (const term of Object.values(locale.terms)) {
    assert.equal(term.length, 3)
    term.forEach(text)
  }
  Object.values(locale.notes).forEach(text)
  for (const b of story.beats) {
    const t = locale.beats[b.key]
    sameKeys(t.cues, b.cues.map((c) => String(c.at)))
    assert.equal(t.mechanism.length, 3)
    ;[t.short, t.scale, t.place, t.scope, ...t.mechanism].forEach(text)
    for (const c of b.cues) {
      const [title, body] = t.cues[c.at]
      text(title)
      marked(body, c.text)
    }
    assert.equal(!!t.compare, !!b.compare)
    if (b.compare) {
      sameKeys(t.compare, ['name', 'question', 'limit', 'options'])
      const { name, question, limit, options } = t.compare
      ;[name, question, limit].forEach(text)
      assert.equal(options.length, b.compare.options.length)
      options.forEach(([label, result], i) => {
        text(label)
        marked(result, b.compare.options[i].result)
      })
    }
  }
  for (const b of localize(story, locale).beats)
    for (const take of b.takes ?? []) if ('scale' in take) text(take.scale)
}
