// This is an authoring index. The film players have their own local registers
// and do not need the rest of the library to be present.
import { films } from '../shared/films.ts'
import { catalogue } from '../../../collections/what-is-life/source/releases.mjs'
import { questions } from '../../../collections/what-is-life/source/questions.mjs'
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
for (const { slug, name, chapters, poster } of questions) {
  if (slug in films || slug in subjects) throw Error('Review ID already in use ' + slug)
  const index = chapters.findIndex(([key]) => key === poster[0])
  const review = chapters.slice(0, index).reduce((t, [, seconds]) => t + seconds, poster[1])
  subjects[slug] = {
    name: slug,
    label: name[0],
    title: name[0],
    life: slug,
    review,
    first: chapters[0][0],
  }
}
export const targets = { ...films, ...subjects }
