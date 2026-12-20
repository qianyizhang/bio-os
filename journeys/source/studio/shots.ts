import { story as insulin } from '../beta/story.ts'

// Register the event relative to its cut. The bench and capture suite consume
// the same moment. Record the asset's module in the shelf, not a second list
// of assumed consumers.
function beta(name: string, seconds: number, label: string, length: number) {
  const chapter = insulin.beats.find((b) => b.short === name)
  if (!chapter || seconds < length / 2 || seconds + length / 2 > chapter.seconds)
    throw Error('Review interval leaves the shot ' + name)
  return { chapter, label, length, at: chapter.start + seconds, film: insulin }
}
export const samples = {
  sensing: beta('Sense', 41, 'Inside a beta cell', 10),
  release: beta('Release', 26, 'Granule release', 20),
}
export const shots: Record<string, { label: string; at: number }[]> = {
  beta: Object.values(samples),
  cycle: [{ label: 'DNA around histones', at: 136 }],
}
