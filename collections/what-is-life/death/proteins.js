import {
  V,
  group,
  instances,
  rod,
  bead,
  tissue,
  light,
  world,
  shot,
  seed,
  ease,
  mix,
  sin,
  cos,
  tau,
  span,
  coral,
} from '../../../journeys/source/metabolism/art.js'
import { bilayer } from '../../../journeys/source/metabolism/membrane.js'
import { respiratoryChain } from '../turbine/machines.js'
import { cytochrome, trace } from '../art/proteins.js'
import model from '../../../journeys/source/assets/prepared/3JBT.json'

export function carrier(root) {
  const r = respiratoryChain(root)
  const cy = r.points.carrier
  return (t, { settings }) => {
    const travel =
      0.69 + 0.235 * ease(t, 17.22, 31.94) + 0.056 * ease(t, 32, 39) - 0.19 * ease(t, 40, 48)
    r.pose(travel, t < 36 ? 0 : 1)
    r.membrane.visible = settings.anatomy
    const pose = shot(t, [
      [0, [5, 0.07, 0.51], 16.19, 0.22, 0.16],
      [10, [3.54, -1.04, 1.17], 11.73, -0.27, -0.19],
      [17, [2.51, -1.66, 1.83], 7.02, -0.12, -0.18],
      [25, [4.42, -2.59, 1.92], 6.68, 0.11, -0.08],
      [33, [7.92, -1.03, 1.09], 8.94, 0.19, 0.12],
      [41, [7.46, -1.32, 1.18], 9.65, -0.11, -0.19],
      [53, [5.23, -2.72, 1.77], 6.73, 0.09, -0.1],
    ])
    pose.target.lerp(world(cy), 0.48 * (span(t, 14.51, 20, 25.19, 30.81) + ease(t, 41.2, 46.9)))
    // Leave space for the chapter locator as the carrier passes between complexes.
    pose.target.x -= 1.22 * span(t, 18, 23, 26, 31)
    return {
      ...pose,
      marks: { inner: V(4.8, 0.09, 1.19), three: r.points.three, four: r.points.four, cyt: cy },
      strip: 'Matrix above · carrier below',
      tint: '#1d3249',
    }
  }
}

// Cut the bilayer in front of the tracked protein. Both head groups and
// tails bend around the lip. The radius is illustrative and has no units.
export function boundary(parent, rupture = false) {
  const g = group(parent)
  const balls = instances(g, bead, 2400, tissue('#ffffff', { rim: 0.12, soft: true, specular: 0x0e1114 }))
  const tails = instances(g, rod, 4700)
  const shapes = []
  const random = seed(8624)
  for (let k = -22; k <= 22; k++)
    for (let j = -14; j <= 4; j++) {
      const x = k * 0.39 + 0.129 * (j % 2) + 0.049,
        z = j * 0.389 + 0.064
      const r = Math.hypot(x, z)
      const angle = Math.atan2(z, x)
      const dx = Math.cos(angle),
        dz = Math.sin(angle)
      shapes.push({
        x,
        z,
        r,
        dx,
        dz,
        w: 0.057 * sin(3 * x - z) + 0.041 * sin(1.51 * z + x),
        jitter: random() - 0.5,
        d: random(),
      })
    }
  const ringHeads = Array.from({ length: 26 }, (_, i) => {
    const a = (tau * (i + 0.5)) / 26
    return { x: cos(a), z: sin(a) }
  })
  const top = rupture ? '#598bcf' : '#94765d',
    bottom = rupture ? '#4dc2c4' : '#d5ad79'
  let last, previous
  function pose(f, section = 0) {
    if (last === f && section === previous) return
    last = f
    previous = section
    // Retract a viewing section across the entire front of the membrane.
    // This leaves the radius of the physical opening unchanged.
    const visible = (z) => 1 - section * ease(z, -0.12, 0.28)
    balls.count = tails.count = 0
    const radius = f * 1.79
    for (const { x, z, r, dx, dz, w, jitter, d } of shapes) {
      const threshold = rupture ? radius * (0.52 + 0.96 * d) : radius
      const lip = f * (1 - ease(r, threshold, threshold + 0.62))
      const size = ease(r, threshold - 0.24, threshold) * visible(z)
      if (size <= 0.001) continue
      for (const side of [-1, 1]) {
        const lean = rupture ? lip * jitter * 1.23 : -lip * 0.32
        const head = V(
          x + lean * dx,
          w + side * (0.64 - (rupture ? lip * jitter : 0.03)),
          z + lean * dz,
        )
        balls.addAt(head, side === 1 ? top : bottom, 0.27 * size, 0.129 * size, 0.275 * size)
        for (const h of [-1, 1]) {
          const end = V(x + h * 0.064 + lean * dx * 0.21, w + 0.065 * side, z - 0.037 * h)
          tails.stick(
            head.clone().add(V(0.076 * h, 0, 0)),
            end,
            0.063 * size,
            rupture ? '#33547d' : '#98513d',
          )
        }
      }
    }
    if (!rupture && f > 0)
      for (const { x, z } of ringHeads) {
        for (let j = -1; j <= 1; j++) {
          const d = radius - 0.61 + 0.11 * j * j
          const p = V(d * x, j * 0.301, d * z)
          const size = ease(f, 0.55, 1) * visible(p.z)
          balls.addAt(p, bottom, 0.209 * size)
          tails.stick(
            p,
            V((radius - 0.05) * x, 0.06 * j, (radius - 0.05) * z),
            0.109 * size,
            '#ae603e',
          )
        }
      }
    balls.flush()
    tails.flush()
  }
  return { g, pose, tails, balls }
}
export function release(root) {
  const inner = bilayer(root, { wide: 18, deep: 5.7, half: 0.51, y: 3.84, z: -2.02 })
  const edge = boundary(root)
  const c = cytochrome(root)
  c.g.scale.setScalar(0.052)
  const neighbors = instances(root, bead, 162, tissue('#89c5dd', { rim: 0.54 }))
  const rng = seed(619)
  for (let i = 0; i < 162; i++) {
    const x = (rng() - 0.5) * 14,
      y = -1.28 - rng() * 3.21
    if (Math.abs(x) < 1.32) continue
    neighbors.addAt([x, y, -0.41 - rng() * 4.06], '#4685ae', 0.046 + 0.092 * rng())
  }
  neighbors.flush()
  return (t, { experiment, variant, settings }) => {
    const open = experiment ? variant : ease(t, 9.24, 19.37),
      cross = experiment ? variant : ease(t, 20.24, 29.93)
    const section = experiment ? 0 : span(t, 18.91, 22.52, 27.2, 30.99)
    edge.pose(open, section)
    edge.tails.visible = inner.g.visible = settings.anatomy
    c.g.position.set(
      mix(-1.41, 0, ease(t, 2, 10)) + 1.04 * ease(t, 31, 38),
      mix(2.01, -2.14, cross),
      0.03,
    )
    if (experiment) c.g.position.x = 0
    c.g.rotation.set(0.83, t * 0.28, 0.18)
    const pose = shot(t, [
      [0, [-0.74, 1.08, 0], 8.7, 0.21, 0.11],
      [9, [0, 1, 0], 7.59, -0.33, 0.39],
      [16, [0, 0.77, 0], 7.9, 0.17, 0.84],
      [22, [0, 0.52, 0], 7.32, 0.44, 0.46],
      [26, [0, 0.01, 0], 7.34, 0.27, 0.02],
      [31, [0, -1.53, 0], 7.21, -0.36, -0.43],
      [41, [0.86, -1.84, 0], 6.33, 0.18, -0.31],
    ])
    if (experiment) {
      pose.span = 10.41
      pose.target.set(0, 0.43, 0)
      pose.pitch = 0.14
      pose.yaw = 0.16
    }
    return {
      ...pose,
      marks: { cyt: c.g, outer: V(1.88, 0.58, 0.11), cytosol: world(c.g, [0.19, -11, 2]) },
      strip: section > 0.05 ? 'Viewing section · cytosol below' : 'Outer membrane · cytosol below',
      tint: '#432a3d',
    }
  }
}

export function complex(root) {
  const g = group(root)
  const centers = [],
    partners = group(g),
    scaffold = group(g)
  const project = (x, y, z) => V(x - 209.8, y - 207.7, z - 208.8)
  let level = 0
  for (const [id, runs] of model.traces) {
    if (id === 1) {
      const geo = group(scaffold)

      trace(geo, runs, project, level % 2 ? '#7864bb' : '#5f69b6', 1.74)
      level++
    } else {
      const sub = group(partners)
      const mat = trace(sub, runs, project, '#ff725d', 1.96)
      const points = runs.flat()
      const p = V()
      for (const a of points) p.add(project(...a.map((v) => v / 10)))
      const pos = p.divideScalar(points.length)
      const center = group(sub, ...pos.toArray())
      const glow = light(center, coral, 61, V(), 0.59)
      centers.push({ center, mat, glow })
    }
  }
  g.scale.setScalar(0.025)
  function pose(t, visible = true) {
    g.rotation.set(0.11 + 0.32 * cos(0.26 * t), 0.13 + 0.31 * sin(0.27 * t), 0.31 + 0.15 * t)
    scaffold.visible = visible
    for (const [i, { mat, glow }] of centers.entries()) {
      const f = 0.34 + 0.32 * cos((i * tau) / 7 - t * 1.11)
      mat.emissive.set(coral).multiplyScalar(f)
      glow.material.opacity = 0.36 + 0.51 * f
    }
  }
  return { g, pose, centers }
}
export function apoptosome(root) {
  const wheel = complex(root)
  return (t, { settings }) => {
    wheel.pose(t, settings.anatomy)
    const pose = shot(t, [
      [0, [0, 0, 0], 12.61, 0.37, 0.33],
      [6, [0, 0, 0], 10.09, -0.11, 0.17],
      [11, [0, 0, 0], 9.91, -0.13, 0.02],
      [16, [0, 0, 0], 5.27, 0.19, 0.07],
      [23, [0, 0, 0], 10.94, -0.08, 0.12],
      [26, [0, 0, 0], 11.38, 0.16, 0.04],
    ])
    const partner = wheel.centers[4].center
    pose.target.lerp(world(partner), 0.81 * span(t, 7.22, 15, 17, 21.98))
    return {
      ...pose,
      marks: { wheel: wheel.g, cyt: partner },
      strip: 'Apaf-1 + cytochrome c · PDB 3JBT',
      tint: '#261e43',
    }
  }
}
