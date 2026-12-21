import { V, world, shot, ease, sin } from '../../../journeys/source/metabolism/art.js'
import { moment, evening } from './kite.js'
import { day, timing, cell, lifetime, synapse, generation, reset } from './traces.js'
import { ancestry, rotary, rock, ancient, choices, flows } from './deep.js'
import { earth, stars } from '../art/planet/globe.js'
import { hepatocyte } from '../river/cells.js'

export function life(root) {
  const body = hepatocyte(root)
  return (t, { settings }) => {
    body.g.rotation.y = 0.42 * sin(0.14 * t)
    body.section(1 - ease(t, 6, 19))
    body.surroundings.visible = settings.anatomy
    return {
      ...shot(t, [
        [0, [0, 0.07, 0.31], 4.37, 0.21, 0.16],
        [11, [0, 0, 0], 6.96, -0.19, 0.14],
        [22, [0, 0, 0], 9.97, 0.04, 0.26],
      ]),
      marks: { cell: body.g },
      strip: 'A present-day cell · viewing window closing',
      tint: '#113b43',
    }
  }
}
export function today(root) {
  const main = earth(root),
    back = stars(root)
  return (t, { settings }) => {
    main.pose(1.21 + 0.11 * t, t, settings)
    back.visible = settings.activity
    return {
      ...shot(t, [
        [0, [0, 0, 0], 10.57, -0.33, 0.06],
        [8, [0, 0.21, 0.41], 7.89, 0.12, 0.12],
        [16, [-0.81, 0.51, 1.43], 5.46, -0.26, 0.16],
        [22, [-0.49, 0.33, 2.27], 1.62, -0.11, 0.16],
      ]),
      marks: { earth: V(-0.48, 0.33, 2.28) },
      strip: 'Earth · today',
      dust: false,
      tint: '#061526',
    }
  }
}
export function returnHome(root) {
  const coast = evening(root)
  return (t, { settings }) => {
    coast.pose(t + 63, settings)
    const pose = shot(t, [
      [0, [1.44, 5.28, -2.4], 3.82, -0.16, 0.03],
      [9, [1.56, 5.1, -2.1], 5.09, 0.11, 0.04],
      [15, [-0.21, 3.62, 0.02], 7.43, -0.02, 0.01],
      [21, [0.11, 3.37, 0.56], 8.63, -0.18, 0.03],
      [30, [0.18, 3.16, 0.42], 11.86, -0.08, 0.09],
    ])
    pose.target.lerp(world(coast.paper.g), 0.97 * (1 - ease(t, 6, 15)))
    return {
      ...pose,
      marks: { kite: coast.paper.g, person: coast.adult.head, hand: coast.adult.knot },
      strip: 'Back at the shore',
      dust: false,
      tint: '#61344a',
    }
  }
}
export const builders = {
  moment,
  day,
  timing,
  cell,
  lifetime,
  synapse,
  generation,
  reset,
  ancestry,
  rotary,
  lineage: rock,
  ancient,
  choices,
  flows,
  life,
  today,
  returnHome,
}
