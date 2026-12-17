import { revealPath } from '../shared/reveal.js'
import { globinSkin } from '../shared/density.js'
import * as T from 'three'
import { mesh, mat, tube, ball, tor, batch } from '../shared/shapes.js'
import { lobe, chip, band, globinRibbon } from '../shared/forms.js'
import atlas from './atlas.json'
import models from '../assets/2hhb.json'
import {
  V,
  clamp,
  mix,
  ease,
  span,
  group,
  seed,
  part,
  sin,
  cos,
  PI,
  TAU,
} from '../shared/geometry.js'
export { V, clamp, mix, ease, span, group, seed, part, sin, cos, PI, TAU }
export const red = '#ff775f',
  gold = '#ffca64',
  cyan = '#71e5eb',
  violet = '#bda7ff',
  mint = '#85ecc2'
export function path(p, c, pts, width) {
  return tube(
    p,
    c,
    pts.map((v) => V(...v)),
    width,
    Math.max(36, pts.length * 3),
  )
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
  m.userData.light = { value: 0 }
  m.onBeforeCompile = (s) => {
    s.uniforms.traveler = m.userData.light
    s.vertexShader =
      'varying float centerGlow;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n centerGlow=1.-smoothstep(.10,.61,length(position.xy));',
      )
    s.fragmentShader =
      'uniform float traveler; varying float centerGlow;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
   float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);
   outgoingLight+=vec3(.53,.11,.056)*rim;
   float band=smoothstep(.28,.74,1.-abs(dot(normal,normalize(vViewPosition))));
   outgoingLight+=traveler*(vec3(.38,.05,.008)+vec3(2.7,2.12,.71)*band);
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
  m.deform = (round = 0, pinch = 0, sickle = 0, retained = 0) => {
    let key = [round, pinch, sickle, retained].join()
    if (key === last) return
    last = key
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
    // The transparent outer membrane has a luminous grazing edge. The pole
    // and waist retain identical material coordinates throughout division.
    cap.material.onBeforeCompile = (s) => {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        float edge=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.1);
        outgoingLight+=vec3(.91,.28,.12)*edge;
        diffuseColor.a=opacity*(.68+1.24*edge);
        #include <opaque_fragment>`,
      )
    }
    const core = part(partGroup, '#69509d', 0, 0, 0, 1, 1, 1, new T.SphereGeometry(1, 32, 24))
    const threads = group(core)
    for (let j = 0; j < 5; j++) {
      const pts = Array.from({ length: 25 }, (_, i) =>
        V(
          (i / 24 - 0.5) * 1.15,
          0.13 * sin(0.66 * i + j) + 0.17 * (j - 2),
          1.02 - 0.5 * ((i / 24 - 0.5) * 1.15) ** 2 - 0.017 * (j - 2) ** 2,
        ),
      )
      tube(threads, '#a696dd', pts, 0.027)
    }
    const rng = seed(sign > 0 ? 147 : 248)
    const granules = group(partGroup)
    const dot = new T.SphereGeometry(1, 9, 7)
    for (let j = 0; j < 130; j++) {
      const b = rng() * TAU,
        r = 1.21 + rng() * 0.42,
        x = sign * (0.09 + 0.9 * rng()),
        y = cos(b),
        z = sin(b)
      const size = 0.014 + 0.051 * rng()
      const speck = part(
        granules,
        j % 4 ? '#f69991' : '#ffa978',
        x * r,
        r * y * Math.sqrt(1 - x * x),
        r * z * Math.sqrt(1 - x * x),
        size * 0.87,
        size * 1.7,
        size,
        dot,
      )
      speck.rotation.z = b + x
    }
    sides.push({
      sign,
      cap,
      core,
      partGroup,
      granules,
      tint: new T.Color(sign > 0 ? '#ff7454' : '#a85069'),
    })
  }
  let lastSplit = -1
  return {
    g,
    animate(t) {
      const split = ease(t, 63, 76),
        away = ease(t, 76, 91),
        copies = ease(t, 57, 65)
      for (const { sign, cap, core, partGroup, granules, tint } of sides) {
        const radius = mix(2.32, 1.73, split)
        partGroup.position.x = sign * (radius * split + away * 0.84)
        granules.scale.setScalar(radius * 0.542)
        if (lastSplit !== split)
          cap.geometry.reshape((a, b, v) => {
            const f = a / PI,
              q = f * PI * (0.5 + 0.5 * split)
            const depth = sin(q) * radius
            const x = radius * (cos(q) + f * f * (split * -1 - cos(PI * (0.5 + 0.5 * split))))
            v.set(x, depth * cos(b), depth * sin(b))
          })
        cap.rotation.y = sign === 1 ? 0 : PI
        core.position.x = sign * (1 - split) * copies * 1.01
        const reveal = ease(t, 90, 98)
        cap.material.opacity = 0.5 * (1 - reveal)
        granules.visible = reveal < 0.67
        core.visible = (sign === 1 || copies > 0) && reveal < 0.33
        core.scale.setScalar((sign === 1 ? 1.14 - 0.3 * copies : 0.84 * copies) + 0.13 * split)
        cap.material.color.set('#db534a').lerp(tint, ease(t, 70, 78))
        cap.material.emissive.setHex(sign > 0 ? 0x5c2815 : 0).multiplyScalar(ease(t, 71, 78))
        partGroup.position.z = sign < 0 ? -4 * away : 0
        if (sign < 0) partGroup.position.x -= 4.8 * away
      }
      lastSplit = split
    },
  }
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
    const membrane = new T.SphereGeometry(1.75, 48, 36, 0, TAU, 0.96, PI - 0.96)
    const v = membrane.attributes.position
    for (let k = 0; k < v.count; k++) {
      const x = v.getX(k),
        y = v.getY(k),
        z = v.getZ(k)
      const a = 1 + 0.073 * sin(2.4 * x + 1.4 * z + i) * cos(y * 2)
      v.setXYZ(k, x * a, y * a, z * a)
    }
    membrane.computeVertexNormals()
    const cup = mesh(p, membrane, '#277e93')
    cup.rotation.x = PI / 2
    const lip = Array.from({ length: 73 }, (_, k) => {
      const a = (k * TAU) / 72,
        r = 1.46 + 0.067 * sin(5 * a + i)
      return V(r * cos(a), r * sin(a), 1 + 0.058 * sin(3 * a + i))
    })
    tube(p, '#75dce2', lip, 0.067, 90)
    for (let j = 0; j < 4; j++) {
      const v = Array.from({ length: 28 }, (_, k) => {
        const a = (k * TAU) / 27,
          r = 1.66 + 0.08 * sin(a * 3 + i)
        return V(r * cos(a), r * sin(a), 0.35 + 0.14 * j + 0.12 * sin(a * 4 + j))
      })
      tube(p, j % 2 ? '#bf5d6a' : '#775b89', v, 0.033, 60)
    }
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
