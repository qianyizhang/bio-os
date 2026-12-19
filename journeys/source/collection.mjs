// The collection is just a local directory. Film durations come from the
// same clocks as the players and the artwork is sampled from their clean views.
import { releases } from './shared/films.ts'
import { blood, gene } from './shared/timeline.ts'
import { duration as division } from './cycle/story.ts'

const moments = {
  dna: ['How does a cell read the instructions for beta-globin?', gene.at(56), 'Watch RNA take shape'],
  rbc: [
    'How does one red cell carry oxygen through the body?',
    blood.start('right') + 18,
    'Enter the right heart',
  ],
  cycle: ['How do two daughter cells inherit the same instructions?', 473, 'Inspect a chromosome'],
  meal: ['Where does the glucose in a grain of rice go?', 165, 'Open an intestinal villus'],
  beta: ['How does a beta cell know when to release insulin?', 'Release', 'Compare the fusion pore'],
  diabetes: ['Why can glucose be high even before breakfast?', 'Muscle', 'Compare insulin responses'],
  incretin: [
    'How does a gut hormone work, and what makes semaglutide last?',
    'Bind',
    'Compare GLP-1 and the drug',
  ],
}

const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
export async function collection(template) {
  const groups = new Map()
  for (const f of releases) {
    const story = f.series === 'Metabolism' ? (await import('./' + f.id + '/story.ts')).story : null
    const duration = story?.duration ?? { dna: gene.length, rbc: blood.length, cycle: division }[f.id]
    if (!groups.has(f.series)) groups.set(f.series, [])
    groups.get(f.series).push({ ...f, duration, story })
  }
  const link = (f, t) => f.name + '.html' + (t === undefined ? '' : '#journey=1&amp;at=' + t)
  const film = (id) => releases.find((f) => f.id === id)
  const cards = (series) =>
    groups
      .get(series)
      .map((f) => {
        const [question, visit, detail] = moments[f.id]
        const beat = f.story?.beats.find((b) => b.short === visit)
        const at = beat?.compare ? beat.start + beat.compare.at : visit
        if (!(at >= 0 && at < f.duration)) throw Error('Check the collection link for ' + f.id)
        return `<article data-film="${f.id}">
      <a class="watch" href="${link(f)}">
        <span class="still"><img src="previews/${f.id}.webp" width="960" height="600" alt="">
          <span class="play"><svg aria-hidden="true"><use href="#play"/></svg></span>
          <time datetime="PT${f.duration}S">${clock(f.duration)}</time>
        </span>
        <h3><small>${f.number}</small>${f.title.split(' · ')[0]}</h3>
        <p>${question}</p>
      </a>
      <a class="moment" href="${link(f, at)}${beat?.compare ? '&amp;compare=1' : ''}"><span>${clock(at)}</span>${detail}<svg aria-hidden="true"><use href="#jump"/></svg></a>
    </article>`
      })
      .join('\n')
  const times = (series) => clock(groups.get(series).reduce((t, f) => t + f.duration, 0))
  const parts = {
    MEAL: link(film('meal')),
    DNA: link(film('dna')),
    ISLET: link(film('beta'), 91),
    HEMOGLOBIN: link(film('rbc'), 389),
    OXYGEN: link(film('rbc'), blood.at(328)),
    A1C: link(film('diabetes'), 481),
    METABOLISM: cards('Metabolism'),
    RED_CELL: cards('The red cell'),
    METABOLISM_TIME: times('Metabolism'),
    RED_CELL_TIME: times('The red cell'),
  }
  return template.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_, key) => {
    if (!parts[key]) throw Error('Unknown collection field ' + key)
    return parts[key]
  })
}
