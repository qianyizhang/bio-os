// Illustrative fold. Adapt this inside the owning scene, with its own dimensions.
// Use pose(ease(seconds, begin, end)) to get the label's world-space position.
import { T, V, grid, mesh, stain, tissue, world } from '../../../../journeys/source/metabolism/art.js'

export function fold(parent) {
  const cols = 56
  const rows = 32
  const surface = grid(cols, rows)
  const ridge = (u, v) => Math.exp(-(((u - 0.5) * (8 + Math.sin(5 * v))) ** 2))
  const root = new T.Color('#84384a')
  const lip = new T.Color('#ffc599')
  // A broad change in stain stays on the same vertices through the bend.
  stain(surface, (u, v) => root.clone().lerp(lip, 0.16 + 0.66 * ridge(u, v)))
  const material = tissue('#ffffff', {
    vertexColors: true,
    side: T.DoubleSide,
    shine: 24,
    rim: 0.32,
  })
  const wall = mesh(parent, surface, material)
  const crest = (rows / 2) * (cols + 1) + cols / 2
  const p = V()
  // The scene's local clock supplies a fraction from 0 to 1.
  function pose(amount) {
    // Start in material coordinates on every seek. Reuse the grid and its normals.
    surface.reshape((u, v) => {
      const height = ridge(u, v) * (0.9 + 0.14 * Math.sin(5 * v))
      return p.set(
        5 * (u - 0.5) + 0.18 * Math.sin(6 * v) + 0.26 * amount * height,
        3 * (v - 0.5),
        0.1 * Math.cos(7 * u - 3 * v) + (0.24 + amount) * height,
      )
    })
    return world(wall, p.fromBufferAttribute(surface.attributes.position, crest))
  }
  pose(0)
  return { wall, pose }
}
