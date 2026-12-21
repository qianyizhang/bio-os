import {
  T,
  V,
  ell,
  group,
  tube,
  tissue,
  seed,
  ease,
  mix,
  sin,
  cos,
  PI,
  tau,
  loop,
} from '../../../journeys/source/metabolism/art.js'
import { sweep, shadow } from '../art/body.js'

// Coat markings live in the sweep's UV space. The pattern travels with a
// bending back, including in reverse and when reviewed from the far side.
const coats = new Map()
function coat(mode) {
  if (!coats.has(mode)) {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 768
    const c = canvas.getContext('2d'),
      rng = seed(1831)
    c.fillStyle = mode === 'gazelle' ? '#c97b38' : '#dfa04c'
    c.fillRect(0, 0, 768, 768)
    if (mode === 'cheetah' || mode === 'gazelle') {
      c.fillStyle = '#efd8ae'
      c.fillRect(211, 0, 346, 768)
      if (mode === 'gazelle') {
        c.fillStyle = '#2d2325'
        for (let i = 0; i < 2; i++) {
          c.beginPath()
          const x = i ? 572 : 196
          const side = i ? -1 : 1
          c.moveTo(x, 127)
          c.quadraticCurveTo(x - side * 43, 361, x + side * 12, 640)
          c.quadraticCurveTo(x + side * 81, 384, x, 127)
          c.fill()
        }
        c.fillStyle = '#f6e0b5'
        c.beginPath()
        c.ellipse(384, 12, 245, 114, 0, 0, tau)
        c.fill()
      }
    }
    if (mode !== 'gazelle') {
      c.fillStyle = '#372528'
      const n = mode === 'limb' ? 7 : mode === 'tail' ? 22 : 19
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++) {
          if (rng() < 0.132) continue
          const h = 768 / n
          const b = h * (y + 0.17 + 0.67 * rng())
          const a = h * (x + 0.14 + 0.62 * rng())
          if (mode === 'cheetah' && Math.abs(a - 384) < 134) continue
          if (mode === 'tail' && b > 450) continue
          c.beginPath()
          c.ellipse(a, b, h * (0.16 + 0.14 * rng()), h * (0.16 + 0.12 * rng()), rng() * PI, 0, tau)
          c.fill()
        }
      if (mode === 'tail') {
        for (let i = 0; i < 4; i++) c.fillRect(0, 782 - 51 - i * 86, 768, 39 + i * 3)
        c.fillStyle = '#f4daa0'
        c.fillRect(0, 725, 768, 43)
      }
    }
    const map = new T.CanvasTexture(canvas)
    map.flipY = false
    map.colorSpace = T.SRGBColorSpace
    map.wrapS = T.RepeatWrapping
    coats.set(mode, map)
  }
  return tissue('#ffffff', { map: coats.get(mode), soft: true, rim: 0.17, shine: 5, texture: 10 })
}
const dark = '#221c23',
  pale = '#ffe7bd'
function face(root, cat) {
  const g = group(root)
  const tan = tissue(cat ? '#c8883d' : '#b5753c', { soft: true, texture: 13, rim: 0.19, shine: 6 })
  if (cat) {
    ell(g, tan, [0.03, 0.02, 0], 0.316, 0.31, 0.304)
    ell(g, pale, [0.22, -0.12, 0], 0.225, 0.128, 0.19)
    for (const side of [-1, 1]) {
      ell(g, tan, [-0.136, 0.218, side * 0.18], 0.098, 0.147, 0.111).rotation.z = 0.33
      ell(g, dark, [-0.169, 0.23, side * 0.253], 0.074, 0.122, 0.047).rotation.z = 0.33
      ell(g, pale, [0.29, -0.072, side * 0.082], 0.128, 0.099, 0.108)
      const p = group(g, 0.224, 0.066, side * 0.193)
      ell(p, '#503717', V(), 0.061, 0.061, 0.048)
      ell(p, '#121321', [0.016, 0.005, 0.021 * side], 0.047, 0.052, 0.038)
      ell(p, '#ecebdd', [0.04, 0.019, 0.051 * side], 0.011)
      tube(
        g,
        dark,
        [
          [0.239, 0.064, 0.214 * side],
          [0.268, -0.058, 0.199 * side],
          [0.312, -0.13, 0.164 * side],
        ],
        0.022,
        18,
        6,
      )
      // Flatten the irregular spots against the cheek rather than adding bumps.
      const spots = seed(473 + side)
      for (let i = 0; i < 19; i++) {
        const x = -0.17 + (i % 5 + spots() * 0.69) * 0.076
        const y = -0.123 + (Math.floor(i / 5) + spots() * 0.78) * 0.091
        if (x > 0.11 && y < 0.12) continue
        const z = side * 0.304 * Math.sqrt(1 - ((x - 0.03) / 0.316) ** 2 - ((y - 0.02) / 0.31) ** 2)
        const spot = ell(g, dark, [x, y, z], 0.014 + 0.013 * spots(), 0.012 + 0.009 * spots(), 0.004)
        spot.quaternion.setFromUnitVectors(V(0, 0, 1), V(x - 0.03, y - 0.02, z).normalize())
      }
    }
    ell(g, dark, [0.401, -0.014, 0], 0.067, 0.042, 0.091)
  } else {
    ell(g, tan, [0, 0.03, 0], 0.281, 0.254, 0.21)
    sweep(g, tan, [
      [0.04, 0.069, 0, 0.16, 0.17],
      [0.25, -0.043, 0, 0.149, 0.152],
      [0.39, -0.161, 0, 0.137, 0.103],
      [0.51, -0.203, 0, 0.064, 0.073],
    ])
    ell(g, dark, [0.477, -0.174, 0], 0.079, 0.066, 0.105)
    for (const d of [-1, 1]) {
      const ear = ell(g, tan, [-0.173, 0.23, d * 0.198], 0.093, 0.236, 0.089)
      ear.rotation.set(d * 0.6, 0, 0.89)
      const inner = ell(g, pale, [-0.146, 0.225, d * 0.238], 0.078, 0.197, 0.041)
      inner.rotation.copy(ear.rotation)
      tube(
        g,
        pale,
        [
          [0.003, 0.118, 0.178 * d],
          [0.141, 0.087, 0.178 * d],
          [0.287, -0.041, 0.154 * d],
          [0.416, -0.18, 0.098 * d],
        ],
        0.043,
        22,
        6,
      )
      tube(
        g,
        dark,
        [
          [0.065, 0.064, 0.201 * d],
          [0.16, -0.038, 0.187 * d],
          [0.326, -0.151, 0.142 * d],
          [0.425, -0.2, 0.101 * d],
        ],
        0.027,
        22,
        6,
      )
      ell(g, dark, [0.095, 0.083, 0.187 * d], 0.068, 0.057, 0.052)
      ell(g, '#eff2f4', [0.118, 0.103, 0.236 * d], 0.014)
      sweep(
        g,
        tissue('#423437', { texture: 6 }),
        [
          [-0.014, 0.17, d * 0.102, 0.071],
          [-0.081, 0.51, d * 0.143, 0.054],
          [-0.216, 0.85, d * 0.212, 0.041],
          [-0.213, 1.07, d * 0.151, 0.018],
          [-0.134, 1.19, d * 0.109, 0.002],
        ],
        { steps: 96, sides: 12, skin: (a, v) => 1 + 0.113 * sin(v * 116) },
      )
    }
    ell(g, pale, [0.291, -0.207, 0], 0.18, 0.069, 0.097).rotation.z = -0.32
  }
  return g
}

const strides = { cat: 6.1, prey: 5.31 }
// The foot moves at exactly the ground speed during stance. In the swing
// phase the paw folds up, travels forward and extends before touchdown.
function footAt(u, cat, front) {
  const stance = cat ? 0.191 : 0.212
  const step = (cat ? strides.cat : strides.prey) * stance
  if (u <= stance) return [step * (0.5 - u / stance), 0]
  const s = (u - stance) / (1 - stance)
  const keys = [
    [0, -0.5 * step, 0],
    [0.18, cat ? -1.23 : -0.96, 0.473],
    [0.35, cat ? -1.13 : -0.87, front ? 0.63 : 0.58],
    [0.54, -0.12, front ? 0.62 : 0.54],
    [0.73, 0.91, 0.459],
    [0.84, cat ? 1.18 : 0.94, 0.34],
    [1, 0.5 * step, 0],
  ]
  const j = Math.max(
      1,
      keys.findIndex((v) => v[0] >= s),
    ),
    a = keys[j - 1],
    b = keys[j],
    f = (s - a[0]) / (b[0] - a[0])
  const smooth = (x, y, m, n) =>
    mix(x, y, f * f * (3 - 2 * f)) + f * (1 - f) * ((1 - f) * m - f * n)
  const slope = (k, index) => {
    if (k === 0 || k === keys.length - 1) return index === 1 ? (-step * (1 - stance)) / stance : 0
    const l = keys[k - 1],
      r = keys[k + 1],
      c = keys[k]
    return (l[index] - c[index]) * (r[index] - c[index]) >= 0
      ? 0
      : (r[index] - l[index]) / (r[0] - l[0])
  }
  return [1, 2].map((index) =>
    smooth(
      a[index],
      b[index],
      slope(j - 1, index) * (b[0] - a[0]),
      slope(j, index) * (b[0] - a[0]),
    ),
  )
}

// Place the elbow behind the forelimb and the knee in front of the hind
// limb. The wrist or hock gives the foot a separate, articulated segment.
function leg(root, front, d, cat) {
  const layer = group(root)
  const tan = cat
    ? coat('limb')
    : tissue('#c78a54', { soft: true, texture: 9, rim: 0.22, shine: 6 })
  const long = sweep(
    layer,
    tan,
    [
      [0, 0, 0, 0.09],
      [0, 1, 0, 0.09],
    ],
    { steps: 42, sides: 18 },
  )
  const distal = sweep(
    layer,
    cat ? tan : pale,
    [
      [0, 0, 0, 0.05],
      [0, 1, 0, 0.04],
    ],
    { steps: 12, sides: 12 },
  )
  const paw = group(layer)
  if (cat) {
    ell(paw, '#ca8542', [0.032, 0.052, 0], 0.149, 0.084, 0.103)
    for (const k of [-1, 0, 1]) ell(paw, pale, [0.106, 0.036, k * 0.061], 0.091, 0.051, 0.047)
  } else {
    for (const k of [-1, 1])
      ell(paw, dark, [0.032, 0.049, k * 0.042], 0.108, 0.068, 0.046).rotation.z = -0.32
  }
  const footprint = shadow(layer, 0, 0, 0.686, 0.32, 0.64)
  return (p, anchor, run) => {
    const phase = (front ? 0 : 0.49) + ((front && d === -1) || (!front && d === 1) ? 0.093 : 0)
    const u = loop(p - phase),
      [x, h] = footAt(u, cat, front)
    const sign = front ? 1 : -1
    const foot = V(
      sign * (cat ? 0.856 : 0.704) + x * run + 0.116 * d * (1 - run),
      0.034 + h * run,
      d * (front ? 0.202 : 0.268),
    )
    const z = anchor.z
    const f = ease(h, 0.01, 0.72) * run
    const ankle = foot.clone().add(V(-0.04 - 0.14 * f, (cat ? 0.263 : 0.48) - 0.09 * f, 0))
    if (front) ankle.x += 0.51 * f
    else ankle.x -= 0.063 + 0.21 * f
    ankle.y = Math.min(ankle.y, anchor.y - 0.34)
    const length = anchor.distanceTo(ankle)
    const upper = cat ? 0.67 : 0.65
    const bend = mix(
      front ? 0.11 : 0.23,
      Math.sqrt(Math.max(0.006, upper ** 2 - 0.25 * length * length)),
      run,
    )
    const knee = anchor.clone().lerp(ankle, front ? 0.43 : 0.48)
    knee.addScaledVector(V(ankle.y - anchor.y, anchor.x - ankle.x, 0).normalize(), sign * bend)
    knee.y = Math.min(knee.y, anchor.y - 0.31)
    knee.z = z + 0.043 * d
    const bulk = cat ? 1 : 0.79
    const line = (p, w) => [p.x, p.y, p.z, w * bulk, w * 0.88 * bulk]
    long.pose([
      line(anchor.clone().add(V(0, 0.18, -0.12 * d)), 0.082),
      line(anchor, front ? 0.19 : 0.22),
      line(anchor.clone().lerp(knee, 0.34), front ? 0.203 : 0.248),
      line(anchor.clone().lerp(knee, 0.76), 0.145),
      line(knee, 0.109),
      line(knee.clone().lerp(ankle, 0.35), 0.094),
      line(knee.clone().lerp(ankle, 0.83), 0.068),
      line(ankle, 0.074),
      line(ankle.clone().lerp(foot, 0.22), 0.064),
    ])
    distal.pose([
      line(ankle, 0.061),
      line(ankle.clone().lerp(foot, 0.22), 0.064),
      line(ankle.clone().lerp(foot, 0.63), cat ? 0.068 : 0.039),
      line(foot, 0.059),
    ])
    paw.position.copy(foot)
    paw.rotation.z = -f * 0.69
    footprint.position.x = foot.x
    footprint.position.z = foot.z
    footprint.material.opacity = 0.57 * (1 - f)
  }
}

export function runner(parent, cat) {
  const g = group(parent),
    torso = group(g),
    limbs = group(g)
  const skin = coat(cat ? 'cheetah' : 'gazelle')
  const middle = sweep(
    torso,
    skin,
    [
      [0, 0, 0, 0.28],
      [1, 0, 0, 0.31],
    ],
    { sides: 40, steps: 64 },
  )
  const neck = sweep(
    torso,
    cat ? coat('limb') : tissue('#c48142', { soft: true, texture: 6 }),
    [
      [0, 0, 0, 0.2],
      [1, 0, 0, 0.25],
    ],
    { steps: 26 },
  )
  const tail = sweep(
    torso,
    cat ? coat('tail') : dark,
    [
      [0, 0, 0, 0.049],
      [-1, 0.09, 0, 0.031],
    ],
    { steps: 38 },
  )
  const head = face(torso, cat)
  const fore = [-1, 1].map((d) => ({ d, move: leg(limbs, true, d, cat) }))
  const hind = [-1, 1].map((d) => ({ d, move: leg(limbs, false, d, cat) }))
  const patch = shadow(g, 0, 0, 4.48, 1.39, 0.44)
  function pose(distance, run = 1, yaw = 0, clock = 0) {
    const p = loop(distance / (cat ? strides.cat : strides.prey))
    const compress = run * (0.5 + 0.5 * cos(tau * (p - 0.447)))
    const flex = (cat ? 0.32 : 0.117) * compress
    const lift = run * (cat ? 0.13 : 0.112) * cos(2 * tau * (p - 0.423))
    const h = (cat ? 1.25 : 1.51) + 0.08 * (1 - run) + lift + 0.022 * sin(clock * 2)
    const pitch = run * 0.119 * sin(tau * (p + 0.033))
    const reach = (cat ? 0.821 : 0.692) - flex * 0.64
    const shoulder = V(reach, h + pitch, 0),
      hip = V(-reach, h - pitch, 0)
    middle.pose([
      [-reach - 0.34, hip.y + 0.06, 0, 0.018],
      [-reach - 0.19, hip.y + 0.046, 0, 0.296, 0.259],
      [-reach, hip.y + 0.051, 0, 0.36, 0.31],
      [-reach * 0.53, h + 0.081 + flex * 0.78, 0, 0.331, 0.26],
      [0, h + 0.031 + flex, 0, 0.339, 0.263],
      [reach * 0.53, h - 0.011 + flex * 0.55, 0, 0.406, 0.288],
      [reach, shoulder.y, 0, 0.361, 0.27],
      [reach + 0.18, shoulder.y + 0.023, 0, 0.245, 0.229],
      [reach + 0.28, shoulder.y + 0.051, 0, 0.027],
    ])
    const target = V(
      reach + (cat ? 0.64 : 0.56) + 0.29 * run,
      cat ? h + 0.39 - 0.21 * run : h + 0.827 - 0.27 * run,
      0,
    )
    target.y -= 0.052 * sin(p * tau) * run
    head.position.copy(target)
    head.rotation.y = yaw
    head.rotation.z = cat ? -0.043 : -0.021 - 0.33 * run
    neck.pose([
      [reach - 0.21, shoulder.y + 0.127, 0, 0.261],
      [reach + 0.17, shoulder.y + 0.13, 0, 0.294, 0.248],
      ...[0.6, 0.86, 1].map((t) => [
        ...shoulder
          .clone()
          .lerp(target, t)
          .add(V(0, 0.098 * sin(t * PI), 0))
          .toArray(),
        cat ? 0.229 : 0.167,
      ]),
    ])
    if (cat)
      tail.pose(
        Array.from({ length: 11 }, (_, i) => {
          const u = i / 10
          return [
            -reach - 0.24 - (1.38 + 0.41 * run) * u,
            hip.y +
              0.14 +
              (0.19 * sin(4 * u - p * tau) + 0.18 * sin(6 * u + clock)) * u -
              0.75 * (1 - run) * u,
            u * (0.27 * sin(tau * p + u * 4) - yaw),
            0.074 - 0.018 * u + 0.019 * sin(u * PI),
          ]
        }),
      )
    else
      tail.pose([
        [-reach - 0.24, hip.y + 0.11, 0, 0.059],
        [-reach - 0.4, hip.y - 0.093, 0, 0.069],
        [-reach - 0.42, hip.y - 0.312, 0.123 * sin(clock * 3), 0.053],
        [-reach - 0.49, hip.y - 0.447, 0.15 * sin(clock * 3), 0.012],
      ])
    for (const { move, d } of fore) move(p, shoulder.clone().add(V(0, 0, d * 0.202)), run)
    for (const { move, d } of hind) move(p, hip.clone().add(V(0, 0, d * 0.24)), run)
    patch.material.opacity = 0.43 - 0.53 * lift
  }
  return { g, torso, limbs, head, pose }
}
