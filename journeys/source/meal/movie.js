import { movie } from '../metabolism/movie.js'
import { story } from './story.ts'
import { rice } from './rice.js'
import { swallow, portal } from '../metabolism/abdomen.js'

import { starch, brush, cross } from './digestion.js'
import { villi } from '../metabolism/villus.js'
import { lobule, store } from '../metabolism/liver.js'
import { fibers, delivery } from '../metabolism/muscle.js'
movie(
  story,
  {
    rice,
    swallow,
    portal,
    starch,
    brush,
    cross,
    villi,
    lobule,
    store,
    muscle: fibers,
    delivery,
  },
  ['villi', 'lobule'],
)
