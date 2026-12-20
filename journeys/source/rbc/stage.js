import { screenPoint } from '../shared/camera/orbit.ts'
import { revealPath } from '../shared/reveal.js'
import { sinus, phagocyte, exitCoat, transferrin } from './recycling.js'
import {
  T,
  V,
  PI,
  TAU,
  sin,
  cos,
  clamp,
  mix,
  ease,
  span,
  occupancy,
  passageAt,
  group,
  seed,
  disc,
  dividingPair,
  hemoglobin,
  channel,
  airSac,
  muscle,
  gold,
  mint,
} from './geometry.js'
import { mesh, ball, tube, batch } from '../shared/shapes.js'
import { bodyMap, marrow } from './torso.js'
import { circuit } from './circuit.js'
import { openingEnd } from './route.js'
import { chip } from '../shared/forms.js'
import { erythroblast } from '../shared/erythroblast.js'

export function stage(canvas, earlierWall) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(31, 1, 0.1, 130)
  world.fog = new T.FogExp2(0x0a1726, 0.018)
  world.add(new T.HemisphereLight(0xffeff1, 0x9e8cb5, 1.05))
  for (let [c, i, x, y, z] of [
    [0xffe7d7, 2.07, -5, 6, 4],
    [0x8ce0ff, 3.15, 1, 4, -6],
    [0xff816b, 1.45, 4, -2, 2],
  ]) {
    const lamp = new T.DirectionalLight(c, i)
    lamp.position.set(x, y, z)
    world.add(lamp)
  }
  // A depth-separated veil dims the wider shot when the camera enters a heme pocket.
  const veil = mesh(
    world,
    new T.PlaneGeometry(220, 220),
    new T.MeshBasicMaterial({ color: 0x0c1020, transparent: true, depthWrite: false }),
  )
  veil.renderOrder = -5
  const root = group(world),
    body = bodyMap(root),
    niche = marrow(root),
    pair = dividingPair(root),
    helper = phagocyte(root)
  const early = group(root),
    cell = erythroblast(early, group, (_, m) => m, seed(1832))
  cell.spot.scale.setScalar(0.13)
  const bud = exitCoat(cell.body, cell.nuc)
  const hb = hemoglobin(root)
  const born = disc(root),
    throat = channel(root)
  // Keep the far, concave half behind the gas, even when its near side
  // becomes translucent. The channel must not show through the disc.
  const farWall = new T.Mesh(
    born.geometry,
    new T.MeshPhongMaterial({
      side: T.BackSide,
      color: '#88303c',
      transparent: true,
      depthWrite: false,
      shininess: 8,
    }),
  )
  root.add(farWall)
  farWall.renderOrder = -3
  const membrane = revealPath(2)
  membrane.soften(born.material, 0.89)
  const wallWindow = revealPath()
  wallWindow.soften(throat.wall.material, 0.34)
  throat.wall.renderOrder = -14
  const exitWindow = revealPath()
  // Limit the reveal to the outer membrane and its rim.
  const boundary = [cell.boundary]
  exitWindow.soften(cell.boundary.material, 0.93)
  const heartScene = circuit(root, body, born, body.reveal, earlierWall)
  const lung = airSac(root),
    tissue = muscle(root)
  const tf = transferrin(root),
    recycle = tf.g
  const iron = ball(root, gold, 0.17)
  const cupWindow = revealPath()
  cupWindow.soften(helper.cell.material, 0.94)
  const slit = sinus(root)
  const oxygenated = new T.Color('#f44736')
  const background = group(root)
  const blood = Array.from({ length: 8 }, (_, i) => disc(background, i % 2 ? '#98283a' : '#b13345', 22))
  const gases = group(root)
  const oxygen = Array.from({ length: 5 }, () => {
    const gas = group(gases)
    for (let sign of [-1, 1])
      ball(gas, mint, 0.085, V(sign * 0.065, 0, 0)).material.emissive.setHex(0x3d8a72)
    return gas
  })
  const compare = group(root),
    normal = disc(compare),
    variant = disc(compare),
    fibers = group(compare)

  const fiberMeshes = []
  for (let j = -3; j <= 3; j++) {
    const pts = Array.from({ length: 36 }, (_, i) => V((i / 35 - 0.5) * 1.62, j * 0.052, 0))
    fiberMeshes.push([j, tube(fibers, j % 2 ? '#ffb383' : '#fce4ab', pts, 0.014, 36)])
  }
  let lastFiber = -1
  const dust = batch(world, 730, chip),
    rng = seed(262)
  for (let i = 0; i < 730; i++) {
    let size = 0.007 + 0.022 * rng()
    dust.put(V((rng() - 0.5) * 32, (rng() - 0.5) * 18, -6 - rng() * 15), '#627492', size, size, size)
  }
  // Isolate each shot's opacity from the shared material cache.
  const faded = new WeakMap()
  function dissolve(node, alpha) {
    if (!node.material) return
    let src = node.material
    let record = faded.get(src)
    if (!record) {
      const copy = src.clone()
      copy.onBeforeCompile = src.onBeforeCompile
      copy.customProgramCacheKey = src.customProgramCacheKey
      record = { src, copy }
      faded.set(src, record)
      faded.set(copy, record)
    }
    let { copy, src: base } = record
    copy.opacity = base.opacity * alpha
    copy.transparent = base.transparent || alpha < 0.999
    copy.depthWrite = base.depthWrite && alpha >= 0.999
    node.material = copy
  }
  const environment = [lung, tissue, background]

  for (const item of environment)
    item.traverse((m) => {
      if (!m.material) return
      const k = m.material
      const copy = k.clone()
      copy.onBeforeCompile = k.onBeforeCompile
      copy.customProgramCacheKey = k.customProgramCacheKey
      copy.transparent = true
      copy.depthWrite = false
      m.material = copy
      m.renderOrder = -10
    })
  const a = (name, o, pos, x, y, focus = V(), radius = 2, when = () => true) => ({
    name,
    o,
    pos,
    x,
    y,
    focus,
    radius,
    when,
  })
  const anchor = (name, target, p, x, y, r, when) => a(name, target, p, x, y, p, r, when)
  const mapActors = [
    anchor('Kidneys', body.g, body.kidney, 0.82, 0.36, 2.2, (s) => s < 17),
    anchor('Signal', body.tracer, V(), 0.42, 0.46, 2.1, (s) => s >= 16 && s < 34),
    anchor('Femur', body.pin, V(), 0.81, 0.65, 2.7, (s) => s < 9 || (s >= 25 && s < 41)),
    anchor('Marrow', body.pin, V(), 0.81, 0.48, 2.4, (s) => s >= 41 && s < 51),
    anchor('Precursor', pair.g, V(), 0.8, 0.31, 3, (s) => s >= 51),
    anchor('Signal', body.cue, V(), 0.42, 0.37, 3, (s) => s >= 53 && s < 61),
  ]
  const cellActors = [
    anchor('Nucleus', cell.nuc, V(), 0.42, 0.22, 2.1, (t) => t < 121),
    anchor('Ribosomes', cell.cluster, V(), 0.82, 0.57, 1.2, (t) => t < 121),
    anchor('Hemoglobin', hb.g, V(), 0.82, 0.33, 3.7, (t) => t >= 119),
  ]
  const passage = (site) => [
    anchor(
      site,
      site === 'Air sac' ? lung : tissue,
      site === 'Air sac' ? V(0, 4.33, 0.33) : V(0, -4.1, 0.2),
      0.79,
      site === 'Air sac' ? 0.22 : 0.66,
      2.4,
    ),
    anchor('Oxygen', oxygen[0], V(), 0.41, 0.38, 3),
    anchor('Oxygen', hb.guests[3], V(), 0.43, 0.6, 1.4),
    anchor('Red cell', born, V(), 0.81, 0.57, 2.3),
    anchor('Heme', hb.markers[3], V(), 0.41, 0.28, 1.3),
    anchor('Hemoglobin', hb.g, V(), 0.82, 0.55, 3.65),
  ]
  const actors = [
    mapActors,
    [
      anchor('Precursor', pair.g, V(), 0.74, 0.22, 3, (t) => t < 75),
      anchor('Macrophage', helper.g, V(), 0.405, 0.31, 2.35),
      anchor('Daughter', pair.g, V(2.55, 0, 0), 0.81, 0.62, 2.2, (t) => t >= 74),
    ],
    cellActors,
    [
      anchor('Nucleus', cell.nuc, V(), 0.41, 0.21, 1.8, (t) => t < 172),
      anchor('Reticulocyte', early, V(1.3, -0.8, 0.4), 0.82, 0.6, 3, (t) => t > 152),
      anchor('Macrophage', helper.g, V(), 0.412, 0.64, 2.6, (t) => t > 155),
    ],
    [
      anchor('Reticulocyte', born, V(), 0.8, 0.23, 2.2, (t) => t < 200),
      anchor('Remnants', cell.cluster, V(), 0.41, 0.36, 1.9, (t) => t < 206),
      anchor('Red cell', born, V(), 0.8, 0.55, 2.2, (t) => t >= 199),
    ],
    [
      anchor('Rim', born, V(0.88, 0.45, 0), 0.79, 0.26, 1.6),
      anchor('Center', born, V(0, 0, 0.15), 0.41, 0.56, 1.9),
    ],
    passage('Air sac'),
    [
      anchor('Red cell', born, V(), 0.42, 0.28, 2.3),
      anchor('Throat', throat.g, V(0, 1.25, 0.02), 0.8, 0.27, 3.3),
    ],
    passage('Tissue'),
    [
      anchor('Spleen', body.g, body.spleen, 0.78, 0.33, 1.7, (t) => t < 453),
      anchor('Slit', slit, V(1.76, 0, 0), 0.78, 0.44, 3.6, (t) => t >= 451 && t < 476),
      anchor('Red cell', born, V(), 0.4, 0.26, 2, (t) => t >= 451 && t < 479),
      anchor('Macrophage', helper.g, V(), 0.82, 0.59, 2.4, (t) => t > 467),
    ],
    [
      anchor('Iron', iron, V(), 0.42, 0.25, 1.9, (t) => t < 526),
      anchor('Transferrin', recycle, V(), 0.81, 0.59, 1.55, (t) => t >= 507 && t < 526),
      anchor('Marrow', niche, V(2.5, 1, -4), 0.8, 0.25, 4, (t) => t >= 517),
      anchor('Precursor', pair.g, V(), 0.795, 0.58, 2.7, (t) => t >= 525),
    ],
  ]
  let width, height, narrow
  function resize(w, h) {
    width = w
    height = h
    narrow = innerWidth <= 720
    camera.aspect = w / h
    renderer.setPixelRatio(Math.min(2, Math.max(devicePixelRatio, Math.min(1.5, 1920 / w))))
    renderer.setSize(w, h, false)
  }
  function show(m, s = 1, x = 0, y = 0, z = 0) {
    m.visible = s > 0.0001
    m.scale.setScalar(Math.max(0.00001, s))
    m.position.set(x, y, z)
  }
  function render(frame, state) {
    const { t, sec } = frame
    const { mode, reduce, yaw, pitch, zoom, settings, selected, sickle } = state
    born.material.userData.light.value = 0
    born.material.depthWrite = true
    born.renderOrder = 0
    born.material.side = T.DoubleSide
    const recovery = settings.reveal ? span(t, 484, 486, 487, 490) : 0
    if (helper.cell.material.transparent !== recovery > 0) helper.cell.material.needsUpdate = true
    helper.cell.material.transparent = recovery > 0
    helper.cell.material.depthWrite = !recovery
    helper.cell.renderOrder = 3
    const closeCell = ease(t, 177, 187)
    const extrusion = settings.reveal ? span(t, 143, 151, 168, 176) : 0
    const openShell = extrusion > 0 || closeCell > 0
    for (const m of boundary) {
      if (m.material.transparent !== openShell) m.material.needsUpdate = true
      m.material.transparent = openShell
      m.material.depthWrite = !openShell
      m.material.opacity = 1 - closeCell
      m.visible = closeCell < 1
    }
    const oxygenSpan = span(t, 264, 268, 278, 282) + span(t, 423, 428, 434, 439)
    const exchange = Boolean(settings.reveal && oxygenSpan > 0 && !frame.trip)

    const still = reduce ? 0 : t
    const gasIn = span(t, 275, 289, 327, 338),
      gasOut = span(t, 395, 406, 418, 429),
      inside = Math.max(gasIn, gasOut)
    const protein = span(t, 115, 124, 130, 136),
      micro = reduce ? Number(Math.max(inside, protein) > 0.52) : Math.max(inside, protein)
    const entry = ease(sec, 36, 40),
      leaveBody = span(t, 436, 447, 450, 457)
    const exit = ease(t, 153, 166),
      mature = ease(t, 187, 217)
    const focus = V(0, 0, 0)
    let d = 16.7,
      pan = 0.18 * sin(still * 0.059),
      tilt = 0.12 * cos(still * 0.071),
      roll = 0.043 * sin(still * 0.05)
    for (let o of root.children) o.visible = false
    dust.visible = settings.activity
    dust.rotation.z = still * 0.004

    root.rotation.set(pitch, yaw, 0, 'YXZ')

    const macro = helper.g
    let nestSize = 1,
      origin = V()
    if (sec < openingEnd || leaveBody > 0 || frame.arriving) {
      const framing = body.update(
        frame.arriving ? { ...frame, t: 447 } : frame,
        settings,
        reduce || frame.arriving,
      )
      if (sec < openingEnd) {
        nestSize = framing.nestSize
        origin = framing.nestOrigin
      }
      d = framing.d
      const weight =
        sec < openingEnd ? 1 - frame.match : Math.max(leaveBody, span(t, 496, 499, 500, 502))
      pan = mix(pan, framing.pan, weight)
      tilt = mix(tilt, framing.tilt, weight)
      roll *= 1 - weight
      if (frame.arriving) pan = tilt = roll = 0
    }
    if ((sec >= 36 && t < 210) || t >= 516) {
      const open = t > 516 ? ease(t, 516, 528) : entry * (1 - ease(t, 173, 187))
      show(
        niche,
        nestSize,
        origin.x,
        origin.y,
        origin.z - 10 * protein - (t > 516 ? 10 * (1 - open) : 0),
      )
      niche.visible = settings.anatomy && open > 0.001
      niche.expose((settings.opacity * open) / 27)
      if (t < 99 || t >= 516) {
        let birth = t > 516 ? ease(t, 524, 535) : nestSize * (1 + 0.45 * ease(t, 89, 99))
        let target = t > 516 ? 0 : ease(t, 75, 93)
        show(pair.g, birth, origin.x - 2.57 * birth * target, origin.y, origin.z)
        pair.animate(t > 516 ? 51 : t)
        if (t >= 47 && t < 90) d += 2.8 * span(t, 62, 73, 79, 90)
        if (t > 49 && t < 90) {
          show(macro, 0.82, -4.0, -0.42, -2.6 - 20 * (1 - span(t, 49, 55, 71, 90)))
          macro.rotation.set(0.15, 1.09, 0.12)
          helper.hand(0)
        }
      }
      if (t >= 94 && t < 210) {
        // Close the cut on the same cell. The residual machinery stays
        // inside the reticulocyte and fades as it matures.
        const cellSize = (0.51 + 0.3 * ease(t, 90, 99)) * (1 - 0.18 * closeCell - 0.2 * mature)
        show(
          early,
          cellSize,
          1.24 * exit * (1 - closeCell),
          -0.38 * closeCell * (1 - mature),
          -21 * protein,
        )
        cell.shell.traverse((o) => {
          if (o !== cell.boundary) dissolve(o, 1 - ease(t, 193, 210))
        })
        cell.body.rotation.y = -0.17 + 0.14 * sin(still * 0.13)
        cell.nuc.scale.setScalar(1 - 0.57 * ease(t, 132, 151))
        cell.nuc.position.set(
          -0.64 - 1.07 * ease(t, 141, 152) - 4.55 * exit,
          0.18 - 0.31 * exit,
          0.32 + 2.17 * span(t, 147, 156, 160, 169),
        )
        cell.spot.visible = t < 140
        cell.portal.visible = t < 138
        bud(t)
        cell.body.rotation.y = mix(cell.body.rotation.y, 0.05, ease(t, 141, 149))
        if (t >= 138 && t < 181) d += span(t, 145, 154, 169, 181) * 3.4
        if (t >= 153) {
          const grab = ease(t, 166, 178)
          show(
            macro,
            1.07 * span(t, 153, 162, 175, 184),
            -4.16,
            -0.26,
            -4.4 + 3.35 * ease(t, 160, 171) - 18 * (1 - span(t, 153, 163, 175, 186)),
          )
          macro.rotation.set(0, 0.27, 0)
          helper.hand(grab)
          cell.nuc.visible = t < 178
          if (grab > 0.82) cell.nuc.scale.multiplyScalar(1 - ease(grab, 0.82, 1))
        } else cell.nuc.visible = true
      }
    }
    if (t >= 177 && t < 445 && !frame.arriving) {
      const passage = passageAt(t),
        { rx, pinch } = passage
      const main = 1 - ease(t, 435, 445)
      const x = 1.24 * (1 - closeCell) + passage.x
      const edge = span(t, 226, 235, 240, 249)
      const turn = span(t, 217, 228, 247, 258)
      const r = mix(2.48, 1.98, mature) + turn * 0.88
      // Push into the membrane with the selected oxygen. A widening opening
      // hands off to the protein at the same depth instead of retreating
      // the cell while a giant molecule flies toward it.
      const entry = reduce ? Math.round(inside) : inside
      const approach = ease(entry, 0, 0.87)
      show(born, r * main * (1 + 3.4 * approach), x, -0.38 * closeCell * (1 - mature), 0)
      if (entry >= 0.9) born.visible = false
      born.deform(1 - mature, pinch, 0)
      born.rotation.set(
        mix(0.54 + 0.23 * sin(still * 0.122), 1.34, edge) * (1 - rx),
        0.29 * sin(still * 0.083) * (1 - rx),
        0.15 * sin(still * 0.093) * (1 - rx),
      )
      born.material.transparent = mature < 0.95 || exchange || entry > 0
      if (exchange || entry > 0) {
        born.material.side = T.FrontSide
        born.material.depthWrite = false
        born.renderOrder = 9
      } else born.renderOrder = mature < 0.95 ? 8 : 0
      born.material.opacity = closeCell * (0.43 + 0.57 * mature) * (1 - ease(entry, 0.23, 0.9))
      if (born.visible && (exchange || entry > 0)) {
        farWall.visible = true
        farWall.position.copy(born.position)
        farWall.rotation.copy(born.rotation)
        farWall.scale.copy(born.scale)
        farWall.material.opacity = 0.98 * (1 - ease(entry, 0.34, 0.87))
      }
      born.material.color.set('#ab273b').lerp(oxygenated, span(t, 292, 312, 402, 426))
      focus.x = x * 0.68 * closeCell
      const inLung = span(t, 249, 261, 335, 350),
        inTissue = span(t, 381, 396, 431, 444)
      if (t < 228 || t >= 246) {
        let v = span(t, 179, 194, 217, 228) + span(t, 246, 263, 435, 445)
        let pipePos = -20 * (1 - v) - 18 * inside
        const pinchView = span(t, 332, 338, 395, 403)
        show(throat.g, 1, passage.center, 0, pipePos)
        throat.g.visible = settings.anatomy && v > 0
        throat.g.traverse((o) => dissolve(o, v))
        throat.run(still, x - passage.center, pinch)
        if (inLung > 0) {
          show(lung, 1, 0, 6 * (1 - inLung), pipePos - 26 * (1 - inLung))
          focus.y = 1.91 * inLung * (1 - inside)
        }
        if (inTissue > 0) {
          show(tissue, 1, 0, -6 * (1 - inTissue), pipePos - 26 * (1 - inTissue))
          focus.y = -1.24 * inTissue * (1 - inside)
        }
        d = mix(d, 17.3 - 3.7 * pinch, rx) + 4.14 * Math.max(inLung, inTissue) + 0.91 * inLung
        lung.visible = lung.visible && settings.anatomy
        tissue.visible = tissue.visible && settings.anatomy
        for (const [layer, amount] of [
          [lung, inLung],
          [tissue, inTissue],
        ])
          if (layer.visible)
            layer.traverse((o) => {
              if (o.material)
                o.material.opacity = Math.min(
                  0.92,
                  (settings.opacity * amount) / (layer === lung ? 26 : 28),
                )
            })
        if (settings.activity && v > 0.1) {
          show(background, 1, 0, 0, pipePos - 1.62 - 22 * pinchView)
          background.visible = pinchView < 0.97
          background.traverse((o) => {
            if (o.material)
              o.material.opacity = Math.min(0.92, (settings.opacity * v * (1 - pinchView)) / 47)
          })
          blood.forEach((cell, i) => {
            let sign = i % 2 ? 1 : -1,
              dist = 5 + Math.floor(i / 2) * 3.83 + 0.43 * sin(still * 0.4 + i)
            cell.position.set(sign * dist, 0.55 * sin(still * 0.24 + i), -0.17 * cos(i))
            cell.scale.setScalar(1.44)
            cell.rotation.set(
              0.57 + 0.57 * sin(still * 0.16 + i * 2.4),
              0.67 * cos(i * 3.6 + 0.07 * still),
              0.76 * i,
            )
          })
        }
      }
      if (inLung || inTissue) {
        const uptake = t < 350
        const amt = oxygenSpan * (reduce ? 1 - micro : 1)
        show(gases, amt > 0.01 ? 1 : 0, 0, 0, 0)
        oxygen.forEach((m, i) => {
          const f = reduce ? 0.5 : (t * 0.19 + i * 0.197) % 1
          // Enter and leave in cell-local coordinates. The carrier side
          // rotates with the disc, while the tissue end stays at the wall.
          const x = ((i % 5) - 2) * 0.44 + 0.1 * sin(11 * f + i)
          const way = uptake ? f : 1 - f
          m.position
            .set(x * 0.69, uptake ? 0.22 : -0.22, 0.05 * cos(i))
            .applyEuler(born.rotation)
            .lerp(V(x, uptake ? 4.5 : -4.55, -0.04 + 0.16 * cos(i)), 1 - way)
          m.rotation.z = t * 0.6 + i
          m.scale.setScalar(amt * 1.46 * sin(PI * f))
        })
        const label = actors[uptake ? 6 : 8][1]
        label.o = oxygen.reduce((x, y) => (x.scale.x >= y.scale.x ? x : y))
        label.o.visible = label.o.scale.x > 0.16
        oxygen.forEach((m) => (m.visible = m.scale.x > 0.03))
      }
    }
    let pocketExposure = 0
    if (micro > 0) {
      show(hb.g, micro, 0, 0, protein > 0 ? 1.3 * (1 - micro) : 0)
      hb.g.rotation.set(0.23 * sin(still * 0.09), 0.095 * still, 0.12 * sin(still * 0.085))
      const opening =
        selected && ['Heme', 'Oxygen'].includes(selected.name)
          ? 1
          : span(t, 288, 295, 318, 327) + span(t, 399, 405, 417, 424)
      const pocket = selected || reduce ? 0 : span(t, 303, 310, 313, 320) + span(t, 401, 406, 412, 421)
      pocketExposure = settings.reveal ? opening : 0
      hb.update(occupancy(t), camera, pocketExposure, settings.surface)
      const which = clamp(Math.floor(4 * occupancy(t) - 0.21), 0, 3)
      const pocketLabels = actors[t < 350 ? 6 : 8]
      pocketLabels[2].o = hb.guests[which]
      const leftmost = hb.markers.reduce((a, b) =>
        a.position.clone().applyQuaternion(hb.g.quaternion).x <
        b.position.clone().applyQuaternion(hb.g.quaternion).x
          ? a
          : b,
      )
      pocketLabels[4].o = pocket > 0.5 ? hb.markers[3] : leftmost
      focus.lerp(hb.markers[3].position.clone().applyQuaternion(hb.g.quaternion), 0.95 * pocket)
      d = mix(d, 14.8 - 7.35 * pocket, micro)
    }
    if (t >= 449 && t < 502) {
      const enter = ease(t, 451, 458),
        eat = ease(t, 469, 484)
      const near = ease(t, 453, 466)
      show(slit, 1, 0, 0, -28 * (1 - enter) - 20 * eat)
      slit.visible = enter > 0.01 && t < 484 && settings.anatomy
      slit.traverse((o) => dissolve(o, enter * (1 - eat)))
      slit.position.x = 6 * (1 - enter + eat)
      const x = mix(-3.1, -0.32, near) - 0.52 * ease(t, 465, 470) + 0.84 * eat
      const dissolveCell = ease(t, 485, 490)
      show(born, 1.52 * enter * (1 - 0.49 * dissolveCell), x, 0, 0.22)
      if (dissolveCell >= 1) born.visible = false
      born.deform(0, 0, 0, near * (1 - ease(t, 466, 471)))
      born.material.transparent = dissolveCell > 0
      born.material.depthWrite = true
      born.renderOrder = -2
      born.material.opacity = 1 - dissolveCell
      born.material.color.set('#ab3246')
      born.rotation.set(0.52 * (1 - near), 0.13 * (1 - near), 0)
      show(
        macro,
        1.36 * span(t, 461, 471, 491, 502),
        x - 0.2,
        0,
        -1.64 - 16 * (1 - ease(t, 463, 473)) - 18 * ease(t, 491, 502),
      )
      macro.rotation.set(0, 0.13, 0)
      helper.hand(eat)
    }
    if (t >= 480) {
      const carry = span(t, 499, 511, 519, 526)
      const k = span(t, 485, 489, 529, 535)
      const next = ease(t, 492, 499)
      show(iron, 0.156 * k, -0.12 * next, 1.3 * next, 0.77 + 1.74 * ease(t, 487, 490) - 1.13 * next)
      if (t >= 499) tf.update(iron, t, carry, reduce)
      d = mix(d, 13.5, carry)
    }
    if (t >= 532) {
      const wide = ease(t, 532, 540)
      d += wide * 12
      if (settings.activity) {
        show(background, 1, 0, 0, -15 * (1 - wide))
        blood.forEach((other, i) => {
          const a = (TAU * i) / 8 + 0.055 * still
          other.scale.setScalar(wide * 1.38)
          other.position.set(7.7 * cos(a), 5.35 * sin(a), 1.5 * sin(i * 2.3))
          other.rotation.set(0.55 + 0.5 * sin(i), 0.62 * cos(i), a)
          other.material.opacity = 0.65 * wide
        })
      }
    }
    if (frame.trip) {
      farWall.visible = false
      const shot = heartScene(frame.trip, settings, reduce, height)
      for (const o of [lung, tissue, background, gases, throat.g]) {
        if (shot.entry > 0.99) o.visible = false
        else o.position.z -= shot.entry * 62
      }
      focus.lerp(shot.focus, shot.entry)
      d = mix(d, shot.d, shot.entry)
      pan *= 1 - shot.entry
      tilt *= 1 - shot.entry
      roll *= 1 - shot.entry
    }
    if (sickle !== null) {
      for (const item of root.children) item.visible = false
      show(compare)
      normal.deform()
      normal.scale.setScalar(1.7)
      normal.rotation.x = 0.55
      normal.position.x = -2.32
      variant.deform(0, 0, sickle)
      variant.scale.setScalar(1.62)
      variant.rotation.x = 0.55
      variant.position.x = 2.08
      variant.material.transparent = true
      variant.material.depthWrite = false
      variant.material.opacity = 0.58 - 0.32 * sickle
      variant.material.side = T.FrontSide
      fibers.visible = sickle > 0.05
      if (lastFiber !== sickle) {
        for (const [j, m] of fiberMeshes) {
          const pts = Array.from({ length: 37 }, (_, i) => {
            const x = (i / 36 - 0.5) * 1.68 * ease(sickle, 0.05, 0.69),
              y = j * 0.066
            return V(
              x * (1 + 0.36 * sickle),
              y * (1 - 0.53 * sickle) + sickle * (0.83 * x * x - 0.37),
              0.018 * cos(x * 15 + j),
            )
          })
          m.geometry.dispose()
          m.geometry = new T.TubeGeometry(
            new T.CatmullRomCurve3(pts),
            42,
            0.012 * ease(sickle, 0.04, 0.42),
            9,
          )
        }
        lastFiber = sickle
      }
      fibers.scale.copy(variant.scale)
      fibers.position.copy(variant.position)
      fibers.rotation.copy(variant.rotation)
      focus.set(0, 0, 0)
      pan = tilt = roll = 0
      d = 18.4
    }
    const shift = mode === 2 || narrow ? 0 : 0.22
    let factor = Math.min(1, width / height / (narrow ? 1.25 : 1.71))
    if (reduce && !frame.trip && t >= 50 && sickle === null) {
      d = micro ? 15 : t >= 440 ? 22 : 21
      focus.set(0, 0, 0)
      pan = tilt = roll = 0
    }
    if (selected) {
      const q = selected.o
      let visible = true
      for (let m = q; m && m !== world; m = m.parent) visible = visible && m.visible
      if (visible) {
        root.updateMatrixWorld(true)
        focus.copy(q.localToWorld(selected.focus.clone()))
        d =
          selected.o === body.pin
            ? Math.min(d, Math.max(6, body.g.scale.x * 255))
            : Math.max(5.9, selected.radius * 4.9)
        pan = tilt = roll = 0
      }
    } else focus.applyQuaternion(root.quaternion)
    camera.rotation.set(tilt, pan, roll, 'YXZ')
    camera.position.set(0, 0, d).applyQuaternion(camera.quaternion).add(focus)
    camera.zoom = zoom * factor * (mode ? 1 : 0.91)
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] = -shift
    camera.projectionMatrix.elements[9] = mode || narrow ? 0 : -0.095
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    veil.visible = micro > 0.001
    veil.material.opacity = 0.98 * ease(micro, 0.17, 0.98)
    veil.quaternion.copy(camera.quaternion)
    veil.position
      .set(0, 0, -d - 5.4)
      .applyQuaternion(camera.quaternion)
      .add(camera.position)
    membrane.clear()
    wallWindow.clear()
    cupWindow.clear()
    if (recovery)
      cupWindow.follow(camera, root, V(-0.32, 0.14, 0.25), V(0.3, -0.05, 0.57), 1.34, recovery)
    exitWindow.clear()
    if (extrusion > 0) {
      // Open along the neck of the precursor, then let the packet leave it.
      exitWindow.follow(camera, cell.body, V(-1.51, 0.18, 0.32), V(-3.18, 0, 1.64), 1.45, extrusion)
    }
    if (exchange) {
      const sign = t < 350 ? 1 : -1
      wallWindow.follow(
        camera,
        root,
        V(0, sign * 2.56, -0.42),
        V(0, sign * 4.1, -0.42),
        1.58,
        oxygenSpan,
      )
      membrane.follow(camera, root, V(0, sign * 0.22, 0), V(0, sign * 2.15, 0), 1.35, oxygenSpan * 0.89)
    }
    if (settings.reveal && inside > 0 && !reduce) {
      membrane.follow(camera, root, V(), V(), 0.85 + inside * 6.2, ease(inside, 0, 0.21), 1)
    }
    hb.revealPockets(camera, pocketExposure)
    const guide = body.reveal
    guide.clear()
    if (settings.reveal && frame.trip && (settings.previous || body.g.visible)) {
      guide.follow(
        camera,
        root,
        heartScene.before,
        born.position,
        heartScene.radius,
        heartScene.reveal,
        0,
      )
      guide.follow(
        camera,
        root,
        born.position,
        heartScene.after,
        heartScene.radius,
        heartScene.reveal,
        1,
      )
    } else if (settings.reveal && sec > 15 && sec < 35) {
      guide.follow(camera, body.g, frame.point, frame.point, 22, span(sec, 15, 17, 33, 35))
    }
    // OPAQUE is a compiled shader define. Re-select the correct program
    // on a jump from a solid heart pass to a translucent membrane.
    const program = born.material.side + ':' + born.material.transparent
    if (program !== born.userData.program) {
      born.material.needsUpdate = true
      born.userData.program = program
    }
    niche.focus(renderer, world, camera)
    renderer.render(world, camera)
    return {
      at: (o, v) => {
        const p = o.localToWorld(v.clone()).project(camera)
        return screenPoint(p, width, height)
      },
      pixels: (o, unit) => {
        let center = o.getWorldPosition(V()).applyMatrix4(camera.matrixWorldInverse)
        return (unit * height * camera.zoom) / (-2 * center.z * Math.tan((camera.fov * PI) / 360))
      },
      body,
      born,
      hb,
      cell,
      early,
      inside,
      protein,
      micro,
      throat,
    }
  }
  return { resize, render, actors }
}
