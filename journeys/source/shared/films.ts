import { blood, gene } from './timeline.ts'

type Film = {
  name: string
  title: string
  label: string
  description: string
  entry: string
  review: number
  related: Record<string, (seconds: number) => number>
  series?: 'The red cell' | 'Metabolism'
  rehearsal?: boolean
}

// Related moments use playback seconds. Only explicit relationships offer a jump and return.
export const films: Record<string, Film> = {
  dna: {
    series: 'The red cell',
    name: 'DNA-to-protein',
    title: 'DNA to protein · Human β-globin',
    label: 'DNA to protein',
    description: 'Read the gene on chromosome 11',
    entry: 'dna/movie.js',
    review: gene.at(195),
    related: {
      cycle: (t) => (t < 20 ? 26 : 101),
      rbc: (t) => (t >= gene.start('fold') ? blood.at(328) : blood.at(121)),
    },
  },
  rbc: {
    series: 'The red cell',
    name: 'RBC-lifecycle',
    title: 'Life of a red blood cell',
    label: 'Red cell life',
    description: 'Follow a daughter into circulation',
    entry: 'rbc/boot.js',
    review: 48,
    related: {
      cycle: (t) => (t < 63 ? 0 : t < 76 ? 94 : t < 84 ? 631 : t < 109 ? 762 : 54),
      diabetes: (t) => (t >= blood.start('age') ? 517 : 441),
      dna: (t) => (t >= blood.start('load') ? gene.at(280) : gene.at(7)),
    },
  },
  cycle: {
    series: 'The red cell',
    name: 'Cell-division',
    title: 'One cell becomes two · Human cell cycle',
    label: 'Cell division',
    description: 'See how two daughters inherit the gene',
    entry: 'cycle/movie.js',
    review: 473,
    related: {
      rbc: (t) => blood.at(t >= 733 ? 94 : t >= 605 ? 81 : 69),
      dna: (t) => gene.at(t < 178 ? 29 : 7),
    },
  },
  meal: {
    series: 'Metabolism',
    name: 'The-fate-of-a-meal',
    title: 'The fate of a meal · Human metabolism',
    label: 'After a meal',
    description: 'Follow the glucose in a grain of rice',
    entry: 'meal/movie.js',
    review: 165,
    related: {
      incretin: (t) => (t < 100 ? 4 : t < 300 ? 68 : 624),
      diabetes: (t) => (t < 300 ? 4 : t < 464 ? 69 : 168),
      beta: (t) => (t < 92 ? 21 : t < 308 ? 5 : t < 469 ? 445 : 110),
    },
  },
  beta: {
    series: 'Metabolism',
    name: 'The-sugar-thermostat',
    title: 'The sugar thermostat · A pancreatic beta cell',
    label: 'Insulin',
    description: 'See why a rise in glucose releases insulin',
    entry: 'beta/movie.js',
    review: 406,
    related: {
      incretin: (t) => (t < 106 ? 208 : t < 302 ? 323 : t < 432 ? 281 : 602),
      diabetes: (t) => (t < 107 ? 335 : t < 374 ? 225 : 182),
      meal: (t) => (t < 100 ? 76 : t < 374 ? 277 : 508),
    },
  },
  diabetes: {
    series: 'Metabolism',
    name: 'When-regulation-breaks',
    title: 'When regulation breaks · Diabetes',
    label: 'Diabetes',
    description: 'Understand two causes of high blood glucose',
    entry: 'diabetes/movie.js',
    review: 462,
    related: {
      incretin: (t) => (t < 274 ? 602 : t < 384 ? 351 : t < 440 ? 555 : 4),
      beta: (t) => (t >= 160 && t < 220 ? 460 : t >= 328 && t < 384 ? 68 : 490),
      meal: (t) => (t < 104 ? 375 : t < 160 ? 302 : t < 220 ? 493 : 12),
      rbc: (t) => (t >= 500 ? blood.start('age') : t >= 460 ? blood.at(328) : blood.at(119)),
    },
  },
  incretin: {
    series: 'Metabolism',
    name: 'A-message-from-the-gut',
    title: 'A message from the gut · GLP-1 and semaglutide',
    label: 'GLP-1',
    description: 'Trace a gut signal and a longer-lasting analogue',
    entry: 'incretin/movie.js',
    review: 231,
    related: {
      meal: (t) => (t < 58 ? 4 : t < 168 ? 163 : t < 204 ? 278 : t < 490 ? 448 : 78),
      beta: (t) => (t < 204 ? 63 : t < 274 ? 111 : t < 344 ? 356 : 401),
      diabetes: (t) => (t < 204 ? 238 : t < 378 ? 297 : 275),
    },
  },
  glp1: {
    name: 'GLP1-rehearsal',
    title: 'GLP-1 signal rehearsal',
    label: 'GLP-1',
    description: 'Inspect a signal case',
    entry: 'studio/rehearsal/movie.js',
    review: 4,
    related: {},
    rehearsal: true,
  },
}
export function destinations(id: string) {
  return Object.entries(films[id].related).map(([key, at]) => {
    const target = films[key]
    if (!target || key === id || target.rehearsal || !target.related[id])
      throw Error('Invalid companion route ' + id + ' → ' + key)
    return { id: key, at, file: target.name + '.html', title: target.label }
  })
}

// Number the released journeys in one place. A development rehearsal never
// changes the numbering, appears on the shelf or becomes a destination.
export const releases = Object.entries(films)
  .filter(([, f]) => !f.rehearsal)
  .map(([id, film], index) => ({ id, ...film, number: String(index + 1).padStart(2, '0') }))
