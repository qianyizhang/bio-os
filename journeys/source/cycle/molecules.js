import * as T from 'three'
import { V, group, ease, span, mix, TAU } from '../shared/geometry.js'
import { mesh, mat, tube, batch } from '../shared/shapes.js'
import { staticBand, band, basePlate, blade } from '../shared/forms.js'
import { grid, tissue } from '../metabolism/art.js'
import { surfaceGeometry } from '../shared/density.js'
import motorData from '../assets/prepared/motor.json'
import enzyme from '../assets/prepared/fork.json'
import core from '../assets/prepared/nucleosome.json'
const { sin, cos, PI } = Math,
  seq = (n, f) => Array.from({ length: n }, (_, i) => f(i))
const base = basePlate()
const mint = '#68ebc5',
  blue = '#65bafb',
  pink = '#ff799b'
export function nucleosome(parent) {
  const g = group(parent)
  const histones = group(g)
  const convert = (p) => V(...p).multiplyScalar(0.048)
  for (const [id, pts] of Object.entries(core)) {
    if (id === 'I' || id === 'J') continue
    const k = id.charCodeAt(0) - 65
    staticBand(
      histones,
      mat(['#c091ef', '#8666cb', '#e7899b', '#ffb17f'][k % 4]),
      pts.map(convert),
      0.139,
      0.085,
      pts.length * 2,
      0.045,
    )
  }
  const bars = batch(g, 292, base)
  for (const id of ['I', 'J']) tube(g, id === 'I' ? blue : '#8ed8ff', core[id].map(convert), 0.087, 410)
  for (let i = 0; i < 146; i++) {
    const a = convert(core.I[i]),
      b = convert(core.J[145 - i]),
      m = a.clone().lerp(b, 0.5)
    blade(bars, a, m, 0.085, 0.087, '#bde0fc')
    blade(bars, b, m, 0.085, 0.087, '#579bd5')
  }
  bars.update()
  return { g, histones, markers: { histone: V(0.42, 0.61, 0.4), nucleosome: V(), dna: convert(core.I[45]) } }
}
// Individual, sectioned structural examples arranged on a schematic fork.
// The DNA path is enlarged. Open the inner surface around the strand so
// the viewer can follow a moving primer under the polymerase and clamp.
function enzymeCutaway(parent, packed, color, scale, clearance) {
  const shell = surfaceGeometry(packed).clone()
  const { position: p } = shell.attributes
  const tint = new T.BufferAttribute(new Float32Array(p.count * 3), 3)
  const tone = new T.Color(color)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * scale,
      y = p.getY(i) * scale,
      z = p.getZ(i) * scale
    const r = Math.hypot(y, z)
    const k = 1 + (clearance * Math.exp(-r / (clearance + 0.02))) / Math.max(0.01, r)
    p.setXYZ(i, x, k * y, k * z)
    const stain = (0.6 + 0.49 * ease(r, 0, 0.45)) * (0.94 + 0.08 * sin(12 * y - 9 * z) * cos(16 * x))
    tint.setXYZ(i, tone.r * stain, tone.g * stain, tone.b * stain)
  }
  shell.setAttribute('color', tint)
  shell.computeVertexNormals()
  return mesh(
    parent,
    shell,
    tissue('#ffffff', { vertexColors: true, rim: 0.33, shine: 21, texture: 8 }),
  )
}
// Local display units. Twelve base positions represent a much longer
// fragment. Its primer, bases and eventual join all move with the template.
const spacing = 0.133
const pitch = 12 * spacing
const primerLength = 3 * spacing
const origin = -1.6
export function fragmentAt(t) {
  const cycles = (t - 236) / 10
  const phase = cycles - Math.floor(cycles)
  const scroll = cycles * pitch
  const start = origin - phase * pitch
  const join = start - pitch
  const primed = primerLength * ease(phase, 0, 0.1)
  const oldPrimer = primerLength * (1 - ease(phase, 0.38, 0.56))
  const nick = 0.135 * (1 - ease(phase, 0.79, 0.89))
  const front = mix(start - primed, join + nick, ease(phase, 0.12, 0.6))
  // Use the same intervals for the backbone and the paired bases. Replacing
  // the previous primer leaves the underlying template unbroken.
  const sections = [
    { left: -6.864, right: join - oldPrimer, color: mint },
    { left: join - oldPrimer, right: join, color: pink },
    { left: front, right: start - primed, color: mint },
    { left: start - primed, right: start, color: pink },
  ]
  return { phase, scroll, start, join, front, sections }
}
export function replication(parent) {
  const g = group(parent)
  const helicase = group(g, -0.28, 0.4, 0),
    machines = group(g)
  helicase.rotation.z = -0.63
  enzyme.ring.forEach((unit, i) =>
    enzymeCutaway(
      helicase,
      unit,
      ['#e26937', '#ffad52', '#eb7745', '#ffb95c', '#fb8f42', '#cf6945'][i],
      0.0096,
      0.08,
    ),
  )
  const polymerases = [enzyme.leading, enzyme.lagging].map((data, i) => {
    const o = group(machines)
    if (i) o.rotation.z = PI
    enzymeCutaway(o, data.core, i ? '#ad81ef' : '#b499ff', 0.013, 0.27)
    enzymeCutaway(o, data.clamp, '#54c7c5', 0.013, 0.27)
    return o
  })
  const rails = seq(3, (j) => band(g, mat(j < 2 ? blue : mint), 264, 8))
  const resolution = [96, 12, 40, 12]
  const fragments = [mint, pink, mint, pink].map((c, i) => band(g, mat(c), resolution[i], 10))
  const bases = batch(g, 404, base)
  const ligase = group(g)
  enzymeCutaway(ligase, enzyme.ligase, '#ff9654', 0.011, 0.24)
  ligase.rotation.z = PI
  const marks = {
    helicase: helicase.position,
    leading: polymerases[0].position,
    lagging: V(),
    primer: V(),
    ligase: ligase.position,
    fork: V(0.45, 0, 0),
    template: V(2.22, 0, 0.3),
  }
  // A co-moving frame. Parent duplex arrives from the right. Templates
  // diverge at the junction and each retains its own newly paired strand.
  const path = (x, sign, newStrand, scroll) => {
    const fork = sign > 0 ? ease(-x, -0.53, 1.63) : ease(-x, -0.9, 0.73)
    const turn = ((x + scroll) * TAU) / 1.33
    const r = 0.34 * (1 - 0.84 * span(x, -1.97, -1.06, 0.37, 1.1))
    const y = 1.22 * fork
    const phase = turn + (newStrand ? PI : 0)
    return V(x, sign * (y + r * cos(phase)), sign * r * sin(phase))
  }
  function animate(t, detail) {
    const { phase, scroll, start, join, front, sections } = fragmentAt(t)
    helicase.rotation.order = 'ZXY'
    helicase.rotation.x = 0.13 * sin(t * 0.5)
    // After extension the polymerase lifts off and returns to the fork.
    const transit = ease(phase, 0.6, 0.96)
    polymerases[0].position.set(-1.7, 1.22, 0)
    polymerases[1].position.set(
      mix(front, origin, transit),
      -1.22 - 0.85 * sin(PI * transit),
      -0.48 * sin(PI * transit),
    )
    polymerases.forEach((p, i) => {
      p.rotation.order = 'ZXY'
      p.rotation.x = -0.14 + 0.09 * sin(t * 0.68 + i)
    })
    for (const [i, { left, right }] of sections.entries()) {
      const segment = fragments[i]
      segment.visible = right - left > 0.0001
      if (!segment.visible) continue
      const n = resolution[i]
      const points = seq(n + 1, (j) => path(mix(left, right, j / n), -1, true, scroll))
      const r = i % 2 ? 0.081 : 0.062
      segment.trace(points, r, i % 2 ? 0.061 : 0.043)
    }
    marks.lagging.copy(path(join - 0.68, -1, true, scroll))
    const primer = phase < 0.065 ? sections[1] : sections[3]
    marks.primer.copy(path((primer.left + primer.right) / 2, -1, true, scroll))
    // Ligase cradles the nick, then lifts off before returning upstream.
    const recycle = ease(phase, 0.91, 1)
    const contact = span(phase, 0.69, 0.78, 0.89, 0.99)
    const seat = V(join + 0.065, -1.22, 0)
    const waiting = V(join - 0.44 + pitch * recycle, -2.3, 0.34)
    ligase.position.copy(waiting).lerp(seat, contact)
    ligase.scale.setScalar(0.59 + 0.38 * contact)
    bases.count = 0
    for (const [i, rail] of rails.entries()) {
      const end = i === 2 ? -1.62 : 6.864
      rail.trace(
        seq(265, (j) => path(mix(-6.864, end, j / 264), i === 1 ? -1 : 1, i === 2, scroll)),
        0.062,
        0.043,
      )
    }
    for (let k = -49; k <= 61; k++) {
      const x = start + (k + 0.5) * spacing
      if (Math.abs(x) > 6.864) continue
      for (const sign of [-1, 1]) {
        const a = path(x, sign, false, scroll)
        const b = x >= 0 ? path(x, -sign, false, scroll) : path(x, sign, true, scroll)
        const mid = a.clone().lerp(b, 0.5)
        blade(bases, a, mid, 0.074, 0.07, '#b4dcff')
        const product =
          sign === 1
            ? x <= -1.62
              ? mint
              : null
            : sections.find((r) => x >= r.left && x <= r.right)?.color
        if (product) blade(bases, b, mid, 0.074, 0.07, product)
      }
    }
    bases.update()
    ligase.visible = detail
  }
  return { g, markers: marks, animate }
}

// Only a single tubulin pair and one motor domain come from 6TA4. Wrap a
// continuous wall around an open lumen. The helical offsets, cut ends,
// illuminated rows, stalk and walk belong to the teaching model.
function trackWall() {
  const { wall } = motorData
  const rows = 13,
    pairs = 22,
    angular = rows * wall.length,
    along = pairs * wall[0].length
  const lip = 8,
    inside = pairs * 3,
    end = along + lip + inside + lip
  const teal = new T.Color('#217b93'),
    jade = new T.Color('#4fcac8')
  const color = new T.Color()
  const tint = new T.BufferAttribute(new Float32Array((angular + 1) * (end + 1) * 3), 3)
  const geo = grid(angular, end, (u, v, i, j) => {
    const a = TAU * u,
      row = i % wall.length
    const cap =
      j <= along ? 0 : j < along + lip ? (j - along) / lip : j <= end - lip ? 1 : (end - j) / lip
    const t = j <= along ? j / along : j < along + lip ? 1 : Math.max(0, 1 - (j - along - lip) / inside)
    const phase = pairs * t - u
    const k = Math.round((phase + 1) * wall[0].length) % wall[0].length
    const h = wall[row][k] / 100
    const seam = (0.5 - 0.5 * cos(rows * a)) ** 3
    const wave = 0.006 * sin(3 * a + 3 * t) + 0.004 * cos(6 * a - 5 * t)
    // Reserve most of the protein relief for the row under the motor.
    const face = 0.2 + 0.8 * Math.pow((1 + cos(a)) / 2, 8)
    const roughness = 0.01 * face * h - 0.013 * seam + 0.002 * cos(TAU * 3 * phase + 5 * a)
    const r = 0.374 + 0.08 * cos(PI * cap) + roughness * (1 - cap) + wave
    const x =
      -0.06 +
      6.82 * (t - 0.5) +
      0.012 * sin(3 * a) +
      (0.019 * cos(5 * a) + 0.015 * sin(8 * a)) * Math.abs(2 * t - 1) ** 20 +
      Math.sign(2 * t - 1) * 0.06 * sin(PI * cap)
    const pair =
      0.44 + 0.11 * sin(4 * a + 6 * t) + 0.38 * face * sin(TAU * phase + 0.54 * cos(rows * a))
    color
      .copy(teal)
      .lerp(jade, pair)
      .multiplyScalar(
        (1 - 0.27 * seam + 0.08 * face * h) *
          (0.8 + 0.19 * sin(6 * a - 7 * t) + 0.14 * cos(2 * a + 10 * t) + 0.32 * face) *
          (1 - 0.7 * cap),
      )
    tint.setXYZ(i + (angular + 1) * j, color.r, color.g, color.b)
    return [x, -r * cos(a), -r * sin(a)]
  })
  return geo.setAttribute('color', tint)
}

export function sliding(parent) {
  const g = group(parent)
  const wall = trackWall()
  const finish = tissue('#ffffff', { vertexColors: true, shine: 25, rim: 0.23, texture: 21 })
  const rails = [-1, 1].map((s) => {
    const track = mesh(g, wall, finish)
    track.position.y = s * 0.89
    if (s < 0) track.rotation.z = PI
    return track
  })
  // The antiparallel ends are linked by a short twisted stalk. The two
  // necks at each end start on opposite sides of the same cross section.
  for (const j of [-1, 1])
    tube(
      g,
      j > 0 ? '#ffdc8a' : '#ff9167',
      seq(49, (k) => {
        const a = (TAU * 2 * k) / 48
        return V(j * 0.017 * cos(a), 0.31 * (k / 48 - 0.5), j * 0.017 * sin(a))
      }),
      0.016,
      60,
    )
  const heads = []
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) {
      const foot = mesh(
        g,
        surfaceGeometry(motorData.head),
        tissue(j > 0 ? '#ffb84a' : '#fa6645', { glow: 0.14, rim: 0.44, shine: 32 }),
      )
      foot.scale.setScalar(0.00415)
      foot.rotation.z = s > 0 ? 0 : PI
      const neck = band(g, mat('#ffd498'), 8, 6)
      heads.push({ s, j, foot, neck })
    }
  }
  const marks = { motor: V(), tubulin: V(1.42, 0.89, 0.4), rail: V(-1.35, -0.89, 0.4) }
  return {
    g,
    markers: marks,
    rails,
    heads,
    animate(t) {
      // Drive both contacts and recovery from the distance traveled by
      // the rail. During stance the foot's x in the rail frame is constant.
      const stride = 0.31
      const distance = 1.5 * ease(t, 490, 545)
      rails.forEach((m, i) => (m.position.x = (i ? 1 : -1) * (0.8 - distance)))
      marks.tubulin.x = rails[1].position.x + 1.42
      marks.rail.x = rails[0].position.x - 1.35
      for (const { s, j, foot, neck } of heads) {
        const phase = (distance / stride + (j > 0 ? 1 : 0)) % 2
        const lift = sin(PI * ease(phase, 1, 2))
        const step = 0.5 - phase + 2 * ease(phase, 1, 2)
        foot.position.set(s * stride * step, s * (0.338 - 0.125 * lift), j * (0.014 + 0.145 * lift))
        foot.rotation.x = j * s * lift * 0.63
        neck.trace(
          seq(9, (k) =>
            V(0.017 * j, s * 0.15, 0)
              .lerp(foot.position, k / 8)
              .add(V(-s * j * 0.018, -s * 0.022, j * 0.036).multiplyScalar(sin((PI * k) / 8))),
          ),
          0.035,
          0.025,
        )
      }
    },
  }
}
