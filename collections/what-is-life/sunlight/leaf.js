import {
  T,
  V,
  clamp,
  mix,
  mesh,
  ell,
  group,
  tube,
  instances,
  rod,
  stain,
  tissue,
  grid,
  light,
  world,
  shot,
  seed,
  ease,
  sin,
  cos,
  PI,
  tau,
  loop,
  span,
  appear,
  gold,
  sky,
} from '../../../journeys/source/metabolism/art.js'
import { chloroplast } from '../art/energy.js'
import { waterSplit } from '../art/matter.js'

// The same function locates the vein tree and the landing point on a
// curved lamina. Keep both attached when the leaf moves in the breeze.
export function leaf(root) {
  const g = group(root),
    veins = group(g)
  function surface(u, v, z = 0) {
    const w = (v - 0.5) * 2,
      breadth =
        Math.pow(Math.max(0, sin(PI * u)), 0.76) * (1.32 - 0.66 * u) * (1 + 0.023 * sin(87 * u))
    const arch = 0.36 * sin(u * 5.93) - 0.27 * u + 0.14 * sin(u * 3) * w
    return V(
      6.4 * u - 3.21,
      w * 2.26 * breadth + 0.23 * sin(PI * u),
      arch + breadth * (0.27 * w * w - 0.11 * Math.abs(w) + 0.02 * sin(51 * u - w * w * 3)) + z,
    )
  }
  const back = new T.Color('#1d6134'),
    edge = new T.Color('#7bbb42')
  const skin = stain(
    grid(184, 65, (u, v) => surface(u, v)),
    (u, v) =>
      back
        .clone()
        .lerp(
          edge,
          clamp(Math.abs(v - 0.5) * 0.94 + 0.19 * sin(PI * u) + 0.07 * cos(u * 48 - v * 4)),
        ),
  )
  mesh(
    g,
    skin,
    tissue('#ffffff', {
      texture: 11,
      side: T.DoubleSide,
      soft: true,
      rim: 0.28,
      vertexColors: true,
      shine: 22,
    }),
  )
  const path = Array.from({ length: 64 }, (_, k) => surface(k / 63, 0.5, 0.013))
  tube(veins, '#a6c74f', [[-4.59, -0.47, -0.14], [-3.82, -0.29, -0.06], ...path], 0.047, 96, 8)
  const fine = instances(veins, rod, 1400)
  for (let n = 0; n < 13; n++)
    for (const d of [-1, 1]) {
      const base = 0.024 + 0.064 * n
      const side = (w, v = 0) =>
        surface(base + (0.215 - 0.008 * n) * w + v, 0.5 + 0.481 * d * Math.pow(w, 0.76), 0.018)
      let prev = side(0)
      for (let k = 1; k <= 22; k++) {
        const p = side(k / 22)
        fine.stick(prev, p, 0.022 * (1 - k / 26), '#95bd56')
        prev = p
      }
      for (let k = 1; k < 7; k++) {
        let prev = side(0.11 * k)
        for (let j = 1; j <= 5; j++) {
          const p = side(0.11 * k + 0.036 * j, 0.012 * j)
          fine.stick(prev, p, 0.006, '#86b451')
          prev = p
        }
      }
    }
  fine.flush()
  return { g, veins, landing: surface(0.473, 0.647, 0.08) }
}

export function blade(root) {
  const model = leaf(root)
  const path = group(model.g, ...model.landing.toArray())
  const hit = ell(path, tissue('#ffcf49', { glow: 1.5 }), V(), 0.078)
  light(hit, '#fff285', 14)
  const flash = light(path, '#fbfc85', 2.53, V(), 0)
  const rays = instances(model.g, rod, 59, tissue('#ffe57c', { glow: 0.95, opacity: 0.34 }))
  const rng = seed(736)
  const points = Array.from({ length: 59 }, () => [6 * rng() - 3, 3 * rng() - 1.5, rng()])
  return (t, { settings }) => {
    model.g.rotation.set(-0.34 + 0.096 * sin(t * 0.22), 0.28 - 0.49 * ease(t, 5, 25), 0.34)
    model.veins.visible = settings.anatomy
    const arrive = ease(t, 4, 13.8)
    hit.position.set(-3.17 * (1 - arrive), 3.97 * (1 - arrive), 3.21 * (1 - arrive))
    appear(hit, 1 - ease(t, 13.73, 14), 0.078)
    flash.material.opacity = 0.82 * span(t, 13.4, 14.43, 14.52, 18)
    rays.count = 0
    if (settings.activity)
      for (let [x, y, f] of points) {
        let d = loop(0.17 * t + f)
        let p = V(x - 3 * (1 - d), y + 4 * (1 - d), 0.35 + 2.8 * (1 - d))
        rays.stick(p, p.clone().add(V(-0.46, 0.61, 0.43)), 0.008, gold)
      }
    rays.flush()
    const pose = shot(t, [
      [0, [0, 0, 0], 9.6, 0.25, 0.16],
      [7, [0, 0.12, 0.13], 7.55, -0.16, 0.24],
      [14, [0, 0.3, 0], 5.04, 0.09, 0.14],
      [19, [0, 0.4, 0], 4.23, -0.26, 0.05],
      [29, [0, 0.7, 0], 0.99, -0.31, 0.02],
    ])
    pose.target.lerp(world(hit), span(t, 7, 10, 15, 18) * 0.52)
    pose.target.lerp(world(path), ease(t, 17, 28))
    return {
      ...pose,
      marks: { leaf: path, photon: hit },
      strip: 'Green leaf · a single absorption',
      dust: false,
      tint: '#193735',
    }
  }
}

export function lightScene(root) {
  const body = chloroplast(root)
  return (t, { settings }) => {
    body.g.rotation.set(0.02 + 0.4 * ease(t, 0, 16), -0.16 + 0.37 * ease(t, 0, 19), 0.11)
    body.g.children[0].visible = settings.anatomy
    const pose = shot(t, [
      [0, [0, 0, 0], 8.06, -0.26, 0.17],
      [9, [0, 0, 0], 6.94, 0.19, 0.16],
      [15, [0.56, 0.22, 0], 3.53, 0.04, 0.11],
      [19, [0.56, 0.33, 0.12], 1.23, 0.05, 0.08],
    ])
    pose.target.lerp(world(body.stacks[2], [0, 0.2, 0.28]), ease(t, 10, 18))
    return {
      ...pose,
      marks: { plastid: body.stacks[2] },
      strip: 'Chloroplast · thylakoid stacks',
      tint: '#16452e',
    }
  }
}
export function excite(root) {
  const membrane = group(root)
  // The protein cluster interrupts a continuous membrane. Turn the near
  // edge down to reveal the two faces without a grid of bright particles.
  const sheet = grid(196, 84, (u, v) => {
    const a = u * tau
    const b = v * tau
    const x = cos(a),
      z = sin(a)
    const edge = 1 / Math.pow((x / 6.5) ** 8 + (z / 4.5) ** 8, 0.125)
    const outer = 0.5 + (0.5 * Math.tanh(1.65 * sin(b))) / Math.tanh(1.65)
    const r = mix(2.55, edge, outer)
    const wave = 0.14 * sin(r * x * 0.92 - 0.41 * r * z) + 0.052 * sin(3 * a + 2 * b)
    const ridge =
      0.053 * cos(15 * a + 3 * outer) * Math.exp(-outer * 3) + 0.032 * sin(2.8 * r * x + 4 * r * z)
    const y = 0.57 * Math.tanh(4 * cos(b)) + wave + ridge
    return [x * r, y, z * r]
  })
  stain(sheet, (u, v) => {
    const y = cos(tau * v)
    const color = new T.Color('#113647').lerp(new T.Color('#16716c'), ease(y, -0.14, 0.14))
    const occlusion = 0.49 + 0.51 * ease(sin(tau * v), -1, -0.56)
    return color.multiplyScalar(
      occlusion * (0.34 + 0.66 * ease(Math.abs(y), 0.02, 0.4) + 0.065 * sin(tau * (5 * u + 3 * v))),
    )
  })
  mesh(
    membrane,
    sheet,
    tissue('#ffffff', {
      vertexColors: true,
      texture: 4,
      soft: true,
      side: T.DoubleSide,
      shine: 30,
    }),
  )
  const core = group(root)
  // Tilt each pigment toward the incoming path. Keep the raised rim
  // above its support so it never intersects the illuminated face.
  const cap = new T.LatheGeometry(
    [
      [0, -0.18],
      [0.34, -0.12],
      [0.389, -0.045],
      [0.379, 0.018],
      [0.316, 0.061],
      [0, 0.073],
    ].map(([x, y]) => new T.Vector2(x, y)),
    32,
  )
  const antenna = Array.from({ length: 26 }, (_, i) => {
    const r = i < 15 ? 2.48 : i < 24 ? 1.55 : 0.46,
      a = i < 15 ? (tau * i) / 15 : i < 24 ? (tau * (i - 15)) / 9 : 0.34 + PI * i
    const x = r * cos(a),
      z = r * sin(a)
    const g = group(core, x, 0, z)
    const height = 1.24 + 0.095 * sin(a * 5 + i * 0.39)
    const disc = ell(
      g,
      tissue(i < 24 ? '#377c43' : '#9b6923', { rim: 0.24, soft: true, texture: 4 }),
      [0, 0.24, 0],
      0.56,
      height - 0.34,
      0.51,
    )
    const p = mesh(
      g,
      cap,
      tissue(i < 24 ? '#8fc544' : '#f1b946', { rim: 0.45, texture: 4, shine: 42 }),
      [0, height, 0],
    )
    p.rotation.set(0.23 + 0.28 * cos(a), a, 0.21 * sin(a))
    ell(p, tissue('#e1e59d'), [0, 0.079, 0], 0.065, 0.034, 0.065)
    return { disc, p }
  })
  const pulse = ell(root, tissue('#ffec91', { glow: 1.62 }), V(), 0.13)
  light(pulse, gold, 15)
  const sink = ell(root, tissue('#7a7bc3', { texture: 6 }), [0.3, 0.31, 0.48], 0.48, 0.4, 0.46)
  const electron = ell(root, tissue('#78f6ff', { glow: 0.76 }), V(), 0.117)
  light(electron, sky, 8)
  const sites = [antenna[6].p, antenna[18].p, antenna[24].p]
  return (t, { settings }) => {
    const u = loop(t / 11) * 11
    membrane.visible = settings.anatomy
    // Open a cut in the foreground to expose the electron acceptor.
    const reveal = span(t, 11.45, 16.15, 25, 30)
    for (const { disc } of antenna) {
      const { x, z } = disc.parent.position
      if (x * x + z * z > 1 && x + z > 0.8) {
        disc.parent.visible = reveal < 0.99
        disc.parent.traverse((o) => {
          if (!o.material) return
          o.material.transparent = reveal > 0
          o.material.opacity = 1 - reveal
          o.material.depthWrite = reveal === 0
        })
      }
    }
    const step = clamp((u - 2.01) / 1.74, 0, 1.999),
      i = Math.floor(step),
      v = step - i
    const p = world(sites[i], [0, 0.24, 0]).lerp(world(sites[i + 1], [0, 0.24, 0]), v)
    p.addScaledVector(V(-2.4, 3.32, 0), 1 - ease(u, 0, 2))
    pulse.position.copy(p)
    appear(pulse, span(u, 0, 1, 5.9, 6.71), 0.162)
    const transfer = ease(u, 5.95, 7.71)
    electron.position.copy(world(sites[2], [0, 0.12, 0.14])).lerp(V(0.64, 0.55, 0.76), transfer)
    appear(electron, span(u, 5.62, 6.01, 9.24, 10.92), 0.143)
    sink.material.emissive.set(sky).multiplyScalar(0.41 * span(u, 7.1, 7.86, 9.21, 10.94))
    sites.forEach((site, k) =>
      site.material.emissive
        .set(gold)
        .multiplyScalar(span(u, 1.28 + k * 1.72, 2 + k * 1.72, 2.49 + k * 1.72, 3.63 + k * 1.72)),
    )
    return {
      ...shot(t, [
        [0, [0, 0.67, 0], 8.7, -0.32, 0.46],
        [5, [0, 0.47, 0], 8.54, 0.29, 1.32],
        [12, [0, 0.68, 0], 7.1, -0.18, 1.22],
        [17, [0, 0.87, 0.29], 4.7, 0.82, 0.53],
        [24, [0, 0.91, 0], 5.77, 1.09, 0.52],
        [30, [0, 0.49, 0], 8.7, 0.67, 0.41],
      ]),
      marks: { antenna: sites[0], center: sites[2] },
      strip: 'Antenna → reaction center · repeated close-up',
      tint: '#123a2e',
    }
  }
}
export function split(root) {
  const actor = waterSplit(root)
  return (t) => {
    actor.pose(ease(t, 3.17, 14.69))
    return {
      ...shot(t, [
        [0, [0, 0.41, 0], 8.36, -0.31, 0.11],
        [9, [0, 0.43, 0], 6.04, 0.31, 0.24],
        [19, [0, 0.53, 0], 4.37, 0.14, 0.11],
      ]),
      marks: { water: actor.water },
      strip: 'Two water molecules · track the oxygen atoms',
      tint: '#182f4d',
    }
  }
}
