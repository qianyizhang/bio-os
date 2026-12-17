import * as T from 'three'
import { V, ease } from './geometry.js'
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

export function approachToMarrow(sec) {
  return { descend: ease(sec, 28, 38), cut: ease(sec, 37, 41), approach: ease(sec, 42, 58) }
}
