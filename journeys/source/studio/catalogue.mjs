// This is an authoring index. The film players have their own local registers
// and do not need the rest of the library to be present.
import { films } from '../shared/films.ts'
import { catalogue } from '../../../collections/what-is-life/source/releases.mjs'
import { shots } from './shots.ts'

export const subjects = Object.fromEntries(
  catalogue.map(({ id, stem, title, chapters }) => {
    if (stem in films) throw Error('Review ID already in use ' + stem)
    return [
      stem,
      {
        name: stem,
        label: title,
        title,
        life: id,
        review: shots[stem]?.[0]?.at ?? 4,
        first: chapters[0].key,
      },
    ]
  }),
)
export const targets = { ...films, ...subjects }
