import insulin from '../assets/metabolism/1TRZ.json'
import {
  T,
  V,
  group,
  tissue,
  instances,
  bead,
  curve,
  light,
  ell,
  gold,
  world,
  seed,
  shot,
  cos,
  sin,
  ease,
  span,
} from '../metabolism/art.js'
import { connector, insulinPair, drift } from '../metabolism/molecules.js'
import { band } from '../shared/forms.js'

export function packageInsulin(root) {
  const model = group(root)
  const pair = insulinPair(model, insulin)
  const start = pair.b.markers[30],
    end = pair.a.markers[1]
  // The connecting segment is schematic. Both ends share coordinates with
  // the mature chains until cleavage. The disulfide bridges stay in place.
  const joining = curve(
    start,
    [15, 11, 9],
    [17, 14, 2],
    [9, 15, -1],
    [4, 19, 3],
    [-3, 17, 8],
    [-10, 18, 1],
    [-16, 13, 6],
    [-13, 10, 11],
    end,
  )
  const line = band(model, tissue('#f3a545', { glow: 0.17 }), 132)
  const residues = instances(model, bead, 36)
  const bridge = light(model, gold, 13, [0, 0, 0])
  const knot = light(model, gold, 7, insulin.A.sulfur[7])
  const spark = light(model, gold, 12)
  const zinc = group(root)
  const packed = instances(zinc, new T.DodecahedronGeometry(), 156)
  const smaller = instances(zinc, connector, 32)
  const rand = seed(1010)
  for (let x = -2; x <= 2; x++)
    for (let y = -2; y <= 2; y++)
      for (let z = -2; z <= 2; z++) {
        if (x * x + y * y + z * z > 7 || (x === 0 && y === 0 && z === 0)) continue
        packed.addAt([17 * x, 17 * y, 17 * z], rand() > 0.5 ? '#40bca2' : '#399d99', 8, 8, 8, [x, y, z])
      }
  for (let j = 0; j < 29; j++) {
    const a = j * 2.4,
      k = (2 * (j + 0.5)) / 29 - 1,
      r = 48 + rand() * 8
    smaller.addAt(
      [r * Math.sqrt(1 - k * k) * cos(a), r * k, r * Math.sqrt(1 - k * k) * sin(a)],
      '#ffc861',
      4.8,
      4.8,
      4.8,
      [a * 0.4, k * 0.9, a],
    )
  }
  ell(zinc, tissue('#52cbb7', { rim: 0.97, opacity: 0.19 }), [0, 0, 0], 63)
  smaller.flush()
  packed.flush()
  const dust = drift(root, 102, 106)
  return (t, { settings, experiment, variant }) => {
    if (experiment) t = variant ? 33 : 11
    const cut = ease(t, 15, 24),
      simple = ease(t, 37, 45)
    const time = settings.activity ? t : 0
    dust(time)
    const strand = joining.getSpacedPoints(132)
    for (const [i, p] of strand.entries()) {
      const u = i / 132
      p.add(V(cut * (2 - 5 * u), cut * (12 + 5 * cos(t * 0.4 + u * 9)), cut * 3))
    }
    line.trace(strand, 0.56, 0.55)
    residues.count = 0
    for (let i = 1; i < 32; i++) residues.addAt(strand[Math.round((132 * i) / 32)], '#f7ba55', 0.92)
    residues.flush()
    bridge.position.copy(start)
    spark.position.copy(end)
    bridge.material.opacity = span(t, 11, 15, 18, 21) * 0.6
    spark.material.opacity = span(t, 11, 15, 18, 21) * 0.6
    pair.a.skin(settings.surface ? 0.15 : 0.015)
    pair.b.skin(settings.surface ? 0.15 : 0.015)
    model.rotation.y = 0.22 * sin(time * 0.21) - 0.18
    model.rotation.x = 0.16 * sin(time * 0.151)
    knot.material.opacity = 0.64 * span(t, 23, 27, 32, 36)
    zinc.visible = t > 37
    for (const o of [packed, smaller]) {
      o.material = o === packed ? packMat : smallMat
      o.material.opacity = simple
      o.material.transparent = true
      o.material.depthWrite = simple > 0.96
    }
    zinc.children[2].material.opacity = 0.19 * simple
    const view = shot(t, [
      [0, [0, 5, 0], 53, 0.25, 0.12],
      [9, [0, 5, 0], 54, -0.25, 0.19],
      [16, [1, 6, 4], 53, 0.39, 0.13],
      [25, [0, 11, 1], 72, 0.16, 0.07],
      [33, [0, 0, 0], 42, -0.36, 0.27],
      [37, [0, 0, 0], 79, 0.05, 0.17],
      [42, [0, 0, 0], 169, 0.19, 0.13],
      [48, [0, 0, 0], 184, 0.26, 0.17],
    ])
    if (experiment) Object.assign(view, { span: 73, target: V(0, 9, 0), yaw: 0.17, pitch: 0.06 })
    return {
      ...view,
      tint: '#253353',
      angstrom: t < 34 ? 1 : null,
      marks: {
        precursor: world(model, pair.b.markers[12]),
        chainA: world(model, pair.a.markers[9]),
        chainB: world(model, pair.b.markers[21]),
        connector: world(model, strand[71]),
        bond: knot,
        insulin: model,
        core: [15, 14, 14],
      },
      strip:
        t < 15
          ? 'B chain → connector → A chain'
          : t < 26
            ? 'C-peptide is released'
            : t < 35
              ? 'Two chains · disulfide links'
              : 'Mature granule · illustrative packing',
    }
  }
}
const packMat = tissue('#ffffff', { opacity: 0, glow: 0.11 })
const smallMat = tissue('#ffddab', { opacity: 0 })
