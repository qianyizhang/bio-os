import { questions } from './questions.mjs'
import { plan } from './plan.mjs'

// Editorial order and chapter addresses belong to the plan. The folders are
// internal authoring locations and may change without breaking a saved link.
export const releases = {
  Prologue: 'prologue',
  '01': 'crystal',
  '02': 'sunlight',
  '03': 'turbine',
  '04': 'river',
  '05': 'lineage',
  '06': 'newborn',
  '07': 'death',
  '08': 'clock',
  '09': 'chase',
  10: 'partners',
  11: 'inheritance',
  12: 'memory',
  Epilogue: 'epilogue',
}

export const catalogue = plan.map((entry) => {
  const folder = releases[entry.id]
  if (!folder) throw Error('Unregistered film ' + entry.id)
  return { ...entry, folder, stem: entry.series ? 'j' + entry.id : entry.id.toLowerCase() }
})
if (catalogue.length !== Object.keys(releases).length) throw Error('Unplanned film in releases')
export const siteFiles = [
  ...questions.flatMap(({ slug }) => [slug + '.html', slug + '.webp']),
  'index.html',
  'film.html',
  'essay.html',
  'cover.webp',
  'preview.mp4',
  ...catalogue.flatMap(({ stem }) => [stem + '.html', stem + '.webp']),
]
