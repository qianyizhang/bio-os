import { T, group, light, sin, cos, ease, span } from '../../../journeys/source/metabolism/art.js'
import { hepatocyte } from '../river/cells.js'
import { organelle, dnaPosition, patchScale, innerY } from './mitochondrion.js'
import { respiration } from './respiration.js'
import { currents } from './currents.js'
import { suspension } from './atmosphere.js'
import { track } from './lens.js'

const cell = [-7.88, 4.24, -5.36],
  mito = [0, 0, 0]
const patch = (x, y, z = 0) => [x * patchScale, innerY + y * patchScale, z * patchScale]
const micro = (at, x, y, z, size, ...angles) => [at, patch(x, y, z), patchScale * size, ...angles]
const full = [cell, 43, -0.09, 0.05, -0.035, 0.86]
const close = [mito, 6.7, 0.04, 0.14, 0.034, 1.41]

// Coordinates stay in the frame of one cutaway. At 2:20 the camera can
// already see the red carrier. At 4:00 it simply gets closer to it.
function route(t, narrow) {
  const cover = narrow
    ? [cell, 48, -0.24, 0.16, -0.13, 0.88, 0.5, 0.61]
    : [cell, 39, -0.24, 0.16, -0.13, 1.74, 0.713, 0.49]
  const book = narrow
    ? [cell, 52, -0.17, 0.1, -0.03, 0.95, 0.5, 0.435]
    : [cell, 51, -0.17, 0.1, -0.03, 1.57, 0.695, 0.465]
  return track(t, [
    [0, ...cover],
    [8.5, cell, cover[1] * 0.952, -0.168, 0.12, -0.078, ...cover.slice(5)],
    [16, ...full],
    [28, cell, 40, 0.025, 0.01, -0.012, 0.86],
    [31, [-6.68, 3.35, -4.25], 37, 0.044, 0.027, -0.011, 0.9],
    [41, ...close],
    [52, [0, 0.018, 0.07], 6.46, -0.072, 0.11, -0.023, 1.45],
    [76, [0.1, 0.03, 0.075], 6.44, 0.087, -0.071, -0.03, 1.46],
    [88, [0.08, 0.11, 0.09], 5.9, 0.024, 0.157, 0.012, 1.54],
    [108, ...close],
    [118, ...close],
    [130, [0, -0.68, 0.08], 4.25, -0.09, 0.145, 0.032, 1.25],
    micro(144, -1, -1.05, 1.1, 30.32, -0.117, 0.135, 0.03, 1.42),
    micro(148, -4.8, 0.54, 1.32, 24.6, -0.16, 0.035, 0.02, 1.47),
    micro(157, -8.9, 0.36, 1.87, 18.7, -0.03, -0.087, 0.004, 1.52),
    micro(163, -7.85, 0.11, 1.76, 20, 0.08, -0.083, 0.001, 1.49),
    micro(177, -6.32, -1.46, 1.4, 27.35, 0.026, -0.07, -0.022, 1.4),
    micro(185, -2, -1.11, 1.44, 27.78, -0.08, -0.075, -0.016, 1.47),
    micro(193, 9.27, 1.68, 1.27, 21.3, -0.16, 0.045, 0.036, 1),
    micro(202, 9.6, 4.02, 1.06, 17.62, 0.19, 0.11, 0.029, 0.84),
    micro(213, 10.85, 4.79, 1.88, 16.49, 0.4, 0.17, -0.022, 0.94),
    micro(222, 8.35, 3.64, 1.14, 20.89, 0.095, 0.045, -0.03, 1.13),
    micro(231, -0.71, 1.05, 1.09, 24.8, -0.088, -0.09, -0.011, 1.48),
    micro(238, -3.4, -0.08, 1.6, 19.87, 0.023, -0.08, 0, 1.44),
    micro(245, -4, -1.66, 1.93, 11.34, 0.038, -0.17, 0.026, 1.12),
    micro(252, -5.47, -2.35, 2.78, 8.68, -0.143, -0.18, 0.006, 1.11),
    micro(258, -6.25, -2.49, 2.97, 6.97, -0.125, -0.105, -0.008, 0.98),
    micro(266, -1.94, -2.31, 2.59, 7.96, 0.183, -0.13, 0.013, 0.99),
    micro(274, -3.65, -3.06, 2.2, 11.64, 0.077, -0.18, 0, 1.2),
    micro(283, -4, -6.29, 2.07, 20.12, 0.037, 0.172, -0.014, 0.97),
    micro(290, -4, -9.09, 1.84, 15.18, 0.324, 0.639, -0.029, 0.97),
    micro(294.42, -4, -11.7, 1.78, 11.14, 0.177, -0.052, 0.014, 0.98),
    micro(301, -4, -17.8, 1.9, 10.35, -0.15, -0.098, 0.017, 1.01),
    micro(307, -3.84, -20.62, 1.7, 8.59, -0.06, -0.09, 0.004, 0.94),
    micro(316, -4, -26, 2, 19.6, 0.113, 0.17, 0.038, 0.92),
    micro(328, -4, -26, 2, 18.86, -0.078, -0.03, -0.05, 0.93),
    [351, ...close],
    [363, ...close],
    [370, mito, 6.21, 0.024, 0.055, -0.003, 1.46],
    [378, [1.13, 0.29, 0.068], 2.53, -0.096, 0.04, 0.035, 1.1],
    [388, dnaPosition, 1.44, 0.087, 0.01, -0.026, 0.89],
    [397, dnaPosition, 1.52, -0.027, -0.06, 0.031, 0.91],
    micro(418, -0.3, -1.03, 2.8, 13.86, -0.052, 0.06, 0.02, 1.18),
    micro(429, 0.21, -0.74, 2.32, 10.6, 0.118, 0.069, 0.009, 0.93),
    [455, ...full],
    [463, ...full],
    [466, ...full],
    [472, ...close],
    [475, ...close],
    [481, cell, 55, -0.047, 0.035, 0, 0.96],
    [495, cell, 62, 0.048, 0.012, 0, 0.93],
    [507, cell, 76, 0.058, 0.063, -0.003, 0.9],
    [516, ...book],
    [526, ...book],
    [535, ...cover],
    [540, ...cover],
  ])
}

// No dolly or orbit in steady mode. Change framing only to reveal new
// action. Small moving objects still carry the causal story.
function locked(t) {
  const stops = [
    [0, 4],
    [12, 16],
    [36, 41],
    [120, 130],
    [133, 144],
    [149, 157],
    [163, 177],
    [188, 193],
    [205, 213],
    [218, 222],
    [228, 231],
    [243, 245],
    [276, 283],
    [286, 290],
    [292, 294.42],
    [296, 301],
    [304, 307],
    [310, 316],
    [351, 363],
    [374, 378],
    [381, 388],
    [417, 418],
    [454, 463],
    [467, 472],
    [476, 481],
    [508, 516],
    [530, 535],
  ]
  return stops.findLast(([at]) => at <= t)[1]
}

function tissueField(root) {
  const host = group(root, ...cell)
  const h = hepatocyte(host)
  h.g.position.z = -1.02
  h.g.rotation.z = -0.15
  h.g.scale.setScalar(6.6)
  h.organelles[0].visible = false
  h.surroundings.traverse((o) => {
    if (!o.isMesh || o === h.lip) return
    const source = o.material
    o.material = source.clone()
    o.material.onBeforeCompile = source.onBeforeCompile
    o.material.customProgramCacheKey = source.customProgramCacheKey
    o.material.color.multiplyScalar(0.6)
  })
  // Recede the neighboring mitochondria. Only the selected one sits in
  // the plane of the section where the viewer can inspect its folds.
  for (const part of h.organelles.slice(1)) {
    part.position.z -= 0.13
    part.traverse((o) => {
      if (!o.isMesh) return
      const m = o.material.clone()
      m.color.lerp(new T.Color('#487586'), 0.41)
      m.color.multiplyScalar(0.92)
      o.material = m
    })
  }
  // The outside is an optical field. Keep the frame clear of any second
  // nucleus that might be mistaken for a second cell in this story.
  light(host, '#349eba', 61, [-22, 18, -6], 0.22)
  light(host, '#156491', 82, [21, -11, -7], 0.21)
  const dust = suspension(host, 846, [89, 53, 48], 751)
  const rim = light(host, '#37e3ba', 70, [-8, 4, -12], 0.35)
  const signal = light(host, '#ff8a4c', 15, [7.88, -4.24, 5.63], 0.04)
  return (t, height) => {
    h.core.rotation.y = 0.11 * sin(0.13 * t)
    h.core.rotation.z = 0.037 * cos(0.14 * t)
    const glow = span(t, 26, 31, 35, 40)
    signal.material.opacity = 0.36 * glow
    rim.material.opacity = 0.22 + 0.06 * sin(0.24 * t)
    dust(t, ease(height, 6, 28))
  }
}

export function liveCell(root) {
  const macro = group(root)
  const environment = tissueField(macro)
  const inside = organelle(macro)
  const engine = group(root, 0, innerY, 0)
  engine.scale.setScalar(patchScale)
  const work = respiration(engine)
  const map = currents(group(root, ...cell))
  return (t, steady, aspect, id) => {
    const pose = route(steady ? locked(t) : t, aspect < 1.19)
    const h = pose.height
    const microscope = id === 'working'
    macro.visible = !microscope
    if (macro.visible) {
      environment(t, h)
      inside(t)
    }
    work(t, h / patchScale, microscope)
    map(t, h, aspect)
    pose.background = new T.Color('#0a2e39')
      .lerp(new T.Color('#182736'), 1 - ease(h, 1, 4))
      .lerp(new T.Color('#201a40'), span(t, 296, 306, 334, 346))
    pose.aperture = 1.21 - 0.17 * ease(h, 19, 35)
    return pose
  }
}
