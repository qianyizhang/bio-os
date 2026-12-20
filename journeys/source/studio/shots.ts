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
    chapter.takes?.some((t) => t.at <= offset + length / 2)
  )
    throw Error('Review sample crosses a cut in ' + film.id + ' ' + key)
  const at = chapter.start + offset
  return {
    film,
    chapter,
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
export const heredity = { letters: moment(crystal, 'letters', 13, 18, 'Base pairs', 'Bonds') }
shots.j01 = Object.values(heredity)
import { story as sunlight } from '../../../collections/what-is-life/sunlight/story.ts'
export const sunlightShots = {
  light: moment(sunlight, 'photon', 8, 12, 'From the Sun', 'Atmosphere'),
  pore: moment(sunlight, 'carbon', 16, 17, 'Carbon entry', 'Guard cell walls'),
  pump: moment(sunlight, 'isolation', 33, 26, 'A powered return', 'Box walls'),
  budget: moment(sunlight, 'planet', 35, 22, 'Radiation budget', 'Atmosphere'),
}
shots.j02 = Object.values(sunlightShots)
