import { T, V, mesh, merge, grid, group, stain, tissue, ease, sin, cos, mix } from './art.js'

// The same cyan outer and lavender inner leaflets continue around a fusion
// pore. Along the exposed section, resolve the paired tails only when large
// enough to read. UV coordinates stay with the surface as it bends.
export const outer = '#50adc6',
  inner = '#8974c7'
export function sectionFace(segments, lips = segments, top = outer, bottom = inner) {
  const cyan = new T.Color(top),
    purple = new T.Color(bottom)
  const shine = new T.Color('#cdfaff')
  const face = stain(grid(20, segments), (u, v) => {
    const d = Math.abs(2 * u - 1)
    const color = purple.clone().lerp(cyan, ease(u, 0.44, 0.56))
    const rim = ease(d, 0.61, 0.84)
    const value = 0.094 + 0.162 * d + 0.91 * rim + 0.037 * cos(16 * v + u * 3.5)
    return color.multiplyScalar(value).lerp(shine, 0.21 * ease(d, 0.76, 0.95))
  })
  const uv = face.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * lips)
  return face
}
export function cutMaterial(grain) {
  const m = tissue('#ffffff', {
    side: T.DoubleSide,
    vertexColors: true,
    texture: grain,
    rim: 0.27,
    shine: 34,
    soft: true,
  })
  const prepare = m.onBeforeCompile
  m.customProgramCacheKey = () => 'lipid-section'
  m.onBeforeCompile = (s) => {
    prepare(s)
    s.vertexShader =
      'varying vec2 wall;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n wall=uv;')
    s.fragmentShader =
      'varying vec2 wall;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
      #include <color_fragment>
      float offset=wall.x*2.-1.;
      float t=abs(offset),x=wall.y+offset*.24;
      float resolve=1.-smoothstep(.18,.53,fwidth(x));
      float shift=.14*sin(x*.86+2.*t)+.053*sin(x*.63+5.2*t);
      float pos=fract(x+shift)-.5;
      float branches=1.-smoothstep(.045,.144,abs(abs(pos)-.177));
      float tails=branches*smoothstep(.0,.17,t)*(1.-smoothstep(.61,.862,t));
      diffuseColor.rgb*=1.+resolve*(.79*tails-.145*cos(6.283*pos)*t);
    `,
      )
  }
  return m
}

export function leafletMaterial(half, tint) {
  return tissue(tint ? new T.Color(tint).multiplyScalar(0.68) : '#ffffff', {
    side: T.DoubleSide,
    vertexColors: !tint,
    texture: 1.32 / half,
    soft: true,
    rim: 0.24,
    shine: 39,
  })
}

// A slot is [centre, half width], in the same coordinates as the protein.
// Width can follow a curved binding site across the depth of the section.
export function bilayer(
  parent,
  {
    wide = 13,
    deep = 4,
    half = 0.771,
    y = 0,
    z = 0,
    slots = [],
    profile = () => 0,
    color = outer,
    inner: bottom = inner,
    flat = false,
  } = {},
) {
  const g = group(parent, 0, y, z)
  const sides = [[-wide / 2, 0], ...slots, [wide / 2, 0]]
  const rim = [],
    surfaces = []
  const depthSteps = Math.max(16, Math.ceil((deep / half) * 2.6))
  const xAt = ([center, w], sign, d) => center + sign * (typeof w === 'function' ? w(d) : w)
  for (let k = 1; k < sides.length; k++) {
    const left = sides[k - 1],
      right = sides[k]
    const width = (right[0] - left[0]) / half
    const widthSteps = Math.max(14, Math.ceil(width * 2.9))
    const site = (u, v, s) => {
      const d = (v - 0.5) * deep
      const X = xAt(left, 1, d),
        Y = xAt(right, -1, d)
      const x = mix(X, Y, u),
        a = x / half,
        b = d / half
      const across = Math.min(1, Math.min(x - X, Y - x) / half)
      const fade = flat ? ease(across, 0, 0.94) : 1
      const wave = 0.044 * sin(1.12 * a + 0.51 * b) + 0.04 * cos(0.81 * a - 0.7 * b)
      const bevel = flat ? 0 : 1 - ease(Math.min(across, 1.6 * v, 1.6 * (1 - v)), 0, 0.23)
      const thickness =
        1 - 0.093 * bevel + fade * (0.047 * sin(0.68 * b + 1.4 * a) + 0.033 * cos(a * 3 + b))
      const h = profile(x, d) + half * (wave * fade + s * thickness)
      const round = flat ? 0 : 0.13 * half * (1 - s * s)
      return V(
        x + round * (ease(u, 0.94, 1) + ease(u, 0, 0.06) - 1),
        h,
        d + round * (ease(v, 0.94, 1) + ease(v, 0, 0.06) - 1),
      )
    }
    for (const sign of [-1, 1]) {
      const tint = new T.Color(sign > 0 ? color : bottom)
      const face = grid(widthSteps, depthSteps, (u, v) => site(u, v, sign), sign > 0)
      surfaces.push(
        stain(face, (u, v) =>
          tint
            .clone()
            .multiplyScalar(flat ? 0.68 : 0.32 + 0.44 * ease(v, 0, 1) + 0.062 * sin(8 * u + 2 * v)),
        ),
      )
    }
    for (const side of [0, 1]) {
      const face = sectionFace(widthSteps, width * 2.67, color, bottom)
      rim.push(face.reshape((u, v) => site(v, side, u * 2 - 1)))
      const end = sectionFace(depthSteps, (deep / half) * 2.76, color, bottom)
      rim.push(end.reshape((u, v) => site(side, v, u * 2 - 1)))
    }
  }
  merge(g, cutMaterial(1.33 / half), rim)
  merge(g, leafletMaterial(half), surfaces)
  return { g }
}
