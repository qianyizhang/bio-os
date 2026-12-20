import {
  T,
  V,
  group,
  instances,
  bead,
  curve,
  cream,
  rod,
  ell,
  light,
  tissue,
  shot,
  world,
  ease,
  span,
  sin,
  cos,
  sky,
  gold,
} from '../metabolism/art.js'
import { protein, drift } from '../metabolism/molecules.js'
import { bilayer } from '../metabolism/membrane.js'
import { revealPath } from '../shared/reveal.js'
import native from '../assets/metabolism/6X18.json'
import analogue from '../assets/metabolism/7KI0.json'
import peptidase from '../assets/metabolism/1NU8.json'
import albumin from '../assets/metabolism/1E7H.json'

const rose = '#ff639d',
  lilac = '#b491ff'
function transparency(window, unit) {
  window.soften(unit.fill.material)
  const seen = new Set()
  for (const mesh of unit.backbone.children)
    if (!seen.has(mesh.material)) {
      window.soften(mesh.material, 0.955)
      seen.add(mesh.material)
    }
}

// The tripeptide site in 1NU8 locates the teaching window. The three beads
// spanning the scissile bond are a diagram, independent of the inhibitor.
// Residue numbers follow the GLP-1 convention. Here the last residue is 36.
export function clipping(root) {
  const a = protein(root, peptidase.A, '#478cc2', { shell: 0.64 })
  const b = protein(root, peptidase.B, '#5cadd0', { shell: 0.47 })
  const window = revealPath()
  transparency(window, a)
  transparency(window, b)
  const mouth = V(10.1, 6.1, 16.4)
  const trail = V(-0.388, -0.632, 0.671).normalize()
  const normal = V()
    .crossVectors(trail, V(1, 0, 0))
    .normalize()
  const across = V().crossVectors(trail, normal).normalize()
  const strand = [V(8.9, 11.6, 16.6), V(9.8, 8.9, 14), mouth]
  for (let j = 1; j < 28; j++) {
    const u = j * 1.742
    const r = 2.01 * ease(j, 1, 5)
    strand.push(
      mouth
        .clone()
        .addScaledVector(trail, j * 1.79 + 4.21 * ease(j, 0, 4))
        .addScaledVector(normal, r * cos(u) + 4.89 * ease(j, 8, 26) * sin(j * 0.18))
        .addScaledVector(across, r * sin(u) + 7.72 * ease(j, 9, 28)),
    )
  }
  const units = instances(
    root,
    new T.SphereGeometry(1, 23, 14),
    32,
    tissue('#fff2f9', { glow: 0.13, rim: 0.42 }),
  )
  const ties = instances(root, rod, 32)
  const site = b.markers[630]
  const marker = light(root, gold, 8.49, site)
  const glimmer = light(root, rose, 13)
  const dust = drift(root, 211, 217)
  const contact = ell(root, tissue(gold, { glow: 0.29 }), site, 1.21)
  return (t, { settings, experiment, variant }) => {
    if (experiment) t = variant ? 39 : 28
    const time = settings.activity ? t : 0
    const reach = ease(t, 10, 28)
    const cut = ease(t, 30, 38)
    const free = ease(t, 37, 56)
    const open = span(t, 7, 13, 45, 59)
    const showEnzyme = span(t, 3, 11, 46, 55)
    a.fade(showEnzyme * (settings.anatomy ? 1 : 0))
    b.fade(showEnzyme)
    for (const o of [a, b]) o.skin(showEnzyme * (settings.surface ? 0.57 : 0.02) * (0.9 - 0.62 * open))
    const slide = (1 - reach) * 31 + free * 24
    const posed = strand.map((p, i) => {
      const v = p.clone().addScaledVector(trail, slide)
      if (i < 2) v.addScaledVector(V(-0.64, 0.63, -0.32), cut * 12)
      else v.addScaledVector(trail, cut * 7)
      const k = ease(i, 3, 14)
      return v
        .addScaledVector(normal, k * 1.3 * sin(time * 0.42 + i * 0.23))
        .addScaledVector(across, k * 2.37 * cos(time * 0.21 + i * 0.21))
    })
    dust(time)
    units.count = ties.count = 0
    for (const [i, p] of posed.entries()) {
      const c = i === 0 ? '#fed49b' : i === 1 ? '#ff9d58' : i === 2 ? '#ffccdd' : rose
      const r = i < 3 ? 1.72 : 1.53
      units.addAt(p, c, r)
      if (i === 0 || (i === 2 && cut > 0.083)) continue
      ties.stick(posed[i - 1], p, i === 2 ? 0.639 : 0.61, i === 2 ? '#ffe8af' : '#f09aae')
    }
    units.flush()
    ties.flush()
    marker.material.opacity = 0.6 * open
    contact.visible = open > 0.1 && t < 43
    glimmer.position.copy(posed[1]).lerp(posed[2], 0.5)
    glimmer.material.opacity = 0.71 * span(t, 25, 29, 31, 35)
    const view = shot(t, [
      [0, posed[11], 92, 0.57, 0.19],
      [7, posed[4], 103, 1.1, -0.16],
      [14, [5, 3, 9], 171, 0.26, 0.33],
      [21, [7, 4, 18], 74, 0.86, -0.16],
      [28, [9, 8, 16], 26, 1.18, 0.09],
      [34, [8, 8, 16], 33, 0.71, 0.23],
      [40, [6, 5, 18], 44, 0.53, 0.11],
      [49, posed[4], 66, 1.25, 0.13],
      [55, posed[10], 87, 1.65, 0.08],
      [60, posed[12], 110, 1.85, -0.12],
    ])
    if (experiment) Object.assign(view, { target: V(7, 8, 17), span: 46.12, yaw: 0.86, pitch: 0.18 })
    return {
      ...view,
      marks: {
        glp1: posed[8],
        dpp: t < 19 ? [7, 10, 26] : site,
        his: posed[0],
        ala: posed[1],
        product: posed[2],
        end: posed[1],
      },
      beforeDraw(camera) {
        window.follow(camera, root, posed[0], posed[3], 8.9, settings.reveal ? open : 0)
      },
      angstrom: t > 11 && t < 20 ? 1 : null,
      tint: '#173957',
      strip:
        t < 12
          ? 'GLP-1(7–36)amide'
          : t < 22
            ? 'Human DPP-4 · 1NU8'
            : t < 32
              ? 'Cut after alanine 8'
              : 'Shorter peptide · GLP-1(9–36)amide',
    }
  }
}

// One registered receptor frame. The two deposits are independent observed
// endpoints. Approach, G-protein separation and all membrane lipids are drawn.
export function binding(root) {
  const window = revealPath()
  const complex = group(root)
  const bundles = [native, analogue].map((model, i) => {
    const g = group(complex)
    const r = protein(g, model.R, '#59c3cf', { shell: 0.39, steps: 4 })
    const ligand = protein(g, model.P, i ? lilac : rose, { shell: 0.46, steps: 8, sides: 16 })
    transparency(window, r)
    for (const j of [7, 8, 26, 34]) {
      const p = ligand.markers[j]
      ell(ligand.g, i ? (j === 8 ? gold : '#c3a5ff') : j === 8 ? '#ffaf62' : '#ff94b7', p, 1.57)
    }
    return { g, r, ligand }
  })
  const gs = group(complex)
  const alpha = protein(gs, native.A, '#da9255', { shell: 0.4 })
  const beta = protein(gs, native.B, '#a480dd', { shell: 0.43 })
  const gamma = protein(gs, native.G, '#ed7f99', { shell: 0.37 })
  const wall = bilayer(root, {
    wide: 263,
    deep: 91,
    z: -16,
    half: 16.45,
    slots: [[0, (z) => Math.max(Math.sqrt(Math.max(0, 19 ** 2 - (z + 2) ** 2)), 24 * ease(z, -5, 8))]],
    profile: (x, z) => 2.31 * sin(x * 0.051) * cos(z * 0.08),
  })
  const beam = light(root, rose, 28)
  const inside = light(root, gold, 36, [10, -25, 7])
  const dust = drift(root, 256, 331)
  return (t, { settings, experiment, variant }) => {
    const useAnalogue = experiment && variant === 1
    const selected = bundles[+useAnalogue]
    const { r, ligand } = selected
    bundles[0].g.visible = !useAnalogue
    bundles[1].g.visible = useAnalogue
    const time = settings.activity ? t : 0
    const dock = experiment ? 1 : ease(t, 11, 27)
    const open = experiment ? 1 : span(t, 14, 23, 31, 43)
    const insideView = experiment ? 0 : span(t, 34, 41, 60, 64)
    dust(time)
    wall.g.visible = settings.anatomy
    ligand.g.position.set(31 * (1 - dock), 55 * (1 - dock), 18 * (1 - dock))
    ligand.g.rotation.z = -0.33 * (1 - dock)
    ligand.skin(settings.surface ? 0.57 : 0.069)
    r.skin(settings.surface ? 0.46 * (1 - 0.46 * open) : 0.019)
    const p = world(ligand.g, ligand.markers[7])
    const q = world(ligand.g, ligand.markers[27])
    beam.position.copy(p)
    beam.material.color.set(useAnalogue ? lilac : rose)
    beam.material.opacity = 0.52 * open
    inside.material.opacity = 0.54 * insideView
    gs.visible = !useAnalogue
    for (const h of [alpha, beta, gamma]) h.skin(settings.surface ? 0.36 : 0.017)
    const view = shot(t, [
      [0, [16, 48, 0], 191, 0.53, 0.21],
      [7, [9, 31, 0], 161, 0.07, 0.15],
      [14, [15, 39, 3], 148, -0.27, 0.36],
      [20, [10, 37, 1], 112, -0.37, 0.19],
      [27, [4, 17, 1], 57, 0.57, 0.36],
      [32, [2, 15, 0], 54, 1.04, 0.24],
      [38, [4, 1, 3], 130, 0.68, 0.12],
      [46, [4, -34, 4], 136, 0.31, -0.33],
      [53, [6, -37, 7], 83, 1.07, -0.44],
      [60, [-2, -33, 3], 169, 0.76, -0.17],
    ])
    if (experiment) Object.assign(view, { target: V(2, 22, -3), span: 95, yaw: 0.51, pitch: 0.24 })
    return {
      ...view,
      marks: {
        receptor: t > 39 ? [10, -23, 3] : r.markers[276],
        glp1: q,
        agonist: q,
        drug: q,
        end: p,
        gs: alpha.center,
        alpha: alpha.markers[394],
        membrane: [36, -2, -2],
      },
      beforeDraw(camera) {
        window.follow(camera, root, p, q, 13, settings.reveal ? open : 0)
      },
      angstrom: experiment || dock > 0.991 ? 1 : null,
      tint: '#163650',
      backdrop: wall.g,
      strip:
        t < 16 ? 'Outer face · GLP-1R' : t < 36 ? 'Native complex · 6X18' : 'Inner face · G protein',
    }
  }
}

// The chemical appendage is a diagram in both views. The deposited ligand
// trace supplies the position of Lys26 only. No albumin site is inferred.
function sideChain(parent) {
  const g = group(parent)
  const links = instances(g, rod, 38)
  const atoms = instances(g, bead, 43, tissue('#f9f2ef', { glow: 0.12 }))
  const sites = []
  const spark = light(g, gold, 0.78)
  function draw(path, f) {
    g.visible = f > 0.001
    links.count = atoms.count = 0
    // Glycol units and the glutamyl connector are grouped as a spacer.
    const nodes = path.getSpacedPoints(28)
    let old
    for (const [j, p] of nodes.entries()) {
      const spacer = j < 11
      const first = 11,
        last = 28
      if (spacer) p.add(V(0.067 * cos(j * 2.1), 0, 0.059 * sin(j * 2.1)))
      else p.add(V(0, j % 2 ? 0.044 : -0.044, 0.018 * cos(j)))
      const k = ease(f, (j - 0.5) / 30, (j + 1.5) / 30)
      const c = spacer ? (j % 2 ? '#50cbdc' : '#9ecbf6') : j === first || j === last ? '#ff9364' : gold
      const r = (spacer ? 0.087 : 0.066) * k
      sites[j] = p
      if (r > 0.001) {
        atoms.addAt(p, c, r)
        if (old) links.stick(old, p, r * 0.61, c)
      }
      old = p
    }
    spark.position.copy(nodes[28])
    spark.material.opacity = 0.39 * ease(f, 0.83, 1)
    atoms.flush()
    links.flush()
    return { spacer: sites[6], lipid: sites[20], end: sites[28] }
  }
  return { g, draw }
}

// Native GLP-1(7–37) is the sequence comparator here. The extra C-terminal
// glycine is shown only in this sequence picture, not in the 7KI0 structure.
export function design(root) {
  const strand = group(root)
  const count = 31
  const spots = Array.from({ length: count }, (_, i) => {
    const a = i * 1.731
    return V((i - 15) * 0.402, 0.327 * sin(a), 0.31 * cos(a))
  })
  const nodes = instances(
    strand,
    new T.SphereGeometry(1, 18, 13),
    42,
    tissue('#fff2fa', { glow: 0.16 }),
  )
  const rods = instances(strand, rod, 56)
  const anchor = spots[26 - 7],
    change = spots[8 - 7],
    right = spots[34 - 7]
  const tail = sideChain(strand)
  const flares = [
    light(strand, gold, 1.91, change),
    light(strand, sky, 1.92, anchor),
    light(strand, sky, 1.81, right),
  ]
  const dust = drift(root, 198, 22)
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    const a = experiment ? variant : ease(t, 12, 18)
    const b = experiment ? variant : ease(t, 22, 28)
    const attach = experiment ? variant : ease(t, 31, 44)
    const edited = experiment ? variant : ease(t, 46, 53)
    strand.rotation.z = 0.056 * sin(time * 0.2)
    strand.rotation.y = 0.067 * cos(time * 0.28)
    dust(time)
    nodes.count = rods.count = 0
    for (const [i, p] of spots.entries()) {
      const c = new T.Color(rose).lerp(new T.Color(lilac), edited)
      if (i === 0) c.set('#ffb986')
      if (i === 1) c.set('#ff9757').lerp(new T.Color(gold), a)
      if (i === 19 || i === 27) c.set('#66d3ee')
      if (i === 27) c.lerp(new T.Color('#95ebc2'), b)
      const r = [1, 19, 27].includes(i) ? 0.266 : 0.231
      nodes.addAt(p, c, r)
      if (i > 0) rods.stick(spots[i - 1], p, 0.118, i === 2 ? '#ffbd80' : '#e1a0dc')
    }
    if (a > 0.001) {
      const v = change.clone().add(V(-0.25, 0.24, 0.14))
      rods.stick(change, v, 0.091 * a, cream)
      nodes.addAt(v, cream, 0.151 * a)
    }
    if (b > 0.001) {
      const v = right.clone().add(V(0.13, 0.39, 0.09))
      rods.stick(right, v, 0.08 * b, '#96f2bc')
      nodes.addAt(v, '#94e1b9', 0.14 * b)
    }
    nodes.flush()
    rods.flush()
    const path = curve(
      anchor,
      anchor.clone().add(V(0.14, -0.66, 0.26)),
      [1.42, -1.21, 0.61],
      [2.04, -1.73, 0.65],
      [2.94, -1.66 + 0.12 * sin(time * 0.53), 0.53],
      [4.28, -2.24 + 0.19 * sin(time * 0.53), 0.39 * cos(time * 0.33)],
    )
    const axis = tail.draw(path, attach)
    flares[0].material.opacity = 0.53 * span(t, 8, 13, 18, 22)
    flares[1].material.opacity = 0.55 * span(t, 26, 31, 34, 39)
    flares[2].material.opacity = 0.51 * span(t, 20, 24, 28, 33)
    const view = shot(t, [
      [0, [0, 0, 0], 17.4, 0.42, 0.14],
      [7, [-0.46, 0, 0.04], 14.4, -0.19, 0.23],
      [14, [-5.11, 0.12, 0.09], 3.58, -0.25, 0.13],
      [18, [-4.87, 0, 0], 4.24, 0.18, 0.13],
      [21, [-0.14, 0.01, 0.06], 15.47, 0.23, 0.27],
      [25, [4.62, 0.06, 0.29], 4.76, 0.18, 0.06],
      [31, [1.72, -0.17, 0.01], 4.87, -0.15, 0.23],
      [37, [1.77, -0.77, 0.13], 4.21, -0.24, 0.17],
      [44, [2.71, -1.36, 0.24], 5.47, 0.16, 0.14],
      [51, [0.51, -0.79, 0.12], 15.5, 0.33, 0.32],
      [58, [0, -0.44, 0.09], 16.1, -0.15, 0.14],
      [65, [1.8, -1.03, 0.37], 8.34, 0.26, 0.07],
    ])
    if (experiment)
      Object.assign(view, { target: V(-0.03, -0.58, 0.13), span: 14.74, yaw: 0.08, pitch: 0.14 })
    return {
      ...view,
      marks: {
        glp1: world(strand, spots[14]),
        ala: world(strand, change),
        aib: world(strand, change),
        lys: world(strand, anchor),
        arginine: world(strand, right),
        spacer: world(strand, axis.spacer),
        lipid: world(strand, axis.lipid),
        drug: world(strand, anchor),
      },
      tint: '#302748',
      strip:
        t < 11
          ? 'Native template · GLP-1(7–37)'
          : t < 21
            ? '8 · alanine → Aib'
            : t < 29
              ? '34 · lysine → arginine'
              : t < 38
                ? '26 · attach at lysine'
                : t < 47
                  ? 'Spacer + 18-carbon diacid'
                  : 'Semaglutide · a GLP-1 analogue',
    }
  }
}

export function carrierProtein(root) {
  const model = protein(root, albumin.A, '#5fa9de', { shell: 0.58 })
  model.g.scale.setScalar(0.078)
  model.g.position.set(1.79, -0.08, -0.53)
  const passenger = protein(root, analogue.P, lilac, { shell: 0.39, steps: 7, sides: 12 })
  passenger.g.scale.setScalar(0.078)
  const tail = sideChain(root)
  const dust = drift(root, 208, 21)
  const rim = light(root, gold, 1.91)
  return (t, { settings, experiment, variant }) => {
    const time = settings.activity ? t : 0
    const bound = experiment ? variant : span(t, 7, 19, 31, 43)
    dust(time)
    model.skin(settings.surface ? 0.48 : 0.02)
    passenger.skin(settings.surface ? 0.48 : 0.04)
    model.g.rotation.y = -0.17 + 0.09 * cos(time * 0.41)
    passenger.g.rotation.set(0.18, 0.05, 0.44 + 0.39 * (1 - bound))
    passenger.g.position.set(
      -4.42 + 1.27 * bound,
      -1.57 + 0.17 * sin(0.63 * time),
      1.19 + 0.12 * cos(0.42 * time),
    )
    const attach = world(passenger.g, passenger.markers[26])
    const center = world(passenger.g, passenger.center)
    const connection = V(-1.83 + 1.84 * bound, -0.13, 0.41 + 0.57 * (1 - bound))
    const axis = tail.draw(
      curve(
        attach,
        attach.clone().add(V(0.63, 0.24, 0.16)),
        [-2.77, 0.63, 1.14],
        [-2.32, 0.08, 1.33],
        [-1.96, 0.02 + 0.21 * sin(time * 0.43), 1.25],
        connection,
      ),
      1,
    )
    rim.position.copy(connection)
    rim.material.opacity = 0.41 * bound
    const view = shot(t, [
      [0, [-2.23, 0.32, 0.36], 8.67, 0.19, 0.18],
      [6, [0, 0.14, 0.41], 12.46, 0.49, 0.26],
      [12, [0.74, 0.18, 0], 10.4, 0.19, 0.11],
      [19, [-0.13, -0.11, 0.36], 6.97, -0.45, 0.12],
      [25, [-0.97, 0.24, 0.46], 6.09, -0.34, 0.15],
      [33, [-0.18, -0.07, 0.21], 11.76, 0.26, 0.25],
      [41, [-2.11, 0.2, 0.71], 9.32, -0.14, 0.24],
      [47, [-3.26, 0.12, 1], 6.04, 0.18, 0.11],
    ])
    if (experiment)
      Object.assign(view, { target: V(-0.44, 0.16, 0.23), yaw: -0.11, pitch: 0.15, span: 11.6 })
    return {
      ...view,
      marks: {
        drug: center,
        albumin: [1.86, 0.11, 0.58],
        lys: attach,
        lipid: axis.lipid,
        bound: connection,
      },
      tint: '#1d2f54',
      strip:
        t < 9
          ? 'In blood · serum albumin'
          : t < 33
            ? 'Reversible association · schematic'
            : 'Bound and unbound forms',
    }
  }
}
