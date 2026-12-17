import { chip, distantSurface, staticBand, band } from '../shared/forms.js'
// Soft context around the focused actors. These repeat representative shapes, never a population estimate.
export function surroundings({
  T,
  V,
  group,
  world,
  stage,
  ball,
  batch,
  tube,
  tor,
  surface,
  mat,
  low,
  cyl,
  sphere,
  smooth,
  clamp,
  mix,
  blue,
  amber,
  lilac,
  cyan,
  coral,
}) {
  const { sin, cos, PI } = Math
  let n = 3344
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647
  const environment = group(stage),
    nucleus = group(environment),
    cyto = group(environment)
  const readers = group(stage),
    contents = group(stage)
  const haze = group(environment),
    ring = group(environment)
  const tissue = batch(haze, 900, chip)
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4,
      x = cos(a) * 8.8,
      y = sin(a) * 7.7,
      z = -5 - rnd() * 4
    ball(haze, '#285878', 3.25, V(x, y, z), 0.23)
    ball(haze, '#55517c', 2.13, V(x - 0.5, y, z), 0.26)
    for (let i = 0; i < 85; i++) {
      const q = rnd() * 2 * PI,
        r = 2.22 + 0.85 * rnd()
      tissue.put(V(x + r * cos(q), y + r * sin(q), z + 0.16), '#4a90a2', 0.055)
    }
  }
  // Neighboring fibers in the nucleus, including an adjacent active stretch.

  for (let j = 0; j < 8; j++) {
    let pts = []
    for (let i = 0; i < 86; i++) {
      let x = (i - 43) * 0.34,
        y = (j % 2 ? 1 : -1) * (3 + (j % 4) * 0.65) + sin(x * 0.64 + j) * 1.2
      let v = V(x, y, -5 - j * 0.84 + cos(x * 0.83))
      pts.push(v)
    }
    staticBand(nucleus, mat(j % 2 ? '#736ac3' : '#6b91be'), pts, 0.153, 0.063, 164, 0.066)
  }
  // The same ribbon wraps neighboring cores. Keep the open gene unobstructed.
  const cores = batch(nucleus, 28, chip)
  for (let side of [-1, 1]) {
    const path = []
    for (let k = 0; k < 6; k++) {
      const x = (k - 2.5) * 4.35,
        y = side * (4.8 + 0.78 * cos(k * 1.72)),
        z = -6 + sin(k * 2.8)
      for (let i = 0; i < 2; i++) cores.put(V(x, y, z + 0.42 * i), '#8874b2', 0.89, 0.89, 0.48)
      for (let j = 0; j <= 48; j++) {
        const f = j / 48,
          a = 3 * PI * f + PI
        path.push(V(x + 1.1 * cos(a), y + 1.1 * sin(a), z - 0.41 + 1.21 * f))
      }
    }
    staticBand(nucleus, mat('#64b2e0'), path, 0.104, 0.064, 420, 0.06)
  }
  const otherPol = []
  for (let i = 0; i < 3; i++) {
    let m = group(nucleus)
    surface(m, 'pol', '#ab8ce8', 0.013)
    tube(
      m,
      amber,
      Array.from({ length: 18 }, (_, q) =>
        V(-q * 0.12, 0.4 * sin(q * 0.34) + q * 0.073, 0.24 * cos(q * 0.6)),
      ),
      0.07,
    )
    otherPol.push(m)
  }
  const membrane = batch(ring, 720, chip)
  for (let i = 0; i < 2; i++) {
    let v = V(i ? 8 : -8, i ? 1 : -1, -7)
    for (let j = 0; j < 2; j++) tor(ring, '#377f9a', 1.78, 0.21, v.x, v.y, v.z + j * 0.74)
    for (let j = 0; j < 240; j++) {
      let a = j * 0.12
      membrane.put(
        V(v.x + 1.86 * cos(a), v.y + 1.86 * sin(a), v.z + rnd()),
        cyan,
        0.1 + rnd() * 0.17,
      )
    }
  }
  // A repeating low-detail silhouette for the background and the shared-message pullback.
  function polysome(parent, count, spacing, beads) {
    const p = group(parent),
      units = [],
      chains = []
    if (beads)
      staticBand(
        p,
        mat(amber),
        [V(-17, -0.95, 1.52), V(0, -0.94, 1.52), V(17, -0.97, 1.52)],
        0.15,
        0.1,
        70,
      )
    for (let i = 0; i < count; i++) {
      let x = i * spacing
      if (beads) x -= spacing * 1.5
      const u = group(p, x, 0, 0)
      const sub = group(u, 0, 0, -2.88)
      sub.rotation.y = 0.14
      for (const [key, color, y] of [
        ['large', '#9383ea', 0.53],
        ['small', '#9072d9', -0.77],
      ]) {
        const part = surface(sub, key, color, 0.022)
        if (beads) {
          part.geometry = distantSurface(part.geometry)
          part.material = mat(color)
        }
        part.position.y = y
      }
      const adaptor = surface(u, 'trna', '#64ebc4', 0.021)
      if (beads) {
        adaptor.geometry = distantSurface(adaptor.geometry, 7)
        adaptor.material = mat('#64ebc4')
      }
      adaptor.position.set(-0.53, -0.406, 1.52)
      adaptor.rotation.y = PI - 0.55
      chains.push(band(u, mat(coral), 38, 8))
      units.push(u)
    }
    return { p, units, chains }
  }
  const rows = []
  for (let i = 0; i < 6; i++) {
    let row = polysome(cyto, 4, 7.8, true)
    let s = 0.23 + rnd() * 0.12
    row.p.scale.setScalar(s)
    row.p.rotation.z = (rnd() - 0.5) * 1.54
    row.p.rotation.y = -0.46 + 0.17 * i
    row.p.position.set((i % 2 ? 1 : -1) * (4 + rnd() * 4), ((i % 3) - 1) * 4.6, -6 - rnd() * 3)
    rows.push(row)
  }
  const active = polysome(readers, 3, 7.8, false)
  active.p.position.x = 7.8
  const output = batch(contents, 6000, chip)
  const placed = []
  for (let i = 0; i < 1200; i++) {
    let p = V(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5)
      .normalize()
      .multiplyScalar(0.6 + 2.35 * rnd())
    if (p.distanceTo(V(-0.64, 0.18, 0.32)) < 2.1 || p.z > 1.15) continue
    if (placed.some((v) => p.distanceToSquared(v) < 0.23 ** 2)) continue
    if (
      p.z > 0.1 &&
      p.z < 0.78 &&
      Math.hypot(p.x, p.y) > 2.18 &&
      Math.abs(Math.atan2(p.y, p.x)) < 1.95
    )
      continue
    if (p.z > -0.6 && p.z < 0.4 && p.x > 0 && p.x < 2.31) continue
    if (p.z > 0.6 && p.distanceTo(V(2, -0.68, 1)) < 0.6) continue
    placed.push(p)
    for (let k = 0; k < 4; k++)
      output.put(
        p.clone().add(V(k % 2 ? 0.046 : -0.046, k > 1 ? 0.048 : -0.048, 0.018 * k)),
        k < 2 ? coral : cyan,
        0.052,
      )
  }
  let envMats = new Map()
  environment.traverse((o) => {
    if (!o.material) return
    if (!envMats.has(o.material)) {
      const old = o.material,
        m = old.clone()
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
          -0.53 + f * 0.36 * sin(11 * f + t * 0.43 + k),
          1.33 + height * f,
          1.52 + 0.25 * f * cos(12 * f + t * 0.53),
        )
      })
      row.chains[k].trace(path, 0.137, 0.078, null, 0.073)
    })
  }
  return function update({ t, sec, wide, opacity, activity, visible, anatomy, quiet, showCell }) {
    environment.visible = visible && anatomy && opacity > 0
    let fade = showCell
      ? 1
      : t < 11
        ? smooth(t, 8, 11)
        : t < 51
          ? 0.86
          : 0.58 - 0.4 * smooth(t, 86, 96)
    for (let { m, opacity: base } of envMats.values()) m.opacity = base * opacity * fade
    haze.visible = showCell
    nucleus.visible = !showCell && t < 45
    cyto.visible = !showCell && t > 48 && activity
    ring.visible = t > 43 && t < 49
    const drift = quiet ? 0 : sec
    environment.rotation.z = 0.06 * sin(drift * 0.12)
    nucleus.position.z = -20 * smooth(t, 39, 45)
    cyto.position.z = -17 * (1 - smooth(t, 48, 54))
    ring.position.z = -26 * (1 - smooth(t, 43, 45) * (1 - smooth(t, 46, 49)))
    otherPol.forEach((m, i) => {
      m.visible = activity
      let x = i * 5.4 - 6.2 + 1.3 * sin(drift * 0.16)
      m.position.set(x, -3 + 1.2 * sin(x * 0.64), -4.7 + cos(x * 0.83))
    })
    if (cyto.visible)
      rows.forEach((r, i) => {
        r.p.position.y =
          ((i % 3) - 1) * 5.9 + (i % 2 ? 1 : -1) * (wide * 7.2 + 2.4 * sin(i * 2.1 + 1))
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
