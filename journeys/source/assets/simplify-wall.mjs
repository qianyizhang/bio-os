import { MeshoptSimplifier as opt } from 'meshoptimizer'

export function simplifyWall(faces, vertices, weights, target, error) {
  const stride = 3 + weights.length
  const n = vertices.length / stride
  // A thin lip can collapse across itself during reduction. Keep the original
  // neighborhood at any edge that loses a face or gains a third face.
  const lock = new Uint8Array(n)
  const attrs = vertices.filter((_, i) => i % stride >= 3)
  let out
  for (let pass = 0; pass < 6; pass++) {
    ;[out] = opt.simplifyWithAttributes(
      faces,
      vertices,
      stride,
      attrs,
      weights.length,
      weights,
      lock,
      3 * target,
      error,
      ['Regularize'],
    )
    const edges = new Map()
    for (let i = 0; i < out.length; i++) {
      const a = out[i],
        b = out[i % 3 === 2 ? i - 2 : i + 1]
      const edge = Math.min(a, b) * n + Math.max(a, b)
      edges.set(edge, (edges.get(edge) ?? 0) + 1)
    }
    const bad = new Set()
    for (const [key, hits] of edges)
      if (hits !== 2) {
        bad.add(Math.floor(key / n))
        bad.add(key % n)
      }
    if (!bad.size) break
    if (pass === 5) throw Error('Open or pinched heart edges after simplification')
    for (let i = 0; i < faces.length; i += 3) {
      if (bad.has(faces[i]) || bad.has(faces[i + 1]) || bad.has(faces[i + 2]))
        lock[faces[i]] = lock[faces[i + 1]] = lock[faces[i + 2]] = 1
    }
  }
  return out
}
