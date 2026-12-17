// Dimensions are local art coordinates. Both films use the same polarity and poses.
import * as T from 'three'
import { V, group, ease, span, mix, seed, TAU } from './geometry.js'
import { mat, mesh, batch, tor, tube, cyl } from './shapes.js'
import { band, chip, lobe, tile } from './forms.js'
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

// A shell remains visible at grazing incidence. The near side is selectively
// thinned in the guided section, while the rear membrane keeps its relief.
function film(color) {
  const m = pigment(color)
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    float facing=abs(dot(normal,normalize(vViewPosition)));
    float edge=pow(1.-facing,2.2);
    float wave=sin(17.*vViewPosition.x+4.*sin(9.*vViewPosition.y));
    diffuseColor.a*=.052+.78*edge+.037*wave*wave;
    outgoingLight+=edge*diffuseColor.rgb*.9;
    #include <opaque_fragment>`,
    )
  }
  return m
}
function membrane(parent, sign, lite) {
  const cols = lite ? 48 : 96,
    rows = lite ? 32 : 56
  const geo = new T.BufferGeometry(),
    faces = []
  const p = new T.Float32BufferAttribute(new Float32Array((rows + 1) * cols * 3), 3)
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const a = i * cols + j,
        b = i * cols + ((j + 1) % cols)
      faces.push(a, b, a + cols, b, b + cols, a + cols)
    }
  geo.setIndex(faces)
  geo.setAttribute('position', p)
  const m = mesh(parent, geo, film('#fd715e'))
  m.frustumCulled = false
  m.renderOrder = 6
  let last = ''
  return (radius, q, x, glow, alpha) => {
    const key = [radius, q, x].join()
    m.material.opacity = alpha
    m.material.emissive.setHex(0xff7137).multiplyScalar(sign === 1 ? glow : 0)
    if (last === key) return
    last = key
    for (let i = 0; i <= rows; i++) {
      const u = i / rows,
        a = q * u
      for (let j = 0; j < cols; j++) {
        const b = (TAU * j) / cols,
          wrinkle = 0.009 * sin(5 * b + 2 * a) * sin(3 * a) + 0.006 * cos(3 * b - 4 * a)
        const r = radius * sin(a) * (1 + wrinkle * sin(a) * (1 - u))
        p.setXYZ(i * cols + j, sign * (x + radius * cos(a)), r * cos(b), r * sin(b))
      }
    }
    p.needsUpdate = true
    geo.computeVertexNormals()
  }
}
function centroid(parent, lite) {
  const g = group(parent),
    rods = batch(g, 54, cyl)
  for (let k = 0; k < 2; k++) {
    const rotate = (v) => (k ? v.applyAxisAngle(V(0, 0, 1), PI / 2).add(V(0.11, 0.14, 0)) : v)
    for (let j = 0; j < 9; j++)
      for (let l = 0; l < 3; l++) {
        const a = (TAU * j) / 9 + 0.109 * l,
          r = 0.052 + l * 0.009
        const end = (y) => rotate(V(r * cos(a + y), y, r * sin(a + y)))
        rods.bar(end(-0.098), end(0.098), 0.009, ['#f6b965', '#ffdd97', '#f09462'][l])
      }
  }
  rods.update()
  const halo = mesh(g, lobe, pigment('#f6a269', 0.16))
  halo.scale.set(0.185, 0.211, 0.171)
  const rays = batch(g, lite ? 12 : 32, cyl)
  const count = lite ? 12 : 32
  return {
    g,
    animate(t, k) {
      rays.count = 0
      for (let j = 0; j < count; j++) {
        const h = 1 - (2 * (j + 0.5)) / count,
          r = Math.sqrt(1 - h * h)
        const d = V(r * cos(2.4 * j), h, r * sin(2.4 * j))
        const length = (0.27 + 0.13 * sin(j * 32 + t * 0.57) + 0.12 * (1 - Math.abs(d.x))) * k
        rays.bar(d.clone().multiplyScalar(0.065), d.multiplyScalar(0.08 + length), 0.0048, ice)
      }
      rays.update()
    },
  }
}
function organelles(parent, lite) {
  const g = group(parent)
  const rng = seed(718)
  const organ = range(lite ? 8 : 16, (i) => {
    const angle = i * 2.4,
      dir = V(cos(angle), sin(angle), 0.42 * sin(i * 2)).normalize()
    const o = group(g)
    o.rotation.set(0.32 * sin(i), -0.54 * cos(i), angle + PI / 2)
    const path = range(17, (j) => V((j - 8) * 0.032, 0.045 * cos(j * 0.37), 0.02 * sin(j * 0.38)))
    const outer = tube(o, pigment(i % 3 ? '#ff8371' : '#eab175', 0.43), path, 0.084, 20)
    outer.renderOrder = 2
    const folds = range(39, (j) => {
      let p = path[Math.round(2 + (j * 12) / 38)]
      return V((j - 19) * 0.01, p.y + 0.05 * sin(j * 1.31), p.z + 0.028 * cos(j * 1.31))
    })
    tube(o, '#ffe0a0', folds, 0.012, 56)
    return { o, dir }
  })
  const dots = batch(g, lite ? 90 : 320)
  const particles = range(lite ? 90 : 320, () => {
    const d = V(rng() - 0.5, rng() - 0.5, rng() - 0.5).normalize()
    return [d, 0.7 + rng() * 0.26, 0.006 + rng() * 0.012]
  })
  return (t, r, x, furrow, activity) => {
    const pos = (d, k) => V(Math.sign(d.x) * (x + Math.abs(d.x) * r * k), d.y * r * k, d.z * r * k)
    organ.forEach(({ o, dir }, i) => {
      const d = dir.clone().applyAxisAngle(X, activity ? 0.055 * sin(t * 0.1 + i) : 0)
      o.position.copy(pos(d, 0.841))
      o.scale.setScalar((0.7 + 0.12 * sin(i * 7)) * (1 - furrow * 0.23))
    })
    dots.count = 0
    if (activity)
      particles.forEach(([d, k, b], i) =>
        dots.put(pos(d, k + 0.013 * sin(i + t * 0.3)), i % 2 ? '#ffc788' : '#c88ca7', b),
      )
    dots.update()
  }
}
function contractileBelt(parent) {
  const ring = group(parent)
  const colors = [pigment('#ffca78'), pigment('#ff9963')]
  for (let k = 0; k < 4; k++) {
    const pts = range(129, (i) => {
      const a = (TAU * i) / 128,
        phase = (TAU * k) / 4 + 16 * a,
        r = 1 + 0.017 * sin(phase)
      return V(0.03 * cos(phase), cos(a) * r, sin(a) * r)
    })
    tube(ring, colors[k % 2], pts, 0.012, 188)
  }
  const motors = batch(ring, 32, tile)
  motors.material = pigment('#ffffff')
  for (let i = 0; i < 32; i++) {
    const a = (TAU * i) / 32
    motors.put(
      V(0, cos(a), sin(a)),
      '#f67c76',
      0.067,
      0.032,
      0.082,
      new T.Quaternion().setFromAxisAngle(X, a),
    )
  }
  motors.update()
  return {
    ring,
    assemble(t, waist) {
      const amount = span(t, 641, 665, 725, 732)
      ring.visible = amount > 0
      ring.scale.setScalar(waist * 1.01)
      ring.rotation.x = t * 0.044
      for (const m of colors) m.opacity = amount
      motors.material.opacity = ease(amount, 0.18, 1)
    },
  }
}
function chromosome(parent, hero, lite, i, sign) {
  const color = hero
    ? sign < 0
      ? '#ff9946'
      : gold
    : ['#7776cc', '#708cd3', '#a886dd', '#6494c8'][i % 4]
  const g = group(parent),
    n = hero && !lite ? 144 : lite ? 18 : 42
  const surface = hero ? mat(color) : pigment(color)
  const strand = band(g, surface, n, hero ? 12 : 6)
  const fiber = hero ? band(g, mat('#ffe5a4'), n, 6) : null
  const anchor = group(g),
    kt = group(g)
  const layers = hero ? 3 : 1
  for (let j = 0; j < layers; j++) {
    const plate = mesh(kt, tile, j === 0 ? '#ffce7a' : j === 1 ? '#fff1bb' : ice)
    plate.scale.set(0.014, 0.083 - 0.012 * j, 0.077)
    plate.position.x = sign * 0.016 * j
  }
  const flag = hero ? group(g) : null
  if (flag) {
    for (let j = -1; j <= 1; j++) {
      const pin = tor(flag, '#fff4ae', 0.066, 0.008, 0, j * 0.018, 0)
      pin.rotation.x = PI / 2
    }
  }
  const pts = range(n + 1, () => V()),
    widths = range(n + 1, () => 0)
  const spiral = hero ? range(n + 1, () => V()) : null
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
        const x =
          sign * (0.049 + Math.abs(a) * 0.23 - 0.35 * split * Math.abs(a)) * (hero ? 1 : 0.55)
        const bend = sin(phase + u * 5.2) * 0.026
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
          (0.84 + 0.16 * sin(65 * u + phase)) *
          (0.42 + 0.58 * ease(Math.abs(a), 0, 0.115)) *
          (0.36 + 0.64 * Math.min(1, Math.min(1 - u, u) * 24)) *
          copy
        if (hero) {
          const turn = TAU * 19 * u + 0.24 * sin(37 * u)
          spiral[j]
            .copy(v)
            .add(V(cos(turn), 0.1 * sin(turn), sin(turn)).multiplyScalar(widths[j] * 1.1))
        }
      }
      strand.trace(pts, widths, mix(hero ? 0.012 : 0.008, w * 0.78, fold) * copy)
      if (hero) {
        fiber.visible = detail
        if (detail) fiber.trace(spiral, 0.006 * copy, 0.005 * copy)
        flag.position.copy(pts[Math.round(0.946 * n)])
        flag.scale.setScalar(0.53 + 0.47 * fold)
      }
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
  const nucleus = [0, -1, 1].map(() =>
    mesh(inner, new T.SphereGeometry(1, 56, 42), film('#9984fc')),
  )
  const belt = contractileBelt(inner)
  const bridge = mesh(inner, new T.CylinderGeometry(0.052, 0.052, 1, 20), '#d58a92')
  bridge.rotation.z = PI / 2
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
    const home = hero
      ? V(0.03, 0.065, 0.88)
      : V(1.02 * r * cos(phase), 1.05 * f, 1.02 * r * sin(phase))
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
    const hoop = tor(ties, '#f384a5', 0.103, 0.008, 0, y, 0)
    hoop.rotation.x = PI / 2
    hoop.scale.y = 0.67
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
    const q = PI * (0.5 + 0.5 * furrow)
    const center = -radius * cos(q) + release * 0.57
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
    const daughterOffset = (s) =>
      s === -1 ? V(-depart * 4.8, 0, -depart * 4) : V(depart * 0.27, 0, 0)
    const poleX = 1.68 + 0.4 * separate + 0.63 * furrow
    shells.forEach((s, i) =>
      s(radius, q, center, release, (anatomy ? (reveal ? 0.91 : 1.8) : 0.1) * fade),
    )
    // Move the membrane halves with their contents after abscission.
    for (let i = 0; i < 2; i++) covers[i].position.copy(daughterOffset(signs[i]))
    cyto.visible = anatomy && fade > 0.32 && depart < 0.18
    if (cyto.visible) organ(ambient, radius, -radius * cos(q) + release * 0.57, furrow, activity)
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
      o.position.set(
        mix(i ? 1.53 : 1.34, s * poleX, move),
        mix(i ? 0.31 : 0.71, 0.05 * s, move),
        0.05,
      )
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
          lost && !i && j
            ? 0.48 + 0.062 * sin(ambient * 1.2)
            : ease(t, 407 + (i % 13), 434 + (i % 17))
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
          const reach =
            assembly * (0.63 + 0.37 * ordered + 0.07 * (1 - ordered) * sin(j * 7 + t * 1.7))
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
    bridge.scale.y = 0.14 + release * 1.14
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
