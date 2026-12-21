import {
  world,
  shot,
  ease,
} from '../../../journeys/source/metabolism/art.js'
import { abundance, conversation, next } from './questions.js'
import { answer, traces, culture } from './evidence.js'
import { today } from '../memory/scenes.js'
import { evening } from '../memory/kite.js'
import { tubeScene, rings } from '../clock/scenes.js'
import { hepatocyte } from '../river/cells.js'

function cell(root) {
  const body = hepatocyte(root)
  return (t, { settings }) => {
    body.section(ease(t, 1, 6))
    body.surroundings.visible = settings.anatomy
    body.g.rotation.z = 0.049 * t
    return {
      ...shot(t, [
        [0, [0, 0, 0.4], 8.22, 0.18, 0.36],
        [9, [0, 0.1, 0.38], 5.29, -0.17, 0.13],
      ]),
      marks: { cell: body.core },
      strip: 'Inside a liver cell',
      tint: '#113b48',
    }
  }
}

function shore(root) {
  const coast = evening(root)
  return (t, { settings }) => {
    coast.pose(t + 7, settings)
    const a = world(coast.adult.knot)
    const b = world(coast.paper.tie)
    const string = a.lerp(b, 0.43)
    string.y -= 0.27
    return {
      ...shot(t, [
        [0, [-0.79, 2.94, 0.92], 3.99, -0.13, -0.02],
        [7, [-0.49, 3.27, 0.61], 6.83, 0.26, 0.036],
        [16, [0.34, 3.41, -0.11], 9.41, 0.06, 0.05],
      ]),
      marks: { person: coast.adult.head, string },
      strip: 'An observer on the shore',
      dust: false,
      tint: '#48223a',
    }
  }
}
function release(root) {
  const coast = evening(root)
  return (t, { settings }) => {
    coast.pose(t + 38, settings)
    const view = shot(t, [
      [0, [1.4, 5.5, -2], 4.79, -0.14, 0.019],
      [5, [1.47, 5.26, -1.74], 5.72, 0.12, 0.11],
      [10, [0.17, 3.41, 0.03], 9.47, 0.14, 0.03],
      [20, [0, 3.39, 0.1], 13.63, -0.1, 0.126],
    ])
    view.target.lerp(world(coast.paper.g), 0.94 * (1 - ease(t, 4, 9)))
    return {
      ...view,
      marks: { kite: coast.paper.g, person: coast.adult.head },
      strip: 'The last evening · an open question',
      dust: false,
      tint: '#532840',
    }
  }
}
export const builders = {
  question: today,
  cell,
  shore,
  abundance,
  tube: tubeScene,
  kai: rings,
  answer,
  traces,
  culture,
  conversation,
  next,
  release,
}
