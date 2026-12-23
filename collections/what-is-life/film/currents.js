import {
  V,
  group,
  tube,
  instances,
  rod,
  bead,
  tissue,
  light,
  loop,
  sin,
  cos,
  span,
  ease,
} from '../../../journeys/source/metabolism/art.js'

// The two directions are conceptual. Energy crosses the same mitochondrion
// the viewer has followed. A distinct line carries a repeated motif up
// through successive cell outlines, past the nucleus in the foreground.
export function currents(root) {
  const energy = group(root),
    record = group(root)
  const warm = tissue('#fec45a', { glow: 0.64, opacity: 0.4 })
  const cool = tissue('#72f4cd', { glow: 0.64, opacity: 0.4 })
  const flow = (x, i) =>
    V(
      x,
      -0.96 -
        3.32 * cos(0.079 * x - 0.52) +
        i * 0.53 * (1 + 0.51 * sin(x * 0.17)) +
        1.14 * sin(0.23 * x + 1.57),
      5.84 + 0.31 * i + 0.47 * cos(0.22 * x + 0.21 * i),
    )
  const rise = (y, i) =>
    V(-1.31 + i * 1.21 * cos(0.53 * y) + 0.48 * sin(0.22 * y), y, 7.46 + i * 1.26 * sin(0.53 * y))
  for (let j = -2; j <= 2; j++)
    tube(
      energy,
      warm,
      Array.from({ length: 120 }, (_, i) => flow((i - 60) * 1.5, j)),
      j === 0 ? 0.08 : 0.032,
      246,
      5,
    )
  for (const j of [-1, 1])
    tube(
      record,
      cool,
      Array.from({ length: 140 }, (_, i) => rise((i - 70) * 0.75, j)),
      0.075,
      395,
      6,
    )
  const imprints = []
  for (const side of [-1, 1]) {
    const film = tissue('#52cda9', { glow: 0.51, opacity: 0.41 })
    const cell = group(record, -1.23, 20.4 * side, 6.7)
    const edge = Array.from({ length: 65 }, (_, i) => {
      const a = (i * Math.PI) / 32
      const r = 4.92 + 0.37 * sin(a * 3) + 0.21 * cos(7 * a)
      return [r * cos(a), r * 0.92 * sin(a), 0.68 * sin(3 * a)]
    })
    tube(cell, film, edge, 0.104, 128, 6)
    light(cell, '#46dfad', 22, [0, 0, -2], 0.29)
    imprints.push(film)
  }
  const tracers = instances(record, rod, 83, cool)
  const glints = instances(energy, bead, 95, warm)
  const beam = light(energy, '#ffa829', 26)
  const signal = light(record, '#53ffcb', 23)
  return (t, height, aspect) => {
    const x = span(t, 476.4, 480.4, 498.7, 505),
      y = span(t, 485.5, 489, 499.4, 505)
    energy.visible = x > 0
    record.visible = y > 0
    if (x > 0) {
      warm.opacity = x * (0.78 - 0.18 * y)
      beam.material.opacity = 0.51 * x
      const width = height * Math.max(aspect, 0.91)
      const p = loop((t - 476.6) / 7.42) * 1.28 - 0.64
      beam.position.copy(flow(width * p, 0))
      glints.count = 0
      for (let j = -2; j <= 2; j++)
        for (let i = 0; i < 19; i++) {
          const f = loop(p + 0.5 + j * 0.015 - i * 0.0125)
          const point = flow((f - 0.5) * width, j)
          glints.addAt(point, '#fff4a9', (0.32 - 0.014 * i) * (1 - 0.17 * Math.abs(j)))
        }
      glints.flush()
    }
    if (y > 0) {
      const pulse = loop((t - 486.3) / 7.62) * 62 - 32
      signal.position.copy(rise(pulse, 0))
      signal.material.opacity = 0.5 * y
      tracers.count = 0
      cool.opacity = 0.72 * y
      for (let i = 0; i < 83; i++) {
        const a = loop(i / 83 + pulse / 100) * 100 - 50
        const light = ease(Math.abs(a - pulse), 8, 0)
        tracers.stick(rise(a, 1), rise(a, -1), 0.044 + 0.093 * light, '#ccffad')
      }
      tracers.flush()
      for (const [i, m] of imprints.entries())
        m.opacity = y * (0.36 + 0.51 * ease(Math.abs(pulse - (i ? 20 : -20)), 7.8, 0))
    }
  }
}
