import { grid, stain, tissue } from '../metabolism/art.js'
import { fascicle } from '../shared/fascicle.js'
import { revealPath } from '../shared/reveal.js'
import { globinSkin } from '../shared/density.js'
import * as T from 'three'
import { mesh, mat, tube, ball, tor, batch } from '../shared/shapes.js'
import { lobe, chip, band, globinRibbon } from '../shared/forms.js'
import atlas from './atlas.json'
import models from '../assets/2hhb.json'
import { V, clamp, mix, ease, span, group, seed, part, sin, cos, PI, TAU } from '../shared/geometry.js'
export { V, clamp, mix, ease, span, group, seed, part, sin, cos, PI, TAU }
export const red = '#ff775f',
  gold = '#ffca64',
  cyan = '#71e5eb',
  violet = '#bda7ff',
  mint = '#85ecc2'
function discSurface(rows, cols) {
  const g = new T.BufferGeometry(),
    pos = new T.BufferAttribute(new Float32Array((rows + 1) * cols * 3), 3),
    faces = []
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      let a = i * cols + j,
        b = i * cols + ((j + 1) % cols)
      if (i) faces.push(a, a + cols, b)
      if (i < rows - 1) faces.push(b, a + cols, b + cols)
    }
  g.setIndex(faces)
  g.setAttribute('position', pos)
  // Carry the dimple and rim tint with the surface through deformation.
  const radius = new T.BufferAttribute(new Float32Array(pos.count), 1)
  for (let i = 0; i < pos.count; i++) radius.setX(i, sin((Math.floor(i / cols) * PI) / rows))
  g.setAttribute('discRadius', radius)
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
  const m = tissue(tint, { side: T.DoubleSide, shine: 42, specular: 0x783d35, rim: 0.2 })
  const compile = m.onBeforeCompile
  m.customProgramCacheKey = () => 'red-cell'
  m.userData.light = { value: 0 }
  m.userData.dimple = { value: 1 }
  m.onBeforeCompile = (s) => {
    compile(s)
    s.uniforms.traveler = m.userData.light
    s.uniforms.dimple = m.userData.dimple
    s.vertexShader =
      'attribute float discRadius; varying float radial;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n radial=discRadius;')
    s.fragmentShader =
      'uniform float traveler,dimple; varying float radial;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   float depression=(1.-smoothstep(.18,.69,radial))*dimple;
   float turning=1.-abs(dot(normal,normalize(vViewPosition)));
   float band=smoothstep(.28,.74,turning);
   float softbox=max(0.,dot(normal,normalize(vec3(-.19,.40,.85))));
   float fill=max(0.,dot(normal,normalize(vec3(.26,-.46,.8))));
   float lip=exp(-pow(abs((radial-.815)/.158),2.));
   outgoingLight *= (.73-.47*depression+.2*lip)*(.85+.27*normal.y);
   outgoingLight+=vec3(.59,.26,.21)*pow(softbox,28.)*(.21+lip*.56)+vec3(.22,.055,.04)*pow(fill,14.);
   outgoingLight += vec3(.52,.11,.046)*pow(max(0.,turning),2.1);
   outgoingLight += vec3(.185,.031,.022)*(1.-smoothstep(.08,.61,radial))*dimple;
   outgoingLight += traveler*(vec3(.38,.05,.008)+vec3(2.7,2.12,.71)*band);
   #include <opaque_fragment>`,
      )
  }
  return m
}
export function disc(parent, tint = '#d12e39', res = 56) {
  let geo = discSurface(res, Math.floor(res * 1.5)),
    m = mesh(parent, geo, bloodMaterial(tint))
  let last = ''
  m.deform = (round = 0, pinch = 0, sickle = 0, retained = 0) => {
    let key = [round, pinch, sickle, retained].join()
    if (key === last) return
    last = key
    m.material.userData.dimple.value = (1 - round) * (1 - 0.36 * pinch)
    geo.reshape((a, b, v) => {
      const r = sin(a),
        c = cos(a),
        x = r * cos(b),
        y = r * sin(b)
      const z = c * mix(0.15 + 0.62 * r * r - 0.28 * r ** 4, 0.96, round)
      if (retained) {
        const leading = ease(x, 0.46, 0.91) * retained
        v.set(x + 0.42 * leading, y * (1 - 0.93 * leading), z * (1 + 0.38 * leading))
        return
      }
      // The trailing rim bows back and the leading side narrows. Keep
      // the resting and comparison profiles and the passage clearance.
      const u = (1 - 0.52 * pinch) * (1 - 0.12 * pinch * x)
      v.set(
        x * (1 + 0.19 * pinch + 0.36 * sickle) - pinch * (0.16 * y * y + 0.33 * z * z - 0.037),
        y * u * (1 - 0.53 * sickle) + sickle * (0.83 * x * x - 0.37) + 0.11 * pinch * (x * x - 0.41),
        z * (1 + 0.09 * pinch - 0.32 * sickle) + 0.018 * pinch * y,
      )
    })
  }
  m.deform()
  return m
}
export { bloodDivision as dividingPair } from '../shared/division.js'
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
          b = a + 0.23 * sin(PI * q + i * 0.8) * (1 - f)
        const theta = mix(0.65, 1.55 + f * 1.44 + 0.19 * cos(3 * i) * (1 - f), q)
        const r = (1.65 + 0.12 * cos(5 * b)) * sin(theta) + 0.22 * (1 - f) * q
        pts.push(V(r * cos(b), r * sin(b), 0.63 - 1.56 * cos(theta) + q * f))
        width.push((0.52 * sin(theta) + 0.055) * (1 - 0.92 * ease(q, 0.81, 1)))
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
  const reveal = revealPath(4)
  const skins = [],
    facing = new T.Quaternion()
  const g = group(parent),
    chains = [],
    markers = [],
    entrances = [],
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
    const skin = globinSkin(p, k, 'AC'.includes(k) ? cyan : red, scale)
    reveal.soften(skin.material)
    reveal.soften(material, 0.945)
    skins.push(skin)
    const draw = globinRibbon(p, material, k, a, scale, 1)
    const iron = atoms.findIndex((v) => v[3] === 'Fe')
    const h = atoms.map(vec),
      h2 = bound.map(vec)
    const points = atoms.map(([x, y, z, e], i) =>
      ball(p, i === iron ? gold : e === 'O' ? '#ff9b80' : '#c75166', i === iron ? 0.146 : 0.039, h[i]),
    )
    const bonds = batch(p, 90, new T.CylinderGeometry(1, 1, 1, 8)),
      links = []
    for (let i = 0; i < h.length; i++)
      for (let j = 0; j < i; j++) if (h[i].distanceTo(h[j]) < 0.214) links.push([i, j])
    const gas = group(p),
      axis = vec(pair[0]).sub(h2[iron]).normalize()
    const center = vec(pair[0]).lerp(vec(pair[1]), 0.5)
    entrances.push(axis.clone().multiplyScalar(1.6))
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
    revealPockets(camera, amount) {
      reveal.clear()
      if (amount <= 0) return
      for (const [i, marker] of markers.entries()) {
        // Keep the mouth aligned with the pocket as the chains move.
        // Oxygen can enter or depart without moving the edge of the opening.
        const end = marker.position.clone().add(entrances[i])
        reveal.follow(camera, g, marker.position, end, 1.08, amount, i)
      }
    },
    update(value, lens, opening, surface = true) {
      for (const m of skins) {
        m.visible = surface
        m.material.opacity = 0.32 * (1 - 0.47 * opening)
      }
      for (const ribbon of ribbons) {
        ribbon.opacity = 1 - 0.25 * opening
      }
      if (last !== value) {
        chains.forEach((fn, i) => fn(value, i))
        last = value
      }
      g.getWorldQuaternion(facing).invert()
      for (let ring of markers) {
        ring.quaternion.copy(facing).multiply(lens.quaternion)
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
// Unroll one side of the capillary in local (axial, circumferential)
// coordinates. Adjacent endothelial cells share a seam. All surface
// variation grows outward from the clearance used by passageAt.
function vesselWall(parent) {
  const rng = seed(23)
  const sites = []
  for (let j = 0; j < 4; j++)
    for (let k = -8; k <= 8; k++)
      sites.push([k + 0.31 * rng() + 0.41 * (j % 2), j + 0.26 + 0.41 * rng(), rng()])
  const rows = 544,
    cols = 94,
    edge = 9
  const tones = new T.BufferAttribute(new Float32Array((rows + 1) * (cols + 1) * 3), 3)
  const base = new T.Color('#642e42'),
    coral = new T.Color('#bc5862')
  const warm = new T.Color('#ffa086'),
    violet = new T.Color('#602947')
  const tint = new T.Color()
  const wall = grid(cols, rows, (u, v, i, j) => {
    const x = 96 * (v - 0.5)
    const t = clamp((i - edge) / (cols - 2 * edge))
    const round = clamp(Math.max(edge - i, i - cols + edge) / edge)
    const a = PI * t
    const s = x / 7.9 + 0.13 * sin(9 * t + 0.57 * x) + 0.06 * cos(12 * t - 0.29 * x)
    const b = t * 3.84 + 0.23 * sin(x * 0.58 + 2 * t) + 0.09 * cos(x * 0.92 - 7 * t)
    let first = Infinity,
      second = Infinity,
      value = 0
    for (const [px, py, id] of sites) {
      const d = (s - px) ** 2 + (b - py) ** 2
      if (d < first) {
        second = first
        first = d
        value = id
      } else if (d < second) second = d
    }
    const junction = 1 - ease(second - first, 0.01, 0.095)
    const core = 1 - ease(first, 0.001, 0.107)
    const grain = 0.01 * sin(2.3 * x + 5 * a) + 0.015 * cos(6 * a + 0.9 * x)
    const lip = 0.105 + 0.034 * cos(0.81 * x + 2 * a) + 0.018 * sin(2 * x)
    const r =
      inner(x) + 0.04 + grain + 0.034 * junction + 0.033 * (1 - core) + lip * (1 - cos(PI * round))
    tint
      .copy(base)
      .lerp(coral, 0.17 + 0.22 * value + 0.13 * sin(2 * a + 0.37 * x))
      .lerp(violet, core * (0.29 + 0.38 * value))
      .multiplyScalar(1 - 0.28 * junction)
      .lerp(warm, 0.65 * round + 0.19 * ease(Math.abs(t - 0.5), 0.39, 0.5))
    tones.setXYZ(j * (cols + 1) + i, tint.r, tint.g, tint.b)
    return [x, r * cos(a), -r * sin(a) + lip * sin(PI * round) + 0.06 * sin(x * 0.78 + 4 * a) * round]
  })
  wall.setAttribute('color', tones)
  return mesh(
    parent,
    wall,
    tissue('#ffffff', {
      soft: true,
      texture: 2.85,
      shine: 23,
      side: T.DoubleSide,
      vertexColors: true,
      rim: 0.18,
    }),
  )
}

export function channel(parent) {
  const g = group(parent)
  const wall = vesselWall(g)
  // Let the back wall darken under the traveler, even as the camera
  // passes from the wide vessel into the neck.
  const falloff = { value: new T.Vector2() }
  const shade = wall.material.onBeforeCompile
  wall.material.customProgramCacheKey = () => 'passage-wall'
  wall.material.onBeforeCompile = (s) => {
    shade(s)
    s.uniforms.disc = falloff
    s.fragmentShader =
      'uniform vec2 disc;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      vec2 pos=(surfacePos.xy-vec2(disc.x+.16,-.22))/vec2(2.84,1.67-disc.y*.41);
      outgoingLight*=1.-(.43+.15*disc.y)*exp(-dot(pos,pos));
      #include <opaque_fragment>`,
      )
  }
  const tracers = batch(g, 58, chip)
  return {
    g,
    wall,
    run(t, axial, pinch) {
      falloff.value.set(axial, pinch)
      tracers.count = 0
      for (let i = 0; i < 58; i++) {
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

// A section through adjoining air spaces. Each septum rises out of one
// continuous sheet and meets its neighbors along the blood-facing edge.
export function airSac(parent) {
  const g = group(parent)
  const sites = [
    [-14, 1.6],
    [-9.4, 1.25],
    [-4.9, 1.49],
    [0.15, 1.4],
    [4.65, 1.1],
    [9.7, 1.7],
    [14, 1.3],
    [-11.7, 5.1],
    [-6.6, 5.55],
    [-1.74, 5.79],
    [2.49, 4.89],
    [7.16, 5.78],
    [12.6, 5.15],
  ]
  const deep = new T.Color('#143f58'),
    tissueBlue = new T.Color('#4599a6')
  const edge = new T.Color('#92e8d7'),
    vessels = new T.Color('#a66784'),
    tint = new T.Color()
  const cols = 438,
    rows = 144
  const tones = new T.BufferAttribute(new Float32Array((cols + 1) * (rows + 1) * 3), 3)
  const skin = grid(cols, rows, (u, v, i, j) => {
    const x = 32 * (u - 0.5),
      y = 7.9 * v
    // A staggered arrangement gives three-way junctions and broad,
    // recessed bays. Interrupt long straight edges before forming ridges.
    const sx = x + 0.25 * sin(2.1 * y + 0.63 * x) + 0.078 * sin(3.6 * y - 0.83 * x)
    const sy = y + 0.25 * sin(1.07 * x) + 0.095 * cos(2.32 * x - y)
    let first = Infinity,
      second = Infinity
    for (const [a, b] of sites) {
      const d = (sx - a) ** 2 + (sy - b) ** 2
      if (d < first) {
        second = first
        first = d
      } else if (d < second) second = d
    }
    const seam = (second - first) / 8
    const edgeDist = 1 / Math.hypot(1 / (0.04 + seam), 1 / (0.04 + y)) - 0.04
    const fall = 1 - Math.exp(-1.45 * (Math.hypot(0.12, edgeDist) - 0.12))
    const wavy = 0.08 * sin(1.74 * x + 0.47 * y) + 0.064 * cos(y * 1.32 - 0.74 * x)
    const z = 0.025 - 2.45 * fall + wavy
    const t = 1 - fall
    const veins = 0.5 + 0.5 * sin(4.4 * x + 1.3 * y + 1.9 * cos(2 * x - 4 * y) + 1.3 * sin(4.2 * y + x))
    tint
      .copy(deep)
      .lerp(tissueBlue, 0.22 + 0.64 * t)
      .lerp(vessels, (0.08 + 0.36 * veins ** 5) * ease(t, 0.22, 0.84))
      .lerp(edge, 0.71 * ease(t, 0.77, 0.99))
      .multiplyScalar(0.88 + 0.14 * sin(x * 0.75 + y * 1.2))
    tones.setXYZ(j * (cols + 1) + i, tint.r, tint.g, tint.b)
    return [x, 3.26 + y + 0.045 * sin(x * 0.94), z]
  })
  skin.setAttribute('color', tones)
  mesh(
    g,
    skin,
    tissue('#ffffff', {
      vertexColors: true,
      shine: 27,
      texture: 2.4,
      soft: true,
      rim: 0.24,
      side: T.DoubleSide,
    }),
  )
  return g
}

export function muscle(parent) {
  const g = group(parent),
    bundle = group(g, 6.85, -6.58, -0.32)
  bundle.scale.set(1.68, 0.827, 0.92)
  fascicle(bundle)
  return g
}
export { T }
