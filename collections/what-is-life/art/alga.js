import {
  T,
  V,
  mesh,
  ell,
  group,
  instances,
  bead,
  tissue,
  grid,
  light,
  seed,
  mix,
  sin,
  cos,
  PI,
  tau,
} from '../../../journeys/source/metabolism/art.js'

// A flagellum is anchored at its own basal end. A phase varies with
// latitude across the colony. Render all strokes in one instanced draw.
// It illustrates coordination. It does not solve the fluid mechanics.
function flagella(parent, count) {
  const geometry = grid(5, 8, (u, v) => {
    const r = 0.0051 * (1 - 0.54 * v)
    return [r * cos(u * tau), r * sin(u * tau), 0.246 * v]
  })
  const time = { value: 0 }
  const material = new T.MeshPhongMaterial({
    color: '#b2e7bc',
    transparent: true,
    opacity: 0.62,
    side: T.DoubleSide,
    depthWrite: false,
  })
  material.customProgramCacheKey = () => 'volvox-beat'
  material.onBeforeCompile = (shader) => {
    shader.uniforms.beat = time
    shader.vertexShader =
      'uniform float beat;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
    #include <begin_vertex>
    float f=uv.y;
    float phase=beat+instanceMatrix[3].y*4. + instanceMatrix[3].x*.49;
    float amplitude=.092*f*f;
    transformed.x += amplitude*sin(phase+f*3.4);
    transformed.y += amplitude*(.5*cos(phase+f*2.4)-.36);
    transformed.z -= amplitude*abs(sin(phase+2.91*f))*.32;
  `,
      )
  }
  const mesh = new T.InstancedMesh(geometry, material, count)
  mesh.frustumCulled = false
  parent.add(mesh)
  return { mesh, time }
}
export function volvox(root) {
  const g = group(root),
    outer = group(g),
    inside = group(g)
  const n = 2000
  const bodies = instances(outer, bead, n, tissue('#b1ddc5', { soft: true, rim: 0.14, specular: 0x0a1614 }))
  const dots = instances(outer, bead, n, tissue('#ffffff', { opacity: 0.35 }))
  const coat = ell(
    outer,
    tissue('#438f69', { side: T.DoubleSide, rim: 0.53, soft: true, texture: 2.2 }),
    V(),
    2.48, 2.48, 2.48, new T.SphereGeometry(1, 112, 80),
  )
  const waves = flagella(outer, n * 2)
  // One cap controls the bodies, eyespots and moving flagella, in world
  // space. The cut is a viewing aid. Keep the interior independently visible.
  const cap = { value: 1.1 }
  // The matrix fills the gaps between the somatic cells. Clip the same
  // rotating cap in the matrix so the interior stays visible in section.
  const matrix = coat.material
  const prepareMatrix = matrix.onBeforeCompile
  matrix.customProgramCacheKey = () => 'volvox-matrix'
  matrix.onBeforeCompile = (shader, renderer) => {
    prepareMatrix(shader, renderer)
    shader.uniforms.cap = cap
    shader.vertexShader = 'varying float latitude;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      '#include <begin_vertex>\n latitude = normalize(mat3(modelMatrix) * position).z;',
    )
    shader.fragmentShader = 'uniform float cap; varying float latitude;\n' +
      shader.fragmentShader.replace('#include <clipping_planes_fragment>',
        '#include <clipping_planes_fragment>\n if(latitude > cap) discard;')
  }
  for (const { material } of [bodies, dots, waves.mesh]) {
    const key = material.customProgramCacheKey()
    const prepare = material.onBeforeCompile
    material.customProgramCacheKey = () => key + '-window'
    material.onBeforeCompile = (program, renderer) => {
      prepare.call(material, program, renderer)
      program.uniforms.cap = cap
      program.vertexShader =
        'uniform float cap;\n' +
        program.vertexShader.replace(
          '#include <project_vertex>',
          `
      vec3 radial=normalize((modelMatrix*vec4(instanceMatrix[3].xyz,0.)).xyz);
      if(radial.z>cap)transformed=vec3(0.);
      #include <project_vertex>
      `,
        )
    }
  }
  const axis = V(0, 0, 1)
  const cursor = new T.Object3D()
  const rng = seed(1349)
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n,
      a = i * 2.399963,
      r = Math.sqrt(1 - y * y)
    const dir = V(r * cos(a), y, r * sin(a))
    const tangent = V(-sin(a), 0, cos(a))
    const p = dir.clone().multiplyScalar(2.48)
    const q = new T.Quaternion().setFromUnitVectors(axis, dir)
    const radial = 0.054 + 0.023 * rng()
    bodies.addAt(p, i % 4 ? '#79bb86' : '#71be8e', radial * 1.23, radial * 0.74, 0.018, q)
    dots.addAt(
      p.clone().addScaledVector(dir, 0.018).addScaledVector(tangent, 0.026),
      i < 1100 ? '#c9bc6a' : '#98c879',
      0.015 + (0.013 * (1 + y)) / 2,
    )
    for (const [j, d] of [-1, 1].entries()) {
      const v = dir
        .clone()
        .addScaledVector(tangent, 0.27 * d)
        .normalize()
      cursor.position
        .copy(p)
        .addScaledVector(dir, 0.016)
        .addScaledVector(tangent, d * 0.016)
      cursor.quaternion.setFromUnitVectors(axis, v)
      cursor.updateMatrix()
      waves.mesh.setMatrixAt(2 * i + j, cursor.matrix)
    }
  }
  bodies.flush()
  dots.flush()
  waves.mesh.instanceMatrix.needsUpdate = true
  const young = instances(inside, bead, 16 * 116, tissue('#ffffff', { opacity: 0.42, rim: 0.13 }))
  const gonidia = Array.from({ length: 16 }, (_, i) => {
    const y = 0.13 - (i + 0.5) / 15,
      a = 1.3 + 2.399963 * i,
      r = Math.sqrt(1 - y * y)
    const pos = V(r * cos(a), y, r * sin(a)).multiplyScalar(1.77)
    const size = 0.317 + 0.059 * rng()
    const c = group(inside, ...pos.toArray())
    const body = ell(
      c,
      tissue('#68952a', { texture: 11, soft: true, rim: 0.47, opacity: 0.94 }),
      V(),
      size,
    )
    body.renderOrder = 2
    const nucleus = ell(c, tissue('#bada51', { rim: 0.31 }), V(), size * 0.42)
    for (let j = 0; j < 116; j++) {
      const q = 1 - (j + 0.5) / 58,
        a = j * 2.39996,
        h = Math.sqrt(1 - q * q)
      const p = V(h * cos(a), q, h * sin(a))
        .multiplyScalar(size)
        .add(pos)
      young.addAt(p, j % 2 ? '#b3be60' : '#a5bc58', 0.024)
    }
    return { c, body, nucleus, size }
  })
  young.flush()
  const target = group(g, 0.42, 1.12, 2.173)
  const glow = light(g, '#8bd78e', 7.1, [0, -0.21, -1], 0.11)
  function pose(t, { surface = true, juveniles = 0, activity = true, section = juveniles } = {}) {
    waves.time.value = activity ? t * 4.26 : 0
    cap.value = 1.03 - 0.81 * section
    outer.visible = surface
    young.visible = juveniles > 0.01
    young.material.transparent = true
    young.material.opacity = juveniles * 0.44
    young.material.depthWrite = false
    for (const { body, nucleus } of gonidia) {
      body.material.opacity = 0.94 - 0.07 * juveniles
      nucleus.visible = juveniles < 0.65
    }
    glow.material.opacity = 0.09 + 0.11 * juveniles
  }
  return { g, outer, inside, waves, gonia: gonidia, target, pose }
}
export function greenCell(root) {
  const g = group(root)
  const shell = ell(
    g,
    tissue('#60b99b', { texture: 4, rim: 1.03, opacity: 0.29, soft: true }),
    V(),
    1.48,
    1.71,
    1.39,
  )
  shell.renderOrder = 4
  const chloroplast = group(g)
  mesh(
    chloroplast,
    grid(64, 36, (u, v) => {
      const a = 0.64 + u * (tau - 1.24),
        b = mix(0.33, 1, v) * PI
      return [1.34 * sin(a) * sin(b), 1.59 * cos(b), 1.29 * cos(a) * sin(b)]
    }),
    tissue('#5e9c42', { side: T.DoubleSide, texture: 6, rim: 0.46, soft: true }),
  )
  const core = ell(
    g,
    tissue('#bcafd8', { texture: 3, soft: true, rim: 0.4 }),
    [0, 0.36, 0.02],
    0.53,
  )
  ell(g, '#93c15a', [0, -0.88, 0.17], 0.47, 0.36, 0.46)
  const eye = ell(g, '#fc8840', [0.99, 0.42, 0.76], 0.187, 0.288, 0.131)
  const flag = [-1, 1].map((d) => {
    const geo = grid(9, 81)
    mesh(g, geo, tissue('#b4e5ba', { rim: 0.42, soft: true, side: T.DoubleSide }))
    return { d, geo }
  })
  function pose(t, visible = true) {
    shell.visible = visible
    for (const { d, geo } of flag)
      geo.reshape((u, v) => {
        const a = u * tau,
          r = 0.037 * (1 - 0.54 * v),
          f = t * 3.19 - 4.56 * v
        return V(
          d * (0.17 + 2.43 * v + 0.66 * v * sin(f)) + r * cos(a),
          1.56 + 1.97 * sin(v * PI * 0.79) + 0.81 * v * cos(f),
          r * sin(a) + 0.39 * v * cos(1.4 * f),
        )
      })
  }
  return { g, shell, chloroplast, core, eye, pose }
}
