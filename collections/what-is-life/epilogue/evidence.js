import {
  V,
  ell,
  group,
  bar,
  tube,
  curve,
  tissue,
  ring,
  light,
  world,
  shot,
  ease,
  sin,
  cos,
  PI,
  tau,
  loop,
  mint,
  sky,
} from '../../../journeys/source/metabolism/art.js'
import { caption } from '../art/caption.js'
import { fibroblast } from '../river/cells.js'
import { cyanobacterium, dial } from '../clock/actors.js'

export function answer(root) {
  const set = group(root)
  const live = Array.from({ length: 8 }, (_, i) => {
    const cell = cyanobacterium(i === 0 ? root : set)
    const a = ((i - 1) * tau) / 7
    if (i) cell.g.position.set(5.41 * cos(a), 4.06 * sin(a), -0.8 + sin(i * 7) * 0.52)
    cell.g.rotation.z = i ? a + 1.35 : 0.28
    cell.g.scale.setScalar(i ? 0.67 : 1)
    const signal = light(cell.g, mint, 3.6, [0, 0, 0.96])
    return { cell, signal }
  })
  return (t, { settings }) => {
    set.visible = settings.anatomy
    for (const [i, { cell, signal }] of live.entries()) {
      cell.pose(0.55, 0.3)
      cell.g.rotation.x = 0.12 * sin(0.39 * t + i)
      signal.visible = settings.activity
      signal.material.opacity = 0.48 + 0.43 * sin(t * 1.033 + i * 0.81)
    }
    return {
      ...shot(t, [
        [0, [0, 0.14, 0.38], 6.9, 0.25, 0.18],
        [7, [0, 0, 0], 7.79, -0.15, 0.21],
        [15, [0, 0, 0], 14.51, 0.09, -0.14, 0.13],
        [17, [0, 0, 0], 15.43, 0.12, -0.19, 0.17],
      ]),
      marks: { microbe: live[0].cell.g },
      strip: 'Cyanobacteria · reporter light illustrated',
      tint: '#143849',
    }
  }
}

// Illustrate the ambiguity with a pair of equal, opposite departures
// around a common center. The mean line is the same in both readings.
export function traces(root) {
  const guides = group(root)
  const rows = [mint, '#ff846e', '#ffbd56'].map((tone, i) => {
    const row = group(root)
    const g = group(guides)
    for (let j = 0; j < 13; j++) {
      const x = -2.83 + (6.15 * j) / 12
      bar(g, '#36536a', [x, -0.78, -0.12], [x, 0.78, -0.12], 0.009)
    }
    for (const v of [-0.69, 0, 0.69]) bar(g, '#3b5e76', [-2.84, v, -0.12], [3.33, v, -0.12], 0.009)
    const path = curve(
      ...Array.from({ length: 120 }, (_, j) => {
        const x = j / 119
        return V(-2.83 + x * 6.15, i === 2 ? 0 : (i ? -0.68 : 0.68) * sin(x * 5.7 * PI), 0)
      }),
    )
    const signal = tube(row, tissue(tone, { glow: 0.29 }), path, 0.049, 244, 10)
    const tip = ell(row, tissue(tone, { glow: 0.78 }), [0, 0, 0], 0.129)
    light(tip, tone, 8)
    caption(row, ['A', 'B', 'Mean'][i], [-3.64, 0, 0.07], i === 2 ? 0.387 : 0.493, tone)
    const flat = i === 2 ? null : bar(row, signal.material, [-2.83, 0, 0], [3.32, 0, 0], 0.047)
    return { row, g, signal, tip, flat }
  })
  const guide = bar(guides, '#e5f4ff', [0, -2.61, 0.05], [0, 2.61, 0.05], 0.012)
  return (t, { settings, experiment, variant }) => {
    const sep = experiment ? 1 : ease(t, 5, 9)
    const show = experiment ? 1 - variant : 1 - ease(t, 18.67, 22.21)
    const u = loop(t * 0.099)
    const x = -2.83 + u * 6.15
    guide.position.x = x
    guide.visible = sep > 0.9 && settings.activity
    guides.visible = settings.anatomy
    for (const [i, { row, g, signal, tip, flat }] of rows.entries()) {
      g.position.y = row.position.y = sep * [2.02, 0, -2.02][i]
      g.visible = row.visible = i === 2 || sep > 0.026
      row.position.z = g.position.z = sep * [0.44, 0.12, -0.19][i]
      if (i !== 2) {
        // A level trace still has a visible line weight.
        signal.scale.y = Math.max(0.001, show)

        flat.visible = show < 0.056
        signal.visible = !flat.visible
      }
      tip.position.set(x, i === 2 ? 0 : (i ? -0.68 : 0.68) * sin(u * 5.7 * PI) * show, 0.05)
      tip.visible = settings.activity
    }
    const view = experiment
      ? { span: 10.88, yaw: 0.011, pitch: 0.03, target: V(-0.2, 0, 0) }
      : shot(t, [
          [0, [0, 0, 0], 9.62, 0.29, -0.12],
          [5, [0.04, 0, 0], 9.51, 0.12, -0.09],
          [10, [0, 0, 0], 10.93, -0.17, 0.106],
          [18, [0, 0, 0], 10.36, 0.026, 0.034],
          [27, [0, 0, 0], 10.86, 0.133, 0.11],
        ])
    return {
      ...view,
      marks: {
        mean: world(rows[2].row, [0.12, 0, 0.05]),
        wave: world(rows[0].row, [0.95, -0.68 * show, 0.018]),
        flat: world(rows[1].row, [0.95, 0.68 * show, 0.018]),
      },
      strip: 'Two individual signals · one average · illustrative',
      tint: '#173348',
    }
  }
}

export function culture(root) {
  const surrounding = group(root)
  const cells = Array.from({ length: 10 }, (_, i) => {
    const cell = fibroblast(i < 2 ? root : surrounding)
    const angle = 0.24 + ((i - 2) * tau) / 8
    if (i < 2) {
      cell.g.position.set(i ? 1.27 : -1.27, i ? -0.99 : 0.99, 0.06)
      cell.g.rotation.z = i ? 0.52 : 0.39
    } else {
      cell.g.position.set(4.61 * cos(angle), 3.52 * sin(angle), -0.57)
      cell.g.rotation.z = angle + PI / 2 + 0.31 * sin(i)
      cell.g.scale.setScalar(0.68)
    }
    const lightSource = light(cell.g, i % 2 ? sky : mint, 3.29, [0, 0.02, 0.56])
    const face = i < 2 ? dial(cell.g, i ? sky : mint) : null
    if (face) {
      face.g.scale.setScalar(0.52)
      face.g.position.z = 0.81
      face.g.rotation.z = -cell.g.rotation.z
    }
    return { cell, lightSource, face }
  })
  ring(surrounding, tissue('#77b6d2', { opacity: 0.5, rim: 0.84 }), [0, 0, -0.38], 5.82, 0.103)
  ell(
    surrounding,
    tissue('#519cad', { texture: 1.3, opacity: 0.15 }),
    [0, 0, -0.88],
    5.82,
    5.82,
    0.061,
  )
  return (t, { settings }) => {
    surrounding.visible = settings.anatomy
    for (const [i, { face, lightSource }] of cells.entries()) {
      const turn = t * (1.13 + sin(i * 7) * 0.25) + 0.68
      lightSource.material.opacity = 0.45 + 0.43 * cos(turn)
      lightSource.visible = settings.activity
      if (face) face.point(turn)
    }
    return {
      ...shot(t, [
        [0, [-0.37, 0.39, 0.29], 7.67, -0.26, 0.18],
        [8, [0.61, -0.31, 0.1], 8.22, 0.15, -0.18],
        [17, [0, 0, 0], 13.22, 0.18, 0.25, 0.12],
      ]),
      marks: { cellA: cells[0].cell.core, cellB: cells[1].cell.core },
      strip: 'Fibroblasts in culture · phases illustrated',
      tint: '#14354c',
    }
  }
}
