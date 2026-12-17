import * as T from 'three'

// Playback seconds are distinct from physical transit times. Existing shots
// after the benchmark use the original animation track, shifted once here.
import { openingEnd, offset } from '../shared/timeline.ts'
export { openingEnd, offset }
import { kidney, vessels, site, approachToMarrow } from '../shared/geography.js'
export { kidney, spleen, site, branches, vessels, nestUnit } from '../shared/geography.js'
const smooth = (t, a, b) => T.MathUtils.smoothstep(t, a, b)
const lerp = T.MathUtils.lerp
// Each entry starts a leg. The same leg index and eased progress drive
// the animated signal, locator and site label. Repeated positions are holds.
const hip = [62, 100],
  rh = [47, 46],
  lh = [56, 45],
  lungs = [35, 36],
  muscle = [63, 111],
  spl = [65, 59]
const steps = [
  [0, [64, 68], 'Kidneys'],
  [16, [64, 68], 'Renal vein'],
  [22, [47, 66], 'Venous return'],
  [25, rh, 'To lungs'],
  [26.7, lungs, 'To heart'],
  [28.5, lh, 'Arteries'],
  [31, [54, 76], 'To femur'],
  [34, hip, 'Upper femur'],
  [40, hip, 'Marrow'],
  [offset + 181, hip, 'Blood'],
  [offset + 196, hip, 'Blood'],
  [offset + 250, hip, 'To heart'],
  [offset + 258, lungs, 'Lungs'],
  [offset + 340, lungs, 'Lungs'],
  [offset + 357, muscle, 'Capillary'],
  [offset + 389, muscle, 'Muscle'],
  [offset + 433, muscle, 'Muscle'],
  [offset + 450, spl, 'Spleen'],
  [offset + 507, spl, 'Blood'],
  [offset + 518, [54, 74], 'To marrow'],
  [offset + 527, hip, 'Marrow'],
  [Infinity, hip, 'Marrow'],
]
export function routeAt(sec, position) {
  const next = steps.findIndex(([at]) => sec < at)
  const i = next < 0 ? steps.length - 1 : Math.max(1, next)
  const [a, from, region] = steps[i - 1],
    [b, to] = steps[i]
  const u = smooth(sec, a, b),
    t = sec - offset
  // A cutaway takes over each long transit. The surrounding shots stay
  // at the departure or arrival anchor, including on a backward seek.
  const external = position && [250, 340, 433].includes(a - offset)
  const bodyPoint = external ? to : from.map((v, k) => lerp(v, to[k], u))
  const moving = sec < b && (from[0] !== to[0] || from[1] !== to[1])
  const leg = i - 2
  const point = vessels[leg]?.getPointAt(u) ?? (sec < 16 ? kidney : site)
  const bone = sec >= 38 && sec < 51,
    cell = (sec >= 51 && t < 181) || (t >= 275 && t < 331) || (t >= 396 && t < 428)
  const local = bone ? 'bone' : cell ? 'cell' : 'body'
  const crumb =
    local === 'bone'
      ? 'Femur'
      : local === 'cell'
        ? t < 181
          ? 'Marrow'
          : region
        : sec < openingEnd
          ? 'Body'
          : 'Circulation'
  // Grow the local inset from the site it replaces. When returning, the
  // inset contracts onto the very same body coordinate. Keep the pin visible.
  const detail = bone
    ? [lerp(63, 50, smooth(sec, 38, 50)), lerp(98, 60, smooth(sec, 38, 50))]
    : [50, 60]
  const zoom = bone
    ? smooth(sec, 38, 40)
    : cell
      ? t < 181
        ? 1 - smooth(t, 178, 181)
        : t < 331
          ? smooth(t, 275, 277) * (1 - smooth(t, 329, 331))
          : smooth(t, 396, 398) * (1 - smooth(t, 426, 428))
      : 0
  const localPoint = bodyPoint.map((v, k) => lerp(v, detail[k], zoom))
  return {
    sec,
    t,
    leg,
    u,
    region: external ? steps[i][2] : region,
    crumb,
    from,
    to,
    moving: moving && !external,
    bodyPoint,
    local,
    localPoint,
    point,
    detail,
    zoom,
    focusKidney: smooth(sec, 4, 15) * (1 - smooth(sec, 20, 25)),
    network: smooth(sec, 10, 16) * (1 - smooth(sec, 33, 39)),
    ...approachToMarrow(sec),
    match: smooth(sec, 54, 62),
  }
}
