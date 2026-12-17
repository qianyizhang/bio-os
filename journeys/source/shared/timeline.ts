// Every shot has its own playback duration and points into an authored motion
// track. Inserts have a local clock and keep the surrounding animation pose.
export type Segment = { id: string; from: number; to: number; seconds: number; insert?: boolean }
type Clip = Segment & { start: number; end: number }
export function timeline(segments: Segment[]) {
  let length = 0
  const clips: Clip[] = segments.map((segment) => {
    const start = length
    if (!(segment.seconds > 0) || segment.to < segment.from) throw Error(segment.id)
    length += segment.seconds
    return { ...segment, start, end: length }
  })
  function sample(time: number) {
    const elapsed = Math.min(length, Math.max(0, time))
    const clip = clips.find((k) => k.end > elapsed) ?? clips.at(-1)!
    const localSec = elapsed - clip.start,
      progress = localSec / clip.seconds
    return {
      ...clip,
      elapsed,
      localSec,
      progress,
      track: clip.from + (clip.to - clip.from) * progress,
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
  return { clips, length, sample, at, start }
}
const shot = (id: string, from: number, to: number, seconds = to - from): Segment => ({
  id,
  from,
  to,
  seconds,
})
const insert = (id: string, at: number, seconds: number): Segment => ({
  ...shot(id, at, at, seconds),
  insert: true,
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
  insert('right', 263, 52),
  shot('approach', 263, 271),
  shot('load', 271, 353),
  insert('left', 353, 46),
  shot('branch', 353, 359),
  shot('squeeze', 359, 402),
  shot('deliver', 402, 446),
  insert('return', 446, 28),
  shot('age', 446, 455),
  shot('clear', 455, 505, 58),
  shot('recycle', 505, 553, 60),
])
export const gene = timeline([
  insert('geography', 0, 20),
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
export const links = {
  cycle: [
    {
      id: 'rbc',
      file: 'RBC-lifecycle.html',
      title: 'Red cell life',
      at: (t: number) => blood.at(t >= 733 ? 94 : t >= 605 ? 81 : 69),
    },
    {
      id: 'dna',
      file: 'DNA-to-protein.html',
      title: 'DNA to protein',
      at: (t: number) => gene.at(t < 178 ? 29 : 7),
    },
  ],
  dna: [
    {
      id: 'cycle',
      file: 'Cell-division.html',
      title: 'Cell division',
      at: (t: number) => (t < 20 ? 26 : 101),
    },
    {
      id: 'rbc',
      file: 'RBC-lifecycle.html',
      title: 'Red cell life',
      at: (time: number) => (time >= gene.start('fold') ? blood.at(328) : blood.at(121)),
    },
  ],
  rbc: [
    {
      id: 'cycle',
      file: 'Cell-division.html',
      title: 'Cell division',
      at: (t: number) => (t < 63 ? 0 : t < 76 ? 94 : t < 84 ? 631 : t < 109 ? 762 : 54),
    },
    {
      id: 'dna',
      file: 'DNA-to-protein.html',
      title: 'DNA to protein',
      at: (time: number) => (time >= blood.start('load') ? gene.at(280) : gene.at(7)),
    },
  ],
}
