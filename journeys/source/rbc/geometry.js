import * as T from 'three'
import { mesh, mat, tube, ball, tor, batch } from '../shared/shapes.js'
import { lobe, chip, band, globinRibbon } from '../shared/forms.js'
import atlas from './atlas.json'
import models from '../dna/models.json'
export const V = (...v) => new T.Vector3(...v),
  { sin, cos, PI } = Math,
  TAU = 2 * PI
export const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)),
  mix = (x, y, u) => x + (y - x) * u
export function ease(t, a, b) {
  let u = clamp((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}
export const span = (t, a, b, c, d) => ease(t, a, b) * (1 - ease(t, c, d))
export function group(parent, ...xyz) {
  let g = new T.Group()
  parent.add(g)
  if (xyz.length) g.position.set(...xyz)
  return g
}
export function seed(n) {
  return () => (n = (n * 16807) % 2147483647) / 2147483647
}
export const red = '#ff775f',
  gold = '#ffca64',
  cyan = '#71e5eb',
  violet = '#bda7ff',
  mint = '#85ecc2'
export function part(p, c, x, y, z, a, b, d, geo = lobe) {
  const m = mesh(p, geo, c)
  m.position.set(x, y, z)
  m.scale.set(a, b, d)
  return m
}
export function path(p, c, pts, width) {
  return tube(
    p,
    c,
    pts.map((v) => V(...v)),
    width,
    Math.max(36, pts.length * 3),
  )
}
const cached = {}
function organ(parent, key, color, x, y, z, width) {
  if (!cached[key]) {
    const [v, f] = atlas.organs[key].map((raw) =>
      Uint8Array.from(atob(raw), (s) => s.charCodeAt(0)),
    )
    const g = new T.BufferGeometry()
    g.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        Float32Array.from(new Int16Array(v.buffer), (x) => x / 30000),
        3,
      ),
    )
    g.setIndex(new T.BufferAttribute(new Uint16Array(f.buffer), 1))
    g.computeVertexNormals()
    cached[key] = g
  }
  let m = mesh(parent, cached[key], color)
  m.position.set(x, y, z)
  m.scale.setScalar(width)
  return m
}
export function bodyMap(parent) {
  const g = group(parent)
  const half = [
    [0.52, 5.5],
    [0.59, 4.85],
    [1.58, 4.43],
    [2.46, 4.13],
    [2.86, 3.3],
    [2.95, 1.9],
    [3.18, 0.52],
    [3.42, -1.1],
    [3.55, -2.5],
    [3.67, -3.35],
    [3.43, -3.75],
    [3.15, -3.13],
    [2.91, -2.74],
    [2.78, -1.91],
    [2.27, 0.06],
    [2.04, 1.13],
    [1.87, 2.07],
    [1.8, 0.6],
    [1.63, -0.74],
    [1.82, -1.75],
    [2.03, -2.8],
    [1.94, -4.2],
    [1.62, -6.3],
    [0.43, -6.3],
    [0.3, -4.65],
    [0, -3.66],
  ]
  const outline = [
    ...half,
    ...half
      .slice(0, -1)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ].map(([x, y]) => V(x, y, -0.63))
  const border = new T.CatmullRomCurve3(outline, true)
  const cut = new T.Shape(border.getPoints(260).map((v) => new T.Vector2(v.x, v.y)))
  mesh(g, new T.ShapeGeometry(cut), '#397b97', 0.21).position.z = -0.65
  mesh(g, new T.TubeGeometry(border, 270, 0.023, 10, true), '#568fa6')
  const head = ball(g, '#448eaa', 1, V(0, 6.12, -0.66), 0.28)
  head.scale.set(0.96, 1.42, 0.91)
  for (let i = 0; i < 23; i++) part(g, '#466580', 0, 4.44 - i * 0.3, -0.45, 0.27, 0.144, 0.23, chip)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      let y = 4.18 - i * 0.45,
        x = s * (1.07 + 0.91 * sin((i + 1) * 0.32))
      path(
        g,
        mat('#80d8ec', 0.29),
        [
          [0, y, -0.4],
          [x * 0.86, y - 0.32, -0.75],
          [x, y - 0.64, -0.37],
          [x * 0.83, y - 0.92, -0.13],
          [x * 0.24, y - 0.73, -0.25],
        ],
        0.058,
      )
    }
    path(
      g,
      '#69819d',
      [
        [s * 0.4, -3.35, -0.2],
        [s * 1.34, -3, -0.4],
        [s * 1.8, -2.14, -0.17],
        [s * 1.41, -1.68, -0.14],
        [s * 0.42, -2.12, -0.26],
      ],
      0.22,
    )
    path(
      g,
      '#7590a6',
      [
        [s * 0.94, -3.14, -0.32],
        [s * 1.38, -3.53, -0.41],
        [s * 1, -6.18, -0.5],
      ],
      0.18,
    )
    path(
      g,
      '#cb5054',
      [
        [s * 0.22, 2.4, 0.28],
        [s * 0.23, -1.45, 0.25],
        [s * 0.85, -2.5, 0.17],
        [s * 1.18, -4.77, 0.05],
      ],
      0.047,
    )
  }
  const lungs = organ(g, 'lung_pair', '#c77675', 0, 2.23, 0, 3.56)
  const left = organ(g, 'kidney_left', '#ac4358', 0.96, -0.57, 0.35, 1.24)
  const right = organ(g, 'kidney_right', '#ac4358', -0.99, -0.79, 0.35, 1.25)
  const spleen = organ(g, 'spleen', '#a376ba', 1.56, 0.37, 0.04, 1.21)
  const liver = organ(g, 'liver', '#ae5050', -0.48, 0.39, 0.68, 2.6)
  const heart = part(g, '#d94548', 0.32, 1.98, 0.93, 0.59, 0.85, 0.53)
  heart.rotation.z = 0.51
  path(
    g,
    '#e8584d',
    [
      [0.3, 2.4, 1],
      [0.15, 3.1, 0.9],
      [0.55, 3, 0.85],
      [0.26, 1.5, 0.45],
    ],
    0.125,
  )
  const signal = new T.CatmullRomCurve3([
    V(0.93, -0.56, 0.94),
    V(0.28, -0.78, 0.93),
    V(0.31, -1.62, 0.7),
    V(0.82, -2.32, 0.41),
    V(1.36, -2.55, 0.33),
  ])
  const trace = mesh(g, new T.TubeGeometry(signal, 60, 0.024, 8), gold)
  const pulses = Array.from({ length: 5 }, () => part(g, gold, 0, 0, 0, 0.1, 0.1, 0.1, chip))
  const marker = tor(g, gold, 0.34, 0.031, 1.36, -2.55, 0.33)
  return {
    g,
    update(t) {
      const recycling = t > 400
      const k = ease(t, 0, 7)
      g.rotation.y = 0.28 * sin(t * 0.09)
      trace.visible = marker.visible = !recycling && t > 15
      pulses.forEach((m, i) => {
        m.visible = trace.visible
        m.position.copy(signal.getPoint((t * 0.094 + i * 0.2) % 1))
      })
      for (let o of [left, right, lungs, liver, spleen]) {
        o.material = mat(
          o === lungs ? '#e9958d' : o === spleen ? '#c286e6' : o === liver ? '#cd6044' : '#fb7356',
          recycling
            ? o === spleen || o === liver
              ? 1
              : 0.29
            : o === left || o === right
              ? 1
              : 1 - 0.72 * k,
        )
      }
    },
  }
}
// Adapt the closed generating profile from the authored med-assets blood_cell_study.
// The meridian and radius use the same material coordinates in all deformations.
function surface(rows = 56, cols = 84, open = false) {
  const g = new T.BufferGeometry(),
    pos = new T.BufferAttribute(new Float32Array((rows + 1) * cols * 3), 3),
    faces = []
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      let a = i * cols + j,
        b = i * cols + ((j + 1) % cols)
      if (i) faces.push(a, a + cols, b)
      if (open || i < rows - 1) faces.push(b, a + cols, b + cols)
    }
  g.setIndex(faces)
  g.setAttribute('position', pos)
  g.reshape = (fn) => {
    const v = V()
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j < cols; j++) {
        fn((i / rows) * PI, (j / cols) * TAU, v)
        pos.setXYZ(i * cols + j, v.x, v.y, v.z)
      }
    pos.needsUpdate = true
    g.computeVertexNormals()
    g.computeBoundingSphere()
  }
  return g
}
function bloodMaterial(tint) {
  const m = new T.MeshPhongMaterial({
    color: tint,
    specular: 0x5d2327,
    shininess: 31,
    side: T.DoubleSide,
  })
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      'varying float centerGlow;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n centerGlow=1.-smoothstep(.10,.61,length(position.xy));',
      )
    s.fragmentShader =
      'varying float centerGlow;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);
   outgoingLight+=vec3(.53,.11,.056)*rim;
   outgoingLight+=.045*diffuseColor.rgb+vec3(.21,.058,.037)*centerGlow*(1.-rim);
   #include <opaque_fragment>`,
      )
  }
  return m
}
export function disc(parent, tint = '#d12e39', res = 56) {
  let geo = surface(res, Math.floor(res * 1.5)),
    m = mesh(parent, geo, bloodMaterial(tint))
  let last = ''
  m.deform = (round = 0, pinch = 0, sickle = 0) => {
    let key = [round, pinch, sickle].join()
    if (key === last) return
    last = key
    geo.reshape((a, b, v) => {
      const r = sin(a),
        c = cos(a),
        x = r * cos(b),
        y = r * sin(b)
      const z = c * mix(0.15 + 0.62 * r * r - 0.28 * r ** 4, 0.96, round)
      const u = 1 - 0.47 * pinch
      v.set(
        x * (1 + 0.27 * pinch + 0.36 * sickle) + pinch * (0.27 * y * y + 0.8 * z * z - 0.19),
        y * u * (1 - 0.53 * sickle) + sickle * (0.83 * x * x - 0.37),
        z * (1 + 0.14 * pinch - 0.32 * sickle),
      )
    })
  }
  m.deform()
  return m
}
export function dividingPair(parent) {
  const g = group(parent),
    sides = []
  for (const sign of [-1, 1]) {
    const partGroup = group(g)
    const cap = mesh(partGroup, surface(40, 54, true), mat('#db534a', 0.5).clone())
    const core = part(partGroup, '#7050ae', 0, 0, 0, 0.93, 0.86, 0.88)
    const threads = group(core)
    for (let j = 0; j < 5; j++) {
      const pts = Array.from({ length: 25 }, (_, i) =>
        V((i / 24 - 0.5) * 1.15, 0.13 * sin(0.66 * i + j) + 0.17 * (j - 2), 0.68),
      )
      tube(threads, '#a696dd', pts, 0.027)
    }
    sides.push({ sign, cap, core, partGroup })
  }
  return {
    g,
    animate(t) {
      const split = ease(t, 63, 76),
        away = ease(t, 76, 91),
        copies = ease(t, 57, 65)
      for (const { sign, cap, core, partGroup } of sides) {
        const radius = mix(2.32, 1.73, split)
        partGroup.position.x = sign * (radius * split + away * 0.84)
        cap.geometry.reshape((a, b, v) => {
          const f = a / PI,
            q = f * PI * (0.5 + 0.5 * split)
          const depth = sin(q) * radius
          const x = radius * (cos(q) + f * f * (split * -1 - cos(PI * (0.5 + 0.5 * split))))
          v.set(x, depth * cos(b), depth * sin(b))
        })
        cap.rotation.y = sign === 1 ? 0 : PI
        core.position.x = sign * (1 - split) * copies * 1.01
        core.visible = sign === 1 || copies > 0
        core.scale.setScalar((sign === 1 ? 1.14 - 0.3 * copies : 0.84 * copies) + 0.13 * split)
        cap.material.color
          .set('#db534a')
          .lerp(new T.Color(sign > 0 ? '#ff7454' : '#a85069'), ease(t, 70, 78))
        cap.material.emissive.setHex(sign > 0 ? 0x5c2815 : 0).multiplyScalar(ease(t, 71, 78))
        partGroup.position.z = sign < 0 ? -4 * away : 0
        if (sign < 0) partGroup.position.x -= 4.8 * away
      }
    },
  }
}
// Porous marrow stroma and a single macrophage, behind the featured cell.
export function marrow(parent) {
  const g = group(parent),
    rng = seed(82)
  for (let j = 0; j < 12; j++) {
    let p = group(
      g,
      ((j % 4) - 1.5) * 4.8 + (rng() - 0.5) * 1.3,
      (Math.floor(j / 4) - 1) * 4.6,
      -5 - rng() * 3,
    )
    p.rotation.z = rng() * 1.7
    let a = Array.from({ length: 36 }, (_, i) => {
      const f = (i * TAU) / 36,
        r = 2.8 + 0.36 * sin(3 * f + j) + 0.23 * cos(5 * f)
      return V(r * cos(f), r * sin(f), 0.38 * cos(2 * f + j))
    })
    mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(a, true), 95, 0.235, 10, true), '#975946')
  }
  for (let j = 0; j < 48; j++) {
    let x = (rng() - 0.5) * 22,
      y = (rng() - 0.5) * 14
    if (Math.hypot(x, y) < 3.6) continue
    let n = group(g, x, y, -3 - rng() * 2),
      k = 0.3 + 0.55 * rng()
    part(n, j % 3 ? '#ae505e' : '#705694', 0, 0, 0, k, k, k)
    part(n, '#4c3468', 0.07, 0.03, k * 0.6, k * 0.55, k * 0.58, k * 0.47)
  }
  return g
}
export function phagocyte(parent) {
  const g = group(parent),
    arms = []
  part(g, '#715da8', 0, 0, -0.4, 1.94, 1.76, 1.45)
  part(g, '#4d377e', -0.42, 0.09, 0.83, 0.83, 0.54, 0.45)
  for (let i = 0; i < 12; i++) arms.push(band(g, mat(i % 2 ? '#9382c9' : '#9f8adc'), 28, 10))
  const hand = (f = 0) => {
    arms.forEach((arm, i) => {
      const a = (i * TAU) / 12,
        pts = [],
        width = []
      for (let k = 0; k <= 28; k++) {
        const q = k / 28,
          b = a + 0.22 * sin(PI * q + i * 0.8) * (1 - f)
        const theta = mix(0.65, 1.55 + f * 1.44, q)
        const r = (1.65 + 0.12 * cos(5 * b)) * sin(theta) + 0.22 * (1 - f) * q
        pts.push(V(r * cos(b), r * sin(b), 0.63 - 1.56 * cos(theta) + q * f))
        width.push(0.51 * sin(theta) + 0.055)
      }
      arm.trace(
        pts,
        width,
        0.129,
        pts.map((p, j) => V(-sin(a), cos(a), 0)),
      )
    })
  }
  hand()
  return { g, hand }
}
// One ribbon per chain. Only the common residues appear in both structures.
export function hemoglobin(parent) {
  const g = group(parent),
    chains = [],
    markers = [],
    guests = [],
    ribbons = []
  const scale = 0.098
  function site(k) {
    const [base, atoms] = models[k],
      [oxy, bound, pair] = atlas.oxy[k]
    const p = group(g)
    const vec = (xyz) => V(...xyz.slice(0, 3)).multiplyScalar(scale)
    const a = base.slice(1).map(vec),
      b = oxy.map(vec)
    const material = mat('AC'.includes(k) ? cyan : red).clone()
    ribbons.push(material)
    const draw = globinRibbon(p, material, k, a, scale, 1)
    const iron = atoms.findIndex((v) => v[3] === 'Fe')
    const h = atoms.map(vec),
      h2 = bound.map(vec)
    const points = atoms.map(([x, y, z, e], i) =>
      ball(
        p,
        i === iron ? gold : e === 'O' ? '#ff9b80' : '#c75166',
        i === iron ? 0.146 : 0.039,
        h[i],
      ),
    )
    const bonds = batch(p, 90, new T.CylinderGeometry(1, 1, 1, 8)),
      links = []
    for (let i = 0; i < h.length; i++)
      for (let j = 0; j < i; j++) if (h[i].distanceTo(h[j]) < 0.214) links.push([i, j])
    const gas = group(p),
      axis = vec(pair[0]).sub(h2[iron]).normalize()
    const center = vec(pair[0]).lerp(vec(pair[1]), 0.5)
    guests.push(gas)
    for (let pos of pair) {
      let atom = ball(gas, '#a9ffed', 0.086, vec(pos).sub(center))
      atom.material.emissive.setHex(0x49dcaa)
    }
    const halo = tor(p, gold, 0.354, 0.022, 0, 0, 0)
    markers.push(halo)
    return (amount, n) => {
      const q = clamp(amount * 4 - n),
        r = ease(amount, 0, 1)
      const backbone = a.map((v, i) => v.clone().lerp(b[i], r))
      draw(backbone, 1, true)
      bonds.count = 0
      points.forEach((o, i) => o.position.lerpVectors(h[i], h2[i], r))
      for (let [i, j] of links) bonds.bar(points[i].position, points[j].position, 0.024, '#ffa486')
      bonds.update()
      halo.position.copy(points[iron].position)
      gas.position
        .copy(halo.position)
        .add(center.clone().sub(h2[iron]))
        .addScaledVector(axis, 3 * (1 - ease(q, 0, 1)))
      gas.visible = q > 0.001
      gas.scale.setScalar(ease(q, 0, 0.42))
      halo.visible = true
    }
  }
  for (let k of 'ABCD') chains.push(site(k))
  let last = -1
  return {
    g,
    markers,
    guests,
    update(value, lens, opening) {
      for (const ribbon of ribbons) {
        ribbon.transparent = opening > 0.001
        ribbon.depthWrite = !ribbon.transparent
        ribbon.opacity = 1 - 0.87 * opening
      }
      if (last !== value) {
        chains.forEach((fn, i) => fn(value, i))
        last = value
      }
      for (let ring of markers) {
        ring.quaternion
          .copy(g.getWorldQuaternion(new T.Quaternion()).invert())
          .multiply(lens.quaternion)
      }
    },
  }
}

// The pressure curve is separate. These four sites tell one illustrative story.
export const occupancy = (t) => ease(t, 295, 313) - 0.25 * ease(t, 404, 416)
export const inner = (x) => 1.25 + 1.91 * ease(Math.abs(x), 2.85, 6.85)
export function passageAt(t) {
  const rx = span(t, 337, 347, 384, 394)
  const x = rx * mix(-7.5, 7.5, ease(t, 350, 382))
  const center = 22 * (1 - rx) * (t < 367 ? 1 : -1)
  return { x, center, rx, pinch: 1 - ease(Math.abs(x - center), 5.3, 7.45) }
}
export function channel(parent) {
  const g = group(parent),
    v = group(g)
  // Open front half of the vessel. The perimeter is continuous behind the subject.
  const rows = 286,
    cols = 38,
    indices = [],
    vertices = []
  for (let i = 0; i <= rows; i++) {
    const x = (i * 96) / rows - 48,
      r = inner(x)
    for (let j = 0; j <= cols; j++) {
      let a = (PI * j) / cols
      vertices.push(x, r * cos(a), -r * sin(a))
      if (i < rows && j < cols) {
        let k = i * (cols + 1) + j
        indices.push(k, k + 1, k + cols + 1, k + cols + 1, k + 1, k + cols + 2)
      }
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  mesh(v, geo, '#512b42')
  const rng = seed(23)
  for (let j = 0; j <= 14; j++) {
    const a = (PI * j) / 14
    const pts = Array.from({ length: 320 }, (_, i) => {
      let x = (i / 319 - 0.5) * 96,
        r = inner(x)
      const phi = a + (j === 0 || j === 14 ? 0 : 0.037 * sin(1.33 * x + 0.7 * j))
      return V(x, r * cos(phi), -r * sin(phi))
    })
    tube(
      v,
      j === 0 || j === 14 ? '#f6957f' : '#7e4457',
      pts,
      j === 0 || j === 14 ? 0.056 : 0.021,
      320,
    )
    for (let k = 0; k < 19; k++) {
      let p = pts[Math.floor(5 + k * 16 + 8 * rng())]
      const n = part(
        v,
        j === 0 || j === 14 ? '#dc756b' : '#824056',
        p.x,
        p.y,
        p.z,
        0.63,
        0.11,
        0.22,
      )
      n.rotation.x = -a
    }
  }
  const tracers = batch(g, 150, chip)
  return {
    g,
    run(t) {
      tracers.count = 0
      for (let i = 0; i < 135; i++) {
        const x = ((i * 1.728 + t * 1.52) % 68) - 34
        const r = inner(x) * (0.77 + 0.13 * sin(i * 17)),
          angle = 0.24 + ((i * 0.64) % (PI - 0.48))
        tracers.put(
          V(x, r * cos(angle), -r * sin(angle)),
          '#f59e76',
          0.026 + 0.018 * sin(0.17 * i),
          0.018,
          0.018,
        )
      }
      tracers.update()
    },
  }
}

export function airSac(parent) {
  const g = group(parent),
    rng = seed(608)
  for (let i = -4; i <= 4; i++) {
    const p = group(g, 2.94 * i, 4.68 + rng() * 0.37, -0.72 - rng() * 0.62)
    const cup = mesh(p, new T.SphereGeometry(1.75, 36, 22, 0, TAU, 0.96, PI - 0.96), '#277e93')
    cup.rotation.x = PI / 2
    tor(p, '#75dce2', 1.46, 0.084, 0, 0, 1.01)
    for (let j = 0; j < 9; j++) {
      const a = (j * TAU) / 9
      part(p, '#65bdbf', 1.48 * cos(a), 1.48 * sin(a), 0.94, 0.13, 0.245, 0.115, chip).rotation.z =
        a
    }
  }
  return g
}
export function muscle(parent) {
  const g = group(parent)
  for (let i = 0; i < 6; i++) {
    const y = -3.98 - i * 0.96
    path(
      g,
      '#994652',
      [
        [-15, y, 0],
        [0, y, -0.34],
        [15, y, 0.13],
      ],
      0.49,
    )
    for (let j = -12; j <= 12; j++) {
      const ring = tor(g, '#c77271', 0.49, 0.046, j * 0.78 + i * 0.17, y, -0.32 + 0.005 * j * j)
      ring.rotation.y = PI / 2
    }
  }
  return g
}
export { T }
