import { T, V, mesh, tissue, grid, stain, sin, cos, tau, PI, ease } from '../metabolism/art.js'
import { band, staticBand } from '../shared/forms.js'

// The two faces of the envelope turn continuously into one another.
// The channel and eight copies of the same structural sector share Z.
export function nuclearPore(wall, unit, surface) {
  const core = new T.Color('#27698c'),
    ridge = new T.Color('#69c9c9')
  const sea = new T.Color('#214370'),
    tint = new T.Color()
  const envelope = grid(196, 188, (u, v) => {
    const a = u * tau,
      t = 2 * v - 1
    const bend = (PI / 2) * Math.min(1, Math.max(-1, t / 0.145))
    const span = Math.max(0, (Math.abs(t) - 0.145) / 0.855)
    const r = 2.51 - 0.705 * cos(bend) + 12.8 * span ** 1.45
    const x = r * cos(a),
      y = r * sin(a)
    const z =
      0.706 * sin(bend) +
      span * (0.73 * sin(x * 0.82 + y * 0.41) + 0.27 * cos(y * 1.54) + 0.1 * sin(3 * x - 1.34 * y)) -
      0.024 * (r - 2.5) ** 2 +
      0.055 * sin(5 * a + v * 3)
    return [x, y, z]
  })
  stain(envelope, (u, v) => {
    const t = Math.abs(2 * v - 1)
    return tint
      .copy(core)
      .lerp(sea, 0.25 + 0.34 * sin(3 * u * tau + 2 * v) * cos(8 * v))
      .lerp(ridge, 0.75 * (1 - ease(t, 0, 0.28)))
      .multiplyScalar(1 - 0.68 * ease(t, 0.45, 1))
  })
  // Dissolve at the outer extent of the section instead of showing a
  // circular cut edge while the camera is still approaching.
  const { uv, color: rgb } = envelope.attributes
  const rgba = new T.BufferAttribute(new Float32Array(4 * rgb.count), 4)
  for (let i = 0; i < rgb.count; i++)
    rgba.setXYZW(
      i,
      rgb.getX(i),
      rgb.getY(i),
      rgb.getZ(i),
      1 - ease(Math.abs(2 * uv.getY(i) - 1), 0.71, 0.992),
    )
  envelope.setAttribute('color', rgba)
  mesh(
    wall,
    envelope,
    tissue('#ffffff', {
      vertexColors: true,
      side: T.DoubleSide,
      texture: 2.87,
      soft: true,
      shine: 20,
      rim: 0.24,
      opacity: 0.67,
    }),
  ).renderOrder = -4

  // The packed sector is in nanometers. Include the deposited axial
  // relief in the stain so that the central scaffold remains distinct.
  const first = surface(unit, 'spoke', '#ffffff', 1 / 24)
  const { color, position } = first.geometry.attributes
  const teal = new T.Color('#44d6dd'),
    violet = new T.Color('#a99fed')
  for (let i = 0; i < position.count; i++) {
    const z = position.getZ(i)
    tint.copy(core).lerp(z > 0 ? teal : violet, 0.28 + 0.72 * ease(Math.abs(z), 5, 27))
    tint.multiplyScalar(color.getX(i))
    color.setXYZ(i, tint.r, tint.g, tint.b)
  }
  first.material = tissue('#ffffff', { vertexColors: true, rim: 0.37, shine: 28 })
  const thread = tissue('#b3a7f9', { rim: 0.18, side: T.DoubleSide })
  // The basket is a teaching reconstruction beyond the deposited core.
  // Its paired struts narrow into a single scalloped distal rim.
  for (let j = 0; j < 8; j++) {
    const a = (j * tau) / 8
    if (j) {
      const adjacent = first.clone()
      adjacent.rotation.z = a
      unit.add(adjacent)
    }
    for (const side of [-1, 1]) {
      const path = Array.from({ length: 21 }, (_, i) => {
        const t = i / 20
        const b = a + side * (0.14 - 0.108 * t) + 0.13 * t + 0.019 * sin(t * tau)
        const r = 1.91 - 0.77 * ease(t, 0, 1) + 0.05 * sin(PI * t)
        return V(r * cos(b), r * sin(b), -1.04 - 1.34 * t + 0.049 * sin(PI * 3 * t))
      })
      const strut = band(unit, thread, 20, 9)
      strut.trace(
        path,
        path.map((_, i) => 0.032 + 0.035 * cos((i * PI) / 20) ** 4),
        0.026,
      )
    }
    const edge = Array.from({ length: 25 }, (_, i) => {
      const b = a + 0.13 + (tau * i) / 192,
        r = 1.14 + 0.046 * cos(8 * (b - 0.13))
      return V(r * cos(b), r * sin(b), -2.38 + 0.05 * sin(8 * (b - 0.13)))
    })
    staticBand(unit, thread, edge, 0.047, 0.033, 26, 0.042)
  }
}

// Representative folds along the RNA, staged in its local frame. Their
// shape does not identify a particular export receptor.
export function exportCoat(parent) {
  const coverage = [
    [-1.86, -0.31],
    [-0.31, 0.6],
    [1.56, -0.17],
  ]
  const folds = coverage.map(([x, twist], i) => {
    const shape = grid(26, 46, (u, v) => {
      const a = tau * u,
        b = (v - 0.49) * 3.6 + twist
      const r = 0.27 + 0.064 * sin(11 * v + i)
      const w = Math.sqrt(sin(PI * v)) * (0.15 + 0.043 * sin(12 * v) + 0.02 * cos(3 * a + 11 * v))
      return [
        w * 1.81 * cos(a) + 0.119 * sin(v * 7 + i),
        (r + w * sin(a)) * cos(b),
        (r + w * sin(a)) * sin(b),
      ]
    })
    const m = mesh(
      parent,
      shape,
      tissue(['#dc7751', '#ffac62', '#f28551'][i], {
        side: T.DoubleSide,
        texture: 9,
        rim: 0.33,
        shine: 23,
      }),
    )
    return { m, x }
  })
  parent.tip = folds[1].m.position
  return (message, amount) => {
    message.updateMatrix()
    for (const { m, x } of folds) {
      m.position.set(x, 0.12, 0).applyMatrix4(message.matrix)
      m.quaternion.copy(message.quaternion)
      m.scale.copy(message.scale).multiplyScalar(amount)
      m.visible = amount > 0.001
    }
  }
}
