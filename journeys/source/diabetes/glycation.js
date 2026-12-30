import {
  T,
  V,
  group,
  curve,
  point,
  bar,
  instances,
  ell,
  light,
  mesh,
  tissue,
  shot,
  loop,
  fade,
  seed,
  world,
  cos,
  sin,
  PI,
  tau,
  ease,
  span,
  gold,
  cream,
  sky,
  coral,
  mix,
} from '../metabolism/art.js'
import { disc } from '../metabolism/blood.js'
import { hex, sugar, drift } from '../metabolism/molecules.js'
import { globinRibbon, distantSurface } from '../shared/forms.js'
import shells from '../assets/prepared/globin-shells.json'
import { globinSkin, surfaceGeometry } from '../shared/density.js'
import { heme } from '../shared/shapes.js'
import { revealPath } from '../shared/reveal.js'
import chains from '../assets/prepared/2hhb.json'

// N relative to Val B1 Cα, from atoms 1071–1077 in the pinned 2HHB deposit.
const aminoTerminus = V(...chains.B[0][0]).add(V(0.51, -0.367, 1.34))

// Open a local section of the biconcave membrane. Inside, reuse reduced
// 2HHB shells. A gold mark travels with a particular beta chain.
function corpuscle(parent, n) {
  const rand = seed(159 + n * 371)
  const g = group(parent)
  const cover = { value: 0 }
  const membrane = tissue('#d8203b', { rim: 0.72, shine: 39, texture: 4.8, soft: true, opacity: 0.93 })
  const base = membrane.onBeforeCompile
  membrane.customProgramCacheKey = () => 'red-cell-section'
  membrane.onBeforeCompile = (s) => {
    base(s)
    s.uniforms.openSection = cover
    s.fragmentShader =
      'uniform float openSection;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float q=surfacePos.x+.16*surfacePos.z;
      float cut=smoothstep(-.075,.086,q)*smoothstep(.0,.127,surfacePos.y)*(1.-smoothstep(.822,.998,length(surfacePos.xz)));
      outgoingLight+=vec3(.24,.044,.01)*(1.-smoothstep(.0,.031,abs(q)))*openSection;
      diffuseColor.a*=1.-.934*openSection*cut;
      #include <opaque_fragment>`,
      )
  }
  mesh(g, disc, tissue('#8e2035', { side: T.BackSide, texture: 4.7, soft: true }))
  mesh(g, disc, membrane).renderOrder = 6
  const copies = 6
  const forms = Object.entries(shells).map(([key, data]) => {
    const geo = distantSurface(surfaceGeometry(data), 4.7)
    const tint = 'AC'.includes(key) ? '#4598af' : '#dc646f'
    return instances(g, geo, copies, tissue(tint, { rim: 0.21, shine: 28 }))
  })
  const tags = instances(g, hex, copies, tissue('#ffe894', { glow: 0.58 }))
  const positions = [V(0.54, 0.071, 0.114)]
  const sites = []
  for (let j = 0; j < 300 && positions.length < copies; j++) {
    const z = (rand() - 0.5) * 1.35,
      x = 0.151 - 0.16 * z + rand() * 0.586
    const p = V(x, 0.031 + rand() * 0.042, z)
    if (p.length() > 0.789 || positions.some((q) => p.distanceTo(q) < 0.287)) continue
    positions.push(p)
  }
  for (const [i, p] of positions.entries()) {
    const q = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), i === 0 ? 0 : rand() * tau)
    q.multiply(new T.Quaternion().setFromAxisAngle(V(1, 0, 0), -PI * 0.93))
    const s = i === 0 ? 0.00427 : 0.00373
    const tint = i === 0 ? '#ffffff' : '#dccbc0'
    for (const protein of forms) protein.addAt(p, tint, s, s, s, q)
    sites.push(
      aminoTerminus
        .clone()
        .applyQuaternion(q)
        .multiplyScalar(s)
        .add(p)
        .add(V(0, 0.049, 0)),
    )
  }
  for (const protein of forms) protein.flush()
  const site = sites[0]
  const flash = light(g, gold, 0.31, site)
  function expose(age, open) {
    cover.value = open * (n === 1 ? 1 : 0.79)
    tags.count = 0
    flash.material.opacity = 0.28 * age * open
    for (const [i, p] of sites.entries()) {
      const r = 0.065 * ease(age, i * 0.238, 0.12 + i * 0.238)
      if (r > 0.001) tags.addAt(p, '#ffe06a', r, r, r, [-PI / 2, 0.12, i])
    }
    tags.flush()
  }
  return { g, site, expose }
}
function plasma(root) {
  const background = group(root)
  const cells = instances(background, disc, 80, tissue('#ffe2df', { shine: 28, glow: 0.08 }))
  const sugar = instances(background, hex, 38, tissue('#ffe1ad', { glow: 0.36 }))
  const rand = seed(821)
  const field = Array.from({ length: 32 }, (_, i) => [
    rand() * 14 - 7,
    rand() * 9 - 4.5,
    -2.3 - rand() * 5,
    rand(),
    0.37 + 0.43 * rand(),
  ])
  const dust = drift(root, 258, 13)
  function animate(time, settings) {
    cells.count = sugar.count = 0
    background.visible = settings.anatomy
    for (const [i, [x, y, z, a, r]] of field.entries()) {
      const v = loop((x + 7) / 14 + time * 0.027) * 14 - 7
      cells.addAt([v, y, z], '#ed3548', r, r, r, [a * tau, 0.13 * time, i])
      const p = V(v, 0.68 * y, 0.49 * z + 0.9).add(
        V(0.03 * sin(time + i), 0.18 * sin(time * 0.31 + i), 0.08 * cos(time * 0.22 + i)),
      )
      sugar.addAt(p, gold, 0.038, 0.038, 0.038, [0.07, i, 2 * time * 0.13 + i])
    }
    cells.flush()
    sugar.flush()
    dust(time)
  }
  return { animate, background }
}
export function redCell(root) {
  const field = plasma(root)
  const target = corpuscle(root, 1)
  const q = target.site
  const path = curve(
    [-1.62, 1.1, -0.31],
    [-0.16, 0.79, -0.58],
    [0.43, 0.59, -0.05],
    [0.56, 0.31, 0.111],
    q,
  )
  const sugarUnit = sugar(target.g, gold, 0.052)
  light(sugarUnit.g, gold, 5)
  return (t, { settings }) => {
    const time = settings.activity ? t : 0
    field.animate(time, settings)
    target.g.rotation.set(
      0.93 + 0.34 * ease(t, 3, 14),
      0.22 * cos(time * 0.37),
      -0.21 + 0.32 * ease(t, 4, 12),
    )
    target.expose(0, ease(t, 4, 11))
    const u = ease(t, 3, 16)
    sugarUnit.g.position.copy(point(path, u))
    sugarUnit.g.rotation.x = -1.26
    const goal = world(target.g, q)
    const view = shot(t, [
      [0, [-0.25, 0.14, 0.01], 5.61, 0.42, 0.22],
      [6, [0, 0, 0.07], 3.23, -0.19, 0.21],
      [12, [0.41, 0.08, 0.15], 1.94, 0.19, 0.11],
      [17, goal, 0.66, -0.17, 0.23],
      [20, goal, 0.27, 0.12, 0.16],
    ])
    return {
      ...view,
      marks: { red: target.g, hemoglobin: goal, glucose: sugarUnit.g },
      tint: '#441832',
      backdrop: field.background,
      strip: t < 7 ? 'Red blood cell' : 'Hemoglobin · many copies',
    }
  }
}

export function glycation(root) {
  const reveal = revealPath()
  const skins = [],
    ribbons = []
  for (const [name, [points, atoms]] of Object.entries(chains)) {
    const c = 'AC'.includes(name) ? '#46bfd1' : name === 'B' ? '#ef636c' : '#bc485f'
    const skin = globinSkin(root, name, c, 1)
    const mat = tissue(c, { shine: 37 })
    reveal.soften(skin.material)
    reveal.soften(mat, 0.95)
    globinRibbon(
      root,
      mat,
      name,
      points.map((p) => V(...p)),
      1,
    )()
    skins.push(skin)
    ribbons.push(mat)
    heme(root, atoms, 1, V())
  }
  const pocket = V(...chains.B[1].find((a) => a[3] === 'Fe').slice(0, 3))
  // Coordinates relative to Val B1 Cα, from atoms 1071–1077 in the pinned 2HHB deposit.
  // The native terminus is in the structure. Chemistry beyond N is schematic.
  const ca = V(...chains.B[0][0]),
    N = aminoTerminus.clone()
  const side = ca.clone().add(V(0.562, 1.363, -0.512))
  const val = group(root)
  for (const [a, b, c] of [
    [ca, N, '#89cdff'],
    [ca, side, '#dd9069'],
    [side, ca.clone().add(V(-0.468, 2.515, -0.438)), '#f99982'],
    [side, ca.clone().add(V(1.9, 1.801, 0.09)), '#ef9278'],
  ]) {
    bar(val, c, a, b, 0.24)
    ell(val, c, b, 0.47)
  }
  const pulse = light(root, sky, 6.2, N)
  const chain = group(root)
  // Open-chain shorthand for the reaction site. Retain six carbon markers.
  const path = [
    V(0.21, -1.29, 0.69),
    V(1.65, -1.81, 0.63),
    V(1.77, -3.1, 1.46),
    V(3.21, -3.64, 1.33),
    V(3.36, -4.97, 2.14),
    V(4.78, -5.49, 1.99),
  ]
  const oxygen = group(chain)
  for (const [j, p] of path.entries()) {
    const g = j ? chain : oxygen
    ell(chain, gold, p, 0.49)
    if (j) bar(chain, cream, path[j - 1], p, 0.19)
    const q = p
      .clone()
      .add(j === 0 ? V(-1.05, -0.52, 0.06) : j % 2 ? V(0.75, 0.86, 0.72) : V(-0.8, -0.7, -0.79))
    ell(g, coral, q, 0.434)
    bar(g, '#e18a73', p, q, 0.163)
  }
  const carbonyl = bar(
    chain,
    tissue('#ffac7a'),
    path[1].clone().add(V(0.18, -0.12, 0.02)),
    path[1].clone().add(V(0.93, 0.74, 0.74)),
    0.075,
  )
  const bond = bar(root, tissue('#ffce70', { glow: 0.45 }), N, N.clone().add(path[0]), 0.197)
  const link = light(root, gold, 5.9, N.clone().add(path[0]))
  const dust = drift(root, 155, 116)
  return (t, { settings, experiment, variant }) => {
    if (experiment) t = variant ? 35 : 17.25
    const time = settings.activity ? t : 0
    const zoom = span(t, 6, 16, 34, 40)
    const contact = ease(t, 16, 23)
    const stable = ease(t, 26, 32)
    dust(time)
    chain.position.copy(N).addScaledVector(V(-1.4, -4.5, 4.35), 1 - contact)
    chain.visible = t > 12
    chain.rotation.y = (1 - contact) * 0.29
    oxygen.visible = contact < 0.89
    fade(bond, ease(contact, 0.82, 1))
    fade(carbonyl, stable)
    bond.material.color.set(stable > 0.5 ? gold : '#a8d7ff')
    link.material.opacity = (0.38 + 0.24 * stable) * contact
    pulse.material.opacity = 0.61 * span(t, 9, 14, 20, 28)
    val.visible = zoom > 0.05
    for (const [i, skin] of skins.entries()) {
      skin.material.opacity = (settings.surface ? 0.28 : 0.014) * (1 - 0.6 * zoom)
      skin.visible = settings.anatomy || i === 1
      ribbons[i].opacity = settings.anatomy || i === 1 ? 1 : 0.07
    }
    const focus = N.clone().add(V(0.98, -2.08, 1.64))
    const view = shot(t, [
      [0, [0, 0, 1], 101, 0.28, -0.28],
      [6, [4, -9, 6], 78, -0.33, -0.68],
      [11, [6, -17, 6], 45, 0.27, -0.88],
      [16, focus, 26, 0.1, -0.82],
      [23, focus, 16.5, 0.51, -0.61],
      [30, focus, 14.9, -0.2, -0.75],
      [35, focus, 18.6, 0.23, -0.97],
      [40, [3, -11, 5], 82, 0.48, -0.42],
    ])
    if (experiment) Object.assign(view, { target: focus, span: 22.5, yaw: 0.1, pitch: -0.69 })
    return {
      ...view,
      marks: {
        hemoglobin: [0, 1, 0],
        heme: pocket,
        globin: V(...chains.B[0][12]),
        valine: N,
        glucose: world(chain, path[2]),
        a1c: N.clone().add(path[0]),
      },
      beforeDraw(camera) {
        reveal.follow(camera, root, N, N.clone().add(path[5]), 7.25, settings.reveal ? zoom : 0)
      },
      tint: '#292445',
      angstrom: t < 12 ? 1 : null,
      strip:
        t < 11
          ? 'Human hemoglobin · 2HHB'
          : t < 20
            ? 'Beta chain · first valine'
            : t < 29
              ? 'Reversible early link'
              : 'A more stable glucose adduct',
    }
  }
}

// Condense turnover into a change in the age distribution. Glucose exposure
// per unit time is deliberately held constant during this comparison.
export function ages(root) {
  const field = plasma(root)
  const cells = Array.from({ length: 7 }, (_, i) => corpuscle(root, 20 + i))
  const incoming = cells.map((_, i) => (i === 2 || i === 6 || i === 3 ? null : corpuscle(root, 50 + i)))
  const places = [
    [0, 0, 0.26],
    [-2.03, 0.54, -0.38],
    [2.09, -0.57, -0.63],
    [-0.93, -1.66, 0.14],
    [1.23, 1.66, -0.02],
    [0.9, -2, -0.85],
    [-1.27, 2.17, -0.93],
  ]
  const order = [0.92, 0.61, 0.16, 0.32, 0.76, 0.48, 0.19]
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    field.animate(time, settings)
    const faster = experiment ? variant : ease(t, 21, 31)
    const together = ease(t, 6, 16)
    const visible = []
    for (const [i, c] of cells.entries()) {
      const age = mix(Math.min(0.16, order[i]), order[i], together)
      const replacement = incoming[i]
      // The modified molecules travel out with their cell. Never erase
      // accumulated marks on a surviving cell to depict faster turnover.
      const f = replacement ? ease(faster, i * 0.063, 0.58 + i * 0.063) : 0
      c.expose(age, 0.94)
      c.g.position.set(...places[i])
      c.g.position.y += 0.068 * sin(i + time * 0.39)
      c.g.position.x += f * 9
      c.g.visible = f < 1
      visible.push(f > 0.5 ? replacement.g : c.g)
      if (replacement) {
        replacement.g.visible = f > 0.001
        replacement.g.position.copy(c.g.position)
        replacement.g.position.x -= 9
        replacement.g.rotation.set(
          1.21 + 0.17 * sin(time * 0.27 + i * 0.15),
          i * 0.29,
          0.32 * sin(time * 0.13 + i),
        )
        replacement.expose(0.14 + 0.028 * i, 0.94)
      }
      c.g.rotation.set(
        1.12 + 0.21 * sin(time * 0.31 + i * 0.37),
        i * 0.31,
        0.18 * sin(i * 2 + time * 0.21),
      )
    }
    const view = shot(t, [
      [0, [0.21, 0.01, 0.12], 1.89, 0.14, 0.04],
      [7, [0.02, 0, 0.14], 3.13, -0.17, 0.24],
      [15, [0.1, 0.17, 0], 7.82, 0.26, 0.11],
      [22, [1.25, -0.21, -0.07], 5.21, 0.12, 0.07],
      [31, [0.04, 0.21, 0.08], 6.77, -0.13, 0.17],
      [40, [0.11, 0.14, 0.1], 10.74, -0.45, 0.21],
    ])
    if (experiment) Object.assign(view, { target: V(0, 0, 0.11), span: 5.54, yaw: 0.11, pitch: 0.13 })
    return {
      ...view,
      marks: {
        a1c: world(visible[0], cells[0].site),
        hemoglobin: visible[0],
        red: visible[0],
        young: visible[2],
        turnover: visible[0],
      },
      tint: '#421933',
      backdrop: field.background,
      strip: faster > 0.52 ? 'Shorter red cell survival' : 'A mixture of red cell ages',
    }
  }
}
