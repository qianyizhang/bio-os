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

import { story as river } from '../../../collections/what-is-life/river/story.ts'

export function moment(
  film: typeof river,
  key: string,
  offset: number,
  length: number,
  label: string,
  layer: string,
) {
  const chapter = film.beats.find((b) => b.key === key)
  if (
    !chapter ||
    offset < length / 2 ||
    offset + length / 2 > chapter.seconds ||
    !Number.isFinite(offset + length) ||
    length <= 0 ||
    chapter.takes?.some((t) => t.at > offset - length / 2 && t.at <= offset + length / 2)
  )
    throw Error('Review sample crosses a cut in ' + film.id + ' ' + key)
  const at = chapter.start + offset
  // Isolate a single take. The stage needs its original starting offset,
  // while the bench supplies its own scene name and its own clock.
  const take = chapter.takes?.findLast((t) => t.at <= offset)
  return {
    film,
    chapter: { ...chapter, ...take, takes: undefined, takeAt: take?.at ?? 0 },
    at,
    length,
    label,
    layer,
    href:
      '../collections/what-is-life/site/' + film.id + '.html#chapter=' + key + '&offset=' + offset,
  }
}
export const identity = {
  window: moment(river, 'genome', 4, 8, 'Opening the cell', 'Cell envelope'),
  change: moment(river, 'turnover', 23, 20, 'Protein renewal', 'Cristae'),
  package: moment(river, 'chromatin', 17, 16, 'DNA packaging', 'Histone core'),
}
shots.j04 = Object.values(identity)
import { story as turbine } from '../../../collections/what-is-life/turbine/story.ts'
export const machinery = {
  turn: moment(turbine, 'turn', 19, 12, 'Rotor and support', 'Membrane'),
  leak: moment(turbine, 'leak', 23, 16, 'Bypass', 'Membrane'),
}
shots.j03 = Object.values(machinery)
import { story as clock } from '../../../collections/what-is-life/clock/story.ts'
export const timing = {
  forms: moment(clock, 'forms', 24, 28, 'Two sites', 'Molecular context'),
  globe: moment(clock, 'planet', 14, 20, 'Terminator', 'Atmosphere'),
}
shots.j08 = Object.values(timing)
import { story as inheritance } from '../../../collections/what-is-life/inheritance/story.ts'
export const earlyEarth = moment(inheritance, 'earth', 18, 14, 'Early Earth', 'Atmosphere')
shots.j11 = [
  earlyEarth,
  moment(inheritance, 'breath', 31, 14, 'Air to blood', 'Background alveoli'),
]
import { story as crystal } from '../../../collections/what-is-life/crystal/story.ts'
export const heredity = {
  translation: moment(crystal, 'message', 34, 18, 'Peptide transfer', 'Ribosome'),
  letters: moment(crystal, 'letters', 13, 18, 'Base pairs', 'Bonds'),
}
shots.j01 = Object.values(heredity)
import { story as sunlight } from '../../../collections/what-is-life/sunlight/story.ts'
export const sunlightShots = {
  light: moment(sunlight, 'photon', 8, 12, 'From the Sun', 'Atmosphere'),
  pore: moment(sunlight, 'carbon', 16, 17, 'Carbon entry', 'Guard cell walls'),
  pump: moment(sunlight, 'isolation', 33, 26, 'A powered return', 'Box walls'),
  budget: moment(sunlight, 'planet', 35, 22, 'Radiation budget', 'Atmosphere'),
}
shots.j02 = Object.values(sunlightShots)
import { story as lineage } from '../../../collections/what-is-life/lineage/story.ts'
export const origins = {
  elephant: moment(lineage, 'elephant', 13, 20, 'A trunk in motion', 'Landscape'),
  egg: moment(lineage, 'egg', 22, 20, 'Stored material', 'Coat and cytoplasm'),
  division: moment(lineage, 'beginning', 45, 26, 'Two spindles', 'Egg coat'),
  section: moment(lineage, 'building', 50, 22, 'Section', 'Egg coat'),
}
shots.j05 = Object.values(origins)
import { story as newborn } from '../../../collections/what-is-life/newborn/story.ts'
export const ages = {
  years: moment(newborn, 'oocyte', 30, 26, 'A life in years', 'Cortex and follicle'),
  slide: moment(newborn, 'renewal', 32, 32, 'Up the villus', 'Adjacent cells'),
  brain: moment(newborn, 'brain', 29, 30, 'A shared trace', 'Neighboring cells'),
}
shots.j06 = Object.values(ages)
import { story as death } from '../../../collections/what-is-life/death/story.ts'
export const loss = {
  chain: moment(death, 'carrier', 25, 24, 'Electron handoff', 'Inner membrane'),
  move: moment(death, 'release', 24, 28, 'Outer membrane', 'Membrane interior'),
  assembly: moment(death, 'release', 55, 20, 'Seven sites', 'Apaf-1'),
  branch: moment(death, 'axon', 41, 23, 'Distal axon', 'Proximal axon'),
}
shots.j07 = Object.values(loss)
import { story as chase } from '../../../collections/what-is-life/chase/story.ts'
export const ecology = {
  stride: moment(chase, 'chase', 12, 19, 'Following the hunter', 'Grassland'),
  bend: moment(chase, 'chase', 56, 25, 'Turning circle', 'Running pair'),
  bill: moment(chase, 'limits', 20, 20, 'Seed access', 'Wings and branch'),
  species: moment(chase, 'worlds', 20, 20, 'With squirrels', 'Branch'),
}
shots.j09 = Object.values(ecology)
import { story as partners } from '../../../collections/what-is-life/partners/story.ts'
export const partnerships = {
  traces: moment(partners, 'traces', 14, 15, 'Genome in the matrix', 'Cristae'),
  protein: moment(partners, 'traces', 54, 20, 'RNA and proteins', 'Protein'),
  mature: moment(partners, 'labor', 16, 26, 'Division of labor', 'Outer shell'),
  turn: moment(partners, 'labor', 44, 22, 'Four lips turn', 'Front cutaway'),
  next: moment(partners, 'unit', 24, 30, 'Two generations', 'Outer shell'),
}
shots.j10 = Object.values(partnerships)
import { story as memory } from '../../../collections/what-is-life/memory/story.ts'
export const histories = {
  shore: moment(memory, 'moment', 22, 26, 'A kite at dusk', 'Landscape'),
  contact: moment(memory, 'lifetime', 39, 24, 'Synaptic turnover', 'Membranes'),
  cell: moment(memory, 'cell', 26, 26, 'Cellular history', 'Cell envelope'),
  machinery: moment(memory, 'ancestry', 47, 24, 'Two motors', 'Captions'),
  flows: moment(memory, 'flows', 39, 30, 'Energy and descent', 'Captions'),
}
shots.j12 = Object.values(histories)
import { story as prologue } from '../../../collections/what-is-life/prologue/story.ts'
import { story as epilogue } from '../../../collections/what-is-life/epilogue/story.ts'
export const openingShots = {
  cards: moment(prologue, 'conjectures', 21, 26, 'A thousand cards', 'Other cards'),
  lines: moment(prologue, 'unease', 24, 24, 'Two predictions', 'Paper and desk'),
  hall: moment(prologue, 'dublin', 22, 39, 'A seat in Dublin', 'Room and furniture'),
  puzzle: moment(prologue, 'puzzles', 9, 16, 'The first puzzle', 'Bonds'),
}
export const closingShots = {
  mean: moment(epilogue, 'answer', 32, 21, 'One mean', 'Grid'),
  planet: moment(epilogue, 'question', 8, 15, 'From orbit', 'Atmosphere'),
  cards: moment(epilogue, 'abundance', 9, 15, 'One card left', 'Other cards'),
  ring: moment(epilogue, 'abundance', 41, 8, 'In the tube', 'All six chains'),
  underline: moment(epilogue, 'next', 15, 24, 'Underline', 'Paper and desk'),
  kite: moment(epilogue, 'next', 38, 18, 'On the shore', 'Landscape'),
}
shots.prologue = Object.values(openingShots)
shots.epilogue = Object.values(closingShots)
