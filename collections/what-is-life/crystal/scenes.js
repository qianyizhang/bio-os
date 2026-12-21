import {
  T,
  V,
  clamp,
  mesh,
  ell,
  group,
  instances,
  rod,
  cube,
  bead,
  tissue,
  ring,
  light,
  world,
  shot,
  seed,
  ease,
  mix,
  sin,
  PI,
  loop,
  span,
  appear,
  gold,
  mint,
} from '../../../journeys/source/metabolism/art.js'
import { strand } from '../art/strand.js'
import { lettersScene, tiles, copy, bands, repair } from './letters.js'
import { expression } from '../river/reading.js'

const cycle = (t, r) => r * (1 - 4 * Math.abs(loop(t) - 0.5))
function liquid(parent, count = 360) {
  const p = instances(parent, bead, count, tissue('#84c7ff', { opacity: 0.62, rim: 0.56 }))
  const rng = seed(7843)
  const pool = Array.from({ length: count }, () => [
    rng(),
    rng(),
    rng(),
    0.071 + rng() * 0.075,
    0.048 + rng() * 0.07,
  ])
  return (t, n = count) => {
    p.count = 0
    for (let j = 0; j < n; j++) {
      const [a, b, c, r, f] = pool[j]
      const x = cycle(a + t * f, 4.75),
        y = cycle(b + t * f * 0.86, 2.9),
        z = cycle(c + t * f * 0.7, 2.09)
      p.addAt([x, y, z], '#b5ebff', r)
    }
    p.flush()
    return p
  }
}
export function motion(root) {
  const field = liquid(root)
  const grain = mesh(
    root,
    new T.IcosahedronGeometry(0.34, 2),
    tissue('#f4bb4d', { texture: 12, rim: 0.49 }),
  )
  light(grain, gold, 1.67)
  const rng = seed(456),
    path = [V()]
  for (let i = 0; i < 600; i++) {
    const last = path.at(-1)
    path.push(
      last
        .clone()
        .multiplyScalar(0.986)
        .add(V(rng() - 0.5, rng() - 0.5, rng() - 0.5).multiplyScalar(0.31)),
    )
  }
  const trail = instances(root, rod, 140)
  function position(u) {
    const k = Math.floor(u)
    return path[k].clone().lerp(path[k + 1], u - k)
  }
  return (t, { settings }) => {
    const u = t * 10 + 6
    grain.position.copy(position(u))
    grain.rotation.set(0.09 * t, 0.3 * t, 0.24 * t)
    const world = field(t)
    world.visible = settings.anatomy && t > 14
    world.material.opacity = 0.38 * ease(t, 14, 20)
    trail.count = 0
    for (let i = 0; i < Math.min(Math.floor(u), 112); i++) {
      trail.stick(position(u - i), position(u - i - 1), 0.028 * (1 - i / 117), gold)
    }
    trail.flush()
    const pose = shot(t, [
      [0, [0, 0, 0], 6.08, -0.18, 0.09],
      [17, [0, 0, 0], 7.35, 0.32, 0.1],
      [26, [0, 0, 0], 8.67, -0.04, 0.14],
      [39, [0, 0, 0], 9.75, -0.26, 0.18],
      [52, [0, 0, 0], 12.53, 0.18, 0.09],
    ])
    pose.target.lerp(grain.position, 0.21)
    return {
      ...pose,
      marks: { particle: grain, fluid: V(1.31, 0.65, 1.11) },
      strip: t < 16 ? 'One illustrated trail' : 'Fluid molecules · enlarged',
      tint: '#0e3e55',
    }
  }
}

export function numbers(root) {
  const box = group(root)
  const wall = mesh(
    box,
    new T.BoxGeometry(0.087, 4.8, 3.45),
    tissue('#77bddd', { opacity: 0.38, rim: 0.91 }),
    [3.6, 0, 0],
  )
  const lines = new T.LineSegments(
    new T.EdgesGeometry(new T.BoxGeometry(7.2, 4.8, 3.45)),
    new T.LineBasicMaterial({ color: '#6d9db7', opacity: 0.72, transparent: true }),
  )
  box.add(lines)
  const rng = seed(628)
  const parts = instances(box, bead, 320)
  const flash = instances(box, new T.TorusGeometry(1, 0.12, 6, 14), 320)
  const rot = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), PI / 2)
  const states = Array.from({ length: 320 }, () => [rng(), rng(), rng(), 0.096 + rng() * 0.12])
  return (t, { settings, experiment, variant }) => {
    const count = experiment ? (variant ? 320 : 9) : 9 + Math.round(311 * ease(t, 16, 26))
    parts.count = flash.count = 0
    lines.visible = settings.anatomy
    let mark = V(3.62, 0, 0.06)
    for (let i = 0; i < count; i++) {
      const [a, b, c, k] = states[i]
      const x = cycle(t * k + a, 3.53),
        y = cycle(t * k * 0.75 + b, 2.34),
        z = cycle(t * k * 0.64 + c, 1.66)
      parts.addAt([x, y, z], i ? '#6fbcf3' : gold, i ? 0.064 : 0.11)
      const since = loop(t * k + a - 0.5)
      if (since < 0.045) {
        const size = 0.074 + since * 4.7
        const at = V(
          3.64,
          cycle((t - since / k) * k * 0.75 + b, 2.34),
          cycle((t - since / k) * k * 0.64 + c, 1.66),
        )
        flash.addAt(at, '#ffce58', size, size, size, rot)
        if (i === 0) mark = at
      }
    }
    parts.flush()
    flash.flush()
    return {
      ...shot(t, [
        [0, [0, 0, 0], 11.17, 0.58, 0.29],
        [10, [1.14, 0, 0.18], 10.75, 0.73, 0.18],
        [21, [0, 0, 0.13], 12.59, 0.31, 0.23],
        [33, [0.63, 0, 0], 11.48, 0.82, 0.18],
        [49, [0.31, 0, 0.19], 11.82, 0.51, 0.1],
      ]),
      marks: { wall, collision: mark, fluid: V(0.31, 0.27, 0.36) },
      strip: count > 40 ? 'Many paths · impacts in gold' : 'Selected paths · right wall',
      tint: '#133346',
    }
  }
}

function gene(root) {
  const helix = strand(root, 43)
  const pool = liquid(root, 200)
  const marker = ring(helix.g, gold, [0, 0, 0], 0.68, 0.032)
  marker.rotation.y = PI / 2
  return (t, { settings }) => {
    pool(t).visible = settings.anatomy
    helix.g.rotation.x = t * 0.19
    helix.g.rotation.z = 0.21 + 0.18 * sin(0.28 * t)
    return {
      ...shot(t, [
        [0, [0, 0, 0], 13, 0.42, 0.18],
        [11, [0, 0, 0], 5.84, 0.22, 0.13],
        [20, [0, 0, 0], 7.56, -0.31, 0.11],
        [32, [0, 0, 0], 8.78, 0.31, 0.12],
        [42, [0, 0.17, 0], 6.64, -0.29, 0.16],
        [53, [0, 0, 0], 12.3, 0.12, 0.07],
      ]),
      marks: { dna: helix.g, rail: world(helix.g, helix.path(1, 0.25)) },
      tint: '#0e3053',
      strip: 'DNA · marked stretch',
    }
  }
}
function crystal(root) {
  const blocks = instances(root, cube, 8 * 6 * 5)
  const pigments = ['#83cceb', '#61e4cd', '#ffad64', '#aa98e4']
  const map = [0, 2, 6, 1, 7, 5, 4, 3]
  const top = group(root),
    bottom = group(root)
  return (t, { experiment, variant, settings }) => {
    blocks.count = 0
    const lattice = span(t, 7, 15, 17, 23)
    const change = experiment ? variant : ease(t, 23, 34)
    const spread = ease(t, 16, 23)
    for (let i = 0; i < 8; i++) {
      const x = i - 3.5
      top.position.set(0.48, 1.19 * spread, 0)
      bottom.position.set(0.48, -1.19 * spread, 0)
      blocks.addAt([x, 1.19 * spread, 0], pigments[i % 4], 0.86, 0.86, 0.86)
      if (spread > 0) {
        const d = Math.sign(map[i] - i)
        blocks.addAt(
          [
            mix(x, map[i] - 3.5, change),
            -1.19 * spread + 0.58 * d * sin(PI * change),
            d * 1.49 * sin(PI * change) * (0.8 + 0.19 * i),
          ],
          pigments[i % 4],
          0.86 * spread,
          0.86 * spread,
          0.86 * spread,
        )
      }
      if (settings.anatomy && lattice > 0)
        for (let j = -2; j < 3; j++)
          for (let k = 0; k < 4; k++) {
            if (j === 0 && k === 0) continue
            const s = 0.83 * lattice
            blocks.addAt([x, j, -k], pigments[i % 4], s, s, s)
          }
    }
    blocks.flush()
    return {
      ...shot(t, [
        [0, [0, 0, 0], 10.98, -0.29, 0.22],
        [7, [0, 0, 0], 9.99, 0.12, 0.07],
        [15, [0, 0, -1.5], 14, 0.65, 0.58],
        [23, [0, 0, 0], 12.29, 0.19, 0.17],
        [36, [0, 0, 0], 10.74, 0, 0.04],
        [54, [0, 0, 0], 11.84, -0.19, 0.28],
      ]),
      tint: '#22274b',
      marks: { repeat: top, order: bottom },
      strip: t < 19 ? 'A repeating motif' : 'Same inventory · different positions',
    }
  }
}
function message(root) {
  const render = expression(root)
  return (t, state) => {
    const frame = render(mix(0, 35, t / 19), state)
    return {
      ...frame,
      marks: { dna: frame.marks.gene, message: frame.marks.message },
      strip: 'A new example · RNA from DNA',
    }
  }
}

// As in the human beta-globin film, pull decoding in front of the interface.
// Hand the peptide across *before* the carriers advance a single triplet.
import { large, small, trna } from './reader.json'
import { basePlate, band } from '../../../journeys/source/shared/forms.js'
import { surfaceGeometry } from '../../../journeys/source/shared/density.js'
import { anticodonY, linkLength, messageAt, peptideY, residue } from '../../../journeys/source/dna/message.js'
export function translation(root) {
  const rib = group(root, 0, 0, -1.78)
  for (const [packed, c, y] of [
    [large, '#8361bc', 0.68],
    [small, '#4363a1', -0.89],
  ]) {
    mesh(rib, surfaceGeometry(packed), tissue(c, { soft: true, rim: 0.34 }), [
      0,
      y,
      0,
    ]).scale.setScalar(0.022)
  }
  const rail = band(root, tissue('#da7839'), 59)
  const bases = instances(root, basePlate(), 60)
  const colors = ['#ffbf56', '#ce732e', '#ffd285']
  const shades = ['#fb765a', '#ffaca0']
  const carriers = Array.from({ length: 3 }, () => {
    const g = group(root)
    const adapter = mesh(g, surfaceGeometry(trna), tissue(mint, { rim: 0.34 }))
    adapter.scale.setScalar(0.021)
    adapter.rotation.y = PI - 0.55
    const cargo = ell(g, shades[0], [0, linkLength, 0], 0.29, 0.27, 0.25, residue)
    return { g, cargo }
  })
  const peptide = instances(root, residue, 12)
  const links = band(root, tissue('#eb7468'), 48)
  return (t, { settings }) => {
    const f = clamp((t - 1) / 4.65, 0, 6.999),
      k = Math.floor(f),
      u = f - k
    const join = ease(u, 0.43, 0.63),
      joined = join === 1,
      advance = ease(u, 0.72, 1),
      enter = 1 - ease(u, 0.01, 0.37),
      exit = ease(u, 0, 0.27)
    // The message slides through the decoding site in groups of three.
    bases.count = 0
    const points = []
    for (let i = 0; i < 60; i++) {
      const x = -0.54 - (k + advance) * 1.08 + (i - 16) * 0.36
      const point = messageAt(x)
      points.push(point)
      const tilt = 0.32 * sin(x * 1.51)
      const center = point.clone().add(V(0, 0.18 * Math.cos(tilt), 0.18 * sin(tilt)))
      bases.addAt(center, colors[Math.floor(i / 3) % 3], 0.279, 0.39, 0.107, [tilt, 0.36 * sin(i * 2), 0])
    }
    bases.flush()
    rail.trace(points, 0.079, 0.061)
    rib.visible = settings.anatomy
    carriers.forEach(({ g, cargo }, i) => {
      const slot = ((i - k + 4 * 3 + 1) % 3) - 1 // -1 leaving, 0 carrying, +1 arriving
      const d = slot < 0 ? exit : slot > 0 ? enter : 0
      g.position.set(
        -0.54 + (slot - advance) * 1.08 + slot * d * 1.87,
        anticodonY + 0.89 * d,
        1.52 + 0.63 * d,
      )
      g.rotation.z = -slot * 0.42 * d
      appear(g, slot < 0 ? (k ? 1 - ease(u, 0.12, 0.27) : 0) : slot > 0 ? ease(u, 0, 0.086) : 1)
      cargo.visible = slot > 0 && !joined
      cargo.rotation.set(0, (k + 1) * 2.4, 0.18 * sin(k + 1))
      cargo.material.color.set(shades[(k + 1) % 2])
    })
    peptide.count = 0
    const chain = []
    // Keep the incoming residue on its adapter until the chain reaches it.
    for (let j = 0; j <= k + (joined ? 1 : 0); j++) {
      const h = k - j + join
      const p =
        j > k
          ? V(0.54 - 1.08 * advance, peptideY, 1.52)
          : V(
              -0.54 + 1.08 * (join - advance) - 0.235 * sin(0.93 * h),
              peptideY + 0.331 * h + 0.16 * sin(PI * join),
              1.52 + 0.169 * sin(1.6 * h) + 0.18 * sin(PI * join),
            )
      chain.push(p)
      peptide.addAt(p, shades[j % 2], 0.29, 0.27, 0.25, [0, j * 2.4, 0.18 * sin(j)])
    }
    peptide.flush()
    links.visible = chain.length > 1
    if (links.visible) {
      const path = new T.CatmullRomCurve3(chain).getPoints((chain.length - 1) * 6)
      links.trace(path, 0.09, 0.066, null, 0.04)
    }
    return {
      ...shot(t, [
        [0, [0, 0, 0], 11.8, -0.22, 0.11],
        [9, [0.1, 0.26, 0.5], 8.39, 0.01, 0.08],
        [16, [0, 0.51, 1], 7.6, 0.22, 0.14],
        [23, [0, 0.77, 0.78], 9.07, 0.16, 0.13],
        [35, [0, 0.37, 0.5], 12.3, -0.2, 0.09],
      ]),
      tint: '#28203b',
      marks: { message: messageAt(-1.69), reader: world(rib, [1.4, 1.95, 1.35]), chain: chain[0] },
      strip: 'Decoding enlarged · one triplet per step',
    }
  }
}
export const builders = {
  motion,
  numbers,
  gene,
  crystal,
  letters: lettersScene,
  tiles,
  copy,
  bands,
  repair,
  message,
  translation,
}
