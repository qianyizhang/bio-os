import { surfaceGeometry } from '../shared/density.js'
import shells from '../assets/globin-shells.json'
import { T, merge, V, group, sin, cos, PI, seed } from '../metabolism/art.js'
import { batch, tube, mat } from '../shared/shapes.js'
import { distantSurface, staticBand, band, blade, basePlate } from '../shared/forms.js'
import { messageAt, anticodonY, peptideY } from './message.js'
import core from '../assets/nucleosome.json'
// Soft context around the focused actors. These repeat representative shapes, never a population estimate.
// Only the coarse histone and sugar paths survive at this distance.
// Keep the ends from the same 2CV5 instance when joining adjacent cores.
function chromatin(parent) {
  const unit = new T.Group()
  const point = (p) => V(...p).multiplyScalar(0.021)
  const strand = core.I.map((p, i) => point(p).lerp(point(core.J[145 - i]), 0.5))
  const folds = []
  for (const [chain, coords] of Object.entries(core)) {
    if (chain === 'I' || chain === 'J') continue
    const guide = coords.filter((_, i) => i % 4 === 0).map(point)
    folds.push(new T.TubeGeometry(new T.CatmullRomCurve3(guide), 42, 0.113, 5))
  }
  merge(unit, mat('#8f80cf', 0.35), folds)
  const ink = mat('#70b8e6', 0.64)
  staticBand(unit, ink, strand, 0.108, 0.082, 153, 0.054)
  const link = mat('#79a6db', 0.47)
  for (const s of [-1, 1]) {
    let tail = V(-18, 5 * s, -8)
    for (let j = 0; j < 4; j++) {
      const bobbin = unit.clone()
      const a = 4.1 * j + 2 * s
      bobbin.position.set((j - 1.5) * 5.1 + 0.72 * s, s * (4.38 + 0.71 * sin(a)), -6.25 + 1.16 * cos(a))
      bobbin.rotation.set(0.41 * sin(a), 0.58 * cos(a), 0.5 + 0.36 * sin(a))
      parent.add(bobbin)
      bobbin.updateMatrix()
      const head = strand[0].clone().applyMatrix4(bobbin.matrix)
      staticBand(
        parent,
        link,
        [
          tail,
          tail
            .clone()
            .lerp(head, 0.49)
            .add(V(0, 0.58 * cos(a), 0.54)),
          head,
        ],
        0.091,
        0.068,
        22,
      )
      tail = strand.at(-1).clone().applyMatrix4(bobbin.matrix)
    }
    staticBand(
      parent,
      link,
      [tail, tail.clone().add(V(2, -s * 0.94, 0)), V(18, s * 5, -7)],
      0.091,
      0.068,
      33,
    )
  }
}

export function surroundings({ stage, surface, smooth, amber, coral }) {
  const rnd = seed(3344)
  const environment = group(stage),
    nucleus = group(environment),
    cyto = group(environment)
  const readers = group(stage),
    contents = group(stage)
  chromatin(nucleus)
  const track = (x, s) => V(x, s * (3.72 + 0.67 * sin(x * 0.61 + s)), -6.19 + 0.75 * cos(x * 0.48 + s))
  const otherPol = [-1, 1].map((s) => {
    const path = Array.from({ length: 110 }, (_, i) => track((i - 55) * 0.32, s))
    staticBand(nucleus, mat(s > 0 ? '#786db1' : '#6489b9', 0.68), path, 0.123, 0.077, 136, 0.058)
    const m = group(nucleus)
    surface(m, 'pol', '#ab8ce8', 0.013)
    tube(
      m,
      amber,
      Array.from({ length: 18 }, (_, q) =>
        V(-q * 0.12, 0.4 * sin(q * 0.34) + q * 0.073, 0.24 * cos(q * 0.6)),
      ),
      0.07,
    )
    return m
  })
  // A repeating low-detail silhouette for the background and the shared-message pullback.
  function polysome(parent, count, spacing, distant) {
    const p = group(parent),
      units = [],
      chains = []
    if (distant)
      staticBand(
        p,
        mat(amber),
        Array.from({ length: 48 }, (_, i) => messageAt((i / 47 - 0.5) * (count + 0.75) * spacing)),
        0.15,
        0.1,
        70,
      )
    for (let i = 0; i < count; i++) {
      let x = i * spacing
      if (distant) x -= (spacing * (count - 1)) / 2
      const u = group(p)
      // Vary the tilt about the message, preserving its contact line.
      const joint = V(0, -0.977, 1.52)
      const at = distant ? x : x + spacing
      const tangent = messageAt(at + 0.1)
        .sub(messageAt(at - 0.1))
        .normalize()
      u.rotation.set(
        distant ? (rnd() - 0.5) * 1.27 : 0.24 * sin(i * 2.64 + 1),
        -Math.asin(tangent.z),
        Math.atan2(tangent.y, tangent.x),
        'ZYX',
      )
      u.position.copy(messageAt(at)).sub(joint.applyQuaternion(u.quaternion))
      if (!distant) u.position.x -= spacing
      const sub = group(u, 0, 0, -2.88)
      sub.rotation.y = 0.14
      for (const [key, color, y] of [
        ['large', '#9383ea', 0.53],
        ['small', '#9072d9', -0.77],
      ]) {
        const part = surface(sub, key, color, 0.022)
        if (distant) {
          part.geometry = distantSurface(part.geometry)
          part.material = mat(color)
        }
        part.position.y = y
      }
      // Keep the schematic triplet under each neighboring adaptor.
      if (!distant) {
        const contact = batch(u, 3, bases)
        for (const dx of [-0.88, -0.53, -0.18]) {
          const from = messageAt(at + dx)
          from.x -= spacing
          from.sub(u.position).applyQuaternion(u.quaternion.clone().invert())
          blade(contact, from, V(dx, -0.615, 1.52), 0.198, 0.095, '#ffcf78', V(0, 0, 1))
        }
        contact.update()
      }
      const adaptor = surface(u, 'trna', '#64ebc4', 0.021)
      if (distant) {
        adaptor.geometry = distantSurface(adaptor.geometry, 7)
        adaptor.material = mat('#64ebc4')
      }
      adaptor.position.set(-0.53, anticodonY, 1.52)
      adaptor.rotation.y = PI - 0.55
      chains.push(band(u, mat(coral), 38, 8))
      units.push(u)
    }
    return { p, units, chains }
  }
  const bases = basePlate()
  const rows = []
  for (let i = 0; i < 3; i++) {
    const row = polysome(cyto, 2 + i, 7.8, true)
    let s = 0.23 + rnd() * 0.12
    row.p.scale.setScalar(s)
    row.p.rotation.z = [0.39, -0.38, 0.71][i]
    row.p.rotation.y = -0.46 + 0.17 * i
    row.p.position.set([-6.9, 8.2, -4.21][i], 0, -6 - rnd() * 3)
    rows.push(row)
  }
  const active = polysome(readers, 3, 7.8, false)
  active.p.position.x = 7.8
  // At the return to the precursor, keep the four fitted chains of
  // each hemoglobin in register even at a fraction of the close-up size.
  const placed = [
    [-1.36, 2.61, 0.24],
    [-0.63, 2.82, 0.36],
    [0.26, 2.55, 1.01],
    [2.2, 1.25, 0.85],
    [2.5, 0.58, 1.16],
    [2.34, -1.27, 0.92],
    [0.94, -2.02, 1.14],
    [-0.63, -2.58, 0.62],
    [-1.24, -2.32, 0.91],
    [1.75, 0.63, -1.84],
    [1.02, -0.92, -1.59],
    [-2.85, 0.63, -0.45],
  ]
  const output = Object.entries(shells).map(([id, packed]) => ({
    shape: batch(contents, placed.length, distantSurface(surfaceGeometry(packed), 5.1)),
    color: 'AC'.includes(id) ? '#48bed2' : '#f37670',
  }))
  for (const [i, xyz] of placed.entries()) {
    const p = V(...xyz)
    const q = new T.Quaternion().setFromEuler(new T.Euler(i * 1.25, i * 0.53, i * 0.71))
    const scale = 0.0069 + 0.0007 * cos(i * 0.94)
    for (const { shape, color } of output) shape.put(p, color, scale, scale, scale, q)
  }
  for (const { shape } of output) shape.update()
  let envMats = new Map()
  environment.traverse((o) => {
    if (!o.material) return
    if (!envMats.has(o.material)) {
      const old = o.material,
        m = old.clone()
      m.onBeforeCompile = old.onBeforeCompile
      m.customProgramCacheKey = old.customProgramCacheKey
      m.transparent = true
      m.depthWrite = false
      envMats.set(old, { m, opacity: old.opacity })
    }
    o.material = envMats.get(o.material).m
  })
  function grow(row, t) {
    row.units.forEach((u, k) => {
      const height = row === active ? 2.35 + 0.45 * k + 0.06 * t : 2.16 + 0.15 * k
      const path = Array.from({ length: 39 }, (_, i) => {
        let f = i / 38
        return V(
          -0.53 + f * (0.36 * sin(11 * f + t * 0.43 + k) + 0.175 * cos(20 * f + k)),
          peptideY + height * f + 0.13 * f * sin(16 * f + 2 * k),
          1.52 + 0.25 * f * cos(12 * f + t * 0.53),
        )
      })
      row.chains[k].trace(
        path,
        path.map((_, i) => 0.121 + 0.027 * cos(i * 2.47)),
        0.087,
        null,
        0.073,
      )
    })
  }
  return function update({ t, sec, wide, opacity, activity, visible, anatomy, quiet, showCell }) {
    environment.visible = visible && anatomy && opacity > 0
    let fade = showCell ? 1 : t < 11 ? smooth(t, 8, 11) : t < 51 ? 0.86 : 0.58 - 0.4 * smooth(t, 86, 96)
    nucleus.visible = !showCell && t < 45
    cyto.visible = !showCell && t > 48 && activity
    for (let { m, opacity: base } of envMats.values())
      m.opacity = base * opacity * fade * (cyto.visible ? 0.72 : 0.85)
    const drift = quiet ? 0 : sec
    environment.rotation.z = 0.06 * sin(drift * 0.12)
    nucleus.position.z = -20 * smooth(t, 39, 45)
    cyto.position.z = -17 * (1 - smooth(t, 48, 54))
    otherPol.forEach((m, i) => {
      m.visible = activity
      const x = i * 9.7 - 6.2 + 1.3 * sin(drift * 0.16)
      m.position.copy(track(x, i ? 1 : -1))
    })
    if (cyto.visible)
      rows.forEach((r, i) => {
        r.p.position.y = [-3.5, 2.25, 4.85][i] + (i ? 1 : -1) * wide * 6.3
        grow(r, drift + i * 2)
      })
    readers.visible = visible && wide > 0.001
    if (readers.visible) {
      active.p.scale.setScalar(1)
      active.p.position.z = -50 * (1 - smooth(wide, 0, 0.32))
      grow(active, quiet ? 0 : Math.max(0, sec - 195))
    }
    contents.visible = visible && showCell && sec > 286
    return contents
  }
}
