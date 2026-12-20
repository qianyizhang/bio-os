import { movie } from '../metabolism/movie.js'
import { organ, island, pancreasReturn, balance } from '../metabolism/pancreas.js'
import { cell } from '../metabolism/cell.js'
import { release } from '../metabolism/release.js'
import { delivery } from '../metabolism/muscle.js'
import { packageInsulin } from './package.js'
import { sensing, channel, voltage } from './sense.js'
import { story } from './story.ts'
movie(
  story,
  {
    organ,
    island,
    cell,
    packageInsulin,
    sensing,
    channel,
    voltage,
    release,
    pancreasReturn,
    balance,
    delivery(root) {
      const respond = delivery(root)
      return (seconds, state) => respond((seconds * 36) / 28, state)
    },
  },
  ['island'],
)
