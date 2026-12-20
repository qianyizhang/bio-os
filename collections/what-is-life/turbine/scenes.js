import {
  V,
  group,
  tissue,
  tube,
  ring,
  light,
  curve,
  world,
  shot,
  appear,
  ease,
  clamp,
  loop,
  span,
  PI,
  mint,
} from '../../../journeys/source/metabolism/art.js'
import { chloroplast, ion, nucleotide, pool } from '../art/energy.js'
import { installed } from './machines.js'
import { problem, arrival, sides, partition, electrons, gradient, spend } from './membrane.js'

function passage(root) {
  const model = installed(root)
  const ionMark = ion(root, 0.196)
  // A separate enlarged rim and two offset approach paths diagram the
  // protonation cycle. They have no claim to atomic coordinates.
  const inlet = curve(
    [-2.64, -3.4, -1.48],
    [-2.24, -1.45, -1.05],
    [-1.54, -0.76, -0.98],
    [-0.85, 0, -0.93],
  )
  const outlet = curve(
    [-1.171, 0, 0.449],
    [-1.58, 0.65, 0.83],
    [-1.84, 1.33, 0.56],
    [-1.87, 2.5, 0.08],
  )
  const paths = group(root)
  tube(paths, '#ebc570', inlet, 0.045)
  tube(paths, '#8cdeb4', outlet, 0.045)
  const rim = ring(paths, tissue('#ffdc88', { glow: 0.17 }), [0, 0, 0], 1.27, 0.036)
  rim.rotation.x = PI / 2
  const grip = group(model.rotor, -0.85 / 0.052, 0, -0.93 / 0.052)
  const sweep = Math.atan2(0.449, -1.171) - Math.atan2(-0.93, -0.85)
  return (t, { settings }) => {
    const orbit = ease(t, 31, 48)
    model.pose(orbit * sweep)
    model.vane.visible = false
    const p = world(grip)
    if (t < 31) p.copy(inlet.getPointAt(ease(t, 24, 31)))
    if (t >= 48) p.copy(outlet.getPointAt(ease(t, 48, 55)))
    ionMark.position.copy(p)
    appear(ionMark, ease(t, 23, 25), 0.196)
    paths.visible = t > 17
    model.membrane.visible = settings.anatomy && t < 17
    model.g.getObjectByName('stator').visible = t < 24
    const pose = shot(t, [
      [0, [0, 3.79, 0], 19.1, 0.31, 0.21],
      [7, [0, 3.88, 0], 18.93, 0.08, 0.16],
      [13, [0, 1.47, 0], 11.7, -0.18, 0.16],
      [17, [-0.18, 0.05, 0.34], 7.4, 0.12, -0.28],
      [23, [-0.65, -0.5, 0.17], 9.1, -1.44, -0.23],
      [28, [-1.23, -0.52, 0.19], 7.82, -2.18, -0.37],
      [34, [0, 0, 0], 6.36, -2.81, -0.42],
      [42, [0, 0, 0], 6.36, -6.05, -0.37],
      [48, [-0.35, 0.16, 0], 6.82, -7.51, -0.12],
      [57, [-0.29, 1.48, 0], 9.2, -7.1, 0.14],
    ])
    return {
      ...pose,
      marks: { head: model.head, ring: V(0.32, 0.18, 0.99), gate: model.gate, proton: ionMark },
      tint: '#25284c',
      strip:
        t < 17
          ? 'Bovine ATP synthase · IF1 omitted'
          : t < 24
            ? 'Interface exposed · diagram paths'
            : 'Ring site · surrounding parts hidden',
    }
  }
}
export function turn(root) {
  const model = installed(root)
  const output = nucleotide(root, 2.89)
  return (t, { settings, experiment, variant }) => {
    const frozen = experiment ? variant === 0 : t < 10
    const phase = Math.max(0, t - 10)
    model.pose(0.39 * phase, frozen)
    model.membrane.visible = settings.anatomy
    const site = world(model.sites[0])
    const gap = ease(t, 43, 49)
    const distance = span(t, 39, 44, 50, 59)
    output.pose(
      site.clone().add(V(0.43 + 2.11 * (1 - distance), 0.84 * (1 - distance), 1.66)),
      V(0.94 * (1 - gap), 0.55 * (1 - gap), 0),
      0.23,
    )
    output.g.visible = output.phosphate.visible = t >= 38 && !experiment
    const pose = shot(t, [
      [0, [-0.38, 3.81, 0], 19.12, 0.18, -0.22],
      [8, [-0.58, 4.61, 0.35], 12.72, -0.29, -0.23],
      [17, [-0.81, 3.77, 0], 19.31, -0.38, 0.08],
      [24, [0, 3.29, 0.15], 16.42, 0.23, -0.16],
      [33, [0, 5.17, 0.19], 15.83, 0.48, -0.21],
      [40, [0, 5.66, 0.37], 12.54, 0.09, 0.25],
      [49, [0, 6.15, 1.21], 10.22, 0.32, 0.29],
      [56, [1, 6.42, 0.75], 12.04, 0.51, 0.16],
      [62, [0, 4.14, 0], 18.36, 0.2, 0.24],
    ])
    return {
      ...pose,
      marks: {
        head: model.head,
        ring: model.vane,
        shaft: model.shaft,
        stator: model.fixed,
        inhibitor: model.inhibitor,
        atp: output.g,
        adp: output.g,
        phosphate: output.phosphate,
      },
      tint: '#25284c',
      strip: frozen ? 'PDB 6ZPO · inhibited reference' : 'Illustrated motion · IF1 omitted',
    }
  }
}
function leak(root) {
  const model = installed(root)
  const route = group(root, 5.14, 0, 0)
  const shortcut = ion(route, 0.235)
  const power = ion(root, 0.219)
  const entrance = ring(route, '#f6accc', [0, 0, 1.51], 0.48, 0.078)
  entrance.rotation.x = PI / 2
  for (const k of [-1, 1])
    tube(
      route,
      '#cd75ab',
      [
        [0.39 * k, -1.31, 1.54],
        [0.25 * k, 0.03, 1.52],
        [0.39 * k, 1.24, 1.53],
      ],
      0.085,
    )
  const field = pool(root, 19, 3.22, 124)
  return (t, { experiment, variant, settings }) => {
    const u = experiment ? variant : ease(t, 18, 33)
    const open = experiment ? variant : ease(t, 18, 21)
    route.visible = open > 0.01
    const clock = experiment ? 23 : t
    const slip = clamp((clock - 18) / 15)
    const fast =
      experiment && !variant ? clock : Math.min(clock, 18) + 15 * (slip - 0.5 * slip * slip)
    model.pose(fast * 0.52)
    model.membrane.visible = settings.anatomy
    shortcut.position.set(0.074, 6.2 * (loop(clock * 0.39) - 0.5), 1.55)
    power.position.set(-1, 5.1 * (loop(fast * 0.21) - 0.5), 1.76)
    appear(power, 1 - u, 0.219)
    field(settings.activity ? clock : 0, 1 - u)
    return {
      ...shot(t, [
        [0, [0, 3.25, 0], 19, 0.29, 0.2],
        [11, [0, 2.61, 0], 16.8, -0.16, 0.16],
        [20, [2.12, 1.69, 0], 16.45, -0.14, 0.11],
        [28, [3.33, 0.27, 0.11], 13.55, 0.22, 0.17],
        [39, [2.16, 2.03, 0.11], 18.94, 0.08, 0.12],
        [50, [2.15, 2.4, 0], 19.6, -0.1, 0.12],
      ]),
      marks: {
        ring: model.vane,
        head: model.head,
        bypass: V(5.14, 0.28, 1.2),
        difference: V(2.41, -2.42, 0.96),
      },
      strip: u <= 0.02 ? 'Gradient maintained' : 'Bypass · less drive for synthesis',
      tint: '#273454',
    }
  }
}

function leaf(root) {
  const organ = chloroplast(root)
  const glow = light(organ.stacks[2], mint, 3, [0, 0, 0.7], 0.3)
  return (t, { settings }) => {
    glow.material.opacity = settings.activity ? 0.16 + 0.19 * ease(t, 7, 16) : 0
    return {
      ...shot(t, [
        [0, [0, 0, 0], 9.06, 0.22, 0.43],
        [7, [0.19, 0, 0], 7.81, -0.37, 0.28],
        [13, [0.57, -0.19, 0], 4.89, 0.16, 0.12],
        [18, [0.54, 0.14, 0.31], 2.13, 0.18, 0.09],
      ]),
      marks: { leaf: organ.stacks[2] },
      tint: '#163f34',
      strip: 'Chloroplast · thylakoid stacks',
    }
  }
}

export function spinach(root) {
  const model = installed(root, true)
  const field = pool(root, 19, 2.7, 78)
  return (t, { settings }) => {
    model.pose(t * 0.38)
    model.membrane.visible = settings.anatomy
    field(settings.activity ? t : 0)
    return {
      ...shot(t, [
        [0, [0, 3.74, 0.16], 16.52, -0.29, 0.23],
        [10, [0, 3.31, 0.19], 19.33, 0.51, 0.2],
        [19, [0, 1.32, 0.22], 12.98, 1.34, 0.06],
        [29, [0, 2, 0.2], 15.41, 0.43, -0.26],
        [38, [0, 3.63, 0], 19.57, -0.31, 0.16],
      ]),
      tint: '#14433b',
      marks: { head: model.head, ring: model.vane, stroma: V(-3.3, 3.71, 0.6) },
      strip: 'Stroma above · thylakoid lumen below',
    }
  }
}

export const builders = {
  problem,
  arrival,
  sides,
  partition,
  electrons,
  gradient,
  return: passage,
  turn,
  spend,
  leak,
  leaf,
  spinach,
}
