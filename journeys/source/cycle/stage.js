import { screenPoint } from '../shared/camera/orbit.ts'
import * as T from 'three'
import { group, V, span, ease, mix, seed } from '../shared/geometry.js'
import { batch, mesh } from '../shared/shapes.js'
import { bodyMap } from '../shared/anatomy.js'
import { marrow } from '../shared/marrow.js'
import { site, approachToMarrow } from '../shared/geography.js'
import pieces from '../assets/overview.json'
import { division } from '../shared/division.js'
import { nucleosome, replication, sliding } from './molecules.js'

// One lens. Each key is time, distance, yaw, pitch and roll. Interpolate
// distance logarithmically so the screen speed remains legible on approach.
const keys = [
  [0, 16.7, 0, 0, 0],
  [39, 16.7, 0, 0, 0],
  [65, 11.9, -0.29, 0.17, -0.04],
  [86, 9.6, 0.13, 0.09, 0],
  [107, 6.4, 0.28, -0.17, 0.054],
  [134, 0.95, -0.15, 0.08, 0],
  [156, 0.71, 0.21, 0.25, 0.12],
  [180, 1.05, -0.17, 0.14, -0.15],
  [206, 0.76, 0.06, 0.25, -0.13],
  [230, 0.8, 0.19, -0.12, 0.09],
  [257, 0.78, -0.25, 0.21, 0.03],
  [269, 1.12, -0.15, 0.08, 0],
  [289, 6.9, 0.33, 0.08, 0.04],
  [320, 11.4, -0.22, 0.09, 0.08],
  [345, 7, 0.16, 0.07, 0.02],
  [373, 3.6, -0.28, 0.18, -0.06],
  [396, 3.05, 0.22, 0.03, 0.08],
  [418, 10.8, 0.31, -0.19, 0.05],
  [447, 8.4, -0.22, 0.13, -0.06],
  [472, 3.52, -0.21, 0.2, 0],
  [488, 1.38, 0.55, 0.16, -0.16],
  [503, 0.77, 0.51, 0.14, -0.08],
  [516, 0.4, -0.12, -0.05, 0.12],
  [525, 0.36, -0.28, -0.09, 0.17],
  [546, 1.54, -0.58, 0.25, -0.24],
  [562, 3.1, -0.71, 0.06, -0.13],
  [581, 10.75, -0.57, 0.26, 0.04],
  [600, 4, 0.02, 0.03, 0],
  [612, 3.8, -0.12, -0.01, 0],
  [632, 7.45, 0.29, 0.21, 0.06],
  [658, 12.5, 0.19, -0.12, -0.06],
  [685, 13.8, -0.22, 0.22, 0.07],
  [707, 5.62, -0.55, 0.19, 0.14],
  [719, 3.7, -0.39, 0.2, 0.08],
  [730, 3.3, -0.17, 0.17, 0.04],
  [738, 3.06, -0.05, 0.08, 0.025],
  [743, 4.6, 0.09, 0.1, 0],
  [759, 14, 0.18, 0.14, -0.06],
  [778, 15.2, 0.08, 0.02, 0.01],
  [810, 9.7, -0.23, 0.07, 0.04],
]
function pose(t, steady) {
  const i = Math.max(
      1,
      keys.findIndex((k) => k[0] >= t),
    ),
    a = keys[i - 1],
    b = keys[i]
  const u = ease(t, a[0], b[0])
  if (steady) return [t < 120 ? 15 : t < 276 ? 1.25 : t < 495 ? 13 : t < 537 ? 0.53 : 17, 0, 0, 0]
  return [
    Math.exp(mix(Math.log(a[1]), Math.log(b[1]), u)),
    ...a.slice(2).map((v, j) => mix(v, b[j + 2], u)),
  ]
}
export function stage(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true })
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(32, 1, 0.008, 170)
  world.add(new T.HemisphereLight(0xfcf2ff, 0x9276b6, 1.03))
  for (const [c, p, x, y, z] of [
    [0xffdfc8, 1.92, -5, 7, 4],
    [0xa0eeff, 2.62, 1, 4, -5],
    [0xfa8887, 1.08, 5, -2, 2],
  ]) {
    const lamp = new T.DirectionalLight(c, p)
    lamp.position.set(x, y, z)
    world.add(lamp)
  }
  const anatomy = bodyMap(world, pieces),
    island = marrow(world)
  const microscope = new T.Scene()
  for (const node of world.children) if (node.isLight) microscope.add(node.clone())
  const cell = division(world),
    core = nucleosome(microscope),
    fork = replication(microscope),
    motor = sliding(microscope)
  renderer.autoClear = false
  const dust = batch(world, 450, new T.IcosahedronGeometry(1, 0)),
    rng = seed(904)
  for (let i = 0; i < 450; i++)
    dust.put(
      V(rng() * 26 - 13, rng() * 18 - 9, -rng() * 15 - 1),
      i % 3 ? '#37708a' : '#a26689',
      0.004 + 0.022 * rng(),
    )
  dust.update()
  // A soft field behind the magnified structure. Keep the light source
  // off-axis so the center stays quiet when the cutout occupies the frame.
  const screen = mesh(
    world,
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      uniforms: { fade: { value: 0 }, slide: { value: 0 } },
      vertexShader: `varying vec2 st;
      void main(){st=position.xy;gl_Position=vec4(st,0.,1.);}`,
      fragmentShader: `varying vec2 st;uniform float fade,slide;
      void main(){
        vec2 p=st*vec2(1.24,1.);
        float pool=exp(-dot(p,p)*1.7);
        float wash=smoothstep(-.7,1.7,p.y-.39*p.x);
        vec3 hue=mix(vec3(.072,.079,.153),vec3(.027,.125,.193),slide);
        vec3 sky=vec3(.015,.032,.068)+hue*(.22+.5*pool+.76*wash);
        sky+=vec3(.038,.008,.032)*exp(-3.*distance(p,vec2(.67,-.61)));
        gl_FragColor=vec4(sky,fade);
      }`,
    }),
  )
  screen.frustumCulled = false
  screen.renderOrder = 12
  let width, height
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    renderer.setPixelRatio(Math.min(2, devicePixelRatio))
    renderer.setSize(width, height, false)
  }
  function render(t, { ambient = t, mode, reduce, yaw, pitch, zoom, settings, experiment, focusKey }) {
    const narrow = innerWidth <= 720,
      aspect = width / height,
      clean = mode === 2
    const intro = t < 42
    const [distance, yaw0, pitch0, roll] = pose(t, reduce)
    let d = distance,
      pan = yaw0,
      tilt = pitch0
    let origin = V(),
      size = 1
    anatomy.g.visible = intro
    if (intro) {
      const sec = 21 + 37 * ease(t, 0, 40)
      const view = anatomy.update(
        {
          sec,
          t: 0,
          point: site,
          tour: true,
          focusKidney: 0,
          network: 0,
          ...approachToMarrow(sec),
        },
        settings,
        reduce,
      )
      origin = view.nestOrigin
      size = view.nestSize
      d = view.d
      pan = view.pan
      tilt = view.tilt
    }
    island.position.copy(origin)
    island.scale.setScalar(size)
    island.visible = settings.anatomy && t >= 21 && (t < 112 || t >= 753)
    if (island.visible)
      island.expose(settings.opacity * (0.036 * span(t, 21, 31, 85, 112) + 0.032 * ease(t, 753, 790)))
    dust.visible = settings.activity
    dust.rotation.z = reduce ? 0 : ambient * 0.0021
    const context =
      1 -
      0.91 *
        Math.max(
          span(t, 106, 122, 270, 291),
          span(t, 346, 370, 398, 424),
          span(t, 458, 482, 550, 566),
          span(t, 581, 599, 618, 636),
        )
    const section = reduce ? Number(t >= 120 && t < 276) : span(t, 117, 133, 269, 286)
    const rail = reduce ? Number(t >= 495 && t < 537) : span(t, 491, 503, 527, 541)
    const cellMode = section < 1 && rail < 1 && t > 20
    cell.g.position.copy(origin)
    cell.g.scale.setScalar(size)
    // Even inside a magnified diagram, update the parent landmark before projection.
    if (t > 20)
      cell.animate(t, {
        ...settings,
        ambient: reduce ? t : ambient,
        context: settings.reveal ? context : 1,
        error: experiment,
      })
    cell.g.visible = cellMode
    const m = cell.markers
    const focus = V()
    if (!intro && !reduce) {
      focus.lerp(m.gene, span(t, 79, 130, 273, 295))
      focus.lerp(m.chromosome, span(t, 329, 368, 396, 421))
      const travel = ease(t, 482, 555)
      const station = m.anchor.clone().lerp(m.pole, travel)
      station.y += 0.035 * sinArc(travel)
      focus.lerp(station, span(t, 434, 484, 551, 578))
      focus.lerp(m.chromosome, span(t, 578, 600, 613, 646))
      focus.lerp(m.daughter, ease(t, 774, 809))
    }
    if (experiment === 'damage') {
      focus.copy(m.gene)
      d = 3.2
    }
    const molecular = reduce ? Number(t >= 120 && t < 276) : span(t, 114, 130, 268, 284)
    const x = reduce ? Number(t >= 178) : ease(t, 154, 178)
    // Follow the same gold locus into a representative length of chromatin.
    // A lateral pan changes from the deposited core to a diagram of copying.
    const loc = m.gene.clone()
    if (reduce) focus.lerp(loc, molecular)
    const shift = V(1, 0.12, 0).multiplyScalar(0.82)
    core.g.position.copy(loc).addScaledVector(shift, -x)
    fork.g.position.copy(loc).addScaledVector(shift, 1 - x)
    core.g.scale.setScalar(0.077 * Math.max(0.01, molecular) * (1 - ease(x, 0.78, 1)))
    fork.g.scale.setScalar(0.068 * Math.max(0.01, molecular) * ease(x, 0, 0.21))
    core.g.visible = molecular > 0 && x < 1
    fork.g.visible = molecular > 0 && x > 0
    core.g.rotation.set(-0.44, reduce ? 0.5 : 0.48 + (t - 136) * 0.028, 0.29)
    if (fork.g.visible) fork.animate(t, settings.detail)
    if (fork.g.visible && !reduce)
      focus.x -= span(t, 192, 210, 225, 242) * 0.078 + 0.146 * span(t, 224, 241, 256, 269)
    const siteOnFiber = m.anchor.clone().lerp(m.pole, ease(t, 482, 555))
    siteOnFiber.y += 0.035 * sinArc(ease(t, 482, 555))
    motor.g.position.copy(siteOnFiber)
    motor.g.rotation.y = -0.74 * span(t, 491, 501, 505, 517)
    if (reduce && rail) focus.copy(siteOnFiber)
    motor.g.scale.setScalar(0.078 * Math.max(0.01, rail))
    motor.g.visible = rail > 0.001
    if (motor.g.visible) motor.animate(t)
    const current = rail > 0.49 ? motor : section > 0.49 ? (x < 0.5 ? core : fork) : cell
    const worldPoint = (key) => current.g.localToWorld((current.markers[key] || V()).clone())
    const targets = {}
    if (current.g.visible)
      for (const key of Object.keys(current.markers)) targets[key] = worldPoint(key)
    if (intro && t < 30) targets.bone = anatomy.g.localToWorld(site.clone())
    if (focusKey && targets[focusKey]) {
      focus.copy(targets[focusKey])
      if (current === cell && !intro)
        d = Math.min(
          d,
          focusKey === 'study' ? 2.6 : focusKey === 'cell' || focusKey === 'daughter' ? 11 : 5.2,
        )
    }
    camera.rotation.set(tilt + pitch, pan + yaw, roll, 'YXZ')
    camera.position.set(0, 0, d).applyQuaternion(camera.quaternion).add(focus)
    camera.aspect = aspect
    camera.zoom = zoom * Math.min(1, aspect / (narrow ? 1.48 : 1.79)) * (mode ? 1 : 0.93)
    camera.updateProjectionMatrix()
    camera.projectionMatrix.elements[8] = narrow || clean ? 0 : -0.247
    camera.projectionMatrix.elements[9] = narrow || clean ? 0 : -0.083
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    // Match the location before changing representation. The microscopic scene has its own depth buffer.
    screen.visible = section > 0 || rail > 0
    if (screen.visible) {
      screen.material.uniforms.slide.value = rail
      screen.material.uniforms.fade.value = ease(Math.max(section, rail), 0, 0.76)
    }
    if (!world.fog) world.fog = new T.Fog(0x081729, 1, 15)
    world.fog.near = d + 0.33
    world.fog.far = d + Math.max(0.97, d * 0.88)
    renderer.clear()
    island.focus(renderer, world, camera)
    renderer.render(world, camera)
    if (molecular > 0 || rail > 0) {
      renderer.clearDepth()
      renderer.render(microscope, camera)
    }
    const pixels = (height * 0.5 * camera.projectionMatrix.elements[5]) / d
    const anchors = {}
    for (const [key, p] of Object.entries(targets)) {
      const projected = p.project(camera)
      if (Math.abs(projected.z) < 1 && Math.abs(projected.x) < 1 && Math.abs(projected.y) < 1)
        anchors[key] = screenPoint(projected, width, height)
    }
    const nmUnit =
      t < 42 ||
      t > 605 ||
      (molecular > 0 && molecular < 1) ||
      (rail > 0 && rail < 1) ||
      (x > 0 && x < 1)
        ? 0
        : current === core
          ? 1 / 0.48 / 0.077
          : current === fork
            ? 2 / 0.68 / 0.068
            : current === motor
              ? 25 / 0.93 / 0.078
              : t > 42
                ? 15000 / 4.64
                : 0
    return { anchors, pixels, nmUnit, width, height }
  }
  return { resize, render }
}
function sinArc(x) {
  return Math.sin(Math.PI * x)
}
