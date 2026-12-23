import { liveCell } from './cell.js'
import { river } from './river.js'
import { hand } from './hand.js'
import { ancestors, ocean, sky } from './ocean.js'

export const sets = { liveCell, working: liveCell, river, hand, ancestors, ocean, sky }
// Both exposures continue in film time. The change in resolution at
// 2:13 keeps one camera path, one set and the same moving machinery.
export const transitions = [
  [0, 'liveCell', 0],
  [84.5, 'river', 3.6],
  [108.75, 'liveCell', 3.5],
  [133, 'working', 6.7],
  [326, 'hand', 3.7],
  [354, 'liveCell', 4.1],
  [392.4, 'ancestors', 3.8],
  [419.5, 'working', 3.4],
  [427.6, 'ocean', 3.5],
  [439, 'sky', 4.2],
  [457, 'liveCell', 4.6],
]
