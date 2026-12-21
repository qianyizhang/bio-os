import type { Source } from '../shared/story.ts'
import { timeline } from '../shared/timeline.ts'

type Word = {
  name: string
  label: string
  description: string
  ref: string
  color: string
  labels: string[]
}
export function term(label: string, name: string, description: string, ref: string, color = 'a'): Word {
  return { label, name: name || label, description, ref, color, labels: [label] }
}
export function cue(at: number, focus: string, title: string, text: string, source = '') {
  return { at, focus, title, text, source }
}
type Cue = ReturnType<typeof cue>
type Comparison = {
  name: string
  at: number
  options: { name: string; result: string; focus?: string; source?: string }[]
  question: string
  limit: string
}
export type Chapter = {
  short: string
  scene: string
  seconds: number
  place: string
  site: string
  scale: string
  scope: string
  mechanism: [string, string, string]
  sources: string
  cues: Cue[]
  compare?: Comparison
  takes?: { at: number; scene: string; offset?: number; scale?: string }[]
  offset?: number
  resistant?: boolean
  dissolve?: number
  reveal?: boolean
  protein?: boolean
}
type Film = {
  id: string
  title: string
  scope: string
  refs: Record<string, Source>
  terms: Record<string, Word>
  chapters: Chapter[]
}
// One source of playback times for chapter jumps, glossary, map and camera.
// A cue may focus two subjects. The first is also offered under Look closer.
export function direct({ chapters, terms, refs, ...film }: Film) {
  const track = timeline(chapters.map((c) => ({ ...c, id: c.short, from: 0, to: c.seconds })))
  const targets: Record<string, { time: number; title: string }> = {}
  const beats = track.clips.map((ch, index) => {
    const error = (why: string) => {
      throw Error(film.id + ' / ' + ch.short + ' / ' + why)
    }
    if (!ch.cues.length || ch.cues[0].at !== 0) error('Missing opening cue')
    for (const [i, cut] of (ch.takes ?? []).entries()) {
      if (!ch.cues.some((c) => c.at === cut.at) || cut.at <= (ch.takes?.[i - 1]?.at ?? 0))
        error('A camera cut must start on a new cue')
    }
    if (
      ch.compare &&
      (!(ch.compare.at >= 0 && ch.compare.at < ch.seconds) || ch.compare.options.length < 2)
    )
      error('Invalid comparison')
    const vocab = new Set<string>()
    const cues = ch.cues.map((c, i) => {
      const end = ch.cues[i + 1]?.at ?? ch.seconds
      if (!(c.at < end)) error('Check cue ' + c.title)
      for (const key of c.focus.split(' ')) {
        if (!terms[key] || !refs[terms[key].ref]) error('Unknown term/source ' + key)
        vocab.add(key)
        targets[key] ??= { time: ch.start + (c.at + end) / 2, title: ch.short }
      }
      return { ...c, end }
    })
    for (const choice of ch.compare?.options ?? []) {
      if (choice.focus && !vocab.has(choice.focus)) error('Unknown experiment target ' + choice.focus)
    }
    const citations = [
      ch.sources,
      ...ch.cues.map((c) => c.source),
      ...(ch.compare?.options.map((c) => c.source || '') ?? []),
    ]
    for (const id of citations.join(' ').split(' ').filter(Boolean))
      if (!refs[id]) error('Unknown evidence ' + id)
    return {
      ...ch,
      dissolve: ch.dissolve ?? 1.15,
      index,
      cues,
      vocab: [...vocab].join(' '),
      title: cues[0].title,
    }
  })
  for (const key of Object.keys(terms))
    if (!targets[key]) throw Error(film.id + ' / Unreachable term ' + key)
  return { ...film, terms, refs, beats, duration: track.length, targets }
}
