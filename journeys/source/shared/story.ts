export type Source = { title: string; url: string; note: string }
export type Term<Key extends string> = {
  name: string
  color: string
  description: string
  labels: string[]
  ref: Key
}

type Chapter = {
  start: number
  short: string
  place: string
  title: string
  fact: string
  detail: string
  sources: string
}
type Cue = { at: number; text: string }
export type GeneChapter = Chapter & {
  scene: number
  motion: number
  vocab: string
  cues: Cue[]
}
export type BloodChapter = Chapter & {
  life: string
  cues: (Cue & { focus: string })[]
}
