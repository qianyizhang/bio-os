import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js'
import {
  group,
  tissue,
  ease,
  mix,
  light,
  sin,
  cos,
  clamp,
} from '../../../journeys/source/metabolism/art.js'
import { track } from './lens.js'
import { suspension } from './atmosphere.js'

// One continuous stylized volume. The five digit rays are present from the
// start. Only the tissue between adjacent rays recedes. The four gaps do
// not appear simultaneously and the thumb separates along its own axis.
const rays = [
  [-1.05, -0.87, 0.14, -2.43, 0.48, 0.54, 0.628, 0.42],
  [-0.84, -0.06, 0.04, -1.36, 2.51, 0.26, 0.524, 0.405],
  [-0.06, -0.03, -0.04, -0.13, 2.93, 0.23, 0.555, 0.432],
  [0.72, -0.08, -0.06, 1.13, 2.54, 0.23, 0.509, 0.412],
  [1.29, -0.39, 0.04, 2.14, 1.74, 0.39, 0.446, 0.355],
]
const plate = [
  [0.09, -1.07, -0.12, 0.43, -4.16, -0.34, 1.08, 1.14],
  [-0.56, -0.93, -0.11, 0.54, -0.88, -0.15, 1.09, 1.12],
  [-0.87, -0.15, -0.19, 1.02, -0.28, -0.14, 0.87, 0.72],
  [-0.62, -0.03, 0.14, -0.96, -1.19, 0.18, 0.59, 0.68],
  ...rays,
]
const smooth = (a, b, k) => {
  const f = Math.max(0, k - Math.abs(a - b))
  return Math.max(a, b) + (f * f) / (4 * k)
}
function volume(material) {
  const n = 88,
    radius = 3.76
  const mesh = new MarchingCubes(n, material, false, false, 56000)
  mesh.scale.setScalar(radius)
  mesh.isolation = 0
  const rest = new Float32Array(n ** 3).fill(-1)
  const fingers = plate.map(([x, y, z, a, b, c, r, q], i) => {
    const dx = a - x,
      dy = b - y,
      dz = c - z,
      h = dx * dx + dy * dy
    return (u, v, w) => {
      const f = clamp(((u - x) * dx + (v - y) * dy) / h)
      const t = i >= 4 ? sin(Math.PI * f) : 0
      const X = u - x - dx * f,
        Y = v - y - dy * f,
        Z = (w - z - dz * f + 0.103 * t) * (i < 4 ? 1.62 : 1.13)
      return mix(r, q, f) - 0.077 * t - Math.sqrt(X * X + Y * Y + Z * Z)
    }
  })
  const webs = rays.slice(1).map((b, i) => {
    const a = rays[i],
      x = (a[0] + b[0]) / 2,
      y = (a[1] + b[1]) / 2
    const dx = (a[3] + b[3]) / 2 - x,
      dy = (a[4] + b[4]) / 2 - y
    const h = Math.hypot(dx, dy),
      end = i === 0 ? 0.78 : 0.99
    return {
      ids: [],
      dist: [],
      along: [],
      end,
      measure(u, v, w, index) {
        const f = ((u - x) * dx + (v - y) * dy) / (h * h)
        if (f < 0 || f > end + 0.12) return
        const across = Math.abs(((u - x) * dy - (v - y) * dx) / h)
        const width = mix(i === 0 ? 0.57 : 0.51, i === 0 ? 1.14 : 0.725, f)
        if (across > width + 0.21) return
        const z = mix((a[2] + b[2]) / 2, (a[5] + b[5]) / 2, f) - 0.096 * sin(f * Math.PI)
        const d = 0.265 - Math.hypot(Math.max(0, across - width + 0.21), (w - z) * 1.31)
        if (d < -0.23) return
        this.ids.push(index)
        this.dist.push(d)
        this.along.push(f)
      },
    }
  })
  for (let k = 0; k < n; k++) {
    const z = radius * ((2 * k) / n - 1)
    if (Math.abs(z) > 1.43) continue
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const x = radius * ((2 * i) / n - 1),
          y = radius * ((2 * j) / n - 1),
          id = i + n * (j + n * k)
        let d = -2
        for (const [index, test] of fingers.entries())
          d = smooth(d, test(x, y, z), index < 4 ? 0.43 : 0.194)
        rest[id] = d
        if (y > -0.91 && d < 0.4) for (const band of webs) band.measure(x, y, z, id)
      }
  }
  let last
  function form(t) {
    const now = Math.min(348, Math.max(336.4, t))
    if (now === last) return
    last = now
    mesh.normal_cache.fill(0)
    mesh.field.set(rest)
    for (const [i, { ids, dist, along, end }] of webs.entries()) {
      const at = [336.4, 338.2, 339.8, 338.9][i]
      const remaining = mix(end, i === 0 ? 0.02 : 0.19, ease(t, at, at + 8.1))
      for (let j = 0; j < ids.length; j++) {
        const a = ids[j]
        const d = -smooth(-dist[j], (along[j] - remaining) * 2.7, 0.166)
        mesh.field[a] = smooth(mesh.field[a], d, 0.2)
      }
    }
    mesh.update()
  }
  return { mesh, form }
}

export function hand(root) {
  const g = group(root)
  const mat = tissue('#c6664b', {
    texture: 4,
    soft: true,
    rim: 0.54,
    shine: 22,
    specular: 0x261b17,
    transparent: true,
  })
  const base = mat.onBeforeCompile
  mat.customProgramCacheKey = () => 'warm-palm'
  mat.onBeforeCompile = (s) => {
    base(s)
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      diffuseColor.a*=smoothstep(-.91,-.44,surfacePos.y);
      outgoingLight*=.22+.79*smoothstep(-.95,.4,surfacePos.y);
      outgoingLight+=vec3(.34,.084,.045)*smoothstep(-.24,.99,surfacePos.y);
      outgoingLight+=vec3(.48,.127,.03)*smoothstep(.2,.82,edge);
      outgoingLight=mix(vec3(.008,.009,.028),outgoingLight,smoothstep(-.96,-.42,surfacePos.y));
      #include <opaque_fragment>
    `,
    )
  }
  const model = volume(mat)
  g.add(model.mesh)
  const warm = light(g, '#fd5826', 11, [-0.43, 0.77, -1.38], 0.39)
  light(g, '#cc4443', 14, [2.1, -1.7, -2.67], 0.23)
  const dust = suspension(root, 176, [20, 12, 6], 612, ['#f6bdb7', '#dab7ea', '#ffc898'])
  return (t, steady) => {
    model.form(t)
    dust(t, 0.64)
    g.rotation.set(-0.13, steady ? -0.19 : -0.17 + 0.065 * sin(0.21 * t), -0.14)
    warm.material.opacity = 0.28 + 0.04 * cos(0.36 * t)
    const pose = track(steady ? 346 : t, [
      [326, [0.08, 0.14, 0], 10.67, 0.22, 0.085, -0.02, 0.74],
      [336, [0.04, 0.63, 0.12], 8.21, 0.13, 0.017, -0.082, 0.79],
      [345, [-0.06, 0.64, 0.16], 8.17, -0.09, 0.05, -0.029, 0.8],
      [356, [0, 0.32, 0.18], 9.7, -0.136, 0.043, 0.047, 0.758],
    ])
    return { ...pose, background: '#271936', aperture: 0.56 }
  }
}
