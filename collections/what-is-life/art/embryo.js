import {
  T,
  V,
  mesh,
  ell,
  group,
  tube,
  instances,
  rod,
  bead,
  tissue,
  ring,
  grid,
  light,
  seed,
  ease,
  mix,
  sin,
  cos,
  PI,
  tau,
  appear,
} from '../../../journeys/source/metabolism/art.js'
import { egg } from './matter.js'
import { mitochondrion } from '../../../journeys/source/shared/mitochondrion.js'

export function oocyte(parent) {
  const body = egg(parent)
  const { g, pronuclei } = body
  const machinery = group(g)
  // Many mitochondria are rounded in the egg. Open one representative to
  // link this view with the folded inner membrane seen in other journeys.
  const mobile = instances(machinery, bead, 78)
  const rng = seed(366)
  for (let k = 0; k < 78; k++) {
    const a = k * 2.399,
      q = rng() * 2 - 1,
      r = Math.sqrt(1 - q * q),
      h = 1.48 + rng() * 0.9
    if (r * sin(a) > 0.31) continue
    mobile.addAt(
      [h * r * cos(a), h * q, h * r * sin(a)],
      k % 3 ? '#ed7d52' : '#b95846',
      0.113,
      0.095,
      0.109,
    )
  }
  mobile.flush()
  const chosen = mitochondrion(machinery).g
  chosen.position.set(1.24, -0.94, 1.33)
  chosen.rotation.z = 0.67
  chosen.scale.setScalar(0.136)
  const maternal = group(g, -1.26, 1.16, 0.55)
  maternal.rotation.z = -0.69
  const hairs = instances(maternal, rod, 120, tissue('#8fcfcc', { opacity: 0.39 }))
  const units = instances(maternal, rod, 26)
  for (let k = 0; k < 11; k++) {
    const a = k * 2.39,
      h = 0.083 * Math.sqrt(k + 0.5)
    const x = cos(a) * h,
      z = sin(a) * h
    for (const d of [-1, 1]) {
      units.stick([x + d * 0.085, 0.11, z], [x - d * 0.085, -0.11, z], 0.04, '#b475ee')
      for (let j = 0; j < 4; j++)
        hairs.stick(
          [x, 0.045 * d, z],
          [(rng() - 0.5) * 0.09, 0.52 * d, 0.073 * (rng() - 0.5)],
          0.009,
          '#b8f7df',
        )
    }
  }
  units.flush()
  hairs.flush()
  const thread = group(machinery, -0.51, -0.79, 1.51)
  for (let k = 0; k < 6; k++) {
    const pts = Array.from({ length: 16 }, (_, j) =>
      V(j * 0.072 - 0.54, 0.27 * k + 0.059 * sin(j * 0.7 + 2 * k), 0.21 * cos(j * 0.51)),
    )
    tube(thread, '#f6b644', pts, 0.017, 32, 6)
    for (let j = 0; j < 3; j++) ell(thread, '#a2dee9', pts[2 + 5 * j], 0.093, 0.075, 0.102)
  }
  for (const n of pronuclei) n.visible = false
  light(maternal, '#ce89f7', 1.97, [0, 0.11, 0.17], 0.29)
  return { ...body, chosen, maternal, machinery, thread }
}

// A continuous equatorial neck separates two lobes. Preserve the original
// envelope's outer radius while each daughter becomes shallower along x.
export function cleavage(root) {
  const g = group(root)
  const zona = ell(g, tissue('#96d4d5', { rim: 1.16, soft: true, opacity: 0.2 }), V(), 3.22)
  zona.renderOrder = 4
  const lobes = [-1, 1].map((side) => {
    const geo = grid(64, 44)
    const skin = mesh(
      g,
      geo,
      tissue('#dc8e68', { side: T.DoubleSide, opacity: 0.28, texture: 4, soft: true, rim: 0.53 }),
    )
    skin.renderOrder = 3
    const nucleus = group(g, side * 1.38, 0, 0)
    ell(nucleus, tissue('#af76bd', { texture: 5, rim: 0.56 }), V(), 0.63)
    for (let i = 0; i < 7; i++)
      ell(
        nucleus,
        i % 2 ? '#a0c5e5' : '#d5a6eb',
        [0.32 * sin(i * 2.3), 0.34 * cos(i * 2.3), 0.47],
        0.111,
      )
    return { side, geo, nucleus }
  })
  const organelles = instances(g, bead, 590)
  const rng = seed(933)
  const dots = Array.from({ length: 540 }, (_, i) => [
    rng(),
    rng(),
    0.73 + 0.24 * rng(),
    0.025 + 0.046 * rng(),
  ])
  let last
  function pose(u, n, outer = true) {
    zona.visible = outer
    for (const obj of lobes) appear(obj.nucleus, n)
    if (u === last) return
    last = u
    organelles.count = 0
    for (const { side, geo } of lobes) {
      function surface(a, v) {
        const b = (PI / 2) * (1 + u) * (1 - v)
        const r = sin(b) * (2.75 - 0.63 * u)
        const x = (side * 2.75 * (cos(b) - cos((PI / 2) * (1 + u)))) / (1 - cos((PI / 2) * (1 + u)))
        return [x, r * cos(a * tau), r * sin(a * tau)]
      }
      geo.reshape(surface)
      for (let i = side < 0 ? 0 : 1; i < dots.length; i += 2) {
        const [a, v, h, r] = dots[i],
          p = V(...surface(a, v))
        p.x = side * u * 1.38 * (1 - h) + p.x * h
        p.y *= h
        p.z *= h
        if (p.z > 0 && Math.abs(p.y) < 1.24) continue
        organelles.addAt(p, i % 4 ? '#eba489' : '#a9dfcd', r)
      }
    }
    organelles.flush()
  }
  return { g, zona, lobes, pose }
}

// A two-cell stage fits inside the same coat. Later stages use a separate
// display arrangement to put polarity and the new cavity in view.
export function embryo(root) {
  const g = group(root)
  const coat = ell(g, tissue('#ace2e2', { rim: 1.28, opacity: 0.177, soft: true }), V(), 3.16)
  coat.renderOrder = 7
  const divisions = group(g)
  const early = Array.from({ length: 16 }, (_, i) => {
    const cell = group(divisions)
    const body = ell(
      cell,
      tissue('#ce775d', { rim: 0.55, texture: 2, opacity: 0.79, soft: true }),
      V(),
      1,
    )
    body.renderOrder = 2
    ell(cell, '#ab78c4', [0, 0, 0.24], 0.37)
    const patch = mesh(
      cell,
      new T.SphereGeometry(1.011, 24, 9, 0, tau, 0, 0.72),
      tissue('#6cddb5', { glow: 0.13, soft: true }),
    )
    const rim = ring(cell, '#a8e7c3', [0, 0.754, 0], 0.662, 0.018)
    rim.rotation.x = PI / 2
    return { cell, body, patch, rim }
  })
  const late = group(g)
  const shells = Array.from({ length: 68 }, (_, i) => {
    const y = (i + 0.5) / 34 - 1,
      b = i * 2.399963,
      r = Math.sqrt(1 - y * y)
    const v = V(r * cos(b), y, r * sin(b)),
      o = group(late)
    o.position.copy(v).multiplyScalar(2.44)
    o.quaternion.setFromUnitVectors(V(0, 0, 1), v)
    const outer = ell(
      o,
      tissue('#359f8a', { texture: 4, soft: true, opacity: 0.83, rim: 0.32 }),
      V(),
      0.654,
      0.681,
      0.39,
    )
    outer.renderOrder = 3
    ell(o, '#86c7a7', [0, 0, 0.26], 0.205, 0.178, 0.12)
    return { o, v }
  })
  const inside = group(late)
  const cells = []
  for (let i = 0; i < 14; i++) {
    const a = i * 2.4,
      h = 0.356 * Math.sqrt(i)
    const p = group(inside, -1.16 - 0.47 * sin(1.67 * i), h * cos(a), h * sin(a))
    ell(p, tissue('#ae77c8', { texture: 5, rim: 0.4, soft: true }), V(), 0.51)
    ell(p, '#dcabed', [0.18, 0.08, 0.38], 0.162)
    cells.push(p)
  }
  const cavity = ell(
    late,
    tissue('#3b91b8', { opacity: 0.19, rim: 0.68, soft: true }),
    [0.54, 0.05, 0],
    1.54,
    1.96,
    1.95,
  )
  cavity.renderOrder = 1
  const up = V(0, 1, 0)
  function pose(stage, polar = 0, open = 0, visible = true) {
    coat.visible = visible
    const four = ease(stage, 2, 4),
      eight = ease(stage, 4, 8),
      sixteen = ease(stage, 8, 16)
    const transition = ease(stage, 17, 29)
    divisions.visible = transition < 1
    for (let i = 0; i < 16; i++) {
      const { cell, patch, rim } = early[i]
      const x = i & 1 ? 1 : -1,
        y = i & 2 ? 1 : -1,
        z = i & 4 ? 1 : -1
      // Resolve paired daughter cells within their original parent volume.
      const p = V(
        x * (1.37 - 0.29 * four - 0.21 * eight),
        y * four * (1.05 - 0.15 * eight),
        z * eight * 0.93,
      )
      const out = V(x, y, z).normalize()
      if (i >= 8) p.addScaledVector(out, -0.63 * sixteen)
      else p.addScaledVector(out, 0.47 * sixteen)
      cell.position.copy(p)
      cell.quaternion.setFromUnitVectors(up, p.clone().normalize())
      const amount = (i < 2 ? 1 : i < 4 ? four : i < 8 ? eight : sixteen) * (1 - transition)
      cell.visible = amount > 0.001
      const radius = 1.94 - 0.52 * four - 0.36 * eight - 0.29 * sixteen
      cell.scale.setScalar(Math.max(0.001, radius * amount))
      cell.scale.y *= 0.72 + 0.26 * four
      patch.visible = rim.visible = i < 8 && polar > 0.01
      patch.material.opacity = polar
      patch.material.transparent = true
    }
    late.visible = transition > 0
    if (transition > 0) {
      appear(inside, transition)
      cavity.scale.set(1.59 * transition, 1.94 * transition, 1.93 * transition)
      for (const { o, v } of shells) {
        const cut = ease(open, 0.03, 0.9) * ease(v.z, 0.02, 0.21)
        appear(o, (1 - cut) * transition)
        o.position.copy(v).multiplyScalar(mix(1.41, 2.44, transition))
      }
    }
  }
  return { g, coat, early, outer: shells[32].o, inner: cells[0], cavity, pose }
}
