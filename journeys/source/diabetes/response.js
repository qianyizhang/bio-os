import {
  T,
  V,
  group,
  tissue,
  mesh,
  grid,
  instances,
  ell,
  bead,
  rod,
  light,
  tube,
  point,
  curve,
  shot,
  seed,
  loop,
  ease,
  span,
  sin,
  cos,
  PI,
  tau,
  mint,
  gold,
  blue,
  cream,
} from '../metabolism/art.js'
import { hex } from '../metabolism/molecules.js'
import { delivery } from '../metabolism/muscle.js'
import { isletModel } from '../metabolism/pancreas.js'
import { abdomen, isletSite } from '../metabolism/abdomen.js'
import {} from '../metabolism/blood.js'

// A second take has the same receptor, same ligand and same lens. The relay
// changes, one recruited vesicle stays inside and a surface carrier remains.
function take(root, weaker) {
  const film = delivery(root, { baseline: true })
  return (t, state) => {
    const resistant = state.experiment ? !!state.variant : weaker
    const frame = film(t * 1.12, { ...state, chapter: { ...state.chapter, resistant } })
    frame.strip = resistant ? 'Second pass · weaker response' : 'First pass · stronger response'
    return frame
  }
}
export const first = (root) => take(root, false)
export const replay = (root) => take(root, true)

// Additional particles track a capillary, with separate paths into blood
// and into a beta cell. Their abundance represents emphasis, not a model.
export function secretion(root, islet) {
  const messages = instances(root, bead, 92, tissue('#c0ffe6', { glow: 0.49 }))
  const sugars = instances(root, hex, 64, tissue('#ffcf6c', { glow: 0.39 }))
  const corona = light(root, mint, 0.61)
  const path = islet.insulinPath
  const tracers = Array.from({ length: 4 }, (_, i) => {
    const p = point(path, 0.19 + i * 0.17)
    return light(root, mint, 0.51, p)
  })
  return (time, rate, demand) => {
    sugars.count = messages.count = 0
    for (let j = 0; j < 39; j++) {
      const u = loop(time * 0.122 + j / 39)
      const k =
        j % 4 === 0 ? Math.min(1, rate * 3) : ease(rate, (j % 13) * 0.066, 0.19 + (j % 13) * 0.063)
      const r = 0.059 * k * span(u, 0, 0.048, 0.86, 1)
      if (r < 0.003) continue
      const v = point(path, u).add(
        V(0.056 * sin(71 * u + j), 0.073 * cos(27 * j + 5 * u), 0.086 + 0.043 * cos(j)),
      )
      messages.addAt(v, mint, r, r * 0.67, r, [0.47, 0.51, j])
      messages.addAt(v.clone().add(V(0.014, 0.025, 0.016)), blue, r * 0.59)
    }
    const front = point(path, loop(time * 0.122))
    corona.position.copy(front)
    corona.material.opacity = 0.55 * rate
    for (const [j, p] of tracers.entries())
      p.material.opacity = 0.23 * rate * (1 + 0.71 * sin(time * 3.5 - j * 7.3))
    for (let j = 0; j < 51; j++) {
      const u = loop(time * 0.093 + j / 51)
      const r =
        0.051 * ease(demand, (j % 11) * 0.083, 0.17 + (j % 11) * 0.077) * span(u, 0, 0.04, 0.94, 1)
      const p = point(islet.vessels[0], u).add(V(0.043 * sin(j), 0.11 * sin(j + 8 * u), 0.136))
      if (r > 0.003) sugars.addAt(p, gold, r, r, r, [0.12, 0, j + time * 0.41])
    }
    messages.flush()
    sugars.flush()
    return front
  }
}

export function compensate(root) {
  const islet = isletModel(root)
  const send = secretion(root, islet)
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    const harder = experiment ? 1 : ease(t, 8, 18)
    const sufficient = experiment ? 1 - variant : 1 - ease(t, 33, 43)
    const rate = 0.28 + 0.72 * harder * sufficient
    const demand = 0.16 + harder * (0.82 - 0.71 * sufficient * ease(t, 16, 27))
    const { glucose } = islet.animate(t, settings, {
      focus: 0.67 + 0.33 * harder,
      amount: span(t, 1, 5, 13, 18),
      arrival: ease(t, 3, 16),
    })
    send(time, rate, demand)
    const view = shot(t, [
      [0, [0.37, 0.13, 0.95], 9.21, -0.27, 0.12],
      [8, [-0.86, 0.01, 1.79], 4.57, 0.14, 0.09],
      [16, [-0.24, 0.31, 1.99], 2.59, 0.29, 0.28],
      [24, [0.32, -0.05, 2.04], 2.84, -0.17, 0.13],
      [32, [0.84, -0.18, 1.91], 4.14, 0.33, 0.11],
      [39, [0.15, 0.13, 1.95], 3.27, -0.18, 0.24],
      [47, [0.87, -0.09, 1.81], 3.93, -0.27, 0.03],
      [54, [0.32, 0, 1.29], 7.95, -0.26, 0.15],
    ])
    if (experiment)
      Object.assign(view, { target: V(0.24, 0.06, 1.93), span: 3.83, yaw: 0.11, pitch: 0.17 })
    return {
      ...view,
      marks: {
        islet: [0.1, 0.26, 0.91],
        glucose: t < 15 ? glucose : [0.84, -0.38, 1.98],
        beta: islet.main,
        insulin: point(islet.insulinPath, 0.24),
        vessel: [1.08, -0.43, 1.94],
      },
      strip:
        t < 10
          ? 'Inside a pancreatic islet'
          : t < 34
            ? 'More insulin · compensation'
            : 'Same demand · falling short',
      tint: '#133945',
    }
  }
}

export function mismatch(root) {
  const body = abdomen(root)
  const liver = V(-66, 56, 55)
  const vein = curve([-33, 19, 19], [-33, 46, 33], [-48, 56, 45], liver)
  const path = curve(isletSite, [6, 9, 31], [-5, 8, 17], [-18, 17, 12], ...vein.getSpacedPoints(9))
  const spur = light(root, mint, 68, isletSite)
  const sheen = light(root, gold, 102, liver)
  tube(root, tissue('#66ccdb', { opacity: 0.51 }), path, 2.2, 97, 20)
  const messages = instances(root, bead, 51, tissue('#a3fee0', { glow: 0.52 }))
  messages.material.depthTest = false
  messages.material.transparent = true
  messages.renderOrder = 25
  return (t, { settings }) => {
    const time = settings.activity ? t : 0
    const change = ease(t, 3, 16)
    body.set(settings, {
      expose: 0.51 - 0.38 * change,
      focus: {
        pancreas: 0.93 - 0.26 * change,
        liver: 0.33 + 0.39 * change,
        portal_vein: 0.48,
        stomach: 0.09 + 0.21 * change,
        intestine: 0.15 + 0.41 * change,
      },
      portalLevel: 0.66,
      loopLevel: 0.22,
    })
    messages.count = 0
    for (let i = 0; i < 11; i++) {
      const u = loop(time * 0.126 + i / 11)
      const s = span(u, 0, 0.09, 0.84, 1) * 1.57
      messages.addAt(point(path, u), mint, s, s * 0.8, s)
    }
    messages.flush()
    spur.material.opacity = 0.51 - 0.19 * change
    sheen.material.opacity = 0.48 * change
    const view = shot(t, [
      [0, isletSite, 42, 0.27, 0.23],
      [7, [-3, 15, 32], 172, -0.29, 0.26],
      [15, [-35, 54, 31], 267, -0.31, 0.16],
      [23, [1, 35, 46], 521, 0.26, 0.11],
      [29, [12, 7, 69], 420, 0.38, 0.15],
    ])
    return {
      ...view,
      marks: { pancreas: isletSite, liver, insulin: point(path, 0.37), output: liver },
      tint: '#283449',
      strip: 'Type 2 · several organs contribute',
    }
  }
}

// Representative immune cell. The membrane is built from a folded spherical
// surface. A stylized contact and a second field show relative beta-cell loss.
function lymphocyte(parent) {
  const g = group(parent)
  const coord = (u, v) => {
    const a = tau * u,
      b = PI * v
    const r =
      0.53 +
      0.02 * sin(4 * b) +
      0.016 * sin(17 * b + 5 * cos(a * 7)) * sin(b) +
      0.024 * cos(a * 21 + 8 * sin(b * 3)) * sin(b)
    return V(r * sin(b) * cos(a), r * cos(b), r * sin(b) * sin(a))
  }
  mesh(
    g,
    grid(98, 67, coord),
    tissue('#a181e2', { texture: 5, opacity: 0.65, rim: 0.69, side: T.DoubleSide }),
  )
  ell(g, tissue('#6252b4', { texture: 3 }), [-0.03, 0.03, -0.04], 0.391, 0.42, 0.39)
  const fringe = instances(g, rod, 540)
  const rand = seed(56)
  for (let i = 0; i < 493; i++) {
    const p = coord(i * 0.61803, Math.acos((2 * (i + 0.5)) / 493 - 1) / PI)
    const q = p
      .clone()
      .multiplyScalar(1.04 + rand() * 0.11)
      .add(V(0.027 * sin(i), 0.031 * cos(6 * i), 0.019 * cos(i)))
    fringe.stick(p, q, 0.011 + rand() * 0.009, i % 3 ? '#bf9bea' : '#ebbec3')
  }
  fringe.flush()
  return g
}

export function autoimmune(root) {
  const islet = isletModel(root)
  const send = secretion(root, islet)
  const immune = lymphocyte(root)
  const second = lymphocyte(root)
  second.scale.setScalar(0.84)
  const p = islet.main.clone().add(V(0.62, 0.35, 0.88))
  const route = curve([2.92, 3.76, 2.63], [1.36, 2.35, 2.34], [1.13, 1.25, 2.72], p)
  const other = curve([-1.57, 3.75, 1.66], [-1.14, 2.28, 2.51], [-0.86, 1.66, 2.3])
  const contact = light(root, cream, 1.19, islet.main.clone().lerp(p, 0.48))
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    const approach = experiment ? variant : ease(t, 4, 19)
    const loss = experiment ? variant * 0.84 : 0.84 * ease(t, 21, 39)
    const after = experiment ? 0 : ease(t, 29, 39)
    islet.animate(t, settings, { focus: 1 - loss, loss, hormone: 0.47 * ease(t, 30, 36) })
    send(time, Math.max(0.042, 0.86 - loss), 0.12 + 0.78 * loss)
    immune.position.copy(point(route, approach - 0.49 * after))
    immune.rotation.set(0.07 * time, 0.1 * time, 0.18 * sin(time * 0.36))
    second.position.copy(point(other, approach * 0.91 - 0.53 * after))
    second.rotation.y = -0.211 * time
    contact.material.opacity = 0.59 * span(t, 14, 19, 22, 27) * (1 - loss)
    const view = shot(t, [
      [0, [0, 0.13, 0.91], 7.37, -0.14, 0.26],
      [8, [0.97, 1.49, 2.07], 5.72, 0.17, 0.21],
      [15, [0.39, 0.84, 2.24], 3.55, -0.32, 0.03],
      [23, [0.12, 0.63, 2.35], 3.32, -0.59, 0.06],
      [32, [0.07, 0.56, 1.72], 4.49, -0.21, 0.19],
      [42, [-0.36, 0.17, 1.38], 6.8, 0.14, 0.28],
      [49, [-1.1, -0.19, 1.76], 4.14, -0.18, 0.04],
      [56, [0, 0.17, 0.44], 9.22, -0.142, 0.25],
    ])
    if (experiment)
      Object.assign(view, { target: V(0, 0.14, 1.36), span: 6.86, yaw: 0.23, pitch: 0.19 })
    return {
      ...view,
      marks: {
        beta: islet.main,
        islet: [-0.24, 0.15, 1.17],
        immune,
        alpha: islet.alpha,
        vessel: point(islet.vessels[0], 0.48),
        glucose: [-0.76, -0.46, 2.18],
        insulin: point(islet.insulinPath, 0.28),
      },
      tint: '#262745',
      strip:
        t < 12
          ? 'Another cause · type 1'
          : t < 29
            ? 'Immune recognition · example'
            : 'Fewer insulin-producing cells',
    }
  }
}
