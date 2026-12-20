import { directedFilm } from '../shared/directed.js'
import { connect } from '../shared/connect.js'
import { creditNotice } from '../shared/anatomy.js'

export function movie(filmData, builders, prepare) {
  return directedFilm(filmData, builders, prepare, {
    connect,
    heading: 'Human metabolism',
    locator: 'Body locator',
    scaleNote:
      'A protein bar is calculated at the target depth from deposited coordinates. One nanometer (nm) is ten angstroms. Surrounding symbols are enlarged. ',
    credits:
      '<details><summary>Geometry & credits</summary><p>Selected TotalSegmentator v2.0.1 organs from s1233 share a frame. BodyParts3D skeleton, skin and small bowel are fitted separately. Tissue sections, paths and molecular movements are teaching illustrations. Structures from the <a href="https://www.rcsb.org/pages/usage-policy" target="_blank" rel="noopener">Protein Data Bank</a> use selected backbone traces and smoothed surfaces. Ligands, unresolved loops and auxiliary components may be omitted. Three.js is bundled with its license.</p></details>',
    onNotes(notes) {
      notes.lastChild.append(creditNotice())
    },
  })
}
