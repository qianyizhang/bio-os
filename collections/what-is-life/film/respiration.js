import {
  T,
  V,
  group,
  ell,
  tissue,
  light,
  sin,
  cos,
  seed,
  span,
  ease,
  curve,
  clamp,
  loop,
  tau,
} from '../../../journeys/source/metabolism/art.js'
import { motor, respiratoryChain } from '../turbine/machines.js'
import { nucleotide, ion } from '../art/energy.js'
import { assembly } from './wheel.js'
import { membranes, opening } from './membrane.js'
import { suspension } from './atmosphere.js'

function symbol(parent, text, x, y, z, size) {
  const canvas = document.createElement('canvas')
  canvas.width = 192
  canvas.height = 96
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff4d2'
  ctx.shadowBlur = 9
  ctx.shadowColor = '#2e1e12'
  ctx.font = '550 58px system-ui'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, 96, 49)
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const sprite = new T.Sprite(
    new T.SpriteMaterial({ map, transparent: true, depthWrite: true, alphaTest: 0.09 }),
  )
  sprite.scale.set(2 * size, size, 1)
  parent.add(sprite)
  sprite.position.set(x, y, z)
  return sprite
}

const pickup = V(-6.06, -2.98, 2.57)
const delivery = V(-1.72, -2.78, 2.21)
function trip(u) {
  const p = pickup.clone().lerp(delivery, u)
  p.y -= 0.58 * sin(Math.PI * u)
  p.z += 0.56 * sin(Math.PI * u)
  return p
}

function relay(parent) {
  const offset = group(parent, -9, 0, 0)
  const chain = respiratoryChain(offset)
  chain.membrane.visible = false
  // Keep pigment, shape and scale consistent all the way to the wheel.
  const { carrier, oxygen, electron, q } = chain.points
  parent.add(carrier, electron, oxygen, q)
  carrier.scale.setScalar(0.073)
  carrier.traverse((o) => {
    if (o.isMesh && o.geometry.attributes.position.count > 500) {
      o.material.color.set('#fb3e34')
      o.material.emissive.set('#ac110a').multiplyScalar(0.68)
    }
  })
  const red = light(carrier, '#ff3019', 72, [0, 0, -2], 0.51)
  const wheel = assembly(parent)
  const oxygenLabel = symbol(oxygen, 'O₂', 0, 1.05, 0, 1.3)
  oxygen.scale.setScalar(1.15)
  oxygen.children
    .slice(0, 2)
    .forEach((o) => (o.material = tissue('#f66455', { glow: 0.11, rim: 0.44 })))
  const flare = light(oxygen, '#ff9369', 3.37, [0, 0, 0], 0.2)
  const route = curve(
    [-19, 7, 3.21],
    [-17, 4.3, 3.64],
    [-16.26, 1.42, 3.37],
    [-14.66, 0.04, 3.19],
    [-11, 0.06, 1.6],
    [-8.95, 0.14, 1.9],
    [-7.48, 0.04, 2.79],
    [-7.1, -1.22, 2.93],
    [-6.12, -2.87, 3.49],
  )
  const accept = curve(
    [-1.72, -2.78, 3.14],
    [-0.97, -1.24, 2.61],
    [-0.5, -0.18, 2.22],
    [0.28, 0.73, 2.14],
  )
  const leave = curve(
    [-4, -3.42, 2.58],
    [-4.61, -6.04, 2.35],
    [-4, -9.85, 1.84],
    opening,
    [-3.74, -13.93, 1.78],
    [-4.41, -16.24, 2.34],
    [-4, -20.48, 2],
  )
  const lightPath = light(electron, '#ffe579', 15, [0, 0, 0], 0.95)

  return (t, h) => {
    const end = wheel(t)
    const last = t >= 242.5 && t < 350,
      recall = t > 407 && t < 445
    // The electron enters from complex I on each pass. Give the viewer
    // one long, clear transfer just before the alternate outcome.
    const c = recall ? 7.41 + (t - 420) * 0.62 : last ? t - 248 : loop((t - 146.5) / 16) * 16
    const taking = ease(c, 0, 6.1),
      carrying = ease(c, 10, 15.05),
      giving = ease(c, 15.3, 18.1)
    const progress = last
      ? carrying + span(t, 243.6, 247.9, 248, 252.5)
      : ease(c, 6, 9.8) * (1 - ease(c, 12, 16))
    const giver = last ? giving : ease(c, 9.8, 12.8)
    const dock = last ? ease(t, 267.5, 274) : 0
    const position = trip(clamp(progress)).lerp(leave.getPointAt(0), dock)
    if (last && t > 283) position.copy(leave.getPointAt(ease(t, 283.5, 304.9)))
    if (end) position.lerp(end, ease(t, 302, 310))
    position.add(V(0.074 * sin(t), 0.082 * sin(t * 1.3), 0.046 * cos(0.68 * t)))
    carrier.position.copy(position)
    carrier.rotation.set(
      -0.63 + 0.11 * sin(t * 0.52),
      1.8 + 0.34 * sin(0.6 * t) + 2.59 * ease(t, 284, 305),
      0.22 * cos(0.47 * t),
    )
    red.material.opacity = 0.54 + 0.17 * sin(t * 1.75)
    const active =
      (1 - ease(h, 35, 68)) *
      (last ? span(t, 252.8, 253.8, 265.9, 267) : span(c, 0, 0.59, 12.52, 13.02))
    electron.visible = active > 0.001
    electron.scale.setScalar(0.237 * active)
    lightPath.material.opacity = 0.78 + 0.15 * cos(t * 3)
    const from = last ? ease(t, 251, 255.9) : taking
    const riding = position.clone().add(V(0.12, 0.08, 1.05))
    electron.position.copy(route.getPointAt(from)).lerp(riding, ease(from, 0.87, 1))
    if (giver > 0.001) electron.position.lerp(accept.getPointAt(giver), ease(giver, 0, 0.26))
    q.position.copy(route.getPointAt(clamp(taking, 0.44, 0.71)))
    q.visible = !last
    const arrives = last ? 0 : span(c, 7, 8.75, 12.73, 13.26) * (1 - ease(h, 38, 68))
    oxygen.visible = arrives > 0.001
    oxygen.scale.setScalar(1.29 * arrives)
    oxygen.position.set(2.87 - 2.47 * giver, 1.24 - 0.54 * giver + 0.18 * sin(t), 2.21)
    oxygen.rotation.z = 0.34 + 0.13 * sin(0.8 * t)
    oxygenLabel.material.opacity =
      (span(t, 153, 155, 159.3, 160.4) + span(t, 420, 422, 426, 428)) * arrives
    flare.material.opacity = 0.14 + 0.57 * giver
    return carrier
  }
}

// Positive signs move with their particles. Leave room around the red
// carrier so the electron and pumped protons can be followed separately.
function gradient(root) {
  const random = seed(426)
  const field = group(root)
  const markers = Array.from({ length: 17 }, (_, i) => {
    const port = [-16.27, -7.88, -0.99][i % 3]
    const x = -17.5 + 1.91 * i
    const top = [port + 3.9 * (random() - 0.5), 3.76 + random() * 3.36, 3.38 + random() * 0.79]
    const bottom = [
      x + 0.91 * (random() - 0.5),
      -4.64 - 1.99 * (i % 2) - 0.92 * random(),
      2.44 + random(),
    ]
    const path = curve(
      top,
      [port - 0.74, 2.11, 3.7],
      [port, 0, 3.52],
      [port - 0.23, -2.13, 3.23],
      bottom,
    )
    const g = ion(field, 0.365, '#ffc03c')
    return { g, path, angle: random() * tau, at: 161.3 + i * 0.91 }
  })
  const back = ion(field, 0.42)
  const returnPath = curve(
    [5.6, -6.92, 3.38],
    [7.65, -4.2, 2.21],
    [8.81, -1.73, 1.17],
    [9.12, -0.43, 0.92],
    [9.58, 0.37, 1.09],
    [9.88, 1.04, 1.63],
    [11.54, 2.47, 2.61],
    [14.62, 4.11, 2.86],
  )
  return (t) => {
    const amount = span(t, 160.92, 164.2, 236.3, 244.5)
    field.visible = amount > 0.001
    if (!field.visible) return
    for (const { g, path, angle, at } of markers) {
      const f = ease(t, at, at + 5.72)
      g.position
        .copy(path.getPointAt(f))
        .add(V(0.23 * cos(t * 0.62 + angle), 0.24 * sin(t * 0.81 + angle), 0.13 * sin(t + angle)))
      g.scale.setScalar(amount * 0.361 * (0.93 + 0.07 * sin(angle + t)) * ease(t, at - 6, at - 0.8))
    }
    const u = loop((t - 186) / 8)
    back.visible = t > 186 && t < 230
    back.position.copy(returnPath.getPointAt(u))
    back.scale.setScalar(0.45 * span(u, 0, 0.1, 0.84, 0.998))
  }
}

function mill(parent) {
  const m = motor(parent)
  m.g.position.set(10, 0, 0)
  const flash = light(m.rotor, '#ffb544', 109, [11, 47, 12], 0)
  const glint = ell(m.rotor, tissue('#ffce53', { glow: 0.66 }), [12, 49, 2], 5.4, 9.4, 5.4)
  const spark = light(glint, '#ffbf46', 6, [0, 0, 0.96], 0.56)
  const energy = group(parent)
  const product = nucleotide(energy, 3.91)
  const label = symbol(energy, 'ATP', 0, 0, 0, 1.58)
  return (t) => {
    const angle = t < 189.5 ? 0.33 : 0.33 + (t - 189.5) * 1.55 * ease(t, 189.5, 192.5)
    m.pose(angle)
    const running = span(t, 189, 192, 223, 231)
    flash.material.opacity = running * 0.48
    spark.material.opacity = running * (0.48 + 0.17 * cos(angle))
    const emit = span(t, 204, 206.5, 215.8, 219)
    energy.visible = emit > 0
    if (!energy.visible) return
    const release = ease(t, 209, 218.5)
    const center = V(12.21 + 3.65 * release, 5.58 + 2.22 * release, 3.65 + 0.26 * cos(t * 0.64))
    product.pose(
      center,
      V(1.21, 0.57, 0).multiplyScalar(1 - ease(t, 206, 209)),
      -0.39 + 0.5 * release,
    )
    product.g.scale.setScalar(3.91 * emit)
    product.phosphate.scale.setScalar(0.309 * emit)
    label.position.copy(center).add(V(0, 1.43, 0))
    label.material.opacity = span(t, 208.8, 210, 215.7, 217.2)
  }
}

export function respiration(root) {
  const membranesAtScale = group(root)
  const skin = membranes(membranesAtScale)
  const detail = group(root)
  const pass = relay(detail)
  const pump = gradient(detail)
  const spin = mill(detail)
  const air = suspension(group(detail, 0, -4, 0), 280, [42, 53, 20], 3784)
  const glow = light(detail, '#3ac7ce', 26, [8.5, 5.7, -3], 0.15)
  return (t, h, microscope) => {
    membranesAtScale.visible = microscope
    if (microscope) skin(t)
    pass(t, h)
    pump(t)
    spin(t)
    air(t, 0.84 * (1 - ease(h, 20, 86)))
    glow.material.opacity = 0.19 * span(t, 177, 187, 219, 229)
  }
}
