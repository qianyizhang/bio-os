import {
  T,
  V,
  mesh,
  ell,
  group,
  tissue,
  tube,
  grid,
  light,
  instances,
  bead,
  seed,
  tau,
  PI,
  sin,
  cos,
  loop,
  ease,
  span,
} from '../../../journeys/source/metabolism/art.js'
import { strand, suspension } from './atmosphere.js'
import { earth } from '../art/planet/globe.js'
import { track } from './lens.js'
import sunlight from './sunlight.glsl'

// Soft shafts in the water. The visible boundary moves from the top of
// the field to the horizon as the camera follows the oxygen upwards.
function shaft(root) {
  const clock = { value: 0 },
    surface = { value: 1.21 }
  const veil = mesh(
    root,
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { clock, surface },
      vertexShader: 'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}',
      fragmentShader: sunlight,
      depthTest: false,
      depthWrite: false,
    }),
  )
  veil.frustumCulled = false
  veil.renderOrder = -81
  return (t, y = 1.15) => {
    clock.value = t
    surface.value = y
  }
}

function ancestor(root) {
  const g = group(root),
    loop = strand(g)
  const wall = tissue('#269789', {
    side: T.DoubleSide,
    soft: true,
    texture: 3.7,
    shine: 26,
    rim: 0.69,
  })
  const envelope = (u, v) => {
    const a = tau * u,
      b = 0.49 * PI + 0.51 * PI * v
    const r = sin(b) * (1 + 0.039 * cos(a * 3) + 0.015 * sin(a * 9))
    const x = (cos(a) + 0.27 * cos(a) ** 3) * r * 2.29
    return V(x, 1.44 * sin(a) * r + 0.066 * x * x - 0.12, 1.21 * cos(b) + 0.075 * sin(a * 4) * r)
  }
  mesh(g, grid(128, 54, envelope), wall)
  const edge = Array.from({ length: 117 }, (_, i) => envelope(i / 116, 0))
  const rim = tissue('#94edbf', { texture: 3, rim: 0.47, glow: 0.16 })
  tube(g, rim, edge, 0.081, 180, 9)
  tube(
    g,
    tissue('#328780', { soft: true, texture: 5 }),
    edge.map((p) => p.clone().multiplyScalar(0.94)),
    0.048,
    180,
    8,
  )
  const r = seed(8379)
  const grains = instances(g, bead, 106, tissue('#f5d396', { rim: 0.16 }))
  for (let i = 0; i < 106; i++) {
    const a = r() * tau,
      d = 0.56 + 0.35 * r()
    const x = 2.7 * d * cos(a),
      y = 1.12 * d * sin(a) + 0.066 * x * x - 0.1
    grains.addAt([x, y, -0.44 + 0.59 * r()], i % 3 ? '#ffcc99' : '#88dbda', 0.03 + r() ** 2 * 0.058)
  }
  grains.flush()
  const tails = Array.from({ length: 3 }, () => {
    const filament = grid(90, 6)
    mesh(g, filament, tissue('#9bdec6', { side: T.DoubleSide, rim: 0.21, shine: 18 }))
    return filament
  })
  loop.g.position.set(0.08, 0.01, 0.14)
  loop.illuminate(1)
  return (t) => {
    const join = ease(t, 409.5, 416.9)
    loop.g.rotation.set(0.06 * sin(t * 0.43), 0.12 * cos(t * 0.75), -0.24 + 0.09 * sin(0.33 * t))
    g.rotation.set(0.17 * sin(0.22 * t - 0.13), -0.164 * join, 0.052 * sin(t * 0.42) + 0.33 * join)
    g.position.set(0.16 * cos(t * 0.37), 0.15 * sin(t * 0.59), 0)
    const f = 1 - ease(t, 408, 414)
    for (const [i, geo] of tails.entries()) {
      geo.reshape((u, v) => {
        const a = u * 10 - 1.52 * t + i * 2.5
        const d = 0.019 * (1 - 0.48 * u)
        return [
          -2.66 - 6.1 * u * f,
          0.37 + f * ((i - 1) * (0.18 + 1.17 * u) + sin(a) * 0.38 * u) + d * sin(v * tau),
          -0.38 + 0.23 * u * cos(a) + d * cos(v * tau),
        ]
      })
    }
    wall.color.set('#288c88').lerp(new T.Color('#c04740'), join)
    rim.color.set('#92ebbd').lerp(new T.Color('#ffba69'), join)
  }
}

export function ancestors(root) {
  const free = ancestor(root),
    water = shaft(root)
  const motes = suspension(root, 591, [31, 18, 12], 76)
  const host = group(root, -0.5, 1.32, -2.23)
  const body = tissue('#31767b', {
    opacity: 0.67,
    texture: 1.26,
    rim: 0.51,
    soft: true,
    side: T.DoubleSide,
  })
  const rim = tissue('#7fd3ae', { opacity: 0.7, rim: 0.94, glow: 0.43 })
  const shape = (u, v) => {
    const a = u * tau,
      b = 1.43 + v * (PI - 1.43)
    const r = (1 + 0.047 * sin(a * 4 + 1.31 * b) - 0.054 * sin(3 * a) + 0.021 * cos(9 * a)) * sin(b)
    return [7.56 * r * cos(a), 6.41 * r * sin(a), 4.1 * cos(b) + 0.31 * sin(a * 6)]
  }
  mesh(host, grid(140, 48, shape), body)
  tube(
    host,
    rim,
    Array.from({ length: 137 }, (_, i) => shape(i / 136, 0)),
    0.133,
    219,
    8,
  )
  const vesicle = tissue('#efad83', { opacity: 0.36, rim: 0.85 })
  for (let i = 0; i < 11; i++) {
    const a = i * 2.39
    ell(
      host,
      vesicle,
      [5.22 * cos(a), 4.54 * sin(a), -1.23],
      0.16 + 0.17 * (1 + sin(i * 1.47)),
      0.31,
      0.31,
    )
  }
  return (t, steady) => {
    free(t)
    water(t)
    motes(t, 0.86)
    // No literal reconstruction of uptake. Between these views lie many
    // generations. The new perimeter is only revealed by pulling back.
    const joined = ease(t, 411.2, 415.8)
    body.opacity = 0.72 * joined
    rim.opacity = 0.94 * joined
    vesicle.opacity = 0.6 * joined
    host.visible = joined > 0
    const pose = track(steady ? (t < 399 ? 394 : t < 413 ? 406 : 419) : t, [
      [392, [0.13, 0.05, 0.14], 3.38, 0.09, 0.14, 0.05, 0.91],
      [398, [0.11, 0.05, 0.12], 3.61, -0.021, 0.141, 0.023, 0.91],
      [405, [-0.78, 0.06, 0], 6.85, -0.17, 0.023, -0.11, 1.21],
      [411, [-0.71, 0.02, 0.01], 7.16, -0.16, 0.096, -0.08, 1.18],
      [420, [-0.46, 1.1, -0.7], 20.9, 0.134, 0.064, 0.012, 0.9],
    ])
    return { ...pose, background: '#093540', aperture: 1.03 }
  }
}

function colony(root, x, y, z, radius, angle, n) {
  const g = group(root, x, y, z)
  g.scale.set(radius * 1.45, radius, radius)
  g.rotation.z = angle
  const mask = tissue('#4bbd96', { opacity: 0.25, texture: 4.4, shine: 33, rim: 0.68 })
  const core = tissue('#31a763', { texture: 4, soft: true, shine: 18, rim: 0.4 })
  const disk = tissue('#bcdc58', { rim: 0.37, texture: 3.7, shine: 19 })
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) * 0.5) * 1.43
    const c = group(g, x, 0.13 * sin(i * 1.7), 0.17 * cos(i * 2.1))
    c.rotation.z = 0.17 * cos(i)
    ell(c, mask, [0, 0, 0], 0.77, 0.98, 0.96)
    ell(c, core, [0, 0, 0.009], 0.73, 0.905, 0.74)
    for (let j = -2; j < 3; j++) {
      const arc = Array.from({ length: 21 }, (_, i) => {
        const a = (i / 20 - 0.5) * 2.31
        return [0.57 * sin(a), 0.18 * j + 0.16 * cos(a), 0.39 * cos(a) + 0.413 - 0.02 * j * j]
      })
      tube(c, disk, arc, 0.057, 21, 7)
    }
    light(c, '#beef6f', 3.76, [0.14, 0.36, 0.47], 0.17)
  }
  return g
}

export function ocean(root) {
  const water = shaft(root)
  const dust = suspension(group(root, 0, 3, 0), 650, [24, 17, 16], 23, [
    '#eeffdf',
    '#c0ffec',
    '#97c6d4',
  ])
  const sun = light(root, '#ffd88b', 11, [-3.5, 7.14, -2.6], 0.54)
  const hero = colony(root, -0.37, -0.36, 0.05, 1.02, 0.21, 3)
  colony(root, -6.9, 2.84, -4.7, 0.86, -0.33, 2)
  colony(root, 6.88, 1.57, -5.19, 1.08, 0.78, 2)

  const oxygen = tissue('#fd5946', { glow: 0.36, shine: 38, rim: 0.34 })
  const pairs = Array.from({ length: 9 }, (_, i) => {
    const g = group(root)
    for (const s of [-1, 1]) ell(g, oxygen, [s * 0.128, 0, 0], 0.174)
    light(g, '#ff8456', 1.62, [0, 0, 0.08], 0.41)
    return g
  })
  return (t, steady) => {
    const rise = ease(t, 434.4, 441.9)
    water(t, 1.26 - 0.61 * rise)
    dust(t)
    hero.rotation.set(0.12 + 0.06 * sin(t), 0.14, 0.17 + 0.06 * cos(t * 0.74))
    sun.material.opacity = 0.24 + 0.37 * rise
    for (const [i, g] of pairs.entries()) {
      const a = t - 428.63 - 1.18 * i
      const x = ((i % 3) - 1) * 1.96 + 0.21 * cos(i * 2.5)
      g.rotation.z = 0.36 * a + i * 1.87
      g.position.set(
        x + 0.38 * sin(a * 0.96),
        0.47 + x * 0.17 + a * 0.78,
        0.56 + 0.36 * cos(i * 1.33 + 0.63 * a),
      )
      g.scale.setScalar(span(a, 0, 0.97, 9.4, 11))
    }
    const pose = track(steady ? 432 : t, [
      [427, [0.16, 0.57, 0], 7.92, -0.13, 0.18, 0.096, 1.12],
      [433, [0.06, 0.98, 0], 7.22, 0.032, 0.02, 0.014, 1.04],
      [441.8, [0.06, 5.14, 0.4], 8.88, 0.079, -0.127, -0.018, 0.97],
    ])
    return { ...pose, background: '#10575a' }
  }
}

export function sky(root) {
  const globe = earth(root)
  const stars = suspension(root, 671, [25, 13, 17], 264, ['#b9d8ff', '#ffe6c6', '#c2cfe2'])
  const dawn = light(root, '#ffc38d', 3.2, [-1.08, 2.31, 0.5], 0.3)
  const corona = light(root, '#5ea9ff', 11.7, [0, 0.42, -0.8], 0.26)
  return (t, steady) => {
    stars(0, 0.51)
    const daylight = ease(t, 441, 455)
    globe.pose(2.88 + (t - 441) * 0.033, t - 441, { activity: true, anatomy: true })
    globe.uniforms.sun.value.set(-0.47, 0.88, -0.34 + 0.99 * daylight).normalize()
    dawn.material.opacity = 0.83 * span(t, 440, 443, 447, 455)
    corona.material.opacity = daylight * 0.21
    const pose = track(steady ? 453 : t, [
      [439, [-0.29, 2.28, 0.74], 1.74, 0.02, 0.29, 0.14, 1.05],
      [444, [-0.21, 2.08, 0.75], 2.53, 0.017, 0.26, 0.12, 1.02],
      [451, [0, 0.56, 0.21], 6.44, 0.02, 0.096, 0.022, 0.94],
      [457, [0, 0, 0], 7.8, 0.03, 0.04, 0, 0.88],
      [462, [0, 0, 0], 7.86, 0.032, 0.035, 0, 0.88],
    ])
    return { ...pose, background: '#041220', aperture: 0.13 }
  }
}
