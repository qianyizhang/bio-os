import { readFileSync } from 'node:fs'
import { passages } from './passages.mjs'

// The editorial table owns chapter identities and essay destinations. Fail on
// a malformed row rather than silently dropping a chapter during production.
export function readPlan(markdown) {
  const journeys = []
  let series, journey
  const keys = new Set(passages.map((p) => p.id))
  for (const line of markdown.split('\n')) {
    let match = line.match(/^## ([IV]+) · (.+)$/)
    if (match) {
      series = match[2]
      journey = undefined
    } else if ((match = line.match(/^###? (\d\d|Prologue|Epilogue) · (.+)$/))) {
      const [, id, title] = match
      if (journeys.some((j) => j.id === id)) throw Error('Repeated journey ' + id)
      journey = { id, title, series: /^\d/.test(id) ? series : null, chapters: [] }
      journeys.push(journey)
    } else if ((match = line.match(/^\*(.+?)\* (.+)$/))) {
      Object.assign(journey, { question: match[1], direction: match[2] })
    } else if (line.startsWith('|') && !line.startsWith('| Key ') && !line.startsWith('| ---')) {
      const row = line.match(/^\| ([a-z]+) \| ([^|]+) \| ([\w. ]+) \| ([^|]+) \|$/)
      if (!row || !journey?.question) throw Error('Invalid chapter row ' + line)
      const [, key, title, read, direction] = row
      const refs = read.split(' ')
      if (refs.some((id) => !keys.has(id)) || journey.chapters.some((c) => c.key === key))
        throw Error('Unknown passage or repeated key ' + line)
      journey.chapters.push({
        key,
        title: title.replace(/ \+$/, ''),
        extra: title.endsWith(' +'),
        refs,
        direction,
      })
    }
  }
  if (
    !journeys.length ||
    journeys.some((j) => !j.chapters.length || (!j.series && /^\d/.test(j.id)))
  )
    throw Error('Incomplete journey plan')
  return journeys
}
export const plan = readPlan(readFileSync(new URL('../plan.md', import.meta.url), 'utf8'))
