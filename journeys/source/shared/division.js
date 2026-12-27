// Dimensions are local art coordinates. Both films use the same polarity and poses.
import * as T from 'three'
import { V, group, ease, span, mix, seed, TAU } from './geometry.js'
import { mat, mesh, batch, tube, cyl } from './shapes.js'
import { band, chip } from './forms.js'
import { grid, stain, tissue } from '../metabolism/art.js'
import { mitochondrion } from './mitochondrion.js'
const { sin, cos, PI } = Math
const signs = [-1, 1],
  range = (n, f) => Array.from({ length: n }, (_, i) => f(i))
const X = V(1, 0, 0),
  Z = V(0, 0, 1)
const gold = '#ffb339',
  ice = '#64e5dc'
const pigment = (color, alpha = 1) => {
  const m = mat(color).clone()
  m.transparent = true
  m.depthWrite = false
  m.opacity = alpha
  return m
}

// A very thin face and a brighter grazing rim reveal the contents.
// Keep the fine scattering in tissue coordinates as the camera moves.
function film(color) {
  const m = tissue(color, {
    side: T.DoubleSide,
    texture: 4,
    soft: true,
    opacity: 0.85,
    rim: 0.5,
    shine: 31,
  })
  const compile = m.onBeforeCompile
  m.customProgramCacheKey = () => 'cell-envelope'
  m.onBeforeCompile = (s) => {
    compile(s)
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    float facing=abs(dot(normal,normalize(vViewPosition)));
    float cortex=pow(max(0.,1.-facing),2.0);
    diffuseColor.a*=(.051+.77*cortex)*(.76+.39*m+.13*strand);
    outgoingLight+=cortex*diffuseColor.rgb*.5;
    #include <opaque_fragment>`,
    )
  }
  return m
}

function nuclearEnvelope(parent, offset) {
  const shape = grid(90, 58, (u, v) => {
    const a = TAU * u,
      b = PI * v,
      s = sin(b)
    const r =
      s *
      (1 +
        s *
          (0.054 * cos(a * 3 + offset + v * 2) +
            0.037 * sin(a * 4 - b * 2 + offset) +
            0.016 * cos(a * 9 + b)))
    return [
      r * cos(a) + 0.03 * sin(3 * b),
      0.969 * cos(b) + r * 0.028 * cos(3 * a),
      0.96 * r * sin(a) + 0.04 * cos(4 * b + offset),
    ]
  })
  return mesh(parent, shape, film('#9683ee'))
}
function membrane(parent, sign, lite) {
  const cols = lite ? 64 : 112,
    rows = lite ? 40 : 80
  const geo = new T.BufferGeometry(),
    faces = []
  const p = new T.Float32BufferAttribute(new Float32Array((rows + 1) * cols * 3), 3)
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const a = i * cols + j,
        b = i * cols + ((j + 1) % cols)
      faces.push(a, b, a + cols, b, b + cols, a + cols)
    }
  geo.setIndex(sign > 0 ? faces.reverse() : faces)
  geo.setAttribute('position', p)
  const m = mesh(parent, geo, film('#fd715e'))
  m.frustumCulled = false
  m.renderOrder = 6
  let last = ''
  return (radius, q, x, neckLength, glow, alpha) => {
    const key = [radius, q, x, neckLength].join()
    m.material.opacity = alpha
    m.material.emissive.setHex(0xff7137).multiplyScalar(sign === 1 ? glow : 0)
    if (last === key) return
    last = key
    for (let i = 0; i <= rows; i++) {
      const u = i / rows,
        a = q * u,
        s = sin(a),
        c = cos(a)
      // Ease both caps into the same tangent at the waist. Restore a
      // closed pole as the connecting bridge narrows.
      const neck = ease(q, PI * 0.51, PI * 0.81) * (1 - ease(q, PI * 0.945, PI * 0.992))
      const arc = mix(s, sin(q), neck * (1 - ease(c - cos(q), 0, 0.147)))
      const free = 1 - ease(u, 0.78, 1)
      const pull = neckLength * ease(u, 0.81, 1)
      for (let j = 0; j < cols; j++) {
        const b = (TAU * j) / cols
        const y = s * cos(b),
          z = s * sin(b)
        const relief =
          0.046 * sin(3 * b + 2 * a) * s * s +
          0.033 * cos(5 * b - 4 * a) * s +
          0.017 * sin(8 * b + 3 * a) * s +
          0.013 * sin(7 * y + 6 * z + 8 * sign * c)
        const radiusHere = radius * (1 + free * relief)
        const r = arc * radiusHere
        p.setXYZ(i * cols + j, sign * (x + radiusHere * c - pull), r * cos(b), r * sin(b))
      }
    }
    p.needsUpdate = true
    geo.computeVertexNormals()
  }
}
function centroid(parent, lite) {
  const wall = new T.LatheGeometry(
    [
      [0.63, -0.5],
      [0.91, -0.5],
      ...range(lite ? 2 : 17, (i) => [1 + 0.043 * cos(i * PI), 0.92 * (i / (lite ? 1 : 16) - 0.5)]),
      [0.91, 0.5],
      [0.63, 0.5],
      [0.58, 0.47],
      [0.58, -0.47],
      [0.63, -0.5],
    ].map((p) => new T.Vector2(...p)),
    lite ? 8 : 14,
  )
  const g = group(parent),
    cage = group(g),
    rods = batch(cage, 54, wall)
  cage.rotation.x = 0.81
  const links = batch(cage, 54, cyl)
  for (let k = 0; k < 2; k++) {
    const rotate = (v) => (k ? v.applyAxisAngle(V(0, 0, 1), PI / 2).add(V(0.153, 0.162, 0)) : v)
    for (let j = 0; j < 9; j++)
      for (let l = 0; l < 3; l++) {
        const a = (TAU * j) / 9 + 0.181 * l,
          r = 0.05 + l * 0.009
        const end = (y) => rotate(V(r * cos(a + y), y, r * sin(a + y)))
        rods.bar(
          end(-0.102 + l * 0.006),
          end(0.102 - l * 0.004),
          0.0088,
          ['#f09654', '#ffca67', '#db7640'][l],
        )
        // Lateral contacts between neighboring triplets, below the rim.
        const h = (l - 1) * 0.063
        const at = (delta, r) => rotate(V(r * cos(a + h + delta), h, r * sin(a + h + delta)))
        links.bar(at(0.35 - 0.181 * l, 0.067), at(TAU / 9 - 0.181 * l, 0.05), 0.0038, '#d36a42')
      }
  }
  rods.material = tissue('#ffffff', { side: T.DoubleSide, rim: 0.19, shine: 15 })
  rods.update()
  links.update()
  const matrix = grid(48, 36, (u, v) => {
    const a = TAU * u,
      b = PI * v
    const r = 0.201 * sin(b) * (1 + sin(b) * (0.16 * sin(4 * a - 5 * v) + 0.11 * cos(7 * a + 9 * v)))
    return [0.06 + r * cos(a), 0.065 + 0.244 * cos(b) + 0.018 * sin(a * 3) * sin(b), r * sin(a)]
  })
  mesh(
    cage,
    matrix,
    tissue('#d36943', { texture: 20, opacity: 0.12, side: T.DoubleSide, rim: 0.48, soft: true }),
  )
  const rays = batch(g, lite ? 12 : 32, new T.CylinderGeometry(0.23, 1, 1, 6, 1, true))
  rays.material = pigment(ice, 0.42)
  const count = lite ? 12 : 32
  return {
    g,
    animate(t, k) {
      rays.count = 0
      rays.visible = k > 0.002
      if (!rays.visible) return
      for (let j = 0; j < count; j++) {
        const h = 1 - (2 * (j + 0.5)) / count,
          r = Math.sqrt(1 - h * h)
        const d = V(r * cos(2.4 * j), h, r * sin(2.4 * j))
        const length = (0.27 + 0.13 * sin(j * 32 + t * 0.57) + 0.12 * (1 - Math.abs(d.x))) * k
        rays.bar(d.clone().multiplyScalar(0.12), d.multiplyScalar(0.12 + length), 0.0038, '#9ce8d4')
      }
      rays.update()
    },
  }
}
function organelles(parent, lite) {
  const rng = seed(718)
  const organ = range(lite ? 5 : 10, (i) => {
    const a = i * 2.4 + 0.31
    const dir = V(cos(a), sin(a), 0.4 * sin(i * 2 + 0.7) - 0.15).normalize()
    const o = mitochondrion(parent, { background: true }).g
    o.rotation.set(0.4 * sin(i), -0.64 * cos(i), a + 1.7 + 0.52 * sin(i * 31))
    return { o, dir, placement: 0.77 + 0.1 * rng(), size: 0.063 + 0.02 * rng() }
  })
  // The same folded organelles travel with the two halves. Avoid a
  // mirror layout, including near the division plane.
  return (t, r, x, furrow, activity) => {
    organ.forEach(({ o, dir, placement, size }, i) => {
      const d = dir.clone().applyAxisAngle(X, activity ? 0.059 * sin(t * 0.1 + i) : 0)
      o.position.copy(d.multiplyScalar(r * placement))
      o.position.x += Math.sign(dir.x) * x
      o.scale.setScalar(size * (1 - 0.25 * furrow))
    })
  }
}

function contractileBelt(parent) {
  const ring = group(parent)
  const warp = [pigment('#ffe39a'), pigment('#ff955e'), pigment('#ff7976')]
  for (let k = 0; k < 5; k++) {
    const pts = range(193, (i) => {
      const a = (TAU * i) / 192,
        turn = (TAU * k) / 5 + 11 * a + 0.64 * sin(4 * a),
        r = 1 + 0.017 * sin(turn) + 0.004 * cos(18 * a + turn)
      return V(0.022 * cos(turn), r * cos(a), r * sin(a))
    })
    tube(ring, warp[k % 2], pts, 0.012, 230).renderOrder = 7
  }
  // Short, bent crosslinks nest in the winding filaments.
  for (let i = 0; i < 19; i++) {
    const a = (TAU * i) / 19 + 0.047 * sin(i * 24)
    const arc = range(13, (k) => {
      const t = k / 12,
        b = a + 0.085 * (t - 0.5)
      const r = 1 + 0.018 * cos(2 * PI * t) + 0.005 * sin(6 * b)
      return V(0.029 * sin(PI * (t - 0.5)), r * cos(b), r * sin(b))
    })
    const link = band(ring, warp[2], 12, 8)
    link.renderOrder = 8
    link.trace(
      arc,
      arc.map((_, k) => 0.011 + 0.012 * cos((k * PI) / 12) ** 4),
      0.009,
    )
  }
  return {
    ring,
    assemble(t, waist) {
      const amount = span(t, 641, 665, 725, 732)
      ring.visible = amount > 0
      ring.scale.set(Math.max(0.7, waist), waist, waist)
      for (const m of warp) m.opacity = amount
    },
  }
}

function cellBridge(parent) {
  const g = group(parent)
  const sleeve = grid(36, 48, (u, v) => {
    const a = u * TAU,
      x = (v - 0.5) * 2
    const r = 0.038 + 0.072 * x ** 4 + 0.013 * Math.exp(-x * x * 26) + 0.002 * sin(8 * a + 5 * v)
    return [x * 0.5, r * cos(a), r * sin(a)]
  })
  mesh(g, sleeve, tissue('#dd7274', { side: T.DoubleSide, texture: 14, opacity: 0.65 }))
  for (let k = 0; k < 5; k++) {
    const a = (TAU * k) / 5
    tube(
      g,
      k % 2 ? ice : '#ffc567',
      range(12, (j) => {
        const x = j / 11 - 0.5
        const r = 0.022 + 0.06 * x ** 2
        return V(x, r * cos(a) + 0.005 * sin(j * 0.4), r * sin(a))
      }),
      0.0036,
      20,
    )
  }
  return g
}

// Transport a frame along the highlighted sister. Body relief and the
// three pale HBB bands are fixed to the same stations through compaction.
function highlightedArm(parent, n, color) {
  const around = 24
  const geo = grid(around, n)
  const folds = new Float32Array((n + 1) * (around + 1))
  const shade = new T.Color(color),
    marker = new T.Color('#fff6bd').multiplyScalar(1.4)
  const pigment = new T.Color()
  stain(geo, (u, v) => {
    const a = TAU * u
    const k = Math.round(v * n) * (around + 1) + Math.round(around * u)
    const turn = TAU * (16 * v - u) + 1.1 * sin(35 * v) + 0.54 * cos(3 * a + 8 * v)
    const ridge = 0.5 + 0.5 * cos(turn)
    folds[k] = 0.88 + 0.14 * ridge + 0.053 * sin(5 * a + 68 * v) + 0.044 * cos(3 * a - 33 * v)
    const gap = Math.min(...[-1, 0, 1].map((i) => Math.abs(v - 0.9375 - i / 48)))
    const pale = 1 - ease(gap, 0.002, 0.008)
    return pigment
      .copy(shade)
      .multiplyScalar(0.62 + 0.45 * ridge + 0.14 * sin(121 * v + 2 * a))
      .lerp(marker, pale)
  })
  const material = tissue('#ffffff', {
    vertexColors: true,
    shine: 19,
    rim: 0.23,
    side: T.DoubleSide,
    texture: 35,
    soft: true,
  })
  const shell = mesh(parent, geo, material)
  shell.frustumCulled = false
  const axis = V(),
    right = V(),
    up = V(),
    prior = V(),
    rot = new T.Quaternion()
  const radial = range(around + 1, (i) => [cos((TAU * i) / around), sin((TAU * i) / around)])
  return (pts, widths, detail) => {
    geo.reshape((_, v, i, j) => {
      if (!i) {
        axis.subVectors(pts[Math.min(j + 1, n)], pts[Math.max(0, j - 1)]).normalize()
        if (!j) right.crossVectors(axis, Math.abs(axis.z) < 0.95 ? Z : X).normalize()
        else right.applyQuaternion(rot.setFromUnitVectors(prior, axis))
        up.crossVectors(axis, right)
        prior.copy(axis)
      }
      const r = widths[j] * (detail ? folds[j * (around + 1) + i] : 0.94)
      return pts[j]
        .clone()
        .addScaledVector(right, r * radial[i][0])
        .addScaledVector(up, r * radial[i][1])
    })
  }
}

function plate(sign, j) {
  return grid(30, 16, (u, v) => {
    const a = TAU * u,
      angle = PI * v
    const rim = Math.pow(sin(angle), 0.55)
    const r = rim * (1 + 0.06 * cos(5 * a + j) + 0.08 * sin(3 * a))
    const x = 0.0073 * cos(angle) + 0.009 * rim * rim + 0.0018 * r * sin(4 * a)
    return [sign * x, r * (0.052 - 0.006 * j) * cos(a), r * 0.044 * sin(a)]
  })
}

function chromosome(parent, hero, lite, i, sign) {
  const color = hero
    ? sign < 0
      ? '#ff9946'
      : gold
    : ['#7776cc', '#708cd3', '#a886dd', '#6494c8'][i % 4]
  const g = group(parent),
    n = hero ? (lite ? 96 : 192) : lite ? 40 : 86
  const surface = hero ? null : pigment(color)
  const strand = hero ? null : band(g, surface, n, 6)
  const sculpt = hero ? highlightedArm(g, n, color) : null
  const anchor = group(g),
    kt = group(g)
  for (let j = 0; j < (hero ? 3 : 1); j++) {
    const sheet = mesh(kt, plate(sign, j), hero ? ['#ffc163', '#fff1bb', ice][j] : surface)
    sheet.scale.setScalar(hero ? 1 : 0.82)
    sheet.position.x = sign * 0.016 * j
  }
  const flag = hero ? group(g) : null
  const pts = range(n + 1, () => V()),
    widths = range(n + 1, () => 0)
  const phase = i * 2.39996
  const coil = range(n + 1, (j) => {
    const u = j / n,
      a = u * TAU * (hero ? 6 : 3) + phase
    return V(
      0.109 * cos(a) + 0.046 * sin(3.2 * a),
      0.39 * (u - 0.5) + 0.075 * sin(a * 1.84),
      0.084 * sin(a) + 0.042 * cos(2.6 * a),
    )
  })
  return {
    g,
    kt,
    anchor,
    flag,
    animate(t, center, fold, split, copy, axis, ghost, detail, chosen) {
      if (!hero) surface.color.set(chosen ? '#78f4f2' : color)
      g.visible = copy > 0.002 && ghost > 0.003
      if (!g.visible) return
      if (!hero) surface.opacity = ghost * copy
      const h = hero ? 0.51 : 0.15 + 0.042 * (0.5 + 0.5 * sin(i * 37))
      const w = hero ? 0.05 : 0.032
      const rotation = (hero ? 0.1 : sin(phase) * 0.9) * (1 - ease(t, 432, 484))
      for (let j = 0; j <= n; j++) {
        const u = j / n,
          a = u - 0.57
        const comp = 1 - (1 - fold) ** 1.6
        const x = sign * (0.049 + Math.abs(a) * 0.23 - 0.35 * split * Math.abs(a)) * (hero ? 1 : 0.55)
        const bend =
          sin(phase + u * 5.2) * 0.026 + (hero ? 0.0055 * sin(26 * u + sign) + 0.003 * sin(54 * u) : 0)
        const c = coil[j]
        const v = pts[j]
        v.set(
          mix(c.x + sign * 0.021, x + bend, comp),
          mix(c.y, a * h * 2, comp),
          mix(c.z, 0.039 * sin(6 * u + phase), comp),
        )
        v.applyAxisAngle(Z, rotation).add(center)
        widths[j] =
          mix(hero ? 0.015 : 0.01, w, comp) *
          (hero
            ? 0.97 + 0.045 * sin(45 * u + sign) + 0.052 * cos(28 * u)
            : 0.87 + 0.13 * sin(65 * u + phase)) *
          (0.42 + 0.58 * ease(Math.abs(a), 0, 0.115)) *
          Math.sqrt(Math.max(0.0004, 1 - Math.max(0, 1 - Math.min(1 - u, u) * 21) ** 2)) *
          copy
      }
      if (hero) {
        sculpt(pts, widths, detail)
        flag.position.copy(pts[Math.round(0.9375 * n)])
      } else strand.trace(pts, widths, mix(0.008, w * 0.78, fold) * copy)
      anchor.position.copy(pts[Math.round(0.57 * n)])
      kt.position.copy(anchor.position)
      kt.position.x += sign * (hero ? 0.034 : 0.019)
      kt.scale.setScalar((hero ? 1 : 0.45) * axis)
      kt.visible = axis > 0.01 && (hero || detail)
    },
  }
}

// The first item is one chromosome 11 homolog. Each item has two independently
// animated sister paths, one kinetochore per sister and one assigned pole.
export function division(parent, lite = false) {
  const g = group(parent),
    inner = group(g)
  const covers = signs.map(() => group(g))
  const shells = signs.map((s, i) => membrane(covers[i], s, lite)),
    cyto = group(g),
    organ = organelles(cyto, lite)
  const cent = signs.map(() => centroid(inner, lite))
  const nucleus = [0, -1, 1].map((s) => nuclearEnvelope(inner, s))
  const belt = contractileBelt(inner)
  const bridge = cellBridge(inner)
  const compact = group(inner),
    others = group(inner)
  const pairs = range(46, (i) => {
    const hero = !i,
      phase = i * 2.39996
    const row = Math.floor((i - 1) / 9),
      col = (i - 1) % 9
    const plate = hero
      ? V(0, 0, 0.93)
      : V(0, (row - 2) * 0.39 + 0.038 * cos(i), (col - 4) * 0.215 - 0.153)
    const f = 1 - (2 * (i - 0.5)) / 46,
      r = Math.sqrt(1 - f * f)
    const home = hero ? V(0.03, 0.065, 0.88) : V(1.02 * r * cos(phase), 1.05 * f, 1.02 * r * sin(phase))
    home.multiplyScalar(hero ? 1 : 0.55 + (0.51 * ((i * 17) % 46)) / 46)
    return {
      home,
      plate,
      sides: signs.map((s) => chromosome(hero ? compact : others, hero, lite, i, s)),
    }
  })
  const fibers = batch(inner, 4300, cyl),
    main = batch(inner, 500, cyl)
  fibers.material = pigment('#ffffff', 0.43)
  const ties = group(inner)
  for (const y of [-0.043, 0.03]) {
    const collar = range(73, (j) => {
      const a = (TAU * j) / 72
      return V(
        (0.097 + 0.007 * sin(5 * a)) * cos(a),
        y + 0.009 * sin(2 * a),
        0.055 * sin(a) + 0.003 * cos(6 * a),
      )
    })
    const tie = band(ties, mat('#f885a7'), 72, 10)
    tie.trace(
      collar,
      collar.map((_, j) => 0.009 + 0.004 * sin((j * PI) / 18)),
      0.0065,
    )
  }
  const foci = batch(inner, lite ? 300 : 2600, chip)
  const rng = seed(2222)
  const sites = range(lite ? 240 : 2400, (i) => [
    V(rng() - 0.5, rng() - 0.5, rng() - 0.5)
      .normalize()
      .multiplyScalar(1.2 * Math.cbrt(rng())),
    rng(),
    i % 7,
  ])
  const markers = {
    cell: V(1.8, -1.21, 0),
    nucleus: V(-0.65, 0.85, 0.6),
    pole: cent[1].g.position,
    ring: V(),
    chromosome: V(),
    gene: V(),
    anchor: V(),
    track: V(),
    daughter: V(),
    sister: V(),
    tie: ties.position,
  }
  const drawFiber = (pool, a, b, radius, color, bow = 0, segments = 5) => {
    let prev = a
    for (let k = 1; k <= segments; k++) {
      const u = k / segments,
        v = a.clone().lerp(b, u)
      v.y += bow * sin(PI * u)
      pool.bar(prev, v, radius, color)
      prev = v
    }
  }
  const lesion = group(inner)
  for (const s of signs) {
    const lip = mesh(lesion, new T.TorusGeometry(0.108, 0.02, 10, 32, 2.4), '#ff443f')
    lip.rotation.z = s === 1 ? 0.35 : PI + 0.35
  }
  const stage = { g, markers, pairs, belt: belt.ring }
  stage.animate = (t, options = {}) => {
    const {
      anatomy = true,
      reveal = true,
      activity = true,
      detail = true,
      isolate = false,
      error = '',
      ambient = t,
      fade = 1,
      depart = 0,
    } = options
    const growth = ease(t, 44, 130),
      mitosis = ease(t, 332, 406)
    const separate = ease(t, 611, 664),
      furrow = ease(t, 641, 733),
      release = ease(t, 736, 764)
    const radius = mix(2.09 + growth * 0.23, 1.73, furrow)
    // Lengthen the waist before separation. Its two free edges follow
    // the ends of the short bridge until each membrane closes.
    const q = PI * (0.5 + 0.5 * furrow) - 0.045 * span(t, 704, 729, 741, 743)
    const stretch = 0.23 * ease(t, 702, 734) + release * 0.34
    const neckLength = stretch * (1 - 0.68 * ease(t, 729, 735) - 0.32 * ease(t, 742, 750))
    const center = -radius * cos(q) + stretch
    const fold = mitosis * (1 - ease(t, 676, 739))
    const assembly = span(t, 397, 427, 651, 683)
    const align = ease(t, 417, 485),
      regroup = ease(t, 649, 706)
    const alpha = options.opacity ?? 20
    const stain = options.context ?? 1
    const heroOnly = isolate ? 0 : stain
    const hide = fade < 0.02
    g.visible = !hide
    if (hide) return
    const daughterX = mix(1.05 * separate, center, regroup)
    const daughterOffset = (s) => (s === -1 ? V(-depart * 4.8, 0, -depart * 4) : V(depart * 0.27, 0, 0))
    const poleX = 1.68 + 0.4 * separate + 0.63 * furrow
    shells.forEach((s, i) =>
      s(radius, q, center, neckLength, release, (anatomy ? (reveal ? 0.91 : 1.8) : 0.1) * fade),
    )
    // Move the membrane halves with their contents after abscission.
    for (let i = 0; i < 2; i++) covers[i].position.copy(daughterOffset(signs[i]))
    cyto.visible = anatomy && fade > 0.32 && depart < 0.18
    if (cyto.visible) organ(ambient, radius, center, furrow, activity)
    inner.visible = fade > 0.48
    if (!inner.visible) return
    nucleus.forEach((m, i) => {
      const s = i === 1 ? -1 : 1
      const a = i ? ease(t, 658, 695) : 1 - ease(t, 391, 419)
      m.visible = a > 0.01 && anatomy
      m.material.opacity = a * (reveal ? 0.82 : 1.54)
      m.position.copy(i ? V(s * daughterX, 0, 0).add(daughterOffset(s)) : V())
      m.scale.setScalar(i ? 1.085 : 1.22 + 0.13 * growth)
    })
    const poleCopies = ease(t, 185, 310)
    cent.forEach(({ g: o, animate }, i) => {
      const s = signs[i],
        move = ease(t, 337, 418)
      o.position.set(mix(i ? 1.53 : 1.34, s * poleX, move), mix(i ? 0.31 : 0.71, 0.05 * s, move), 0.05)
      if (!i) {
        const a = PI * move
        o.position.set(
          1.58 * cos(a) - 0.22 * (1 - move) - 0.5 * separate - 0.63 * furrow,
          0.71 * (1 - move) + 1.14 * sin(a),
          0.16,
        )
      }
      o.position.add(daughterOffset(s))
      o.scale.setScalar((i ? 1 : poleCopies) * (0.82 + 0.18 * assembly))
      o.rotation.z = 0.31 * s + 0.08 * sin(0.043 * ambient)
      o.visible = (i || poleCopies > 0.001) && !isolate
      if (o.visible) animate(ambient, assembly * (1 - 0.86 * span(t, 527, 544, 551, 564)))
    })
    fibers.count = main.count = 0
    const wrong = error === 'unequal',
      lost = error === 'unattached'
    const ordered = ease(t, 441, 482)
    for (const [i, pair] of pairs.entries()) {
      const { home, plate, sides } = pair
      const chosen = i === options.study
      const active = chosen ? 1 : options.study != null ? 0 : i ? heroOnly : 1
      for (const [j, strand] of sides.entries()) {
        const s = signs[j],
          pole = wrong && !i ? 1 : s
        const place = home.clone().lerp(plate, align * (1 - ease(t, 668, 734)))
        place.x += sin(i * 4.13 + t * 0.09) * 0.27 * span(t, 385, 421, 432, 483)
        place.multiplyScalar(1 - 0.4 * regroup)
        if (wrong && !i) place.y += s * 0.45 * separate
        place.x += daughterX * pole
        place.add(daughterOffset(pole))
        const copy = j ? ease(t, 193 + (i % 11) * 6, 236 + (i % 11) * 6) : 1
        strand.animate(
          t,
          place,
          fold,
          separate,
          copy,
          assembly,
          i ? active * (0.64 + alpha * 0.006) : 1,
          detail && !lite,
          chosen,
        )
        if (!active || assembly <= 0) continue
        const start = cent[(pole + 1) / 2].g.position
        const end = strand.kt.position.clone()
        end.x += s * (i ? 0.012 : 0.037)
        const capture =
          lost && !i && j ? 0.48 + 0.062 * sin(ambient * 1.2) : ease(t, 407 + (i % 13), 434 + (i % 17))
        const tip = start.clone().lerp(end, capture * assembly)
        if (!i && j) markers.track.copy(start).lerp(tip, 0.5)
        if (i) {
          drawFiber(fibers, start, tip, 0.0045, '#53ced4', 0.062 * sin(7 * i), 5)
        } else {
          for (let k = -2; k <= 2; k++) {
            const bend = k * 0.028 + 0.035
            drawFiber(
              main,
              start.clone().add(V(0, k * 0.009, 0)),
              tip.clone().add(V(0, k * 0.012, 0)),
              0.0073,
              ice,
              bend,
              16,
            )
          }
        }
      }
    }
    if (assembly > 0 && heroOnly && options.study == null) {
      for (let j = 0; j < 16; j++) {
        const a = (j * TAU) / 16,
          y = 1.31 * cos(a),
          z = 0.93 * sin(a) - 0.12
        for (const s of signs) {
          const start = cent[(s + 1) / 2].g.position
          const end = V(-s * 0.61, y, z)
          const reach = assembly * (0.63 + 0.37 * ordered + 0.07 * (1 - ordered) * sin(j * 7 + t * 1.7))
          drawFiber(fibers, start, start.clone().lerp(end, reach), 0.006, '#45a8bb', 0.2 * y, 8)
        }
      }
    }
    main.update()
    fibers.update()
    fibers.material.opacity = (0.2 + 0.32 * heroOnly) * heroOnly
    const hero = pairs[0].sides
    markers.study = pairs[options.study ?? 0].sides[0].anchor.position
    markers.chromosome.copy(hero[0].anchor.position)
    if (hero[1].g.visible) markers.chromosome.lerp(hero[1].anchor.position, 0.5)
    markers.anchor.copy(hero[1].kt.position)
    markers.sister.copy(hero[1].anchor.position)
    markers.gene.copy(hero[0].flag.position)
    lesion.visible = error === 'damage'
    if (lesion.visible) {
      lesion.position.copy(markers.gene)
      lesion.rotation.z = 0.23 * ambient
      lesion.scale.setScalar(1.08 + 0.12 * sin(ambient * 1.94))
    }
    ties.position.copy(markers.chromosome)
    const hold = span(t, 351, 371, 606, 612)
    ties.visible = hold > 0 && (options.study == null || options.study === 0)
    ties.scale.setScalar(hold)
    const waist = radius * sin(q)
    belt.assemble(t, waist)
    bridge.visible = t > 728 && t < 743
    bridge.scale.x = 0.073 + 2 * (stretch - neckLength)
    bridge.scale.y = bridge.scale.z = span(t, 728, 731, 741, 743)
    markers.ring.set(0, waist * 0.89, waist * 0.45)
    markers.daughter.set(center + depart * 0.27, 0, 0)
    const wave = span(t, 186, 205, 289, 307)
    foci.visible = wave > 0 && activity && !isolate
    if (foci.visible) {
      foci.count = 0
      for (const [v, u, j] of sites) {
        const w = wave * (0.22 + 0.78 * (0.5 + 0.5 * sin(17 * u + t * 0.27)) ** 3)
        foci.put(v, j ? '#61ffe4' : '#ffea98', w * 0.021, w * 0.012, w * 0.017)
      }
      foci.update()
    }
    Object.assign(stage, { radius, center, furrow, separate, assembly })
  }
  return stage
}
export function bloodDivision(parent) {
  const rig = division(parent, true)
  return {
    g: rig.g,
    animate(t) {
      const clock =
        t < 57
          ? mix(41, 180, ease(t, 50, 57))
          : t < 63
            ? mix(180, 560, (t - 57) / 6)
            : t < 76
              ? mix(560, 745, (t - 63) / 13)
              : mix(745, 780, ease(t, 76, 84))
      rig.animate(clock, { fade: 1 - ease(t, 90, 98), depart: ease(t, 76, 91), detail: false })
    },
  }
}
