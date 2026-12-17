import * as T from 'three'
import { mat, mesh, tor, tube, batch } from './shapes.js'
import { lobe, chip, band } from './forms.js'
const V = (...a) => new T.Vector3(...a),
  { sin, cos, PI } = Math,
  tau = 2 * PI,
  range = (n) => Array.from({ length: n }, (_, i) => i)
const amber = '#ffba47',
  cyan = '#44d6eb',
  lilac = '#b99bff',
  ice = '#b6e9ff'
export function erythroblast(root, group, keep, rnd) {
  const body = group(root),
    shell = group(body),
    nuc = group(body, -0.64, 0.18, 0.32),
    chrom = group(nuc)
  function cup(p, r, c, edge, angle) {
    const m = mesh(p, new T.SphereGeometry(r, 90, 64, 0, tau, angle, PI - angle), c)
    m.rotation.x = PI / 2
    const z = r * cos(angle),
      a = r * sin(angle)
    tor(p, edge, a, 0.046, 0, 0, z)
    tor(p, c, a - 0.085, 0.033, 0, 0, z)
    tor(p, ice, a - 0.013, 0.011, 0, 0, z + 0.046)
    tor(p, c, a - 0.083, 0.012, 0, 0, z + 0.032)
  }
  cup(shell, 3.38, '#883443', '#ff9270', 1.25)
  cup(nuc, 2.08, '#383773', '#a6a1fe', 1.08)
  // Separate sinuous fibers in successive laminae. Limit their front extent
  // so that the inward camera path remains clear.
  // A continuous folded coil on each shell. Slowly modulate the pitch and radius.
  for (let j = 0; j < 5; j++) {
    const z = 0.69 - 0.36 * j,
      p = group(chrom, 0, 0, z)
    p.rotation.z = 0.89 * j + 0.22
    const pts = range(241).map((i) => {
      const f = i / 240,
        a = f * 5.2 * PI + 0.2 * j
      const radius =
        (0.19 + 1.39 * f) * (1 + 0.125 * sin(4 * a + 0.6 * j) + 0.062 * sin(7 * a - 0.5 * j))
      return V(
        radius * cos(a) + 0.17 * sin(2 * a + j),
        radius * sin(a) + 0.15 * cos(3 * a + j),
        0.082 * sin(3.27 * a + j),
      )
    })
    const main = band(p, mat(['#5185cf', '#8273c3', '#467ebe', '#7566be', '#406693'][j]), 240)
    main.trace(pts, 0.079, 0.046, null, 0.031)
    tube(
      p,
      j % 2 ? '#b69ff1' : '#65e0ed',
      pts.map((v) => v.clone().add(V(0, 0, 0.066))),
      0.016,
      320,
    )
  }
  keep('body', body)
  const portal = keep('portal', group(nuc, 1.83, 0.04, 0.96))
  tor(portal, cyan, 0.153, 0.05, 0, 0, 0)
  for (let i = 0; i < 8; i++) {
    const angle = (i * PI) / 4
    let sub = mesh(portal, lobe, ice)
    sub.position.set(0.154 * cos(angle), 0.154 * sin(angle), 0.04)
    sub.scale.set(0.048, 0.058, 0.044)
    sub.rotation.z = angle
  }
  const cluster = keep('cluster', group(shell, 1.98, -0.63, 1.01))
  tube(cluster, amber, [V(-0.36, 0, 0), V(0, -0.04, 0), V(0.36, 0.04, 0)], 0.018)
  for (let x of [-0.25, 0.01, 0.27]) {
    for (let j of [-1, 1]) {
      const sub = mesh(cluster, lobe, j === 1 ? lilac : '#8474d0')
      sub.position.set(x, 0.078 * j, -0.018)
      sub.scale.set(0.13, j > 0 ? 0.104 : 0.076, 0.09)
    }
  }
  const spot = keep('marker', group(chrom, 0.48, 0.38, 1.05))
  tor(spot, amber, 0.9, 0.12, 0, 0, 0)
  tor(spot, '#ffecaf', 0.57, 0.05, 0, 0, 0)
  // Internal membrane sheets and curled cristae leave a clear route to the pore.
  for (let j = 0; j < 6; j++) {
    let m = group(shell)
    const a = [-1.65, -1.03, -0.58, 0.19, 0.73, 1.27][j]
    const r = [2.61, 2.54, 2.69, 2.66, 2.61, 2.6][j]
    m.position.set(r * cos(a), r * sin(a), 0.45 + 0.12 * cos(j * 2))
    m.rotation.z = a + 0.08 * sin(j * 2)
    const curve = range(33).map((i) => {
      let t = i / 32
      return V(0.13 * cos(PI * 2 * t), 0.95 * (t - 0.5), 0.028 * sin(t * PI))
    })
    const outer = band(m, mat('#db6950'), 32)
    outer.trace(
      curve,
      curve.map((v, i) => 0.03 + 0.205 * Math.pow(sin((i * PI) / 32), 0.46)),
      0.091,
      curve.map(() => V(1, 0, 0)),
    )
    for (let k = 0; k < 6; k++) {
      const q = 5 + 4 * k,
        flip = k % 2 ? 1 : -1
      let rib = curve[q]
      tube(
        m,
        '#ffc17b',
        [
          V(rib.x - 0.112 * flip, rib.y - 0.035, 0.118),
          V(rib.x + 0.062 * flip, rib.y, 0.123),
          V(rib.x - 0.105 * flip, rib.y + 0.039, 0.118),
        ],
        0.019,
        14,
      )
    }
  }
  for (let side of [-1, 1])
    for (let j = 0; j < 4; j++) {
      const points = range(60).map((i) => {
        const t = side * (0.26 + i * 0.014 + 0.06 * sin(j)),
          r = 2.19 + 0.117 * j + 0.033 * cos(9 * t + j * 0.3)
        return V(-0.64 + r * cos(t), 0.18 + r * sin(t), -0.11 + 0.105 * sin(t * 9 + j * 0.4))
      })
      const lamina = band(shell, mat(j % 2 ? '#39a69b' : '#4bb7b2'), 59)
      lamina.trace(
        points,
        0.217,
        0.043,
        points.map(() => V(0, 0, 1)),
      )
      tube(
        shell,
        '#90edcf',
        points.map((v) => v.clone().add(V(0.01, 0, 0.213))),
        0.016,
        65,
      )
    }
  const grain = batch(shell, 260, chip)
  for (let i = 0; i < 260; i++) {
    let t = rnd() * tau,
      r = 1.85 + rnd() * 1.3
    const v = V(r * cos(t), r * sin(t), (rnd() - 0.5) * 1.65)
    if (
      v.distanceTo(nuc.position) < 2.21 ||
      v.length() > 3.15 ||
      (v.z > 0.18 && r > 2.27 && Math.abs(Math.atan2(v.y, v.x)) < 1.95)
    )
      continue
    grain.put(v, i % 2 ? '#689ebc' : '#928acf', 0.025 + rnd() * 0.045, 0.035, 0.044)
  }
  return { body, nuc, shell, spot, cluster, portal }
}
