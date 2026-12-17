import * as T from 'three'
import { V, group, ease, span, TAU } from '../shared/geometry.js'
import { mesh, mat, tor, tube, batch } from '../shared/shapes.js'
import { staticBand, band, lobe, chip, tile, blade } from '../shared/forms.js'
import core from '../assets/nucleosome.json'
const { sin, cos, PI } = Math,
  seq = (n, f) => Array.from({ length: n }, (_, i) => f(i))
const mint = '#68ebc5',
  blue = '#65bafb',
  amber = '#ffc06c',
  lilac = '#bba1ff'
export function nucleosome(parent) {
  const g = group(parent)
  const convert = (p) => V(...p).multiplyScalar(0.048)
  for (const [id, pts] of Object.entries(core)) {
    if (id === 'I' || id === 'J') continue
    const k = id.charCodeAt(0) - 65
    staticBand(
      g,
      mat(['#c091ef', '#8666cb', '#e7899b', '#ffb17f'][k % 4]),
      pts.map(convert),
      0.139,
      0.085,
      pts.length * 2,
      0.045,
    )
  }
  const bars = batch(g, 292, tile)
  for (const id of ['I', 'J'])
    tube(g, id === 'I' ? blue : '#8ed8ff', core[id].map(convert), 0.087, 410)
  for (let i = 0; i < 146; i++) {
    const a = convert(core.I[i]),
      b = convert(core.J[145 - i]),
      m = a.clone().lerp(b, 0.5)
    blade(bars, a, m, 0.085, 0.087, '#bde0fc')
    blade(bars, b, m, 0.085, 0.087, '#579bd5')
  }
  bars.update()
  return { g, markers: { histone: V(0.42, 0.61, 0.4), nucleosome: V(), dna: convert(core.I[45]) } }
}
// A lobed molecular envelope with a raised peptide trace. The fork enzymes
// are role diagrams, separate from the deposited nucleosome geometry.
function domain(p, c, x, y, z, s, turn) {
  const o = group(p, x, y, z)
  o.rotation.set(turn, 0.28, turn * 0.45)
  const m = mesh(o, lobe, c)
  m.scale.set(0.81, 1, 0.72)
  const pts = seq(48, (j) => {
    const u = j / 47,
      a = 10 * u + turn,
      r = 0.76 * sin(PI * u)
    return V(r * cos(a), 1.03 * cos(PI * u), 0.88 * r * sin(a))
  })
  staticBand(o, mat('#ffead9', 0.33), pts, 0.062, 0.033, 72)
  o.scale.setScalar(s)
  return o
}
export function replication(parent) {
  const g = group(parent)
  const helicase = group(g, 0.95, 0, 0),
    machines = group(g)
  for (let i = 0; i < 6; i++) {
    const a = (TAU * i) / 6
    domain(helicase, i % 2 ? '#ed9258' : '#ffbe6e', 0, 0.74 * cos(a), 0.74 * sin(a), 0.38, a)
  }
  const polymerases = [1, -1].map((sign) => {
    const o = group(machines)
    for (let j = 0; j < 5; j++) {
      const a = ((j + 1) * TAU) / 6
      domain(
        o,
        j % 2 ? '#986ce1' : '#b8a3ff',
        0.09 * sin(2 * a),
        0.62 * cos(a),
        0.62 * sin(a),
        0.32 + 0.083 * sin(a),
        a,
      )
    }
    const clamp = tor(o, '#8deae4', 0.47, 0.075, -sign * 0.46, 0, 0)
    clamp.rotation.y = PI / 2
    return o
  })
  const rails = seq(4, (j) => band(g, mat(j < 2 ? blue : mint), 264, 8))
  const bases = batch(g, 404, tile)
  const primer = group(g)
  domain(primer, '#f0839a', 0, 0, 0, 0.223, 0.28)
  domain(primer, '#f97794', 0.19, -0.18, 0, 0.21, 0.57)
  const ligase = group(g)
  domain(ligase, '#f9be7c', 0, 0, 0, 0.28, 0.19)
  domain(ligase, '#ec7a48', -0.22, 0.25, 0, 0.19, 1)
  const marks = {
    helicase: helicase.position,
    leading: polymerases[0].position,
    lagging: polymerases[1].position,
    primer: primer.position,
    ligase: ligase.position,
    fork: V(0.45, 0, 0),
    template: V(2.22, 0, 0.3),
  }
  // A co-moving frame. Parent duplex arrives from the right. Templates
  // diverge at the junction and each retains its own newly paired strand.
  const path = (x, sign, newStrand, scroll) => {
    const fork = ease(-x, -0.88, 1.63)
    const turn = ((x + scroll) * TAU) / 1.33
    const r = 0.34 * (1 - 0.84 * span(x, -1.97, -1.06, 0.37, 1.1))
    const y = 1.22 * fork
    const phase = turn + (newStrand ? PI : 0)
    return V(x, sign * (y + r * cos(phase)), sign * r * sin(phase))
  }
  function animate(t, detail) {
    const scroll = (t - 178) * 0.23,
      f = (((scroll % 2.46) + 2.46) % 2.46) / 2.46
    helicase.rotation.x = 0.68 * sin(t * 0.63)
    const lag = -1.87 - 1.94 * ease(f, 0.03, 0.84)
    for (let i = 0; i < 2; i++) {
      const sign = i ? -1 : 1,
        poly = polymerases[i]
      poly.position.set(i ? lag : -1.7, sign * 1.22, 0)
      poly.rotation.x = sign * 0.4 + 0.22 * sin(t * 0.81)
    }
    primer.position.set(-1.39, -1.12, 0.22)
    primer.scale.setScalar(0.72 + 0.26 * cos(TAU * f))
    ligase.position.set(-4.19, -1.23, 0.38)
    ligase.scale.setScalar(0.76 + 0.24 * sin(TAU * f))
    const built = (x, s) => {
      if (s > 0) return x < -1.62
      if (x > -1.86) return false
      if (x < -4.24) return true
      return x > lag || x < -3.8
    }
    bases.count = 0
    for (const [i, rail] of rails.entries()) {
      const s = i % 2 ? -1 : 1
      const points = [],
        w = []
      for (let j = 0; j <= 264; j++) {
        const x = (j - 132) * 0.052,
          ok = i < 2 || built(x, s)
        points.push(path(x, s, i >= 2, scroll))
        w.push(ok ? 0.062 : 0.0003)
      }
      rail.trace(points, w, 0.043)
      // Separate lagging fragments with an actual break in the backbone.
      const geo = rail.geometry
      geo.clearGroups()
      if (i === 3) {
        rail.material = Array.isArray(rail.material) ? rail.material : [rail.material]
        let first = -1
        for (let j = 0; j < w.length; j++) {
          if (w[j] > 0.001 && first < 0) first = j
          if (w[j] <= 0.001 && first >= 0) {
            geo.addGroup(first * 48, (j - first - 1) * 48, 0)
            first = -1
          }
        }
      }
      if (i === 2) geo.setDrawRange(0, w.findIndex((r) => r < 0.001) * 48)
    }
    for (let k = -50; k < 51; k++) {
      const x = k * 0.133 - (scroll % 0.133)
      for (const sign of [-1, 1]) {
        const a = path(x, sign, false, scroll)
        const b = path(x, sign, x < 0, scroll)
        if (x >= 0) b.copy(path(x, -sign, false, scroll))
        const m = a.clone().lerp(b, 0.5)
        blade(bases, a, m, 0.074, 0.07, '#b4dcff')
        if (x < 0 && built(x, sign))
          blade(bases, b, m, 0.074, 0.07, sign < 0 && x > -2.09 ? '#ff89a7' : mint)
      }
    }
    bases.update()
    primer.visible = ligase.visible = detail
  }
  return { g, markers: marks, animate }
}

// Two antiparallel rails. The paired motor ends step in opposite directions.
export function sliding(parent) {
  const g = group(parent)
  const rails = [-1, 1].map((s) => {
    const track = group(g, 0, s * 0.89, 0)
    const beads = batch(track, 13 * 44, chip)
    for (let i = 0; i < 13; i++) {
      const a = (TAU * i) / 13,
        z = cos(a) * 0.38,
        y = sin(a) * 0.38
      for (let k = 0; k < 44; k++) {
        const x = (k - 21.5) * 0.155 + s * 0.011 * i
        const q = new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -a)
        beads.put(V(x, y, z), k % 2 ? '#299baf' : '#75e2dc', 0.092, 0.106, 0.088, q)
      }
    }
    beads.update()
    return track
  })
  const heads = []
  for (const s of [-1, 1]) {
    for (const j of [-1, 1]) {
      const foot = domain(g, j > 0 ? '#ffbc66' : '#f48968', 0, 0, 0, 0.146, j)
      const neck = band(g, mat('#ffd498'), 8, 6)
      heads.push({ s, j, foot, neck })
    }
  }
  const marks = { motor: V(), tubulin: V(1.42, 0.89, 0.4), rail: V(-1.35, -0.89, 0.4) }
  return {
    g,
    markers: marks,
    animate(t) {
      const a = (t - 494) * 1.74
      rails.forEach((m, i) => (m.position.x = (i ? 1 : -1) * (0.8 - 1.5 * ease(t, 490, 545))))
      for (const { s, j, foot, neck } of heads) {
        foot.position.set(
          s * j * 0.183 * cos(a),
          s * (0.345 - 0.093 * Math.max(0, j * sin(a))),
          j * 0.046,
        )
        neck.trace(
          seq(9, (k) =>
            V(0.023 * cos(k), s * k * 0.023, 0.011 * j).lerp(foot.position, (k / 8) ** 2),
          ),
          0.035,
          0.025,
        )
      }
    },
  }
}
