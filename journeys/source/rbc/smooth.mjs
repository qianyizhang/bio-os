// Loop refinement of closed teaching meshes. Neighbor positions are averaged
// in object space once on load. A partial weight retains thin bone bridges.
export function refine(points, index, weight = 1) {
  const p = Array.from(points),
    faces = [],
    edges = new Map()
  const ring = Array.from({ length: points.length / 3 }, () => new Set())
  function edge(a, b, opp) {
    const k = Math.min(a, b) * points.length + Math.max(a, b)
    let e = edges.get(k)
    if (!e) {
      e = { a, b, opposite: [opp], id: p.length / 3 }
      edges.set(k, e)
      ring[a].add(b)
      ring[b].add(a)
      p.push(0, 0, 0)
    } else e.opposite.push(opp)
    return e.id
  }
  for (let i = 0; i < index.length; i += 3) {
    const a = index[i],
      b = index[i + 1],
      c = index[i + 2]
    const ab = edge(a, b, c),
      bc = edge(b, c, a),
      ca = edge(c, a, b)
    faces.push(a, ab, ca, b, bc, ab, c, ca, bc, ab, bc, ca)
  }
  const boundary = new Set()
  for (const { a, b, id, opposite } of edges.values()) {
    if (opposite.length !== 2) {
      boundary.add(a)
      boundary.add(b)
    }
    for (let j = 0; j < 3; j++) {
      const mid = (points[a * 3 + j] + points[b * 3 + j]) / 2
      p[3 * id + j] =
        opposite.length === 2
          ? mid +
            (weight * (points[3 * opposite[0] + j] + points[3 * opposite[1] + j] - 2 * mid)) / 8
          : mid
    }
  }
  ring.forEach((neighbors, i) => {
    const n = neighbors.size
    if (n < 3 || boundary.has(i)) return
    const w = weight * (n === 3 ? 3 / 16 : 3 / (8 * n))
    for (const k of neighbors)
      for (let j = 0; j < 3; j++) p[i * 3 + j] += w * (points[k * 3 + j] - points[i * 3 + j])
  })
  return [new Float32Array(p), faces]
}
