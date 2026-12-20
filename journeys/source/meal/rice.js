import {
  T,
  V,
  group,
  instances,
  tissue,
  mesh,
  seed,
  tau,
  PI,
  sin,
  cos,
  sqrt,
  ease,
  grid,
  light,
  shot,
  ring,
  world,
  stain,
  gold,
} from '../metabolism/art.js'
import { sugar } from '../metabolism/molecules.js'

// A cooked grain swells unevenly around a shallow longitudinal fold.
// The section uses this same surface, including at both curled ends.
function kernelPoint(a, v, phase = 0) {
  const x = -cos(PI * v)
  const y = 0.144 * x * x + 0.058 * x - 0.087 + 0.035 * sin(x * 3.4 + phase)
  const z = 0.066 * sin(3.56 * x + phase) + 0.036 * x
  const crease = Math.exp(31 * (cos(a - 0.76 - 0.21 * x) - 1))
  const r =
    sin(PI * v) ** 0.742 *
    (1 -
      0.086 * x -
      0.115 * crease +
      0.04 * cos(3 * a - 4 * x + phase) +
      0.023 * sin(5 * a + x + phase) +
      0.022 * cos(8 * x + phase))
  return V(x, y + r * cos(a), z + r * 0.856 * sin(a))
}

// A single joined mound carries the relief of the compressed grains.
// Only the loose grains catching light above it need separate silhouettes.
function mound(parent) {
  const random = seed(303)
  const crest = (x, z) =>
    0.779 -
    0.094 * (x * x + z * z) +
    (0.068 * sin(2.48 * x - 2.77 * z) + 0.048 * cos(x * 3.19 + z * 5.97)) *
      (1 - 0.68 * ease(Math.hypot(x, z), 2.4, 3.1))
  const ridges = []
  for (let i = 0; i < 573; i++) {
    const a = i * 2.39996 + 0.039 * (random() - 0.5),
      r = 3.27 * sqrt((i + 0.5) / 573)
    const x = r * cos(a),
      z = r * sin(a)
    const yaw = 1.6 * sin(2.6 * x - 1.4 * z) + 0.63 * cos(3.1 * z) + 1.62 * (random() - 0.5)
    ridges.push({
      r,
      x,
      z,
      c: cos(yaw),
      s: sin(yaw),
      h: 0.061 + random() * 0.082,
      width: 0.094 + random() * 0.046,
      length: 0.172 + 0.136 * random(),
    })
  }
  const tones = []
  const rows = 168,
    radius = 3.182
  const rings = Array.from({ length: rows + 1 }, (_, j) =>
    ridges.filter((k) => Math.abs(k.r - (radius * j) / rows) < 0.39),
  )
  const base = grid(
    436,
    rows,
    (u, v, i, j) => {
      const r = radius * v,
        x = r * sin(u * tau),
        z = r * cos(u * tau)
      let relief = 0
      for (const k of rings[j]) {
        const dx = k.x - x,
          dz = k.z - z
        if (Math.abs(dx) > 0.39 || Math.abs(dz) > 0.39) continue
        const along = (k.c * dx + k.s * dz) / k.length,
          across =
            (k.c * dz - k.s * dx) / k.width + 0.216 * along * along + 0.096 * sin(along * 3.8 + k.c * 4)
        const d = 1 - along * along - across * across
        if (d > 0) relief = Math.max(relief, k.h * d ** 0.49)
      }
      tones.push((0.481 + 3.33 * relief + 0.05 * sin(x * 6 + z * 7)) * (1 - 0.64 * ease(r, 2.96, 3.18)))
      return [x, crest(x, z) + relief - 0.094 * ease(r, 2.99, 3.18), z]
    },
    true,
  )
  let i = 0
  stain(base, () => new T.Color('#f9edd7').multiplyScalar(tones[i++]))
  const glaze = tissue('#ffffff', {
    vertexColors: true,
    shine: 38,
    texture: 5,
    rim: 0.129,
    specular: 0x403326,
  })
  mesh(parent, base, glaze)
  const loose = []
  for (let j = 0; j < 4; j++) {
    const shape = grid(18, 19, (u, v) => kernelPoint(u * tau - PI, v, 1.61 * j))
    stain(shape, (u, v) =>
      new T.Color('#fff9ec').multiplyScalar(0.66 + 0.27 * cos(tau * u - PI) + 0.105 * sin(PI * v)),
    )
    loose.push(
      instances(
        parent,
        shape,
        72,
        tissue('#ffffff', {
          vertexColors: true,
          shine: 55,
          rim: 0.163,
          specular: 0x514c43,
          texture: 1.28,
        }),
      ),
    )
  }
  for (let j = 0; j < 239; j++) {
    const a = j * 2.39996 + 0.033 * (random() - 0.5)
    const r = 2.927 * sqrt((j + 0.42) / 239)
    if (r < 0.398) continue
    const x = r * cos(a),
      z = r * sin(a)
    const yaw = 1.21 * sin(2.64 * x + 1.46 * z) + 0.54 * cos(3.1 * z) + 1.81 * (random() - 0.5)
    const tilt = -0.19 * (x * cos(yaw) - z * sin(yaw)) + 0.38 * (random() - 0.5)
    const size = 0.82 + random() * 0.37
    const shade = new T.Color('#fffbf1').multiplyScalar(0.835 + 0.23 * random())
    loose[j % 4].addAt(
      [x, crest(x, z) + 0.038 + 0.045 * random() + 0.039 * sin(3.4 * x - 2 * z), z],
      shade,
      0.238 * size,
      0.077 * size,
      0.096 * size,
      [1.7 * (random() - 0.5), yaw, tilt, 'YXZ'],
    )
  }
  for (const batch of loose) batch.flush()
}

// Both edges and the cut face travel together. The only structure
// picked out inside the grain is the chain the camera follows.
function selectedGrain(hero) {
  const hull = grid(56, 56)
  const rim = new T.Color('#fff1cb')
  stain(hull, (u, v) =>
    rim.clone().multiplyScalar(0.925 + 0.042 * cos(2 * u * tau + v) + 0.042 * sin(11 * v)),
  )
  const skin = mesh(
    hero,
    hull,
    tissue('#ffffff', {
      vertexColors: true,
      texture: 1.83,
      specular: 0x5d574c,
      glow: 0.069,
      shine: 52,
      rim: 0.22,
      side: T.DoubleSide,
      transparent: true,
    }),
  )
  const face = grid(56, 56, undefined, true)
  stain(face, (u, v) => {
    const d = 2 * u - 1
    const fibre = 0.033 * sin(39 * u + 3 * sin(v * 8)) + 0.024 * cos(14 * v + 6 * u + sin(33 * u))
    const radius = Math.hypot(d, 1.94 * (v - 0.5))
    return new T.Color('#79604e')
      .lerp(new T.Color('#d2ad80'), 0.185 + 0.81 * ease(radius, 0.16, 0.54) + fibre)
      .lerp(new T.Color('#ffeab8'), 0.87 * ease(radius, 0.54, 0.8) + fibre)
      .lerp(new T.Color('#fff7d4'), 0.9 * ease(radius, 0.94, 0.99))
  })
  const section = mesh(
    hero,
    face,
    tissue('#ffffff', {
      vertexColors: true,
      texture: 2.13,
      shine: 34,
      specular: 0x2b2325,
      side: T.DoubleSide,
      transparent: true,
    }),
  )
  skin.scale.set(0.361, 0.133, 0.156)
  section.scale.copy(skin.scale)
  let last
  return (open, fade) => {
    for (const m of [skin, section]) {
      m.material.opacity = 1 - 0.966 * fade
      m.material.depthWrite = fade < 0.01
    }
    section.visible = open > 0
    if (open === last) return
    last = open
    const edge = PI * (1 - 0.411 * open)
    hull.reshape((u, v) => kernelPoint((2 * u - 1) * edge - PI / 2, v))
    if (!open) {
      // On the intact grain there is no cut edge to catch the light.
      const normals = hull.attributes.normal
      for (let j = 0; j <= 56; j++) {
        const a = 57 * j,
          b = a + 56
        const n = V()
          .fromBufferAttribute(normals, a)
          .add(V().fromBufferAttribute(normals, b))
          .normalize()
        normals.setXYZ(a, n.x, n.y, n.z)
        normals.setXYZ(b, n.x, n.y, n.z)
      }
    } else
      face.reshape((u, v) => {
        const p = kernelPoint(-edge - PI / 2, v).lerp(kernelPoint(edge - PI / 2, v), u)
        p.z -= sin(PI * v) * sin(PI * u) * open * (0.208 + 0.007 * cos(28 * u + v * 4))
        return p
      })
  }
}

export function rice(root) {
  const bowl = group(root)
  const body = new T.LatheGeometry(
    [
      [0.001, -2.75],
      [1.1, -2.75],
      [1.12, -2.56],
      [1.42, -2.47],
      [1.92, -2.19],
      [2.27, -1.87],
      [2.63, -1.46],
      [2.97, -0.97],
      [3.21, -0.5],
      [3.34, -0.14],
      [3.34, 0],
      [3.21, 0.025],
      [3.14, -0.12],
      [3, -0.48],
      [2.75, -0.94],
      [2.41, -1.37],
      [2, -1.84],
      [1.6, -2.13],
      [1.14, -2.32],
      [0.45, -2.4],
      [0.001, -2.4],
    ].map((p) => new T.Vector2(...p)),
    144,
  )
  mesh(bowl, body, tissue('#226079', { shine: 64, texture: 4, side: T.DoubleSide }))
  for (const [y, r, d] of [
    [-0.01, 3.302, 0.064],
    [-0.18, 3.33, 0.016],
    [-0.78, 3.075, 0.014],
    [-2.62, 1.11, 0.035],
  ]) {
    const line = ring(bowl, tissue('#f5c27d', { shine: 70 }), [0, y, 0], r, d)
    line.rotation.x = PI / 2
  }
  // A pair of painted waves follows the slope of the glazed rim.
  for (const layer of [0, 1]) {
    const band = grid(612, 4, (u, v) => {
      const a = u * tau
      const y =
        -0.424 -
        0.114 * layer +
        0.079 * sin(16 * a + 0.84 * layer) +
        0.053 * (v - 0.5) * (1 + 0.41 * cos(16 * a - 0.7))
      const r = 3.35 + (y + 0.14) * (y < -0.5 ? 0.49 : 0.361) + (y < -0.5 ? 0.046 : 0)
      return [r * sin(a), y, r * cos(a)]
    })
    mesh(bowl, band, tissue(layer ? '#87ccc6' : '#d7efe2', { shine: 71 }))
  }
  mound(bowl)
  const wisps = []
  for (let j = 0; j < 5; j++) {
    const steam = grid(8, 32, (u, v) => [
      (u - 0.5) * (0.7 + v * 0.72) + sin(v * 6 + j * 2) * 0.2,
      v * 2.4,
      0.3 * cos(j + v * 4),
    ])
    const veil = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { phase: { value: 0 } },
      vertexShader: `uniform float phase; varying vec2 st; void main(){st=uv;
        vec3 p=position;p.x+=sin(p.y*3.+phase)*.12;p.z+=cos(p.y*3.+phase)*.09;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec2 st;uniform float phase;void main(){
        float f=sin(3.14159*st.y)*pow(sin(3.14159*st.x),3.)*(.3+.25*sin(5.*st.y+phase));
        gl_FragColor=vec4(.65,.81,.92,f*.12);}`,
    })
    wisps.push(mesh(bowl, steam, veil, [(j - 2) * 0.89, 0.4, -1.1 + sin(j * 2) * 0.4]))
  }
  const hero = group(root)
  const reveal = selectedGrain(hero)
  const sparkle = light(hero, gold, 1.25, [0, 0.02, -0.195])
  const core = group(hero)
  const starch = group(core, 0, 0.018, 0.125)
  const units = instances(
    starch,
    new T.CylinderGeometry(1, 1, 1, 6),
    48,
    tissue('#fff7e9', { glow: 0.045, shine: 37, rim: 0.2 }),
  )
  const bonds = instances(starch, new T.CylinderGeometry(1, 1, 1, 7), 48)
  // Put the glucose the next shot follows on the near turn of the helix.
  const marker = sugar(starch, gold, 0.016)
  marker.g.position.set(0, 0, 0.035)
  const gleam = light(starch, gold, 0.133, [0, 0, 0.034])
  let prev
  for (let i = -14; i <= 14; i++) {
    const a = (i * tau) / 6 + PI / 2
    const p = V(i * 0.014, 0.035 * cos(a), 0.035 * sin(a))
    if (i) units.addAt(p, '#ffab3d', 0.016, 0.00675, 0.016, [a, 0, -0.29])
    if (prev) bonds.stick(prev, p, 0.0035, '#ffeaad')
    prev = p
  }
  units.flush()
  bonds.flush()
  const bamboo = tissue('#cb7b40', { vertexColors: true, shine: 31, transparent: true })
  const lacquer = tissue('#57231c', { shine: 65, transparent: true })
  const band = tissue('#894222', { shine: 48, transparent: true }),
    gilding = tissue('#fcce79', { shine: 59, transparent: true })
  const shaft = grid(80, 32, (u, v) => {
    const a = u * tau
    const arc = PI * 0.5 * Math.min(1, v * 8)
    const y = 0.03 * (1 - cos(arc)) + Math.max(0, v - 0.125) * (6.17 / 0.875)
    const r = (0.075 + 0.0071 * y) * sin(arc) ** 0.74
    return [r * sin(a), y, r * cos(a)]
  })
  const wheat = new T.Color('#ffe9c8')
  stain(shaft, (u, v) =>
    wheat
      .clone()
      .multiplyScalar(
        0.83 +
          0.092 * cos(u * 19 * tau + 1.2 * v) +
          0.068 * sin(u * 7 * tau - 5 * v) +
          0.084 * cos(29 * u * tau + 5.7 * v),
      ),
  )
  const tips = [-1, 1].map((sign) => {
    const tip = group(hero)
    mesh(tip, shaft, bamboo)
    mesh(tip, new T.CylinderGeometry(0.149, 0.117, 4, 32), lacquer, [0, 8, 0])
    for (const y of [0.11, 0.18, 0.25, 5.95, 6.1, 6.22]) {
      const rim = ring(tip, y > 4 ? gilding : band, [0, y, 0], 0.074 + 0.007 * y, 0.007)
      rim.rotation.x = PI / 2
    }
    tip.quaternion.setFromUnitVectors(V(0, 1, 0), V(0.32 + sign * 0.055, 1, -0.11).normalize())
    return tip
  })
  return (t, { settings }) => {
    const lift = ease(t, 9, 18),
      grab = ease(t, 6, 9),
      down = 1 - ease(t, 1, 6)
    hero.position.set(0.42 * lift, 1.016 + lift * 2.568, 0.07 + lift * 0.16)
    hero.rotation.set(0.14 * lift, -0.16 + 0.05 * lift, 0.06 + 0.14 * lift)
    const open = ease(t, 17.7, 21)
    for (const [i, w] of wisps.entries())
      w.material.uniforms.phase.value = i - (settings.activity ? t : 0) * 1.9
    for (const [i, o] of tips.entries()) {
      const f = i ? 1 : -1
      o.position.set(f * (0.418 + (1 - grab) * 0.33) - 0.03 + 0.42 * down, -0.08 + 1.42 * down, 0)
    }
    const separate = ease(t, 23, 31)
    for (const finish of [bamboo, lacquer, gilding, band]) {
      finish.opacity = 1 - ease(t, 23, 29.5)
      finish.depthWrite = finish.opacity > 0.995
    }
    reveal(open, separate)
    core.visible = open > 0.001
    starch.scale.setScalar(Math.max(0.001, ease(t, 18.97, 23.4) * (1 + 0.13 * separate)))
    starch.position.z = 0.075 + 0.131 * separate + 0.051 * (1 - ease(t, 19, 21.6))
    gleam.material.opacity = 0.045 + 0.57 * ease(t, 28.5, 30.4)
    marker.g.scale.setScalar(0.016 + 0.002 * ease(t, 28.5, 30))
    core.scale.setScalar(0.845 + 0.15 * open)
    sparkle.material.opacity = 0.475 - 0.44 * open
    bowl.visible = settings.anatomy
    const pose = shot(t, [
      [0, [0, -0.38, 0], 10.35, -0.24, 0.29],
      [7, [0, 0.59, 0], 8.4, -0.19, 0.39],
      [9, [0, 0.94, 0.04], 6, -0.13, 0.45],
      [18, [0.42, 3.584, 0.23], 1.61, 0.12, 0.17],
      [24, [0.42, 3.584, 0.23], 1.11, 0.25, 0.15],
      [30, [0.42, 3.59, 0.32], 0.56, 0.126, 0.09],
      [36, [0.409, 3.58, 0.37], 0.131, -0.04, 0.06],
    ])
    const unit = world(marker.g)
    pose.target.lerp(unit, ease(t, 23, 34))
    return {
      ...pose,
      tint: '#22495b',
      backdrop: bowl,
      marks: {
        rice: hero,
        starch: t < 19 ? hero.position : unit,
      },
      strip: t < 19 ? '' : t < 25 ? 'Inside one grain' : 'Starch · repeated glucose units',
    }
  }
}
