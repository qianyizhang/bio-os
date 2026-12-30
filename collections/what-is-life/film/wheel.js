import { V, group, light, ease, sin } from '../../../journeys/source/metabolism/art.js'
import { trace } from '../art/proteins.js'
import model from '../../../journeys/source/assets/prepared/3JBT.json'

// Start with the same molecule from the respiratory chain. Its heme stays
// visible as the other subunits approach. Only the other six copies need a
// bound-state trace. A radial assembly is an illustration, not an inferred
// trajectory from the static human apoptosome structure.
export function assembly(root) {
  const wheel = group(root, -4, -26, 2)
  const scale = 0.045
  wheel.scale.setScalar(scale)
  const project = (x, y, z) => V(x - 209.8, y - 207.7, z - 208.8)
  const arms = []
  for (const [kind, runs] of model.traces) {
    if (kind === 1) {
      const part = group(wheel)
      const mat = trace(part, runs, project, arms.length % 2 ? '#6c6cc2' : '#83589b', 1.87)
      arms.push({ part, mat })
    } else {
      const arm = arms.at(-1)
      const p = V(),
        points = runs.flat()
      for (const a of points) p.add(project(...a.map((x) => x / 10)))
      arm.center = p.divideScalar(points.length)
      if (arms.length > 1) arm.red = trace(arm.part, runs, project, '#e2403e', 2.21)
      arm.glow = light(arm.part, '#ff6b46', 104, arm.center, 0.56)
    }
  }
  const flash = light(wheel, '#afa5ff', 303, [0, 0, 37], 0)
  const glow = light(wheel, '#5947dd', 916, [0, 0, -92], 0.22)
  return (t) => {
    wheel.visible = t > 299 && t < 334
    if (!wheel.visible) return
    const lift = ease(t, 310, 324)
    wheel.rotation.set(0.05 + 0.185 * sin(lift * 3), 0.18 - 0.25 * lift, 0.36 - 0.49 * lift)
    for (const [i, { part, mat, center, red, glow }] of arms.entries()) {
      const start = 304 + Math.min(i, 7 - i) * 1.65
      const f = ease(t, start, start + 7.1)
      const p = 1 - f
      part.visible = f > 0
      part.position.copy(center).multiplyScalar(p * 1.06)
      part.position.z -= p * 479
      part.rotation.z = 0.28 * p
      const fire = ease(t, 316 + i * 0.48, 317.35 + i * 0.48)
      mat.emissive.set('#5a43ce').multiplyScalar(fire * (0.38 + 0.19 * sin(t * 1.1 - i)))
      if (red) red.emissive.set('#ff3b1d').multiplyScalar(0.15 + 0.24 * fire)
      glow.material.opacity = 0.24 + 0.42 * fire
    }
    flash.material.opacity = 0.56 * ease(t, 318, 321)
    glow.material.opacity = 0.22 * ease(t, 307, 312)
    return arms[0].center
      .clone()
      .multiplyScalar(scale)
      .applyQuaternion(wheel.quaternion)
      .add(wheel.position)
  }
}
