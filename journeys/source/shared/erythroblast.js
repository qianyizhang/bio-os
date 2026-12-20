import {
  T,
  V,
  PI,
  tau,
  cos,
  sin,
  ease,
  mesh,
  tissue,
  grid,
  stain,
  light,
  tube,
} from '../metabolism/art.js'
import { band, envelope } from './forms.js'
import { mitochondrion } from '../metabolism/cell.js'
import { batch } from './shapes.js'

const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))

// The cut rolls from one side of a wall to the other. The silhouette,
// inside, and bright lip all follow that wall in the cell's own frame.
function compartment(parent, r, cut, nuclear) {
  const edge = nuclear ? '#acbaff' : '#ff9978'
  const dusk = new T.Color(nuclear ? '#211940' : '#68223c')
  const outside = new T.Color(nuclear ? '#55539a' : '#c54c51')
  const inside = new T.Color(nuclear ? '#3c3376' : '#a2394d')
  const lip = new T.Color(edge)
  const phase = nuclear ? 0.42 : 1.27
  const surface = grid(132, 104, (u, v) => {
    const angle = u * tau
    const span = PI - cut - 0.079 * sin(3 * angle + phase) - 0.032 * cos(7 * angle)
    const face = ease(v, 0.45, 0.55)
    const q = PI - span * Math.min(v / 0.45, 1, (1 - v) / 0.45) - 0.021 * sin(PI * face)
    const p = sin(q)
    const swell =
      1 +
      p *
        (0.041 * sin(3 * angle + phase + q) +
          0.031 * cos(5 * angle - 1.42 * q) +
          0.011 * sin(10 * angle + 2 * q) +
          0.008 * cos(17 * angle - 3 * q))
    const radius = r * (swell - (nuclear ? 0.052 : 0.036) * face)
    return [
      radius * p * cos(angle) * (1.026 - 0.02 * cos(q)),
      radius * p * sin(angle) * 0.993,
      radius * cos(q) + 0.065 * p * sin(4 * angle + q),
    ]
  })
  stain(surface, (u, v) => {
    const margin = 1 - ease(Math.abs(v - 0.5), 0.044, 0.058)
    const c = dusk
      .clone()
      .lerp(v > 0.5 ? inside : outside, 0.39 + 0.61 * ease(Math.min(v, 1 - v), 0, 0.45))
    c.multiplyScalar(0.92 + 0.085 * cos(u * 3 * tau + v * 4.2))
    const edgeLight = 0.34 + 0.66 * (1 - ease(Math.abs(Math.abs(v - 0.5) - 0.036), 0.001, 0.023))
    return c.lerp(lip, margin * edgeLight)
  })
  return mesh(
    parent,
    surface,
    tissue('#ffffff', {
      vertexColors: true,
      side: T.DoubleSide,
      texture: nuclear ? 3.6 : 2.3,
      soft: true,
      shine: 37,
      specular: 0x372034,
      rim: 0.26,
    }),
  )
}

function fibers(chrom) {
  // Different depths leave the near turn carrying the HBB marker in front.
  for (let j = 0; j < 5; j++) {
    const phase = 2.41 * j
    const knots = range(32, (i) => {
      const f = i / 31
      const a = phase + f * 4.63 * PI
      const r = (0.36 + 1.19 * f) * (1 + 0.14 * cos(3 * a - 0.8 * j) + 0.075 * sin(5 * a + j))
      return V(
        r * cos(a) + 0.23 * sin(3 * a + phase),
        r * sin(a) + 0.121 * cos(4 * a + phase),
        0.622 - 0.313 * j + 0.088 * sin(3 * a + 0.42 * j) + 0.058 * cos(1.8 * a),
      )
    })
    if (!j) {
      knots[0] = V(-0.04, 0.26, 0.801)
      knots[1] = V(0.238, 0.465, 0.962)
      knots[2] = V(0.48, 0.38, 0.993)
      knots[3] = V(0.806, 0.376, 0.922)
      knots[4] = V(1.09, 0.577, 0.731)
      knots[5] = V(0.921, 0.921, 0.584)
      knots[6] = V(0.338, 1.058, 0.428)
      knots[7] = V(-0.249, 0.7, 0.407)
      knots[8] = V(-0.62, 0.16, 0.446)
    }
    // Turn both ends back into the section. The camera can approach
    // the marked locus without ever looking into a severed tube.
    const start = knots[0],
      finish = knots.at(-1)
    knots.unshift(V(-0.22, 0.13, -1.38), start.clone().add(V(-0.24, -0.27, -0.42)))
    knots.push(
      finish.clone().multiplyScalar(0.76).setZ(-0.83),
      finish.clone().multiplyScalar(0.53).setZ(-1.41),
    )
    const short = new T.CatmullRomCurve3(knots)
    const n = j ? 396 : 632
    const path = short.getSpacedPoints(n)
    const { normals, binormals } = short.computeFrenetFrames(n)
    const base = new T.Color(['#60a4ea', '#9672c8', '#4974b1', '#674a9b', '#38437b'][j])
    const twist = (v) => tau * (17 * v + 0.27 * sin(v * 24 + phase))
    const bundle = grid(j ? 16 : 28, n, (u, v, _, i) => {
      const a = u * tau,
        w = a + twist(v)
      const r =
        (0.048 + 0.006 * sin(77 * v + phase) + 0.004 * sin(174 * v)) *
        (1 + 0.165 * cos(w * 3) + 0.073 * sin(w * 2))
      return path[i]
        .clone()
        .addScaledVector(normals[i], r * cos(a))
        .addScaledVector(binormals[i], r * sin(a))
    })
    stain(bundle, (u, v) =>
      base
        .clone()
        .multiplyScalar(
          (0.81 + 0.31 * cos(3 * (tau * u + twist(v)))) *
            (0.29 + 0.71 * ease(Math.min(v, 1 - v), 0, 0.092)),
        ),
    )
    mesh(
      chrom,
      bundle,
      tissue('#fffaff', { vertexColors: true, texture: 8, soft: true, rim: 0.22, shine: 39 }),
    )
  }
}

function cisternae(parent) {
  const colors = ['#2f8897', '#38a6a4', '#5bbcb1', '#72cbbe']
  for (const sign of [-1, 1])
    for (let j = 0; j < 4; j++) {
      const sheet = grid(24, 72, (u, v) => {
        const a = tau * u
        const t = sign * (0.229 + 0.017 * j + (0.923 - 0.061 * j) * v + 0.041 * sin(j + v * 5.22))
        const edge = Math.min(1, 5.46 * Math.sqrt(Math.max(0, sin(PI * v))))
        const lip = 0.053 + 0.026 * cos(a) ** 8
        const z = edge * (0.291 + 0.037 * sin(4 * t + j)) * cos(a)
        const r =
          2.194 +
          0.128 * j +
          0.058 * sin(6 * t - j * 0.49) +
          0.034 * cos(t * 13 + z * 4) +
          edge * lip * sin(a)
        return [
          -0.64 + r * cos(t),
          0.18 + r * sin(t),
          0.03 + z + 0.183 * cos(7 * t + j * 0.3) + 0.081 * j + 0.067 * sin(17 * t + j),
        ]
      })
      mesh(
        parent,
        sheet,
        tissue(colors[j], { side: T.DoubleSide, soft: true, rim: 0.33, texture: 5.1, shine: 39 }),
      )
    }
}

export function erythroblast(root, group, keep, rnd) {
  const body = group(root),
    shell = group(body),
    nuc = group(body, -0.64, 0.18, 0.32),
    chrom = group(nuc)
  const boundary = compartment(shell, 3.38, 1.25, false)
  compartment(nuc, 2.08, 1.08, true)
  fibers(chrom)
  keep('body', body)
  const portal = keep('portal', group(nuc, 1.83, 0.04, 0.96))
  portal.rotation.y = 0.59
  // Eight segments around one opening, also visible at the nuclear envelope.
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4
    const arch = range(11, (i) => {
      const t = a + (i - 5) * 0.076
      return V(0.165 * cos(t), 0.165 * sin(t), 0.021 * cos(i * 0.63))
    })
    const lobe = band(portal, tissue(j % 2 ? '#83ddec' : '#6bbbbf', { side: T.DoubleSide }), 10)
    lobe.trace(
      arch,
      arch.map((_, i) => 0.027 + 0.029 * sin((i * PI) / 10)),
      0.038,
      arch.map((p) => V(p.x, p.y, 0).normalize()),
    )
  }
  const cluster = keep('cluster', group(shell, 1.912, -0.53, 1.01))
  tube(
    cluster,
    '#ffba47',
    [
      V(-0.5, 0.017, -0.037),
      V(-0.265, 0, 0),
      V(0.035, -0.049, 0),
      V(0.31, 0.062, 0),
      V(0.476, 0.084, -0.078),
    ],
    0.018,
  )
  for (const [j, x] of [-0.302, 0.005, 0.305].entries()) {
    const reader = group(cluster, x, j === 1 ? -0.041 : j === 0 ? 0 : 0.062, 0)
    reader.rotation.set(0.19 * sin(j * 4), 0.23 * cos(j * 3), 0.19 * sin(j * 5))
    for (const side of [-1, 1]) {
      const sub = mesh(
        reader,
        envelope(j * 0.41 + side),
        tissue(side > 0 ? '#b397ff' : '#8464c5', { soft: true, texture: 3 }),
      )
      sub.position.set(0.019 * side, 0.086 * side, -0.053)
      sub.scale.set(0.153, side > 0 ? 0.119 : 0.092, 0.122)
    }
  }
  const spot = keep('marker', group(chrom, 0.48, 0.38, 1.05))
  tube(
    spot,
    '#ffd876',
    [V(-1.1, 0.31, -0.48), V(-0.4, 0.17, -0.32), V(0, 0, -0.346), V(0.74, -0.31, -0.48)],
    0.28,
  )
  light(spot, '#ffac2f', 4.94, V(0, 0, 0.13), 0.72)
  for (const [a, r, size, depth, turn] of [
    [-1.46, 2.57, 0.17, 0.218, -0.27],
    [-0.792, 2.73, 0.212, 0.248, 0.06],
    [-0.207, 2.782, 0.141, 0.28, -0.23],
    [0.45, 2.684, 0.23, 0.42, 0.1],
    [1.09, 2.805, 0.175, 0.146, 0.32],
  ]) {
    const { g } = mitochondrion(shell)
    g.scale.setScalar(size)
    g.position.set(r * cos(a), r * sin(a), depth)
    g.rotation.set(0.54 * sin(2 * a + 0.52), 0.43 * cos(1.68 * a), a + PI / 2 + turn, 'ZXY')
  }
  cisternae(group(shell))
  // Keep a clear path through the cell to the near chromatin.
  const free = batch(shell, 38, envelope(2.3, 1))
  for (let i = 0; i < 64; i++) {
    const a = rnd() * tau,
      r = 2.24 + 0.91 * rnd()
    const p = V(r * cos(a), r * sin(a), 0.47 + 0.14 * sin(2 * a))
    if (p.distanceTo(nuc.position) < 2.28 || Math.abs(Math.atan2(p.y, p.x)) < 1.73 || free.count >= 38)
      continue
    free.put(p, i % 2 ? '#689ebc' : '#b390d8', 0.03 + rnd() * 0.022, 0.038, 0.037)
  }
  free.update()
  return { body, boundary, nuc, shell, spot, cluster, portal }
}
