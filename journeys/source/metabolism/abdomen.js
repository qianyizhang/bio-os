// s1233 organs stay in one frame. The bowel, spine, thorax and skin are
// separately fitted teaching exteriors. All luminal and flow paths are authored.
import body from '../assets/metabolism/body.json'
import organs from '../assets/prepared/abdomen.json'
import { refine } from '../rbc/smooth.mjs'
import {
  T,
  V,
  group,
  mesh,
  tissue,
  curve,
  tube,
  point,
  fade,
  grid,
  tracer,
  shot,
  light,
  ease,
  mix,
  clamp,
  span,
  gold,
  sin,
  cos,
  tau,
  PI,
  v3,
  instances,
  bead,
  seed,
  loop,
} from './art.js'

// Soften slice terraces on the pancreatic display mesh before the macro
// approach. Alternating steps limit shrinkage and keep the organ in its frame.
function softenSteps(points, triangles) {
  const ring = Array.from({ length: points.length / 3 }, () => new Set())
  for (let i = 0; i < triangles.length; i += 3)
    for (let j = 0; j < 3; j++) {
      const a = triangles[i + j],
        b = triangles[i + ((j + 1) % 3)]
      ring[a].add(b)
      ring[b].add(a)
    }
  const prior = points.slice()
  for (let step = 0; step < 15; step++) {
    prior.set(points)
    const weight = step % 2 ? -0.51 : 0.54
    for (const [i, neighbors] of ring.entries())
      for (let k = 0; k < 3; k++) {
        let delta = 0
        for (const j of neighbors) delta += prior[3 * j + k] - prior[3 * i + k]
        if (neighbors.size) points[3 * i + k] += (weight * delta) / neighbors.size
      }
  }
}
const geometry = new Map()
function part(key) {
  if (geometry.has(key)) return geometry.get(key)
  const original = organs[key] || body[key]
  const [a, b] = original.map((s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)))
  const out = new T.BufferGeometry()
  let pos = Float32Array.from(new Int16Array(a.buffer), (x) => x / (organs[key] ? 100 : 32))
  let idx = Array.from(new Uint16Array(b.buffer))
  if (!organs[key] && key !== 'intestine') {
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] = pos[i] / 0.79 + 6
      pos[i + 1] = (pos[i + 1] - 10) / 1.07
      pos[i + 2] = (pos[i + 2] - 21) / 0.742
    }
  }
  if (key === 'pancreas') softenSteps(pos, idx)
  if (key !== 'spine') [pos, idx] = refine(pos, idx, key === 'intestine' ? 0.58 : 0.78)
  // The gland's islet reveal is the limiting close-up. A second global
  // subdivision mostly adds hidden faces. Preserve the thoracic fit.
  if (key === 'heart') [pos, idx] = refine(pos, idx, 0.83)
  out.setAttribute('position', new T.BufferAttribute(pos, 3))
  out.setIndex(idx)
  out.computeVertexNormals()
  geometry.set(key, out)
  return out
}
const colors = {
  stomach: '#ec816e',
  liver: '#a64149',
  portal_vein: '#56a3c4',
  pancreas: '#f4ac56',
  aorta: '#b94845',
  gallbladder: '#7eaf62',
  spleen: '#9f4568',
  intestine: '#bd7568',
  heart: '#ce4248',
  skin: '#5d99bb',
  ribs: '#e8d7b3',
  spine: '#d9cab2',
  pelvis: '#d9cab2',
  shoulders: '#e2d0b5',
  kidney_left: '#bd6051',
  kidney_right: '#bd6051',
}
export const isletSite = V(14, 24, 40)
export const gutSite = V(30, -76, 40)
const portalRoute = [
  [-1, -7, 27],
  [-5, 3, 20],
  [-13, 13, 14],
  [-24, 20, 14],
  [-37, 24, 13],
  [-40, 32, 16],
  [-37, 37, 20],
]
const mesentery = [
  [30, -76, 40],
  [24, -65, 52],
  [9, -58, 42],
  [1, -46, 37],
  [-2, -23, 31],
  portalRoute[0],
]
export const gutToLiver = curve(...mesentery, ...portalRoute.slice(1), [-35, 41, 34], [-28, 47, 44])
// The duodenum bends around the head of the pancreas. Its lumen is a teaching
// connection to the bowel view, not a reconstructed centerline.
const bow = [
  [-26, 6, 47],
  [-42, 4, 40],
  [-48, -22, 32],
  [-39, -49, 26],
  [-15, -62, 16],
  [9, -56, 19],
  [21, -48, 34],
  [31, -58, 43],
  [30, -76, 40],
  [37, -80, 39],
]
const gullet = [
  [6, 295, -32],
  [5, 227, -28],
  [3, 160, -24],
  [8, 113, -16],
  [11, 82, -6],
  [21, 67, 3],
]
const stomachRoute = [
  gullet.at(-1),
  [33, 68, 8],
  [44, 57, 28],
  [38, 46, 44],
  [26, 36, 53],
  [12, 25, 56],
  [0, 18, 53],
  [-17, 9, 50],
  bow[0],
]
const food = curve(...gullet, ...stomachRoute.slice(1), ...bow.slice(1))
function distanceTo(path, p) {
  const pts = path.getSpacedPoints(500)
  let n = 0
  for (let i = 1; i < pts.length; i++) if (pts[i].distanceTo(v3(p)) < pts[n].distanceTo(v3(p))) n = i
  return n / 500
}
const toStomach = distanceTo(food, gullet.at(-1)),
  toSmall = distanceTo(food, bow[0])
// A section in organ coordinates. Keep a darker inner face under a light lip.
function peel(m) {
  const openness = { value: 0 }
  const material = m.material
  const shader = material.onBeforeCompile
  material.customProgramCacheKey = () => 'stomach-section'
  material.onBeforeCompile = (s) => {
    shader(s)
    s.uniforms.opening = openness
    s.fragmentShader =
      'uniform float opening;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      float plane=surfacePos.z+1.12*surfacePos.y-.66*surfacePos.x;
      float sec=plane-mix(130.,62.5,opening);
      if(sec>0.) discard;
      if(!gl_FrontFacing){
        float x=surfacePos.x,y=surfacePos.y;
        float fold=.5+.5*sin(.9*(y-.51*x-.005*x*x)+1.15*sin(.35*x+.22*y)+.6*cos(.4*y));
        diffuseColor.rgb*=vec3(.38,.19,.27)+vec3(.73,.46,.5)*smoothstep(.12,1.,fold);
      }
      if(sec>-1.8 && opening>.1) diffuseColor.rgb=vec3(.98,.55,.38);
      #include <color_fragment>`,
      )
  }
  return openness
}

export function abdomen(root) {
  const pieces = {}
  for (const [i, k] of [...Object.keys(body), ...Object.keys(organs)].entries()) {
    const bone = ['ribs', 'pelvis', 'shoulders', 'spine'].includes(k)
    const color = colors[k] || '#97576f'
    const m = mesh(
      root,
      part(k),
      tissue(color, {
        texture: k === 'pancreas' ? 0.29 : 0.065,
        soft: k === 'pancreas',
        opacity: 0.9,
        shine: bone ? 18 : 32,
        rim: k === 'skin' ? 1.3 : 0.41,
        side: k === 'stomach' ? T.DoubleSide : T.FrontSide,
      }),
    )
    m.renderOrder = k === 'skin' ? 20 : bone ? 8 : 2 + i * 0.02
    pieces[k] = m
  }
  const cut = peel(pieces.stomach)
  const inlet = curve(...gullet)
  const frames = inlet.computeFrenetFrames(90, false)
  const centers = inlet.getSpacedPoints(90)
  const throat = mesh(
    root,
    grid(22, 90),
    tissue('#d87c6a', { side: T.DoubleSide, texture: 0.18, opacity: 0.84 }),
  )
  const duo = tube(root, tissue('#ee9982', { texture: 0.18, opacity: 0.65 }), bow, 9, 82, 28)
  const portal = group(root)
  const drain = tube(portal, tissue('#4290aa', { opacity: 0.9 }), mesentery, 4.4)
  const smallVeins = []
  for (let i = 0; i < 14; i++) {
    const a = i * 0.123
    const sign = i % 2 === 0 ? 1 : -1
    const p = point(drain.userData.path, 0.36 + 0.47 * (i / 14))
    const branch = curve(
      p,
      [p.x + sign * 12, p.y - 10, p.z + 6],
      [sign * (28 + 20 * sin(a * 4)), p.y - 28 - 32 * a, 41],
      [sign * (49 + 12 * cos(a * 5)), p.y - 30 - 52 * a, 54],
    )
    smallVeins.push(tube(portal, tissue('#4eabc5', { opacity: 0.65 }), branch, 1.65, 24))
    for (let j = 0; j < 2; j++) {
      const q = point(branch, 0.65)
      smallVeins.push(
        tube(
          portal,
          tissue('#569ab1', { opacity: 0.73 }),
          [
            q,
            [q.x + 7 * sign, q.y - 10 - j * 5, q.z + 3],
            [q.x + sign * (16 - 25 * j), q.y - 28 - j * 6, q.z + 12],
          ],
          0.88,
          15,
        ),
      )
    }
  }
  const routes = group(root)
  // Branching ducts and two vessels follow the lobulated axis into the head.
  const ductLine = curve(
    [48, 39, 24],
    [34, 34, 24],
    [20, 25, 29],
    [7, 13, 29],
    [-2, -1, 32],
    [-15, -15, 34],
    [-30, -24, 36],
    [-48, -22, 32],
  )
  const duct = tube(routes, tissue('#ffdf9d', { opacity: 0.85 }), ductLine, 1.52, 56)
  const veins = group(routes)
  const venous = curve([46, 37, 26], [29, 28, 32], [14, 20, 33], [1, 9, 29], [-7, 5, 22])
  tube(veins, tissue('#5297b5', { opacity: 0.88 }), venous, 1.5)
  const twigs = instances(veins, new T.CylinderGeometry(1, 1, 1, 6), 56)
  for (let i = 0; i < 28; i++) {
    const p = point(venous, 0.02 + (0.9 * i) / 28),
      s = i % 2 ? 1 : -1
    const end = p.clone().add(V(s * 6, -s * (6 + 2 * sin(i)), 5))
    twigs.stick(p, end, 0.47, '#71b1ca')
    twigs.stick(p.clone().lerp(end, 0.5), end.clone().add(V(-2, 2, -4)), 0.3, '#93c1ca')
  }
  twigs.flush()
  const folds = group(root)
  const mid = curve(...stomachRoute)
  for (let n = -4; n <= 4; n++) {
    const pts = []
    for (let i = 0; i <= 34; i++) {
      const u = 0.16 + (0.8 * i) / 34
      const q = point(mid, u)
      const k = n * 2.2 * (1 - 0.49 * u) + 0.85 * sin(36 * u + 3 * n)
      q.x += k * 0.51
      q.y -= k
      q.z -= 4 + 3.5 * sin(u * PI)
      pts.push(q)
    }
    tube(folds, tissue('#a13f48', { opacity: 0.8 }), pts, 0.97, 65)
  }
  const levels = {
    skin: 0.085,
    ribs: 0.21,
    spine: 0.26,
    shoulders: 0.13,
    pelvis: 0.24,
    heart: 0.5,
    liver: 0.8,
    spleen: 0.55,
    kidney_left: 0.53,
    kidney_right: 0.53,
    stomach: 0.84,
    pancreas: 0.98,
    gallbladder: 0.82,
    aorta: 0.49,
    intestine: 0.89,
    portal_vein: 0.45,
  }
  function set(
    settings,
    {
      expose = 0,
      focus = {},
      peel = 0,
      bulge = -1,
      portalLevel = 0,
      ducts = 0,
      throatLevel = 0,
      loopLevel = 0.8,
    } = {},
  ) {
    const surround = settings.anatomy ? settings.opacity / 20 : 0
    for (const [k, o] of Object.entries(pieces)) {
      const level = levels[k] ?? 0.32
      let f = focus[k] ?? level * (1 - expose) * surround
      if (k === 'skin' || k === 'ribs' || k === 'spine' || k === 'pelvis') f = Math.min(f, level * 1.66)
      fade(o, clamp(f), k !== 'skin' && f > 0.79)
    }
    cut.value = peel
    if (throatLevel > 0.002) {
      throat.geometry.reshape((u, v, i, j) => {
        const a = (u - 0.5) * tau * (1 - 0.23 * ease(throatLevel, 0.64, 0.95))
        const radius =
          7.7 +
          4.65 * Math.exp(-((v - bulge) ** 2) / 0.003) -
          2.94 * Math.exp(-((v - bulge + 0.066) ** 2) / 0.002)
        return centers[j]
          .clone()
          .addScaledVector(frames.normals[j], sin(a) * radius)
          .addScaledVector(frames.binormals[j], cos(a) * radius)
      })
    }
    fade(throat, throatLevel)
    fade(duo, loopLevel)
    fade(drain, 0.6 * portalLevel)
    portal.visible = portalLevel > 0.001
    for (const m of smallVeins) fade(m, portalLevel * 0.69)
    fade(duct, ducts)
    veins.visible = ducts > 0.9
    folds.visible = peel > 0.48
    if (folds.visible) for (const m of folds.children) fade(m, ease(peel, 0.48, 0.95) * 0.82)
  }
  return { set, pieces, ductLine }
}

export function swallow(root) {
  const body = abdomen(root)
  const marker = tracer(root, gold, 4.2)
  const juice = tracer(root, '#a3f7dd', 1.55)
  const bits = instances(root, bead, 36, tissue('#ffffff', { glow: 0.08 }))
  const random = seed(42)
  const particles = Array.from({ length: 36 }, () => [random(), random(), random()])
  return (t, { settings }) => {
    const swallowed = ease(t, 2, 22),
      mixing = ease(t, 22, 38),
      exit = ease(t, 38, 53)
    const u =
      0.03 + (toStomach - 0.03) * swallowed + (toSmall - toStomach) * mixing + (1 - toSmall) * exit
    const pos = marker.move(food, u, 1, 0.053)
    const reveal = span(t, 12, 20, 35, 47)
    body.set(settings, {
      expose: 0.33 + 0.55 * ease(t, 5, 35),
      throatLevel: 0.83 * (1 - ease(t, 25, 35)),
      bulge: u / toStomach,
      peel: reveal,
      focus: {
        stomach: 0.78 - 0.69 * ease(t, 37, 49),
        liver: 0.5 - 0.43 * ease(t, 3, 14),
        intestine: 0.82 - 0.26 * exit,
        pancreas: 0.31 + 0.4 * ease(t, 35, 41),
      },
      ducts: 0.78 * span(t, 34, 42, 46, 50),
      loopLevel: 0.63 - 0.42 * exit,
    })
    juice.move(body.ductLine, ease(t, 38, 44), span(t, 37, 39, 44, 46))
    bits.count = 0
    for (const [j, [a, b, c]] of particles.entries()) {
      const t0 = settings.activity ? t : 0
      const q = point(food, u + (c - 0.52) * 0.043)
      const r = (1.6 + 3.5 * a) * (1 + 0.28 * reveal)
      q.add(V(cos(b * tau + t0 * 0.68) * r, sin(b * tau + t0 * 0.68) * r, reveal * 2 + (2 * a - 1) * 3))
      bits.addAt(q, j % 3 === 0 ? '#ffc877' : '#eed6a4', 1.72 * (1 - 0.4 * mixing), 1, 0.87, [
        a + c,
        b + t * 0.17,
        c,
      ])
    }
    bits.flush()
    const view = shot(t, [
      [0, [0, 87, 24], 735, -0.34, 0.11],
      [6, [5, 153, -4], 362, -0.13, 0.07],
      [13, [0, 134, -15], 115, 0.23, 0.1],
      [20, [21, 67, 9], 200, 0.08, 0.13],
      [27, [29, 45, 36], 173, 0.28, 0.28],
      [34, [8, 23, 52], 102, -0.2, 0.21],
      [40, [-16, -2, 39], 183, -0.25, 0.22],
      [46, [-23, -31, 27], 215, -0.03, 0.23],
      [50, [11, -55, 48], 228, 0.25, 0.23],
      [56, [30, -76, 40], 50, 0.15, 0.07],
    ])
    view.target.lerp(pos, span(t, 2, 8, 17, 24) * 0.94 + span(t, 27, 34, 39, 44) * 0.47)
    return {
      ...view,
      tint: '#2b3149',
      marks: {
        bolus: pos,
        esophagus: point(food, Math.min(u + 0.025, toStomach - 0.01)),
        stomach: [27, 38, 45],
        duodenum: [-48, -22, 32],
        pancreas: [6, 11, 37],
        gut: gutSite,
      },
      pin: [
        mix(52, 60, swallowed) - 11 * mixing + 8 * exit,
        20 + 42 * swallowed + 7 * mixing + 13 * exit,
      ],
      strip:
        t < 22 ? 'Swallow · muscle wave' : t < 38 ? 'Stomach · mixing' : 'Small intestine · digestion',
    }
  }
}

export function portal(root) {
  const body = abdomen(root)
  const traveler = tracer(root, gold, 2.55)
  const small = instances(root, bead, 55, tissue('#ffffff', { glow: 0.33 }))
  const tiny = light(root, gold, 21)
  return (t, { settings }) => {
    const u = ease(t, 5, 45) * 0.98
    const p = traveler.move(gutToLiver, u)
    const pulse = settings.activity ? t : 0
    tiny.position.copy(p)
    tiny.material.opacity = 0.32 + 0.16 * sin(pulse * 1.6)
    body.set(settings, {
      expose: 0.58 + 0.25 * ease(t, 6, 15),
      portalLevel: 1,
      loopLevel: 0.11,
      focus: {
        liver: 0.65 - 0.48 * span(t, 6, 21, 38, 47),
        stomach: 0.075,
        portal_vein: 0.43,
        pancreas: 0.12,
        intestine: 0.78 - 0.61 * ease(t, 4, 12),
      },
    })
    small.count = 0
    for (let i = 0; i < 48; i++) {
      const q = point(gutToLiver, loop(0.02 + i * 0.021 + pulse * 0.052))
      small.addAt(
        q.add(V(1.2 * sin(i), 1.22 * cos(i), 1.51 * sin(4 * i))),
        i % 4 ? '#ffc067' : '#ed6355',
        i % 4 ? 0.72 : 1.3,
      )
    }
    small.flush()
    const a = shot(t, [
      [0, [30, -76, 40], 54, 0.15, 0.07],
      [7, [5, -48, 42], 364, -0.27, 0.14],
      [16, [0, -46, 36], 218, 0.22, 0.09],
      [24, [-3, -10, 26], 105, 0.11, 0.14],
      [31, [-17, 15, 14], 165, 0.23, 0.28],
      [39, [-59, 41, 21], 277, -0.16, 0.1],
      [46, [-43, 46, 47], 167, -0.28, 0.04],
      [50, [-28, 46, 45], 39, -0.05, 0.14],
    ])
    a.target.lerp(p, span(t, 10, 17, 32, 39) * 0.85)
    return {
      ...a,
      tint: '#182b48',
      marks: {
        gut: gutSite,
        mesentery: point(gutToLiver, 0.22),
        portal: p,
        liver: [-55, 54, 53],
        glucose: p,
      },
      pin: [57 - u * 17, 82 - u * 17],
      strip: 'Intestine → portal vein → liver',
    }
  }
}
