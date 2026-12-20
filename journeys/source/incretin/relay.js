import {
  T,
  V,
  group,
  ell,
  tube,
  curve,
  point,
  instances,
  bead,
  light,
  ring,
  tissue,
  shot,
  world,
  sin,
  cos,
  tau,
  ease,
  appear,
  span,
  loop,
  gold,
  mint,
  blue,
  sky,
  violet,
} from '../metabolism/art.js'
import { protein, drift, energy, domain, insulinCopies, hex } from '../metabolism/molecules.js'
import { bilayer } from '../metabolism/membrane.js'
import { fusion } from '../metabolism/fusion.js'
import { band, envelope } from '../shared/forms.js'
import insulin from '../assets/metabolism/1TRZ.json'
import native from '../assets/metabolism/6X18.json'

// The orange alpha subunit starts in the same complex as the previous shot.
// An illustrated effector and messenger icons take over as the camera moves
// along the inner surface. This is a pathway map in space, not docking data.
function localComplex(root, x, s = 0.031) {
  const g = group(root, x, 0, 0)
  g.scale.setScalar(s)
  const r = protein(g, native.R, '#51b8cb', { shell: 0.35 })
  const hormone = protein(g, native.P, '#fa6ab1', { shell: 0.58, steps: 5 })
  const alpha = protein(g, native.A, '#eaa04e', { shell: 0.44 })
  const beta = protein(g, native.B, '#8872c3', { shell: 0.44 })
  const gamma = protein(g, native.G, '#e26e9f', { shell: 0.4 })
  return {
    g,
    r,
    hormone,
    alpha,
    beta,
    gamma,
    draw(settings) {
      for (const o of [r, hormone, alpha, beta, gamma])
        o.skin(!settings.surface ? 0.015 : o === hormone ? 0.65 : 0.36)
    },
  }
}
function cyclase(root) {
  const g = group(root)
  const blocks = []
  for (const sign of [-1, 1]) {
    const channel = group(g, 0.51 * sign, 0.05, 0)
    for (let i = 0; i < 6; i++) {
      const x = 0.27 * cos((tau * i) / 6),
        z = 0.27 * sin((tau * i) / 6)
      const color = i % 2 ? '#6490d6' : '#85b4ea'
      const chain = band(channel, tissue(color, { rim: 0.41 }), 88, 8)
      const spine = Array.from({ length: 89 }, (_, j) => {
        const t = j / 88,
          a = tau * 4.3 * t + i
        return V(
          x + 0.112 * sign * (1 - 2 * t) + 0.088 * cos(a),
          0.714 - 1.58 * t + 0.061 * sin(i),
          z + 0.096 * sin(a) + 0.076 * t,
        )
      })
      chain.trace(
        spine,
        0.112,
        0.031,
        spine.map(() => V(0, 1, 0)),
      )
      const b = spine.at(-1)
      tube(channel, '#5171c6', [b, [x, -1.01, z], [-sign * 0.21, -1.42, 0.11]], 0.061)
    }
    const block = group(channel, -sign * 0.126, -1.49, 0)
    domain(block, sign === 1 ? '#557cd7' : '#729aef', [0, 0, 0], 0.548, 0.61, 0.58, 1.62 * sign)
    blocks.push(block)
  }
  const halo = light(g, blue, 1.86, [0, -1.46, 0.16])
  return {
    g,
    draw(f) {
      halo.material.opacity = 0.58 * f
      blocks.forEach((o, i) => (o.rotation.z = (i ? 1 : -1) * 0.32 * (1 - f)))
    },
  }
}

const code = '#9ae6ff'
function messengers(parent, paths, n) {
  const rings = instances(
    parent,
    new T.TorusGeometry(0.076, 0.024, 8, 13),
    n * paths.length,
    tissue('#bdfbff', { glow: 0.48 }),
  )
  const beads = instances(parent, bead, n * paths.length, tissue('#fff0ca', { glow: 0.24 }))
  return (time, amount) => {
    rings.count = beads.count = 0
    for (const [k, line] of paths.entries())
      for (let i = 0; i < n; i++) {
        const u = loop(i / n + time * 0.209 + 0.31 * k)
        const p = point(line, u).add(V(0.087 * sin(i * 7), 0.092 * cos(i * 3), 0.12 * sin(u * 9.3 + i)))
        const s = span(u, 0, 0.09, 0.92, 1) * amount
        if (s < 0.001) continue
        rings.addAt(p, code, s, s, s, [0.29, 0.54 * cos(i + time), 0.27 * time + i])
        beads.addAt(p.clone().add(V(0.034, 0.048, 0.041)), gold, s * 0.033)
      }
    rings.flush()
    beads.flush()
  }
}
function effectors(root) {
  const pka = group(root, 1.61, -4.18, 0.24),
    epac = group(root, -1.65, -4.04, 0.17)
  const catalysts = []
  for (const sign of [-1, 1]) {
    const hub = ell(
      pka,
      tissue('#9e67bc', { texture: 3, soft: true }),
      [0, 0.196 * sign, 0],
      0.77,
      0.363,
      0.38,
      envelope(1.5 * sign),
    )
    hub.rotation.z = 0.17
    const lobe = ell(
      pka,
      tissue('#dda1f2', { texture: 5 }),
      [0.41 * sign, 0.56 * sign, 0.086],
      0.49,
      0.406,
      0.475,
      envelope(sign * 0.5),
    )
    catalysts.push(lobe)
    for (let j = 0; j < 2; j++) ring(pka, code, [j * 0.23 * sign, 0.29 * sign, 0.26], 0.079, 0.021)
  }
  const epacHead = group(epac, 0, -0.11, 0.17)
  ell(
    epac,
    tissue('#4fbe93', { texture: 4 }),
    [-0.23, -0.15, 0.071],
    0.586,
    0.686,
    0.457,
    envelope(0.37),
  )
  ell(
    epacHead,
    tissue('#80d8a2', { texture: 4 }),
    [0.17, 0.34, 0.21],
    0.502,
    0.55,
    0.43,
    envelope(1.83),
  )
  ell(epacHead, '#368896', [0.38, -0.081, 0.12], 0.35, 0.407, 0.448, envelope(2.46))
  ring(epacHead, code, [0.32, 0.17, 0.59], 0.083, 0.023)
  const shine = [light(pka, violet, 2.2), light(epac, mint, 2.3)]
  return {
    pka,
    epac,
    draw(a, b) {
      for (const [i, v] of catalysts.entries()) v.position.x = (i ? 1 : -1) * (0.41 + 0.53 * a)
      epacHead.rotation.z = -b * 0.64
      shine[0].material.opacity = 0.38 * a
      shine[1].material.opacity = 0.35 * b
    },
  }
}
export function relay(root) {
  const complex = localComplex(root, -3.21)
  const wall = bilayer(root, {
    wide: 15,
    deep: 2.9,
    z: -0.62,
    half: 0.53,
    slots: [
      [-3.21, 0.59],
      [0, 0.98],
    ],
  })
  const ac = cyclase(root)
  const atp = energy(root)
  const { pka, epac, draw } = effectors(root)
  const product = V(0.01, -1.44, 0.51)
  const downstream = [
    curve(product, [0.11, -2.18, 0.57], [0.66, -2.56, 0.11], [0.94, -3.46, 0.32], pka.position),
    curve(product, [-0.22, -2.3, 0.48], [-1.21, -2.46, 0.38], [-1.73, -3.36, 0.38], epac.position),
  ]
  const signal = messengers(root, downstream, 14)
  const carry = curve([1.66, -2.73, 0.62], [1.15, -2.2, 0.67], [0.86, -1.63, 0.86], product)
  const glow = light(root, code, 1.7, product)
  const dust = drift(root, 192, 15)
  return (t, { settings }) => {
    const time = settings.activity ? t : 0
    wall.g.visible = settings.anatomy
    complex.draw(settings)
    dust(time)
    const move = ease(t, 4, 13)
    complex.alpha.g.position.set(49 * move, 6.6 * move, 14 * move)
    complex.alpha.g.rotation.y = 0.38 * move
    ac.draw(move)
    const arrival = ease(t, 13, 20)
    atp.g.position.copy(point(carry, arrival))
    appear(atp.g, span(t, 11, 15, 20, 23), 1.24)
    const amp = ease(t, 18, 24)
    signal(time, amp)
    glow.material.opacity = 0.49 * amp
    draw(ease(t, 26, 33), ease(t, 35, 42))
    const view = shot(t, [
      [0, [-3.19, -1.13, 0.1], 5.83, 0.72, -0.35],
      [6, [-2.68, -1.11, 0.27], 5.83, 0.22, 0.05],
      [12, [-0.99, -1.21, 0.37], 6.67, -0.26, 0.18],
      [18, [0.32, -1.47, 0.5], 3.46, -0.19, 0.07],
      [24, [0.06, -2.47, 0.51], 6.12, 0.36, -0.13],
      [31, [1.29, -3.81, 0.57], 4.19, 0.23, 0.27],
      [40, [-1.61, -3.83, 0.41], 3.79, -0.21, 0.09],
      [47, [-0.26, -3.32, 0.13], 7.81, 0.21, 0.24],
      [55, [-1.02, -1.63, 0.13], 12.05, -0.28, 0.27],
    ])
    return {
      ...view,
      marks: {
        gs: world(complex.alpha.g, complex.alpha.center),
        cyclase: [0.16, -1.24, 0.23],
        atp: atp.g,
        camp: point(downstream[0], 0.42),
        pka,
        epac,
        membrane: [0.91, 0.17, 0.11],
      },
      tint: '#25314f',
      strip:
        t < 11
          ? 'Gs · inner face'
          : t < 23
            ? 'Adenylyl cyclase · ATP → cAMP'
            : t < 35
              ? 'PKA · one route'
              : t < 43
                ? 'Epac · a second route'
                : 'Two paths · several targets',
    }
  }
}

// Calcium and cAMP are different inputs to a secretory example. If a model
// input is missing, the outcome is covered rather than drawing zero output.
export function response(root, cases) {
  const output = group(root)
  const sac = fusion(output, 1.17)
  const membrane = bilayer(root, {
    wide: 20,
    ...sac.section,
    slots: [
      [-3.87, 0.56],
      [0, sac.section.deep],
      [3.76, 0.69],
    ],
  })
  const complex = localComplex(root, -3.87, 0.024)
  const line = curve(
    [-3.72, -1.25, 0.13],
    [-3.37, -1.55, 0.38],
    [-2.28, -1.77, 0.43],
    [-1.11, -1.15, 0.2],
  )
  const camp = messengers(root, [line], 12)
  const proteins = insulinCopies(output, insulin, 32)
  const lights = light(output, mint, 3.17, [0.04, 0.1, 0.39])
  const calcium = group(root, 3.76, 0, 0)
  const sides = []
  for (const s of [-1, 1]) {
    const blade = group(calcium, s * 0.36, 0.37, 0)
    domain(blade, '#bd89ee', [0, -0.37, 0.04], 0.304, 0.91, 0.41, s * 0.74)
    sides.push(blade)
  }
  const ionPoint = (u, j = 0) =>
    V(3.76 + 0.052 * sin(j), 1.15 - 4.19 * u, 0.17 * sin(j)).lerp(
      V(1.05, -1.36, 0.12),
      ease(u, 0.43, 1),
    )
  const ion = ell(root, tissue(sky, { glow: 0.44 }), [0, 0, 0], 0.116)
  light(ion, sky, 6.3)
  const ions = instances(root, bead, 70, tissue('#b0fafa', { glow: 0.39 }))
  const sugars = instances(root, hex, 57, tissue('#ffe09c', { glow: 0.32 }))
  const unknown = group(root, 0, 0.31, 0.42)
  ell(unknown, tissue('#4c4a75', { rim: 1.21, opacity: 0.51 }), [0, 0, -0.1], 1.88, 1.91, 1.16)
  tube(
    unknown,
    '#f0efff',
    [
      [-0.64, 0.42, 1.11],
      [-0.51, 0.82, 1.14],
      [0.16, 0.94, 1.18],
      [0.63, 0.51, 1.17],
      [0.49, 0.04, 1.19],
      [0.04, -0.36, 1.18],
      [0.01, -0.59, 1.11],
    ],
    0.115,
  )
  ell(unknown, '#f0efff', [0, -1.03, 1.08], 0.157)
  const blank = bilayer(root, { wide: 1.38, ...sac.section })
  blank.g.position.x = 3.76
  const dust = drift(root, 168, 13)
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    const selected = cases[experiment ? variant : 0]
    const evidence = selected.secretion === 'potentiation_supported'
    dust(time)
    complex.draw(settings)
    membrane.g.visible = settings.anatomy
    const ready = experiment ? 1 : span(t, 2, 9, 37, 51)
    const prime = experiment ? 1 : ease(t, 11, 22)
    const open = experiment ? 0.55 : ease(t, 22, 41)
    const { center } = sac.update(ease(t, 3, 16), open)
    camp(time, selected.camp_supported ? prime : 0)
    // A missing glucose input says nothing about voltage or calcium.
    // Mask the illustrated trigger alongside the unresolved outcome.
    calcium.visible = evidence
    blank.g.visible = !evidence && settings.anatomy
    unknown.visible = !evidence
    output.visible = evidence
    sugars.count = ions.count = 0
    proteins.clear()
    for (let i = 0; i < 19; i++) {
      const u = loop(time * 0.137 + i * 0.255)
      const w = 0.113 * (0.37 + 0.63 * ready)
      if (selected.glucose === 'elevated')
        sugars.addAt(
          [1.02 + u * 5.37, 1.44 + 0.64 * sin(i * 6.9 + time * 0.27), 0.77 * cos(i)],
          gold,
          w,
          w,
          w,
          [0.12, 0.14 * cos(time * 0.59), i + time * 0.19],
        )
    }
    for (const [i, o] of sides.entries())
      o.rotation.z = (i ? 1 : -1) * (-0.47 + 0.53 * (evidence ? ready : 0))
    ion.position.copy(ionPoint(0.07 + 0.86 * ease(t, 5.3, 14.21)))
    appear(ion, evidence ? span(t, 2, 5, 15, 18) : 0, 0.117)
    if (evidence)
      for (let j = 0; j < 15; j++) {
        const u = loop(j / 15 + time * 0.23)
        const p = ionPoint(u, j)
        const r = 0.077 * ease(ready, 0.63, 0.93) * span(u, 0, 0.08, 0.86, 1)
        if (r > 0.002) ions.addAt(p, sky, r)
      }
    let releasedPair
    lights.material.opacity = 0.48 * span(open, 0, 0.29, 0.88, 1)
    for (let i = 0; i < 32; i++) {
      const u = loop(i * 0.3428)
      const p = center
        .clone()
        .add(V(0.66 * cos(i * 5), 0.57 * sin(i), 0.48 * cos(i * 0.27)).multiplyScalar(0.35 + 0.67 * u))
      const released = ease(open, 0.11 + 0.34 * u, 0.57 + 0.42 * u)
      p.lerp(V(0.061 * sin(i), -0.27, 0.07), ease(released, 0, 0.41))
      p.lerp(V(0.08 * cos(i), 0.33, 0.03), ease(released, 0.41, 0.6))
      p.lerp(V(-3 + 6 * u, 1.64 + 0.71 * sin(i + 0.71 * time), 0.55 * cos(i)), ease(released, 0.6, 1))
      p.x += 10 * ease(t, 37 + u * 4, 50 + u * 5)
      if (i === 1) releasedPair = p
      proteins.place(p, '#bcffe3', 0.0077, [i, 0.28 * sin(time * 0.48 + i), i])
    }
    sugars.flush()
    ions.flush()
    proteins.flush()
    const view = shot(t, [
      [0, [3.66, 0.26, 0], 7.82, 0.29, 0.17],
      [7, [3.47, -0.11, 0.14], 6.32, -0.22, 0.16],
      [14, [-1.92, -1.07, 0.32], 9.97, 0.05, 0.18],
      [20, [-1.69, -0.93, 0.12], 8.28, 0.22, 0.16],
      [26, [-0.28, -0.42, 0.12], 5.16, 0.18, 0.18],
      [34, [-0.15, 0.39, 0.18], 6.68, -0.18, 0.22],
      [41, [1.14, 0.14, 0.28], 10, 0.24, 0.14],
      [47, [2.17, 0.47, 0.1], 9.71, 0.12, 0.08],
      [54, [-2.8, 0.37, 0.03], 8.63, -0.09, 0.15],
      [59, [-2.91, 0.5, 0], 9.15, 0.34, 0.11],
    ])
    if (experiment)
      Object.assign(view, { target: V(-0.35, 0.09, 0.13), span: 11.85, yaw: 0.08, pitch: 0.14 })
    return {
      ...view,
      marks: {
        calcium: ion,
        glucose: [3.13, 1.28, 0.11],
        camp: point(line, 0.46),
        receptor: [-3.51, 0, 0.16],
        glp1: world(complex.hormone.g, complex.hormone.center),
        granule: center,
        insulin: evidence ? releasedPair : unknown,
      },
      tint: '#1d334e',
      strip:
        t < 10
          ? 'Glucose · calcium trigger'
          : t < 23
            ? 'GLP-1 · amplification'
            : t < 40
              ? 'More release is supported'
              : 'The glucose context matters',
    }
  }
}
