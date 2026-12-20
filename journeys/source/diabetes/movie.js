import { movie } from '../metabolism/movie.js'
import { story } from './story.ts'
import { drop, sensor } from './sampling.js'
import { fasting, production, adipose } from './tissues.js'
import { first, replay, compensate, mismatch, autoimmune } from './response.js'
import { redCell, glycation, ages } from './glycation.js'
import { rice } from '../meal/rice.js'
movie(
  story,
  {
    drop,
    sensor,
    fasting,
    production,
    adipose,
    first,
    replay,
    compensate,
    mismatch,
    autoimmune,
    redCell,
    glycation,
    ages,
    breakfast(root) {
      const start = rice(root)
      return (t, state) => ({
        ...start(t * 0.81, state),
        pin: [52, 20],
        strip: 'Next · the route into blood',
      })
    },
  },
  ['adipose', 'compensate'],
)
