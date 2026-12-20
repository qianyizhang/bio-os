import { releases } from '../shared/films.ts'
import { shots } from './shots.ts'
import { affected } from './impact.mjs'

const matches = affected(
  process.argv.slice(2),
  releases.map((f) => f.id),
)
for (const id of matches) {
  const film = releases.find((f) => f.id === id)
  console.log(id, '·', film.title, '·', film.review + ' s')
  for (const shot of shots[id] || []) console.log('  ', shot.label, '·', shot.at + ' s')
}
if (!matches.length)
  console.log('No matching film input in the last build. Rebuild after changing imports.')
