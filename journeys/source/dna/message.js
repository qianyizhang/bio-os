import { grid, V, sin, cos, PI, tau, ease } from '../metabolism/art.js'

// The anticodon sits at the foot of the oriented 1EHZ surface. Keep both
// ends of the transfer aligned through initiation, handoff and release.
export const anticodonY = -0.455
export const linkLength = 1.72
export const peptideY = anticodonY + linkLength

// Bend the flanking message away from the active triplet. All readers
// share this path, including the ribosomes seen on the pullback.
export function messageAt(x) {
  const loose = ease(Math.abs(x), 1.16, 5.14)
  return V(
    x,
    -0.977 + 0.022 * sin(x * 1.7) + loose * (0.54 * sin(0.51 * x) - 0.27 * sin(0.84 * x)),
    1.52 + 0.064 * cos(x) + loose * (0.44 * cos(0.58 * x) - 0.29 * sin(0.86 * x)),
  )
}

// A schematic side group tapers into the chain. Neighboring groups
// project in different directions as the backbone folds.
export const residue = grid(22, 18, (u, v) => {
  const a = tau * u,
    b = PI * v
  const r =
    0.56 * sin(b) * (1 + 0.16 * sin(3 * a + 3 * v) + 0.09 * cos(5 * a - 4 * v) + 0.11 * sin(11 * v))
  return [
    r * cos(a) + 0.24 * sin(1.38 * b),
    0.57 * cos(b) + 0.1 * sin(a) * sin(b),
    r * sin(a) + 0.12 * sin(2 * b),
  ]
})
