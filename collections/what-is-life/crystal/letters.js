import {
  T,
  V,
  group,
  mesh,
  instances,
  rod,
  bead,
  cube,
  tissue,
  bar,
  ring,
  world,
  shot,
  appear,
  ease,
  mix,
  PI,
  sin,
  gold,
  mint,
  sky,
} from '../../../journeys/source/metabolism/art.js'
import data from './1bna.json'

const shades = { A: '#ffbb56', T: '#ed8179', C: '#72ceee', G: '#58d8ac' }
const complement = { A: 'T', T: 'A', G: 'C', C: 'G' }
const letters = data[0].map((x) => x.base)
// Rotate the long axis toward +x. Preserve the right-handed frame.
const project = (x, y, z) => V(7 - z / 100, y / 100 - 20.9, x / 100 - 15)
export function duplex(parent) {
  const g = group(parent)
  const atom = instances(g, bead, 530),
    bonds = instances(g, rod, 680)
  const marks = {}
  for (const [index, strand] of data.entries()) {
    let prev
    for (const [i, unit] of strand.entries()) {
      const here = []
      const center = V()
      let n = 0,
        end
      for (const [element, name, x, y, z] of unit.atoms) {
        const p = project(x, y, z)
        const back = name.includes("'") || name.startsWith('OP') || element === 'P'
        const c = back ? (index ? '#967add' : '#598cdf') : shades[unit.base]
        if (!back) {
          center.add(p)
          n++
        }
        atom.addAt(p, c, element === 'P' ? 0.67 : element === 'O' ? 0.51 : 0.49)
        for (const other of here) if (other.distanceTo(p) < 1.84) bonds.stick(other, p, 0.216, c)
        if (name === 'P' && prev) bonds.stick(prev, p, 0.211, c)
        if (name === "O3'") end = p
        if (!index && i === 4 && name === "C4'") marks.rail = p
        here.push(p)
      }
      prev = end
      if (!index && i === 4) marks.bases = center.divideScalar(n)
    }
  }
  atom.flush()
  bonds.flush()
  g.scale.setScalar(0.156)
  return { g, atom, bonds, marks }
}

export function lettersScene(root) {
  const dna = duplex(root)
  return (t, { settings }) => {
    dna.g.rotation.x = t * 0.164
    dna.g.rotation.z = 0.19 + 0.13 * sin(0.16 * t)
    dna.bonds.visible = settings.anatomy
    const base = world(dna.g, dna.marks.bases)
    const rail = world(dna.g, dna.marks.rail)
    const pose = shot(t, [
      [0, [0, 0, 0], 8.19, -0.1, 0.24],
      [10, [0, 0.21, 0], 7.22, -0.28, 0.13],
      [17, [0, 0, 0], 6.97, 0.3, 0.13],
      [24, [-0.31, 0.2, 0], 5.53, 0.21, 0.26],
      [30, [0, 0, 0], 7.61, 0.1, 0.14],
    ])
    return {
      ...pose,
      marks: { dna: dna.g, bases: base, rail },
      tint: '#1c314c',
      strip: 'B-DNA · 12 base pairs · PDB 1BNA',
    }
  }
}

const labels = new Map()
export function glyph(char) {
  if (!labels.has(char)) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 160
    const c = canvas.getContext('2d')
    c.font = 'bold 112px system-ui'
    c.fillStyle = '#092235'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(char, 80, 79)
    const texture = new T.CanvasTexture(canvas)
    texture.colorSpace = T.SRGBColorSpace
    labels.set(
      char,
      new T.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
    )
  }
  return labels.get(char)
}
function tile(parent, char, x) {
  const g = group(parent, x, 0, 0)
  const block = mesh(g, cube, shades[char])
  block.scale.set(0.59, 0.72, 0.26)
  for (const k of [1, -1]) {
    const plane = mesh(g, new T.PlaneGeometry(0.64, 0.64), glyph(char), [0, 0, k * 0.135])
    plane.rotation.y = k < 0 ? PI : 0
  }
  return g
}

function row(root, sequence, side, old) {
  const g = group(root)
  const units = sequence.map((c, i) => tile(g, c, (i - 5.5) * 0.672))
  const rail = bar(
    g,
    tissue(old ? '#68b1f2' : gold),
    [-4.02, 0.42 * side, 0],
    [4.02, 0.42 * side, 0],
    0.071,
  )
  return { g, units, rail }
}
export function tiles(root) {
  const a = row(root, letters, 1, true),
    b = row(
      root,
      letters.map((c) => complement[c]),
      -1,
      true,
    )
  a.g.position.y = 0.435
  b.g.position.y = -0.435
  const highlight = ring(root, '#e9fcff', [-1.008, 0.05, 0.17], 0.31, 0.026)
  const spot = group(a.g, -1.008, 0, 0.16)
  return (t, { settings }) => {
    highlight.visible = t > 9 && settings.anatomy
    const x = mix(-1.008, 2.352, ease(t, 16, 20))
    highlight.position.x = x
    highlight.scale.y = 2.61
    spot.position.x = x
    return {
      ...shot(t, [
        [0, [0, 0, 0], 10.8, -0.16, 0.17],
        [10, [-0.51, 0, 0], 8.49, 0.02, 0.02],
        [16, [-1.008, 0, 0], 5.71, 0.1, 0.08],
        [21, [1.1, 0, 0], 6.54, -0.06, 0.07],
        [32, [0, 0, 0], 11.21, 0.13, 0.09],
      ]),
      marks: { bases: a.units[5], pair: spot, rail: a.rail },
      strip: 'Top · 5′ → 3′     Bottom · 3′ → 5′',
      tint: '#19324b',
    }
  }
}

export function copy(root) {
  const lower = letters.map((c) => complement[c])
  const [a, b, c, d] = [
    row(root, letters, 1, true),
    row(root, lower, -1, true),
    row(root, lower, -1, false),
    row(root, letters, 1, false),
  ]
  return (t) => {
    const apart = ease(t, 3, 14),
      newly = ease(t, 16, 24)
    a.g.position.y = 0.435 + 1.87 * apart
    b.g.position.y = -a.g.position.y
    c.g.position.y = a.g.position.y - 0.87
    d.g.position.y = -c.g.position.y
    for (const r of [c, d]) {
      r.rail.visible = newly > 0.02
      r.rail.scale.x = r.rail.scale.z = 0.071 * newly
      for (const g of r.units) appear(g, newly)
    }
    return {
      ...shot(t, [
        [0, [0, 0, 0], 10.92, 0.13, 0.11],
        [11, [0, 0, 0], 12.15, -0.12, 0.24],
        [21, [0.12, 0.01, 0], 12.48, 0.09, 0.08],
        [29, [0, 0, 0], 11.58, -0.09, 0.07],
        [39, [0, 0, 0], 13.48, 0.1, 0.19],
      ]),
      marks: { parent: a.rail, copy: c.rail },
      tint: '#20374a',
      strip: t < 17 ? 'Blue · parental strands' : 'Blue · parental     Gold · new',
    }
  }
}

export function repair(root) {
  const lower = letters.map((c) => complement[c])
  const a = row(root, letters, 1, true),
    b = row(root, lower, -1, false)
  const original = a.units[4],
    correct = b.units[4]
  const wrong = tile(b.g, 'C', -1.008),
    changed = tile(a.g, 'G', -1.008)
  a.g.position.y = 0.45
  b.g.position.y = -0.45
  const cursor = ring(root, '#ffead4', [-1.008, 0, 0.24], 0.36, 0.024)
  cursor.scale.y = 2.37
  const prompt = group(root, -1.008, -0.43, 0.19)
  const parent = group(root, -1.008, 0.44, 0.19)
  return (t, { settings, experiment, variant }) => {
    const fix = experiment ? 1 - variant : ease(t, 20, 27) * (1 - ease(t, 35, 40))
    const replace = experiment ? variant : ease(t, 44, 51)
    cursor.visible = settings.anatomy
    const shift = (o, v, sign) => {
      o.position.y = sign * 1.43 * (1 - v)
      appear(o, v)
    }
    shift(correct, ease(fix, 0.42, 0.97), -1)
    shift(wrong, 1 - ease(fix, 0, 0.53), -1)
    shift(original, 1 - ease(replace, 0.04, 0.56), 1)
    shift(changed, ease(replace, 0.48, 1), 1)
    a.rail.material.color.set(replace > 0.62 ? '#ffc35b' : '#68b1f2')
  b.rail.material.color.set(replace > 0.62 ? '#68b1f2' : '#ffc35b')
    return {
      ...shot(t, [
        [0, [0, 0, 0], 11, -0.12, 0.16],
        [11, [-0.99, 0.02, 0], 5.6, 0, 0.09],
        [22, [-1, -0.22, 0], 5.87, 0.11, 0.08],
        [32, [-1, 0, 0], 5.49, 0.03, 0.06],
        [41, [-1, 0, 0], 6.92, -0.13, 0.14],
        [52, [-1, 0, 0], 5.19, 0.03, 0.06],
        [60, [0, 0, 0], 10.32, 0.12, 0.07],
      ]),
      marks: { pair: parent, mismatch: prompt, repair: prompt },
      tint: '#242c4a',
      strip:
        fix > 0.9
          ? 'After correction · A–T'
          : replace > 0.9
            ? 'Descendant of C · G–C'
            : 'First strand · A     Mismatch · C',
    }
  }
}

export function bands(root) {
  const samples = []
  for (let i = 0; i < 3; i++) {
    const g = group(root, (i - 1) * 2.17, 0, 0)
    const glass = tissue('#a5e4ee', { opacity: 0.15, side: T.DoubleSide, rim: 1.25 })
    const profile = [
      new T.Vector2(0, -1.98),
      new T.Vector2(0.47, -1.87),
      new T.Vector2(0.58, -1.54),
      new T.Vector2(0.58, 2.1),
    ]
    mesh(g, new T.LatheGeometry(profile, 42), glass)
    ring(g, '#a6ccd2', [0, 2.11, 0], 0.58, 0.034).rotation.x = PI / 2
    const stripe = (y) =>
      mesh(g, new T.CylinderGeometry(0.572, 0.572, 0.106, 42), y > 0 ? gold : y < 0 ? sky : mint, [
        0,
        y,
        0,
      ])
    const mark = stripe(i ? 0 : -1.16)
    if (i === 2) stripe(1.16)
    samples.push({ g, mark })
  }
  return (t) => {
    appear(samples[2].g, ease(t, 9, 12))
    return {
      ...shot(t, [
        [0, [-1.06, 0, 0], 7.08, -0.21, 0.13],
        [9, [-1, 0, 0], 7.98, 0.12, 0.14],
        [15, [0, 0, 0], 9.71, 0.11, 0.12],
        [25, [0, 0, 0], 9.28, -0.07, 0.09],
      ]),
      marks: { band: samples[t < 12 ? 1 : 2].mark },
      tint: '#112e42',
      strip:
        t < 11
          ? 'Left · heavy DNA     Center · first generation'
          : 'Right · second generation · lighter above',
    }
  }
}
