import { execFileSync } from 'node:child_process'
import { films } from '../shared/films.ts'

// Include the browser checks for every registered release, even if a future
// author forgets to update package scripts. Rehearsals have a separate gate.
for (const [id, film] of Object.entries(films)) {
  if (!film.rehearsal) execFileSync(process.execPath, [id + '/test.cjs'], { stdio: 'inherit' })
}
execFileSync(process.execPath, ['studio/collection.test.mjs'], { stdio: 'inherit' })
