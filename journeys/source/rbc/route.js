import * as T from 'three'

// Playback seconds are distinct from physical transit times. Existing shots
// after the benchmark use the original animation track, shifted once here.
export const openingEnd = 63
export const offset = openingEnd - 50
const V = (...v) => new T.Vector3(...v)
const smooth = (t, a, b) => T.MathUtils.smoothstep(t, a, b)
const lerp = T.MathUtils.lerp
export const kidney = V(67, -9, 46),
  spleen = V(80, 72, -12)
// This sightline has a clear radius of about 1.8 model mm through the
// foreground trabeculae. The microscopic nest is enlarged for the handoff.
export const site = V(107.58, -255.17, -20.5)
export const nestUnit = 0.173
const right = V(-16, 145, 57),
  lung = V(-77, 187, 49),
  left = V(31, 157, 67)
const path = (...points) =>
  new T.CatmullRomCurve3(points.map((v) => (Array.isArray(v) ? V(...v) : v)))
export const vessels = [
  path(kidney, [52, -15, 51], [29, -16, 45], [-16, -15, 39]),
  path([-16, -15, 39], [-20, 46, 44], [-22, 95, 48], right),
  path(right, [-40, 169, 52], lung),
  path(lung, [-53, 203, 42], [-11, 183, 43], left),
  path(left, [35, 211, 50], [7, 220, 47], [4, 161, 46], [6, 40, 45], [10, -94, 40]),
  path([10, -94, 40], [46, -146, 64], [82, -188, 61], [106, -237, 28], site),
]
export const branches = [
  path([-16, -15, 39], [-45, -29, 47], [-64, -38, 31]),
  path([-16, -15, 39], [-16, -90, 40], [-65, -163, 55], [-99, -219, 39], [-101, -333, 39]),
  path([-22, 95, 48], [-63, 80, 69], [-106, 59, 53]),
  path(right, [36, 166, 57], [80, 191, 54], [93, 236, 29]),
  path([80, 191, 54], [69, 155, 49], [85, 130, 33]),
  path([80, 191, 54], [54, 183, 42], left),
  path(lung, [-81, 217, 49], [-74, 245, 14]),
  path(lung, [-71, 156, 44], [-99, 124, 22]),
  path([7, 220, 47], [47, 252, 49], [140, 251, 49], [193, 183, 49], [206, 73, 37]),
  path([7, 220, 47], [-67, 246, 45], [-142, 239, 53], [-185, 171, 38], [-207, 104, 37]),
  path([6, 40, 45], [49, 51, 38], [90, 72, 9]),
  path([10, -94, 40], [-36, -143, 59], [-83, -183, 66], [-110, -243, 39], [-104, -359, 42]),
  path([82, -188, 61], [99, -243, 64], [110, -339, 49]),
  path([46, -146, 64], [42, -183, 59], [34, -201, 36]),
]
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
  [offset + 196, hip, 'Venous return'],
  [offset + 220, [47, 71], 'Venous return'],
  [offset + 228, rh, 'Right heart'],
  [offset + 248, rh, 'To lungs'],
  [offset + 258, lungs, 'Lungs'],
  [offset + 331, lungs, 'To heart'],
  [offset + 339, lh, 'Left heart'],
  [offset + 349, [55, 77], 'Arteries'],
  [offset + 357, muscle, 'Capillary'],
  [offset + 389, muscle, 'Muscle'],
  [offset + 428, muscle, 'Venous return'],
  [offset + 437, [47, 74], 'Venous return'],
  [offset + 441, rh, 'Next circuit'],
  [offset + 444, lungs, 'Next circuit'],
  [offset + 447, lh, 'To spleen'],
  [offset + 450, spl, 'Spleen'],
  [offset + 507, spl, 'Blood'],
  [offset + 518, [54, 74], 'To marrow'],
  [offset + 527, hip, 'Marrow'],
  [Infinity, hip, 'Marrow'],
]
export function routeAt(sec) {
  const next = steps.findIndex(([at]) => sec < at)
  const i = next < 0 ? steps.length - 1 : Math.max(1, next)
  const [a, from, region] = steps[i - 1],
    [b, to] = steps[i]
  const u = smooth(sec, a, b),
    t = sec - offset
  const bodyPoint = from.map((v, k) => lerp(v, to[k], u))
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
    region,
    crumb,
    from,
    to,
    moving,
    bodyPoint,
    local,
    localPoint,
    point,
    detail,
    zoom,
    focusKidney: smooth(sec, 4, 15) * (1 - smooth(sec, 20, 25)),
    network: smooth(sec, 10, 16) * (1 - smooth(sec, 33, 39)),
    descend: smooth(sec, 28, 38),
    cut: smooth(sec, 37, 41),
    approach: smooth(sec, 42, 58),
    match: smooth(sec, 54, 62),
  }
}
