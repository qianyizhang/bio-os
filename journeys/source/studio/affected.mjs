import { targets } from './catalogue.mjs'
import { shots } from './shots.ts'
import { affected } from './impact.mjs'

const released = Object.keys(targets).filter((id) => !targets[id].rehearsal)
const matches = affected(process.argv.slice(2), [...released, 'film'])
for (const id of matches) {
  if (id === 'film') {
    console.log('film · What Is Life? · central film · see film/cut.mjs for the event')
    continue
  }
  const film = targets[id]
  console.log(id, '·', film.title, '·', film.review + ' s')
  for (const shot of shots[id] || []) console.log('  ', shot.label, '·', shot.at + ' s')
}
if (!matches.length)
  console.log('No matching film input in the last build. Rebuild after changing imports.')
