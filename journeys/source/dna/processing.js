import { T, V, group, ease, sin, cos, PI } from '../metabolism/art.js'
import { surfaceGeometry } from '../shared/density.js'
import { band } from '../shared/forms.js'
import { batch, mat } from '../shared/shapes.js'

const steps = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n))
const gap = 0.32
const amber = '#ffba47'

// One curve for the end of transcription, the cut sites and the export
// cargo. A slight turn in depth lets the viewer follow the same piece.
function exon(i, t) {
  const bow = sin(PI * t) ** 2
  return V(
    2 * t - 1,
    bow * (0.125 + 0.071 * sin(5.1 * t + 2.5 * i)),
    bow * (0.23 * cos(i * 3.43 + t * 3.31) + 0.113 * sin(t * 6.5)),
  )
}
export function precursorPoint(f) {
  const i = Math.min(2, Math.floor(f * 3))
  const p = exon(i, f * 3 - i)
  p.x += (i - 1) * (2 + gap)
  return p
}

// A few 1EHZ shapes stand for a longer message. Each excerpt starts
// at the first base of its exon in V00499.1.
const excerpts = ['ACAUUUGC', 'GCUGCUGG', 'CUCCUGGG']
export function bases(parent, data, letters) {
  const units = Object.fromEntries(
    Array.from(new Set(letters), (base) => [
      base,
      batch(parent, letters.length, surfaceGeometry(data['base' + base])),
    ]),
  )
  const q = new T.Quaternion()
  const pose = new T.Euler(),
    along = new T.Quaternion(),
    axis = V(1, 0, 0)
  const lettersAt = Array.from(letters)
  return (path, visible = 1, length = 1) => {
    for (const unit of Object.values(units)) unit.count = 0
    if (visible > 0)
      for (const [i, letter] of lettersAt.entries()) {
        const t = (i + 0.5) / letters.length
        const size = visible * ease(length - t, -0.02, 0.057)
        if (!size) continue
        const angle = 1.19 * sin(1.26 * i + 4.1 * t)
        const tangent = path(t + 0.011)
          .sub(path(t - 0.011))
          .normalize()
        along.setFromUnitVectors(axis, tangent)
        q.setFromEuler(pose.set(PI + angle, 0.16 * cos(i * 2), 0.22 * sin(i * 2.1))).premultiply(along)
        const h = 0.0217 + 0.003 * sin(4.2 * i)
        units[letter].put(path(t), '#ffca77', 0.021 * size, h * size, 0.019 * size, q)
      }
    for (const unit of Object.values(units)) unit.update()
  }
}

// The first end folds onto the branch point while the other end stays
// connected to its exon. Release carries away the loop and its short tail.
function intron(parent, i) {
  const g = group(parent)
  const ink = new T.Color(i ? '#ab8ef4' : '#bc91fa')
  const rail = band(g, mat(amber).clone(), 80)
  const marker = V()
  const branch = V(0.056, 0.42, 0.12)
  const arc = i
    ? [
        V(-0.41, 0.9, 0.11),
        V(-0.46, 1.57, -0.21),
        V(-0.19, 1.96, -0.46),
        V(0.57, 2.13, -0.24),
        V(0.92, 1.74, 0.23),
        V(0.69, 1.24, 0.44),
        V(0.28, 0.91, 0.29),
      ]
    : [
        V(-0.54, 0.71, 0.35),
        V(-0.93, 1.03, 0.16),
        V(-0.98, 1.65, -0.32),
        V(-0.48, 1.89, -0.48),
        V(0.03, 1.77, -0.36),
        V(0.43, 1.41, 0.11),
        V(0.34, 0.98, 0.31),
      ]
  const left = V(-gap / 2, 0, 0),
    right = V(gap / 2, 0, 0)
  const profile = steps(80, (s) => 0.084 + 0.011 * sin(47 * s + i) + 0.009 * cos(73 * s))
  return {
    g,
    marker,
    draw(t, rightEdge) {
      const clock = t - 0.87 * i
      const rise = ease(t, 31, 32.91)
      rail.material.color.set(amber).lerp(ink, ease(t, 30.82, 31.7))
      const hook = ease(clock, 33.41, 34.48)
      const away = ease(clock, 35.42, 40.44)
      const start = left.clone().lerp(branch, hook)
      const knots = [start, ...arc, branch, V(0.13, 0.23, 0.05), right]
      const curve = new T.CatmullRomCurve3(knots)
      const points = steps(80, (s) => left.clone().lerp(right, s).lerp(curve.getPoint(s), rise))
      marker.copy(points[30])
      rail.trace(points, profile, 0.055, null, 0.036)
      g.position.set(rightEdge - gap / 2 + (i ? 1 : -1) * away, away * 2.84, -away * 2.27)
      g.rotation.set(-away * 0.61, (i ? -1 : 1) * away * 1.07, (i ? -1 : 1) * away * 0.75)
      g.scale.setScalar((1 - 0.64 * away) * (1 - ease(clock, 39.92, 41.47)))
      g.visible = t >= 30.82 && g.scale.x > 0.001
    },
  }
}

export function processing(parent, data, surface) {
  const exons = excerpts.map((letters, i) => {
    const g = group(parent)
    const strand = band(g, mat(amber), 32)
    const path = (t) => exon(i, t)
    const points = steps(32, path)
    strand.trace(
      points,
      0.089,
      0.061,
      points.map(() => V(0, 0, 1)),
    )
    const showBases = bases(g, data, letters)
    return { g, strand, points, show: (amount) => showBases(path, amount) }
  })
  const loops = [intron(parent, 0), intron(parent, 1)]
  const cap = group(parent)
  const analog = surface(cap, 'cap', '#49d9ef', 0.041)
  analog.rotation.set(0.32, -0.49, 1.92)
  analog.material = analog.material.clone()
  analog.material.emissive.setHex(0x073141)
  const tail = group(parent)
  tail.tip = V()
  const joined = band(parent, mat(amber), 3 * 32 + 52)
  const showAs = bases(tail, data, 'AAAAAAAA')
  const end = (t) => V(1.89 * t, 0.16 * sin(t * 5.35) - 0.43 * t, 0.24 * sin(t * 7) + 0.22 * t)
  const continuous = exons.flatMap(({ points }, i) =>
    points.slice(i ? 1 : 0).map((p) => p.clone().add(V(2 * (i - 1), 0, 0))),
  )
  return {
    cap,
    tail,
    loops,
    middle: exons[1].g,
    draw(t) {
      const leftGap = gap * (1 - ease(t, 34.64, 35.42))
      const rightGap = gap * (1 - ease(t, 35.51, 36.29))
      exons[0].g.position.x = -2 - leftGap
      exons[2].g.position.x = 2 + rightGap
      const detail = ease(t, 30.82, 31.4) * (1 - ease(t, 51, 54.77))
      // Both joins become part of one continuous sweep. The old cut
      // faces must not be visible during the handoff to translation.
      joined.visible = rightGap === 0
      for (const piece of exons) {
        piece.strand.visible = !joined.visible
        piece.show(detail)
      }
      loops[0].draw(t, -1)
      loops[1].draw(t, 1 + rightGap)
      cap.position.x = -3 - leftGap
      cap.scale.setScalar(ease(t, 31, 31.9) * (1 - ease(t, 52, 54.6)))
      const extension = ease(t, 38.04, 42.08)
      tail.position.x = 3 + rightGap
      tail.tip.copy(end(extension * 0.76))
      tail.visible = extension > 0.001
      if (!joined.visible) return
      const exit = ease(t, 51, 54.8)
      const points = continuous.map((p, i) => {
        const x = (i % 32) / 16 - 1
        return p.clone().lerp(V(p.x, 0.13 * (1 - x * x), 0), exit)
      })
      if (tail.visible) {
        showAs(end, detail, extension)
        tail.scale.setScalar(1 - ease(t, 52.9, 54.75))
        if (tail.scale.x > 0.001)
          for (let k = 1; k <= 52; k++)
            points.push(
              end((extension * k) / 52)
                .multiplyScalar(tail.scale.x)
                .add(tail.position),
            )
      }
      joined.trace(
        points,
        0.089,
        0.061,
        points.map(() => V(0, 0, 1)),
      )
    },
  }
}
