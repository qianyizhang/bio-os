import {
  T,
  V,
  mesh,
  ell,
  group,
  tube,
  instances,
  rod,
  stain,
  bead,
  tissue,
  ring,
  grid,
  light,
  world,
  shot,
  ease,
  mix,
  sin,
  cos,
  PI,
  tau,
  loop,
  span,
  appear,
  sky,
} from '../../../journeys/source/metabolism/art.js'
import { oxygen } from '../art/matter.js'
import { mitochondrion } from '../../../journeys/source/shared/mitochondrion.js'

export function gas(root, scale = 1) {
  const g = group(root)
  const carbon = ell(g, tissue('#57ecff', { glow: 0.43, rim: 0.68 }), V(), 0.34)
  light(carbon, sky, 6.6)
  const ends = [-1, 1].map((k) => ell(g, '#e95a54', [k * 0.573, 0, 0], 0.32))
  g.scale.setScalar(scale)
  return { g, carbon, ends }
}
// Bend one continuous epidermal sheet down the inside of the aperture.
// A warped Voronoi field gives shared, interlocking walls with shallow
// grooves. The same distance field drives both relief and pigmentation.
function epidermis(root) {
  const hash = (i, j) => {
    const a = sin(i * 127.1 + j * 311.7) * 43758.5453
    return a - Math.floor(a)
  }
  function pavement(x, y) {
    const u = 0.62 * x + 0.14 * sin(2.7 * y + 0.7 * x) + 0.072 * sin(4.8 * x - 3.3 * y)
    const v = 0.69 * y + 0.17 * cos(2.4 * x - 0.6 * y) + 0.064 * sin(4.2 * y + 2.6 * x)
    const ix = Math.floor(u),
      iy = Math.floor(v)
    let near = 8,
      next = 8,
      tint = 0
    for (let i = ix - 1; i <= ix + 1; i++)
      for (let j = iy - 1; j <= iy + 1; j++) {
        const a = u - i - 0.19 - 0.62 * hash(i, j),
          b = v - j - 0.19 - 0.62 * hash(j + 13, i - 16)
        const d = a * a + b * b
        if (d < near) {
          next = near
          near = d
          tint = hash(i + 43, j)
        } else if (d < next) next = d
      }
    return [Math.sqrt(next) - Math.sqrt(near), tint]
  }
  const colors = []
  const columns = 320,
    rows = 146
  const skin = grid(
    columns,
    rows,
    (u, v) => {
      const a = u * tau,
        rim = ease(v, 0, 0.09),
        r = 1 + 7 * Math.pow(Math.max(0, v - 0.075), 1.74)
      const x = r * 1.82 * cos(a) * (1 + 0.055 * cos(2 * a)),
        y = r * 2.18 * sin(a)
      const [border, tint] = pavement(x, y)
      const swell = ease(border, 0, 0.23)
      const wall = 1 - ease(border, 0.012, 0.082)
      const z =
        -1.32 + 1.31 * rim + 0.22 * swell + 0.07 * sin(x * 1.7 - y * 1.1) + 0.05 * cos(x + y * 2.3)
      const color = new T.Color('#0e5248').lerp(new T.Color('#63a63e'), 0.14 + 0.72 * tint)
      color.multiplyScalar(
        (0.36 + 0.64 * rim) * (0.6 + 0.4 * swell) * (1 - 0.45 * ease(r, 1.05, 2.07)),
      )
      color.lerp(new T.Color('#bee377'), 0.39 * wall * rim)
      colors.push(color)
      return [x, y, z]
    },
    true,
  )
  const normals = skin.attributes.normal
  for (let j = 0; j <= rows; j++) {
    const i = (columns + 1) * j
    const n = V()
      .fromBufferAttribute(normals, i)
      .add(V().fromBufferAttribute(normals, i + columns))
      .normalize()
    for (const end of [i, i + columns]) normals.setXYZ(end, n.x, n.y, n.z)
  }
  stain(skin, (u, v) => colors[Math.round(v * rows) * (columns + 1) + Math.round(u * columns)])
  mesh(
    root,
    skin,
    tissue('#ffffff', {
      vertexColors: true,
      side: T.DoubleSide,
      texture: 3.6,
      soft: true,
      shine: 23,
      rim: 0.24,
    }),
  )
}

export function carbon(root) {
  const wall = group(root)
  epidermis(wall)
  const guards = [-1, 1].map((d) => {
    const g = group(root)
    const from = (u) => V(d * (0.24 + 1.01 * sin(u * PI)), (u - 0.5) * 4.74, 0)
    const contour = grid(82, 44, (u, v) => {
      const r = Math.pow(Math.max(0, sin(PI * u)), 0.67) * 0.93
      const a = v * tau
      return from(u).add(V(d * r * cos(a), 0, r * 0.94 * sin(a)))
    })
    const skin = mesh(
      g,
      contour,
      tissue('#68c552', { texture: 3.5, rim: 0.62, opacity: 0.48, side: T.DoubleSide, soft: true }),
    )
    skin.renderOrder = 4
    for (let i = 0; i < 7; i++) {
      const u = 0.14 + (0.72 * i) / 6
      const organelle = ell(
        g,
        tissue('#a6e348', { texture: 5, soft: true, rim: 0.31, glow: 0.14 }),
        from(u).add(V(d * 0.28 * cos(i * 3.7 + d), 0, 0.3 + 0.09 * sin(i * 3 + d))),
        0.123 + 0.033 * cos(i * 1.4 + d),
        0.21 + 0.05 * sin(i * 3.58 + d),
        0.09,
      )
      organelle.rotation.z = -d * 0.78 * cos(u * PI) + 0.36 * sin(i * 16 + d)
    }
    tube(
      g,
      tissue('#c6f078', { glow: 0.22, rim: 0.4 }),
      Array.from({ length: 42 }, (_, i) => {
        const u = 0.066 + (0.868 * i) / 41
        return from(u).add(V(-d * 0.84 * Math.pow(Math.max(0, sin(PI * u)), 0.67), 0, 0.17))
      }),
      0.043,
      74,
      6,
    )
    // The ribs sit on the convex side of the wall and move with it.
    const rib = tissue('#ace777', { opacity: 0.32, glow: 0.11 })
    for (let j = 1; j < 27; j++) {
      const u = j / 27
      tube(
        g,
        rib,
        Array.from({ length: 12 }, (_, i) => {
          const a = (0.14 + (0.72 * i) / 11) * PI,
            t = u + 0.021 * cos(a) * cos(PI * u)
          const r = 0.935 * Math.pow(sin(PI * t), 0.67)
          return from(t).add(V(d * r * cos(a), 0, r * 0.94 * sin(a)))
        }),
        0.009,
        14,
        5,
      )
    }
    return { d, g, skin }
  })
  const air = gas(root, 0.56)
  return (t, { settings }) => {
    const open = ease(t, 1.8, 11)
    for (const { d, g, skin } of guards) {
      g.scale.x = 0.96 + open * 0.07
      g.position.x = d * (-0.21 + open * 0.4)
      skin.visible = settings.anatomy
    }
    wall.visible = settings.anatomy
    const u = ease(t, 11, 26.95)
    air.g.position.set(0.22 * cos(t * 0.37) * (1 - u), 0.43 * sin(t * 0.48), mix(4.04, -2.5, u))
    air.g.rotation.z = 1.16 + 0.37 * sin(t * 0.44)
    appear(air.g, ease(t, 7.15, 10), 0.61)
    const pose = shot(t, [
      [0, [0, 0, 0], 10.68, 0.39, 0.39],
      [8, [0, 0, 0], 7.45, 0.12, 0.24],
      [13, [0, 0, 2.82], 5.9, -0.29, 0.27],
      [21, [0, 0.1, 0], 5.94, 0.03, 0.06],
      [28, [0, 0.13, -2.13], 3.16, -0.02, 0.06],
    ])
    pose.target.lerp(air.g.position, ease(t, 8, 14) * 0.61)
    return {
      ...pose,
      marks: { pore: V(0.43, 0.19, 0.45), carbon: air.g },
      strip: 'Stoma · CO₂ enlarged',
      tint: '#193f2d',
    }
  }
}

// Present the changing carbon skeleton in three sweeps. The three-carbon
// surplus is shown after multiple turns, never as a yield of one fixation.
export function skeleton(parent) {
  const g = group(parent)
  const nodes = Array.from({ length: 6 }, (_, i) => {
    const p = ell(
      g,
      i === 0 ? tissue('#44e2ff', { glow: 0.6 }) : tissue('#52b776', { texture: 2 }),
      V(),
      0.336,
    )
    if (!i) light(p, sky, 6.5)
    return p
  })
  const bonds = instances(g, rod, 5)
  function pose(fn, gap = 1) {
    bonds.count = 0
    nodes.forEach((p, i) => {
      p.position.copy(fn(i))
      if (i > 0 && p.visible && nodes[i - 1].visible) {
        const r = i === 3 ? gap : 1
        if (r > 0 && p.position.distanceTo(nodes[i - 1].position) < 1.35)
          bonds.stick(p.position, nodes[i - 1].position, 0.11 * r, '#a5da95')
      }
    })
    bonds.flush()
  }
  return { g, nodes, pose }
}
const zig = (i) => V((i - 2.5) * 0.87, i % 2 ? 0.33 : -0.33, 0.28 * cos(i * 2.19))
export function fix(root) {
  const structure = skeleton(root)
  const floating = gas(root)
  floating.carbon.visible = false
  const cycle = ring(root, tissue('#729a52', { glow: 0.16 }), [1.68, 0.06, -0.89], 1.72, 0.039)
  const carriers = instances(root, bead, 26, tissue('#ddf581', { glow: 0.21 }))
  return (t, { settings }) => {
    const add = ease(t, 0.65, 5.2),
      split = ease(t, 7.19, 10.9),
      turn = ease(t, 11.1, 18.9),
      product = ease(t, 19.2, 22),
      join = ease(t, 22.1, 27.7)
    const a = turn * 1.67 * PI
    appear(cycle, span(t, 9, 11, 18.1, 20), 1)
    cycle.visible = cycle.visible && settings.anatomy
    structure.nodes.forEach((n, i) =>
      appear(n, i < 3 ? 1 : 1 - ease(t, 16.5, 18.85) + product, 0.336),
    )
    structure.pose(
      (i) => {
        const p = zig(i)
        if (!i) p.addScaledVector(V(-0.82, 2.1, 0.7), 1 - add)
        const shift = i < 3 ? 1 : -1
        p.x -= shift * 0.53 * (split - join)
        p.y += shift * 0.73 * (split - join)
        if (i >= 3) p.add(V(1.56 * sin(a), 1.28 * (1 - cos(a)), 0).multiplyScalar(1 - product))
        return p
      },
      1 - split + join,
    )
    floating.g.position.copy(structure.nodes[0].position)
    floating.g.rotation.z = 0.8 + 1.28 * add
    appear(floating.g, 1 - ease(t, 1.17, 4.86))
    carriers.count = 0
    if (settings.activity)
      for (let i = 0; i < 26; i++) {
        const u = loop(i / 26 + turn * 0.36)
        carriers.addAt(
          [1.68 + 1.73 * cos(u * tau), 0.06 + 1.73 * sin(u * tau), -0.88],
          i % 3 ? '#afc878' : '#9fffc7',
          0.099 * span(t, 9, 12, 17, 19),
        )
      }
    carriers.flush()
    return {
      ...shot(t, [
        [0, [-0.8, 0.77, 0], 9.29, 0.28, 0.13],
        [6, [0, 0.21, 0], 7.51, -0.15, 0.16],
        [15, [0, 0.09, 0], 10.84, 0.11, 0.14],
        [21, [0.03, 0.28, 0], 10.11, 0.2, 0.04],
        [30, [-0.22, 0.13, 0], 8.26, -0.23, 0.13],
      ]),
      marks: { carbon: structure.nodes[0], sugar: structure.nodes[1] },
      strip:
        t < 10
          ? 'CO₂ + five carbons → two groups of three'
          : t < 20
            ? 'Regeneration · schematic'
            : 'After several turns · carbon positions only',
      tint: '#193d2c',
    }
  }
}
export function food(root) {
  const sugar = skeleton(root)
  const air = gas(root)
  air.carbon.visible = false
  return (t) => {
    const half = ease(t, 9.9, 14.76)
    const loss = ease(t, 17.32, 23.44)
    sugar.g.rotation.x = 0.45 * sin(t * 0.39)
    sugar.nodes.forEach((node, i) =>
      appear(node, i ? 1 - ease(t, 19.2 + i * 0.22, 24.58 + i * 0.54) : 1, 0.336),
    )
    sugar.pose((i) => {
      const p = zig(i)
      p.y += half * (i < 3 ? 0.96 : -0.96)
      if (!i) p.x += 2 * loss
      if (i === 0) p.y += 0.19 * loss
      else p.y -= loss * 0.94
      return p
    }, 1 - half)
    air.g.position.copy(world(sugar.nodes[0]))
    air.g.rotation.z = -0.1 + 0.44 * sin(t * 0.32)
    appear(air.g, loss)
    return {
      ...shot(t, [
        [0, [-0.22, 0.13, 0], 8.26, -0.23, 0.13],
        [11, [0, 0.12, 0], 7.65, 0.11, 0.19],
        [17, [0, 0, 0], 9.6, -0.23, 0.09],
        [23, [-0.41, 0.63, 0.11], 6.65, 0.28, 0.11],
        [30, [-0.22, 0.89, 0], 3.58, 0.08, 0.04],
      ]),
      marks: { sugar: sugar.nodes[1], carbon: sugar.nodes[0] },
      strip: t < 20 ? 'One glucose · carbon skeleton' : 'One possible fate · CO₂',
      tint: '#173345',
    }
  }
}
export function respire(root) {
  const m = mitochondrion(root)
  m.g.rotation.z = 0.22
  const molecule = oxygen(root, 0.263)
  const path = instances(root, bead, 46, tissue('#9fdcf4', { glow: 0.79 }))
  const hydrogen = instances(root, bead, 4)
  const waters = [-1, 1].map((side) => ell(root, '#e85642', V(), 0.26))
  return (t, { settings }) => {
    m.rim.visible = settings.anatomy
    const arrive = ease(t, 8.02, 14.71)
    const convert = ease(t, 15.36, 18.65)
    molecule.position.set(1.48, 2.46 - 1.45 * arrive, 1.12)
    molecule.rotation.z = -0.21 * (1 - arrive)
    molecule.visible = t < 15.36
    hydrogen.count = 0
    waters.forEach((water, i) => {
      const d = i ? 1 : -1
      water.visible = !molecule.visible
      water.position.copy(molecule.position).add(V(d * (0.216 + 0.64 * convert), 0.22 * convert, 0))
      for (const h of [-1, 1])
        hydrogen.addAt(water.position.clone().add(V(h * 0.25, 0.16, 0)), '#e0f3ff', 0.15 * convert)
    })
    hydrogen.flush()
    path.count = 0
    for (let i = 0; i < 46; i++) {
      const u = loop(t * 0.17 + i / 46)
      path.addAt(
        [-2.41 + u * 3.97, 0.14 + 0.81 * u + 0.34 * sin(u * PI * 6), 0.69 + 0.39 * u],
        '#8aeaff',
        0.06 * span(u, 0, 0.08, 0.93, 1) * (i % 4 ? 0.6 : 1.76) * (1 - convert),
      )
    }
    path.flush()
    return {
      ...shot(t, [
        [0, [0, 0, 0], 8.4, 0.23, 0.28],
        [9, [0.32, 0.52, 0], 7.6, -0.15, 0.16],
        [15, [1.13, 0.75, 0.77], 5.44, -0.09, 0.21],
        [22, [1.42, 1.18, 1], 4.46, 0.26, 0.13],
      ]),
      marks: { fold: m.g, oxygen: molecule.visible ? molecule : waters[1] },
      tint: '#402136',
      strip: 'O₂ receives electrons · H₂O formed',
    }
  }
}
