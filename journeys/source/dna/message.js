import { grid, T, V, sin, cos, PI, tau, ease } from '../metabolism/art.js'
import { surfaceGeometry } from '../shared/density.js'
import { batch, cyl } from '../shared/shapes.js'

// V00499.1, bases 132–184 inclusive. The coding region starts at 154.
// The strip, the helix and the translation excerpt share these letters.
const segment = 'CTAGCAACCTCAAACAGACACCATGGTGCACCTGACTCCTGAGGAGAAGTCTG'
export const codingStart = segment.slice(22, 49)
const opposite = { A: 'T', T: 'A', C: 'G', G: 'C' }
const color = { A: '#6ab9aa', T: '#aed7dd', C: '#77a9da', G: '#a092d7' }

// Fit the paired 2CV5 bases between the moving backbones. Their
// shared side axis preserves the offset of the bases from the sugar line.
export function duplex(parent, data) {
  const units = Object.fromEntries(
    Object.keys(color).map((letter) => [
      letter,
      batch(parent, segment.length, surfaceGeometry(data['D' + letter])),
    ]),
  )
  // Every paired atom travels with its own base. The small links
  // taper away as the strands separate at the transcription bubble.
  const links = batch(parent, 3 * segment.length, cyl)
  const sites = Array.from(segment, (letter) => data.contacts[letter].map(() => V()))
  const across = V(),
    side = V(),
    along = V(),
    anchor = V()
  const scale = V(),
    target = V(),
    tint = new T.Color()
  const light = new T.Color('#ffefc1')
  const matrix = new T.Matrix4()
  const orientation = new T.Quaternion(),
    turnFace = new T.Quaternion(),
    axis = V(0, 1, 0)
  const mid = V()
  return {
    mid,
    start() {
      links.count = 0
      for (const unit of Object.values(units)) unit.count = 0
    },
    place(index, point, turn, open, template, highlight) {
      const sign = template ? -1 : 1
      along.set(sign, 0, 0)
      const coding = segment[index]
      const letter = template ? opposite[coding] : coding
      const a = turn + sign * open * (0.43 + 0.057 * sin(index * 1.8))
      across.set(0, -sign * cos(a), -sign * sin(a))
      side.crossVectors(across, along)
      orientation.setFromRotationMatrix(matrix.makeBasis(side, across, along))
      orientation.multiply(turnFace.setFromAxisAngle(axis, sign * (0.075 + open * 0.343)))
      anchor.copy(point).addScaledVector(across, 0.09)
      scale.set(0.082, 'AT'.includes(letter) ? 0.186 : 0.181, 0.058)
      tint.set(color[letter]).lerp(light, highlight * (template ? 0.44 : 0.89))
      units[letter].put(anchor, tint, scale.x, scale.y, scale.z, orientation)
      const weight = 1 - ease(open, 0.005, 0.27)
      if (!weight) return
      matrix.compose(anchor, orientation, scale)
      for (const [k, xyz] of data.contacts[letter].entries()) {
        const start = sites[index][k]
        if (template) {
          target.fromArray(xyz).applyMatrix4(matrix)
          links.bar(start, target, weight * 0.014, '#9ccddd')
          if (k === 1) mid.lerpVectors(start, target, 0.5)
        } else start.fromArray(xyz).applyMatrix4(matrix)
      }
    },
    update() {
      links.update()
      for (const unit of Object.values(units)) unit.update()
    },
  }
}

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
