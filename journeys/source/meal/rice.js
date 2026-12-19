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
  bead,
  gold,
} from '../metabolism/art.js'

// Long axis along x. A crease follows the grain and a rounded end turns up.
function kernel(sides, steps, arc = tau) {
  return grid(
    sides,
    steps,
    (u, v) => {
      const a = u * arc - 0.5 * arc - PI / 2
      const x = -cos(PI * v)
      const r = sin(PI * v) ** 0.73 * (1 - 0.135 * x) * (1 - 0.1 * Math.exp(-120 * (a + 0.45) ** 2))
      return [x, 0.095 * x * x + r * cos(a), 0.86 * r * sin(a)]
    },
    true,
  )
}

export function rice(root) {
  const random = seed(303),
    bowl = group(root),
    heap = group(bowl)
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
  const strokes = instances(bowl, bead, 150)
  for (let i = 0; i < 124; i++) {
    const a = (i / 124) * tau
    strokes.addAt(
      [sin(a) * 3.233, -0.47, cos(a) * 3.233],
      i % 2 ? '#b2e4db' : '#80c2c0',
      0.037,
      0.19,
      0.031,
      [-0.38, a, 0.29, 'YXZ'],
    )
  }
  strokes.flush()
  const grains = instances(
    heap,
    kernel(9, 10),
    1550,
    tissue('#ffffff', { side: T.DoubleSide, shine: 19, rim: 0.25 }),
  )
  for (let level = 0; level < 5; level++)
    for (let n = 0; n < 299; n++) {
      const u = (n + 0.45) / 299,
        r = (2.855 - 0.09 * level) * sqrt(u),
        a = n * 2.39996 + level * 1.31
      const h = 0.87 - 0.94 * u - 0.183 * level + 0.08 * (random() - 0.5)
      if (level === 0 && r < 0.33) continue
      const size = 0.87 + 0.24 * random()
      const tint = new T.Color('#fff3d9').multiplyScalar((0.67 + random() * 0.31) * (1 - level * 0.155))
      grains.addAt([r * cos(a), h, r * sin(a)], tint, 0.245 * size, 0.098 * size, 0.105 * size, [
        random() * 0.7,
        random() * PI,
        (random() - 0.5) * 0.96,
        'YXZ',
      ])
    }
  grains.flush()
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
  const skin = mesh(
    hero,
    kernel(56, 48),
    tissue('#ffe9ad', { texture: 4, glow: 0.065, shine: 45, side: T.DoubleSide }),
  )
  skin.scale.set(0.36, 0.148, 0.165)
  const shell = mesh(
    hero,
    kernel(44, 46, PI * 1.12),
    tissue('#edc586', { texture: 5, side: T.DoubleSide }),
  )
  shell.scale.copy(skin.scale)
  const sparkle = light(hero, gold, 1.25, [0, 0.02, 0.125])
  const core = group(hero)
  const granules = instances(
    core,
    new T.IcosahedronGeometry(1, 1),
    460,
    tissue('#eeebde', { shine: 18 }),
  )
  for (let j = 0; j < 450; j++) {
    const x = random() * 2 - 1,
      y = random() * 2 - 1,
      z = random() * 2 - 1
    if (x * x + y * y + z * z > 1) continue
    const r = random() * 0.014 + 0.017
    granules.addAt(
      [x * 0.302, y * 0.128, z * 0.124],
      j % 3 ? '#d4b993' : '#d2ad8c',
      r * 1.4,
      r,
      r * 1.16,
      [y, z, x],
    )
  }
  granules.flush()
  const starch = group(core, 0, 0.018, 0.125)
  const units = instances(
    starch,
    new T.CylinderGeometry(1, 1, 1, 6),
    48,
    tissue('#ffe3bc', { glow: 0.4 }),
  )
  const bonds = instances(starch, new T.CylinderGeometry(1, 1, 1, 7), 48)
  let prev
  for (let i = 0; i < 35; i++) {
    const a = (i * tau) / 6
    const p = V((i - 17) * 0.012, 0.033 * cos(a), 0.033 * sin(a))
    units.addAt(p, i === 17 ? '#fffde4' : '#ff9629', 0.018, 0.008, 0.018, [a, 0, -0.29])
    if (prev) bonds.stick(prev, p, 0.0035, '#ffeaad')
    prev = p
  }
  units.flush()
  bonds.flush()
  const tips = [-1, 1].map((sign) => {
    const tip = group(hero)
    const bamboo = tissue('#c6783f', { shine: 38, texture: 5 })
    mesh(tip, new T.CylinderGeometry(0.146, 0.075, 10, 32), bamboo, [0, 5, 0])
    mesh(tip, new T.CylinderGeometry(0.149, 0.117, 4, 32), tissue('#57231c', { shine: 65 }), [0, 8, 0])
    for (const y of [0.11, 0.18, 0.25, 5.95, 6.1, 6.22]) {
      const rim = ring(tip, y > 4 ? '#fcce79' : '#8d4325', [0, y, 0], 0.074 + 0.007 * y, 0.007)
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
    const open = ease(t, 19, 23)
    for (const [i, w] of wisps.entries())
      w.material.uniforms.phase.value = i - (settings.activity ? t : 0) * 1.9
    for (const [i, o] of tips.entries()) {
      const f = i ? 1 : -1
      o.position.set(f * (0.433 + (1 - grab) * 0.33) - 0.032 + 0.42 * down, -0.058 + 1.42 * down, 0)
    }
    skin.material.transparent = true
    skin.material.opacity = 1 - open
    skin.material.depthWrite = open < 0.01
    skin.visible = open < 0.999
    shell.visible = core.visible = open > 0.001
    const separate = ease(t, 23, 31)
    starch.scale.setScalar(Math.max(0.001, ease(t, 21, 26) * (1 + 0.13 * separate)))
    starch.position.z = 0.112 + 0.067 * separate
    granules.material.transparent = true
    granules.material.opacity = 1 - 0.89 * separate
    granules.material.depthWrite = separate < 0.01
    shell.material.transparent = true
    shell.material.opacity = 1 - 0.73 * separate
    core.scale.setScalar(0.845 + 0.15 * open)
    sparkle.material.opacity = 0.35 - 0.32 * open
    bowl.visible = settings.anatomy
    const pose = shot(t, [
      [0, [0, -0.38, 0], 10.35, -0.24, 0.29],
      [7, [0, 0.59, 0], 8.4, -0.19, 0.39],
      [9, [0, 0.94, 0.04], 6, -0.13, 0.45],
      [18, [0.42, 3.584, 0.23], 1.61, 0.12, 0.17],
      [24, [0.42, 3.584, 0.23], 1.11, 0.25, 0.15],
      [30, [0.42, 3.59, 0.32], 0.74, 0.16, 0.09],
      [36, [0.409, 3.58, 0.37], 0.24, 0.14, 0.06],
    ])
    return {
      ...pose,
      tint: '#22495b',
      marks: {
        rice: hero,
        starch:
          t < 24
            ? hero.position
            : world(starch, [0, 0.033 * cos((17 * tau) / 6), 0.033 * sin((17 * tau) / 6)]),
      },
      strip: t < 19 ? '' : t < 25 ? 'Inside one grain' : 'Starch · repeated glucose units',
    }
  }
}
