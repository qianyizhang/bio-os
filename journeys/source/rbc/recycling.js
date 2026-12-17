import { T, V, group, part, seed, sin, cos, ease, mix } from './geometry.js'
import { mesh, ball, tube } from '../shared/shapes.js'
import { envelope } from '../shared/density.js'
import carrier from '../assets/transferrin.json'

// The section opens the sinus toward the viewer. Keep the two luminal
// boundaries continuous in depth, with a clear central slit.
export function sinus(parent) {
  const g = group(parent),
    rng = seed(427)
  for (const s of [-1, 1]) {
    const wall = new T.PlaneGeometry(8, 8, 44, 36)
    const p = wall.attributes.position
    for (let i = 0; i < p.count; i++) {
      const z = p.getX(i) - 2,
        q = p.getY(i) + 4
      const y = 0.173 + q * 0.84 + 0.034 * (1 - cos(2 * z))
      p.setXYZ(i, 1.87 + 0.24 * sin(z * 1.9) + 0.09 * sin(q * 2.1), s * y, z)
    }
    wall.computeVertexNormals()
    mesh(g, wall, '#644764')
    for (let j = -5; j <= 1; j++) {
      const a = 0.96 * j
      const pts = Array.from({ length: 28 }, (_, i) => {
        const k = i / 27
        return V(
          1.87 + 0.11 * cos(6 * k + j) + 0.07 * k,
          s * (0.58 + 6 * k),
          a + 0.08 * sin(k * 5 + j),
        )
      })
      const body = tube(g, j % 2 ? '#96608b' : '#845982', pts, 0.404, 48)
      const tip = ball(g, j % 2 ? '#96608b' : '#845982', 0.404, pts[0])
      tip.scale.z = 0.46
      part(g, '#b279a5', 1.52, s * (1.8 + 0.61 * rng()), a, 0.26, 0.62, 0.39)
      body.material.shininess = 17
    }
    for (let i = 0; i < 2; i++) {
      const pts = Array.from({ length: 45 }, (_, j) =>
        V(1.34 + 0.12 * cos(j * 0.31), s * (1.25 + i * 1.55 + 0.13 * sin(0.43 * j)), j * 0.22 - 6),
      )
      tube(g, '#d28f92', pts, 0.075, 64)
    }
  }
  for (let j = 0; j < 25; j++) {
    const x = rng() * 16 - 8,
      y = rng() * 12 - 6
    part(g, j % 3 ? '#692e48' : '#61354e', x, y, -6.5 + rng(), 0.9, 0.75, 0.78)
  }
  return g
}
export function transferrin(parent) {
  const g = group(parent)
  const shell = envelope(g, carrier.surface, '#49b9c2', 0.056)
  const sites = carrier.sites.map((v) => V(...v).multiplyScalar(0.056))
  const other = ball(g, '#ffcc68', 0.12, sites[1])
  other.material.emissive.setHex(0x633916)
  for (const v of sites) {
    const ring = mesh(g, new T.TorusGeometry(0.237, 0.014, 12, 60), '#ffd086')
    ring.position.copy(v)
  }
  return {
    g,
    update(iron, t, k, steady) {
      const load = ease(t, 507, 513) * (1 - ease(t, 519, 526))
      const angle = steady ? 0 : 0.28 * sin(0.3 * (t - 506))
      g.rotation.set(0.18, angle, 0.27)
      g.visible = k > 0.001
      g.scale.setScalar(Math.max(0.0001, k))
      shell.material.opacity = 0.61
      const target = sites[0].clone().applyQuaternion(g.quaternion).multiplyScalar(k)
      iron.position.copy(target).lerp(V(-0.12, 1.3, 0.7), 1 - load)
      iron.position.y -= 1.3 * ease(t, 522, 529)
      iron.position.z += 0.68 * (1 - load)
      other.visible = k > 0.2
    },
  }
}
