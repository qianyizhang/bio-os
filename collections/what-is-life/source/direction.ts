import { direct, type Chapter, cue, term } from '../../../journeys/source/metabolism/direction.ts'
import type { Source } from '../../../journeys/source/shared/story.ts'
export { cue, term }
export { paper, pmc, book, cite, pdb } from '../../../journeys/source/metabolism/evidence.ts'

type Cut = Omit<Chapter, 'site'> & { key?: string }
export function journey(data: {
  id: string
  title: string
  scope: string
  credits: string
  prepare?: string[]
  terms: Record<string, ReturnType<typeof term>>
  refs: Record<string, Source>
  chapters: Cut[]
}) {
  const { credits, prepare, chapters, ...film } = data
  for (const ch of chapters) {
    if (!ch.sources.trim() || !ch.scope.trim())
      throw Error('Missing scope or evidence for ' + ch.short)
    if (ch.cues.some((c) => /[<>]/.test(c.title))) throw Error('Cue headings are plain text')
    if (ch.compare && !ch.cues.some((c) => ch.compare!.at >= c.at))
      throw Error('Missing comparison cue')
  }
  for (const source of Object.values(data.refs)) {
    if (!/^https?:$/.test(new URL(source.url).protocol) || !source.note.trim())
      throw Error('Check ' + source.title)
  }
  const story = direct({ ...film, chapters: chapters.map((ch) => ({ ...ch, site: ch.scene })) })
  return {
    ...story,
    credits,
    prepare,
    beats: story.beats.map((b, i) => ({ ...b, key: chapters[i].key ?? b.scene })),
  }
}
