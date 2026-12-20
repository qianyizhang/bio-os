import { T, seed, tau, cos, sin, mix, grid, stain, ease, tissue, merge } from '../metabolism/art.js'

// Adjacent fibers share a cross section. The low striations are in the
// envelope and end on the same sloping cut, without separate rings or pins.
export function fascicle(front, back) {
  const random = seed(800)
  const sites = []
  for (let j = -2; j <= 2; j++)
    for (let k = 0; k < 4; k++) {
      const central = !j && !k
      sites.push({
        y: central ? 0 : j * 1.625 + (k % 2) * 0.762 + 0.172 * (random() - 0.5),
        z: central ? 0 : -k * 1.449 + 0.23 * (random() - 0.5),
        phase: random() * tau,
        central,
        k,
      })
    }
  const near = [],
    far = []
  const pearl = new T.Color('#f6baa1')
  for (const site of sites) {
    const { y, z, phase, k, central } = site
    if (k && !back) continue
    const surfaces = k ? far : near
    const stops = sites.filter((q) => q !== site && Math.hypot(q.y - y, q.z - z) < 2.24)
    const count = k ? 28 : central ? 52 : 42
    const radius = Array.from({ length: count + 1 }, (_, i) => {
      const a = (i * tau) / count
      let r = (0.917 + 0.043 * cos(3 * a + phase) + 0.027 * sin(6 * a + phase)) ** -12
      for (const q of stops) {
        const dx = q.y - y,
          dz = q.z - z
        r += Math.max(0, (2 * (dx * cos(a) + dz * sin(a))) / (dx * dx + dz * dz)) ** 12
      }
      return r ** (-1 / 12)
    })
    const endpoint = 5.96 - 0.12 * k + 0.268 * sin(phase) + 0.19 * y
    function sweep(i, v, f = 1) {
      const a = (i * tau) / count
      const x = mix(-14.6, endpoint, v)
      const r =
        radius[i] *
        f *
        (1 +
          0.029 * sin(4 * a + 0.63 * x + phase) +
          0.018 * sin(9 * a - 0.46 * x) +
          0.012 * cos(3 * x + a * 3))
      return [
        x + 0.174 * r * cos(a) * v - 0.084 * ease(f, 0.87, 1) * v,
        y + r * cos(a) + 0.118 * sin(0.46 * x) + 0.041 * sin(x * 0.63 + phase),
        z + r * sin(a) - 0.012 * x * x + 0.045 * sin(0.78 * x + phase),
      ]
    }
    const base = new T.Color(central ? '#ee755d' : '#c65650').multiplyScalar(1 - 0.143 * k)
    const fibers = grid(count, k ? 63 : central ? 221 : 154, (u, v, i) => sweep(i, v))
    const tint = base.clone()
    surfaces.push(
      stain(fibers, (u, v) => {
        const a = u * tau
        const phaseShift = 0.38 * sin(a * 3 + 4 * v) + 0.35 * cos(a + 5 * v)
        const band = 0.5 + 0.5 * cos(phaseShift + v * tau * (k ? 18 : 35) + phase)
        const fine = 0.071 * cos(17 * a + 3 * v) + 0.054 * cos(22 * a + 6 * v + phase)
        const light = 0.59 + 0.32 * cos(a * 0.5 - 0.86) ** 2 + 0.267 * band - 0.047 * band ** 6 + fine
        return tint
          .copy(base)
          .multiplyScalar(light)
          .lerp(pearl, (0.13 + 0.12 * cos(a)) * ease(v, 0.99, 1))
      }),
    )
    for (const side of [0, 1]) {
      const end = grid(count, k ? 11 : 17, (u, v, i) => sweep(i, side, v), Boolean(side))
      surfaces.push(
        stain(end, (u, v) => {
          const y = v * cos(tau * u),
            z = v * sin(tau * u)
          const grain = 0.094 * sin(11 * y + 1.1 * sin(13 * z)) + 0.062 * cos(17 * z + 11 * y + phase)
          return tint
            .copy(base)
            .lerp(pearl, 0.29 + grain + 0.51 * ease(v, 0.856, 1))
            .multiplyScalar(0.91 - 0.115 * ease(v, 0.67, 0.84))
        }),
      )
    }
  }
  const muscle = tissue('#ffffff', {
    vertexColors: true,
    soft: true,
    texture: 3.45,
    shine: 35,
    rim: 0.22,
    specular: 0x391e21,
  })
  merge(front, muscle, near)
  if (back) merge(back, muscle, far)
}
