import { clocks } from './runtime/clock.ts'
// Every shot has its own playback duration and points into an authored motion
// track. Inserts have a local clock and keep the surrounding animation pose.
export type Segment = {
  id: string
  from: number
  to: number
  seconds: number
  insert?: boolean
  inspection?: { title: string; at: Record<string, number>; closer: string }
}
export function timeline<T extends Segment>(segments: T[]) {
  if (!segments.length) throw Error('Empty timeline')
  const seen = new Set<string>()
  let length = 0
  const clips = segments.map((segment) => {
    const start = length
    if (
      seen.has(segment.id) ||
      !(segment.seconds > 0) ||
      segment.to < segment.from ||
      ![segment.seconds, segment.from, segment.to].every(Number.isFinite)
    )
      throw Error('Invalid shot ' + segment.id)
    seen.add(segment.id)
    for (const [key, t] of Object.entries(segment.inspection?.at ?? {})) {
      if (!(t >= 0 && t < segment.seconds)) throw Error('Outside shot ' + segment.id + ': ' + key)
    }
    length += segment.seconds
    return { ...segment, start, end: length }
  })
  function sample(time: number) {
    const elapsed = Math.min(length, Math.max(0, time))
    const clip = clips.find((k) => k.end > elapsed) ?? clips.at(-1)!
    const localSec = elapsed - clip.start,
      progress = localSec / clip.seconds
    const track = clip.from + (clip.to - clip.from) * progress
    return {
      ...clip,
      ...clocks(elapsed, track),
      elapsed,
      localSec,
      progress,
      track,
    }
  }
  const at = (coord: number) => {
    const c = clips.find((k) => !k.insert && coord >= k.from && coord < k.to)
    return c ? c.start + (c.seconds * (coord - c.from)) / (c.to - c.from) : coord < 0 ? 0 : length
  }
  const start = (id: string) => {
    const c = clips.find((k) => k.id === id)
    if (!c) throw Error(id)
    return c.start
  }
  function target(key: string, preferred?: string) {
    const matches = clips.filter((c) => c.inspection && Object.hasOwn(c.inspection.at, key))
    const clip = matches.find((c) => c.id === preferred) ?? matches[0]
    if (clip?.inspection)
      return { title: clip.inspection.title, time: clip.start + clip.inspection.at[key] }
  }
  return { clips, length, sample, at, start, target }
}
const shot = (id: string, from: number, to: number, seconds = to - from): Segment => ({
  id,
  from,
  to,
  seconds,
})
const insert = (
  id: string,
  at: number,
  seconds: number,
  inspection: Segment['inspection'],
): Segment => ({
  ...shot(id, at, at, seconds),
  insert: true,
  inspection,
})
// Authored coordinates stay fixed when playback durations change.
export const openingEnd = 63
export const offset = openingEnd - 50
export const blood = timeline([
  shot('signal', 0, openingEnd),
  shot('divide', openingEnd, 109),
  shot('globin', 109, 149),
  shot('exit', 149, 194, 52),
  shot('mature', 194, 237),
  shot('shape', 237, 263),
  insert('right', 263, 52, {
    title: 'Right heart',
    closer: 'valves',
    at: { vena: 9, atrium: 12, ventricle: 25, valves: 18, pulmonary: 41 },
  }),
  shot('approach', 263, 271),
  shot('load', 271, 353),
  insert('left', 353, 46, {
    title: 'Left heart',
    closer: 'valves',
    at: { pulmonary: 5, atrium: 12, valves: 16, ventricle: 25, aorta: 32 },
  }),
  shot('branch', 353, 359),
  shot('squeeze', 359, 402),
  shot('deliver', 402, 446),
  insert('return', 446, 28, { title: 'Return', closer: 'vena', at: {} }),
  shot('age', 446, 455),
  shot('clear', 455, 505, 58),
  shot('recycle', 505, 553, 60),
])
export const gene = timeline([
  insert('geography', 0, 20, { title: 'Red marrow', closer: 'nucleus', at: { marrow: 8 } }),
  shot('cell', 0, 23, 30),
  shot('helix', 23, 45, 32),
  shot('copy', 45, 76, 41),
  shot('process', 76, 104, 37),
  shot('export', 104, 130, 40),
  shot('start', 130, 156, 35),
  shot('build', 156, 195, 55),
  shot('many', 195, 220, 33),
  shot('stop', 220, 238, 25),
  shot('fold', 238, 266, 40),
  shot('assemble', 266, 286, 32),
  shot('output', 286, 300, 21),
])
