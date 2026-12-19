import {
  T,
  V,
  group,
  curve,
  grid,
  mesh,
  instances,
  ell,
  tube,
  light,
  point,
  seed,
  cos,
  sin,
  tau,
  PI,
  ease,
  span,
  shot,
  tissue,
  bead,
  dot,
  cube,
  mint,
  gold,
  cream,
  loop,
} from './art.js'
import { flow } from './blood.js'
import { drift, hex } from './molecules.js'

function field(root) {
  const r = seed(71)
  const mound = grid(26, 32, (u, v) => {
    const a = u * tau,
      phi = (Math.max(0, v - 0.81) * PI) / 0.38
    const radius = (0.91 + 0.085 * sin(a * 3 + v * 3) + 0.055 * cos(a * 7 + v * 22)) * cos(phi)
    return [radius * sin(a) + 0.35 * v * v, -3.8 + v * 5.7, radius * cos(a)]
  })
  const hills = instances(root, mound, 95, tissue('#ffd5c9', { texture: 7, shine: 27 }))
  const border = instances(root, dot, 38000, tissue('#daa394', { rim: 0.21 }))
  for (let i = -5; i <= 5; i++)
    for (let j = -6; j <= 1; j++) {
      if ((j === 0 && !i) || (j === 1 && Math.abs(i) < 2)) continue
      const x = i * 2.77 + r() * 0.6,
        z = j * 2.46 + r() * 0.5 - 0.8
      const y = r() * 2.6 - 1.12 - (j === 1 ? 2.35 : 0)
      const scale = 0.77 + r() * 0.31
      const angle = r() * tau
      const hue = new T.Color(['#9e5456', '#994a55', '#a64c57', '#b65c58'][Math.floor(r() * 4)])
      hills.addAt([x, y, z], hue, scale, 1, scale, [0, angle, 0])
      for (let k = 0; k < 375; k++) {
        const a = tau * (k * 0.618),
          v = 0.22 + (0.78 * k) / 375
        const radius =
          scale *
          (0.91 + 0.085 * sin(a * 3 + v * 3) + 0.055 * cos(a * 7 + v * 22)) *
          cos((Math.max(0, v - 0.81) * PI) / 0.38)
        const X = radius * sin(a) + 0.35 * v * v * scale,
          Z = radius * cos(a)
        border.addAt(
          [x + X * cos(angle) + Z * sin(angle), y - 3.8 + v * 5.7, z + Z * cos(angle) - X * sin(angle)],
          hue,
          0.075,
          0.12,
          0.074,
        )
      }
    }
  hills.flush()
  border.flush()
  const base = grid(80, 54, (u, v) => {
    const x = (u - 0.5) * 32,
      z = 5 - v * 24
    return [x, -2.76 + 0.38 * sin(x * 1.4 + z * 0.31) + 0.095 * cos(z * 4), z]
  })
  mesh(root, base, tissue('#a54c50', { texture: 4, side: T.DoubleSide }))
}

// The core and epithelial cells share coordinates through the section and
// magnification. Each brush grows from its own apical end.
export function villus(parent, accent = '#ffc381') {
  const root = group(parent),
    landscape = group(parent)
  field(landscape)
  const rng = seed(334)
  const tiling = cube.clone()
  const pos = tiling.getAttribute('position')
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const taper = 1 + 0.25 * z
    pos.setXYZ(i, x * taper, y + 0.033 * cos(4 * x - 4 * z), z - 0.1 * (x * x + y * y))
  }
  tiling.computeVertexNormals()
  const cells = instances(root, tiling, 530, tissue('#fff2e4', { shine: 27, texture: 4 }))
  const nuclei = instances(root, bead, 530, tissue('#b0799a', { shine: 26 }))
  const micro = new T.CapsuleGeometry(0.96, 3, 3, 8).scale(1, 0.2, 1)
  const brush = instances(root, micro, 530 * 14, tissue('#ffdbb4', { shine: 26 }))
  const bases = []
  for (let j = 0; j < 22; j++) {
    const dome = Math.max(0, ((j - 16) * PI) / 11)
    const n = Math.max(3, Math.round(24 * cos(dome)))
    for (let i = 0; i < n; i++) {
      const a = (tau * (i + j * 0.19)) / n
      const normal = V(sin(a) * cos(dome), sin(dome), cos(a) * cos(dome))
      const q = new T.Quaternion().setFromEuler(new T.Euler(-dome, a, 0, 'YXZ'))
      const point = V(
        0.084 * sin(j * 0.31),
        -2.76 + Math.min(j, 16) * 0.255 + 0.035 * sin(a * 3 + j * 0.37),
        0,
      )
      const p = point
        .clone()
        .addScaledVector(normal, 0.835 + 0.032 * rng() + 0.043 * sin(a * 3 + j * 0.25) * cos(dome))
      const chosen = j === 15 && i === n - 3
      bases.push({
        p,
        q,
        normal,
        chosen,
        n,
        j,
        a,
        patch: j > 3 && cos(a) > 0.43 && dome < 1.13,
        color: new T.Color(chosen ? accent : rng() < 0.09 ? '#c87173' : '#e38b6b').multiplyScalar(
          0.76 + rng() * 0.32,
        ),
      })
    }
  }
  const hero = bases.find((c) => c.chosen)
  const primary = hero.p.clone().addScaledVector(hero.normal, 0.16)
  const tip = hero.p.clone().addScaledVector(hero.normal, 0.31)
  const upward = curve(
    [-0.27, -3.1, 0.14],
    [-0.39, -1.16, 0.2],
    [-0.38, 0.85, 0.11],
    [-0.3, 1.36, 0.1],
    [-0.08, 1.73, 0.06],
    [0.22, 1.53, 0.14],
    [0.34, 0.84, 0.18],
    [0.28, -1.21, 0.21],
    [0.24, -3.2, 0.13],
  )
  const artery = tube(root, tissue('#ec484e', { opacity: 0.42 }), upward, 0.113, 100, 18)
  artery.renderOrder = 4
  const move = flow(root, upward, 0.085, 19, 10)
  const capillaries = group(root)
  for (let j = 0; j < 9; j++) {
    const h = -2.25 + j * 0.414 + sin(j * 39) * 0.08
    const points = Array.from({ length: 9 }, (_, i) => {
      const a = (i / 8) * PI - PI * 0.5
      return [
        sin(a) * (0.38 + 0.11 * sin((i * PI) / 8)) + 0.07 * sin(i + j),
        h + 0.147 * sin(a * 2 + j) + 0.09 * cos(i * 2.2) + 0.14 * a,
        0.14 + 0.4 * cos(a),
      ]
    })
    points[0] = point(upward, 0.088 + j * 0.046)
    points[8] = point(upward, 0.88 - j * 0.043)
    const branch = tube(
      capillaries,
      j % 2 ? '#c45167' : '#a84162',
      points,
      0.024 + (j % 3) * 0.003,
      39,
      8,
    )
    if (j > 0) {
      const prior = capillaries.userData.last
      for (let i = 0; i < 2; i++) {
        const start = point(prior, 0.24 + i * 0.38 + 0.087 * sin(j + i))
        const end = point(branch.userData.path, 0.28 + i * 0.38 + 0.1 * cos(3 * j - i))
        const mid = start
          .clone()
          .lerp(end, 0.5)
          .add(V(0.04 * cos(j), 0.01, 0.037))
        tube(capillaries, i ? '#a53d68' : '#d56768', [start, mid, end], 0.016, 13, 6)
      }
    }
    capillaries.userData.last = branch.userData.path
  }

  for (let j = 0; j < 8; j++) {
    const a = (PI * (j + 1)) / 9
    const p = curve(
      [-0.38, 0.75 + 0.08 * j, 0.11],
      [-0.37, 1.47, 0.33 * cos(a)],
      [-0.16, 1.67 + 0.14 * sin(a), 0.45 * cos(a)],
      [0.19, 1.61, 0.39 * cos(a)],
      [0.34, 1.15, 0.17],
    )
    tube(capillaries, j < 4 ? '#b04b64' : '#f1696a', p, 0.025, 23, 7)
  }
  const lacteal = curve([0, -3.4, -0.06], [0, -1, -0.12], [0.035, 0.48, -0.12], [-0.035, 1.21, -0.04])
  tube(root, tissue('#54c6a1', { opacity: 0.79 }), lacteal, 0.177, 36, 22)
  ell(root, mint, point(lacteal, 1), 0.17, 0.21, 0.17)
  const beads = instances(root, bead, 16, tissue('#fffcdf', { glow: 0.39 }))
  const uptake = instances(root, hex, 16, tissue('#ffd084', { glow: 0.24 }))
  const stem = ell(
    root,
    tissue('#ce886d', { opacity: 0.18, texture: 3 }),
    [0, -0.46, -0.02],
    0.7,
    2.74,
    0.7,
  )
  const halo = light(root, gold, 1.34, tip)
  let lastOpen
  function section(open) {
    if (lastOpen === open) return
    cells.count = nuclei.count = brush.count = 0
    for (const { p, q, color, chosen, normal, patch, a, j } of bases) {
      const f = patch
        ? 1 - ease(open, 0.07 * (1 - Math.cos(a)) + (0.08 * j) / 20, 0.82 + (0.14 * j) / 20)
        : 1
      if (f < 0.005) continue
      cells.addAt(p, color, 0.265 * f, 0.26 * f, 0.438, q)
      nuclei.addAt(p.clone().addScaledVector(normal, -0.193), '#c290b9', 0.081 * f, 0.078 * f, 0.077, q)
      const detailed = p.z > 0.42 && p.y > 0.22
      const n = detailed ? 5 : 3
      for (let dx = 0; dx < n; dx++)
        for (let dy = 0; dy < n; dy++) {
          const u = (dx / (n - 1) - 0.5) * 0.189 + 0.006 * sin(j + dy),
            v = (dy / (n - 1) - 0.5) * 0.189 + 0.006 * cos(j * 3 + dx)
          const b = V(u * f, v * f, 0.242)
            .applyQuaternion(q)
            .add(p)
          const turn = q
            .clone()
            .multiply(
              new T.Quaternion().setFromAxisAngle(
                V(1, 0, 0),
                PI / 2 + 0.069 * sin(2 * dx + dy + 5 * j),
              ),
            )
          const r = (detailed ? 0.019 : 0.033) * f
          brush.addAt(
            b,
            chosen ? (accent === '#ffc381' ? '#fff7b6' : accent) : '#f3c391',
            r,
            0.117 + sin(4 * dx + dy + j) * 0.013,
            r,
            turn,
          )
        }
    }
    for (const m of [cells, nuclei, brush]) m.flush()
    lastOpen = open
  }
  return {
    primary,
    tip,
    hero,
    root,
    landscape,
    upward,
    move,
    animate(t, opening, focus, settings) {
      landscape.visible = settings.anatomy
      stem.visible = settings.anatomy
      section(opening)
      const time = settings.activity ? t : 0
      move(time)
      beads.count = uptake.count = 0
      for (let i = 0; i < 12; i++) {
        const p = point(lacteal, 1 - loop(i / 12 + time * 0.123))
        beads.addAt(p.add(V(0.083 * sin(i), 0, 0.113)), cream, 0.037)
        const u = loop(0.047 * time + i / 12)
        const sugar = point(upward, 0.5 + u * 0.37)
        sugar.z += 0.099
        uptake.addAt(sugar, gold, 0.04, 0.04, 0.05)
      }
      beads.flush()
      uptake.flush()
      halo.material.opacity = 0.48 * focus
    },
  }
}
export function villi(root) {
  const tissue = villus(root)
  const { primary, tip } = tissue
  const specks = drift(root, 170, 12)
  return (t, { settings }) => {
    const open = span(t, 15, 23, 36, 44)
    tissue.animate(t, open, span(t, 40, 45, 51, 58), settings)
    specks(settings.activity ? t : 0)
    tissue.landscape.position.z = -1.43
    const view = shot(t, [
      [0, [0, -0.45, -2], 14, 0.56, 0.63],
      [9, [0, 0.23, -1.12], 10.2, 0.21, 0.51],
      [16, [0, 0.04, 0], 7.9, -0.19, 0.22],
      [22, [0, 0, 0], 7.65, -0.08, 0.08],
      [28, [0, 0.94, 0], 4.89, 0.14, 0.04],
      [35, [0, 0.14, 0.02], 5.52, -0.17, 0.2],
      [42, [0, 0.74, 0.15], 6.33, 0.19, 0.22],
      [48, primary, 2.19, 0.3, 0.38],
      [54, tip, 0.81, -0.47, 0.36],
      [58, tip, 0.42, -0.83, 0.42],
    ])
    return {
      ...view,
      marks: {
        villus: [0, 2.4, 0],
        lining: primary,
        vessel: point(tissue.upward, 0.4),
        lymph: [-0.02, 0.9, 0.01],
        brush: tip,
      },
      tint: '#493249',
      strip:
        t < 18
          ? 'Villi · tissue folds'
          : t < 40
            ? 'Section · inside a villus'
            : t < 50
              ? 'One enterocyte'
              : 'Microvilli · parts of one cell',
    }
  }
}
