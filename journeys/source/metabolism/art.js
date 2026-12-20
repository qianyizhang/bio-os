// The stage is real 3D. Every animation is a function of the shot's local clock.
import * as T from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { V, group, clamp, mix, ease, span, seed } from '../shared/geometry.js'
export { T, V, group, clamp, mix, ease, span, seed }
export const { sin, cos, PI, sqrt, abs, max, min } = Math
export const tau = 2 * PI
export const gold = '#ffb438',
  cream = '#ffe7aa',
  mint = '#43e3bd',
  blue = '#589dfb',
  violet = '#ae82ef',
  coral = '#ff6659',
  sky = '#58d3e4',
  pink = '#ed7ca1',
  ink = '#163752'

export const v3 = (p) => (p.isVector3 ? p : V(...p))
export const curve = (...p) => new T.CatmullRomCurve3(p.map(v3))
export const point = (path, u) => path.getPointAt(clamp(u))
export const loop = (u) => u - Math.floor(u)
export function at(o, xyz) {
  o.position.copy(v3(xyz))
  return o
}
export function world(o, delta = [0, 0, 0]) {
  return o.localToWorld(v3(delta).clone())
}

// Preserve silhouette at grazing angles and add a little soft back scatter.
// No view-space displacement. Separate materials for parts with changing opacity.
export function tissue(
  color,
  {
    shine = 26,
    rim = 0.33,
    glow = 0,
    texture = 0,
    soft = false,
    opacity = 1,
    side = T.FrontSide,
    ...opts
  } = {},
) {
  const mat = new T.MeshPhongMaterial({
    color,
    shininess: shine,
    specular: 0x263641,
    side,
    opacity,
    emissive: new T.Color(color).multiplyScalar(glow),
    transparent: opacity < 1,
    depthWrite: opacity >= 1,
    ...opts,
  })
  mat.customProgramCacheKey = () => 'tissue-' + Boolean(texture) + '-' + soft
  mat.onBeforeCompile = (s) => {
    s.uniforms.edgeGlow = { value: rim }
    s.uniforms.grain = { value: texture }
    if (texture) {
      s.vertexShader =
        'varying vec3 surfacePos;\n' +
        s.vertexShader.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\n surfacePos=position;',
        )
      s.fragmentShader =
        `
        varying vec3 surfacePos;
        uniform float grain;
        float hash3(vec3 p) {
          p=fract(p*.1031);p+=dot(p,p.yzx+33.33);
          return fract((p.x+p.y)*p.z);
        }
        float marble(vec3 p) {
          vec3 a=floor(p),f=fract(p);f=f*f*(3.-2.*f);
          return mix(mix(mix(hash3(a),hash3(a+vec3(1,0,0)),f.x),
                      mix(hash3(a+vec3(0,1,0)),hash3(a+vec3(1,1,0)),f.x),f.y),
                     mix(mix(hash3(a+vec3(0,0,1)),hash3(a+vec3(1,0,1)),f.x),
                      mix(hash3(a+vec3(0,1,1)),hash3(a+vec3(1,1,1)),f.x),f.y),f.z);
        }
      ` +
        s.fragmentShader.replace(
          '#include <color_fragment>',
          soft
            ? `#include <color_fragment>
        // Broad changes in stain and finer strands run with the tissue.
        // Attenuate the finer relief before it falls below a pixel.
        vec3 p=surfacePos*grain;
        float m=marble(p), w=marble(2.9*p+m);
        vec3 thread=p*vec3(15.,4.,15.)+4.*w+1.3*m;
        float fine=(marble(thread)-.5)*(1.-smoothstep(.3,1.2,length(fwidth(thread))));
        float strand=marble(p*vec3(3.3,.95,3.3)+1.28*m+.47*w);
        float vein=1.-smoothstep(.01,.115,abs(strand-.45));
        diffuseColor.rgb*=.72+.24*m+.27*w+.25*fine;
        diffuseColor.rgb*=1.-vec3(.025,.12,.095)*vein;
        diffuseColor.rgb+=vec3(.026,.005,.007)*m;
        float nap=(.037*m+.024*strand+.021*w+.006*fine)/grain;`
            : `#include <color_fragment>
        vec3 p=surfacePos*grain;
        float m=marble(p);
        diffuseColor.rgb*=.76+.30*m+.16*marble(3.4*p+m);
        diffuseColor.rgb+=vec3(.04,.009,.015)*smoothstep(.44,.51,m)*(1.-smoothstep(.51,.55,m));`,
        )
    }
    if (soft && texture) {
      s.fragmentShader = s.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
        #include <normal_fragment_maps>
        vec3 dx=-dFdx(vViewPosition),dy=-dFdy(vViewPosition);
        vec3 tang=cross(dy,normal),bitang=cross(normal,dx);
        float area=dot(dx,tang);
        normal=normalize(normal-(tang*dFdx(nap)+bitang*dFdy(nap))*sign(area)/max(abs(area),1.e-10));`,
      )
    }
    s.fragmentShader =
      'uniform float edgeGlow;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
      float edge=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.7);
      ${
        soft
          ? `outgoingLight+=diffuseColor.rgb*vec3(.16,.073,.053);
        outgoingLight+=vec3(.34,.15,.085)*sqrt(max(diffuseColor.rgb,vec3(0.)))*sqrt(edge);`
          : ''
      }
      outgoingLight += edge*edgeGlow*(diffuseColor.rgb+.12*vec3(.18,.64,1.));
      #include <opaque_fragment>`,
      )
  }
  return mat
}
const common = new Map()
export function pigment(c) {
  if (c?.isMaterial) return c
  if (!common.has(c)) common.set(c, tissue(c))
  return common.get(c)
}
export function mesh(parent, geometry, color, pos) {
  const o = new T.Mesh(geometry, pigment(color))
  parent.add(o)
  return pos ? at(o, pos) : o
}
export const orb = new T.SphereGeometry(1, 32, 20),
  bead = new T.SphereGeometry(1, 12, 9),
  dot = new T.SphereGeometry(1, 8, 6),
  rod = new T.CylinderGeometry(1, 1, 1, 10),
  cube = new RoundedBoxGeometry(1, 1, 1, 3, 0.16)
export function ell(parent, c, p, x, y = x, z = x, shape = orb) {
  const o = mesh(parent, shape, c, p)
  o.scale.set(x, y, z)
  return o
}
export function ring(parent, c, p, r, w) {
  return mesh(parent, new T.TorusGeometry(r, w, 10, 72), c, p)
}
export function placeBar(o, p, q, r) {
  const a = v3(p),
    b = v3(q)
  o.position.lerpVectors(a, b, 0.5)
  o.scale.set(r, Math.max(1e-5, a.distanceTo(b)), r)
  o.quaternion.setFromUnitVectors(Y, V().subVectors(b, a).normalize())
  return o
}
export function bar(parent, c, a, b, r) {
  return placeBar(mesh(parent, rod, c), a, b, r)
}
export function tube(parent, c, line, r, n = 44, sides = 10) {
  const path = Array.isArray(line) ? curve(...line) : line
  const o = mesh(parent, new T.TubeGeometry(path, n, r, sides), c)
  o.userData.path = path
  return o
}
export function fade(o, f, depth = false) {
  o.visible = f > 0.002
  o.material.opacity = clamp(f)
  o.material.transparent = true
  o.material.depthWrite = depth || f > 0.995
  return o
}
export function appear(o, f, s = 1) {
  o.visible = f > 0.001
  o.scale.setScalar(max(0.0001, s * f))
}

const Y = V(0, 1, 0),
  temp = new T.Object3D(),
  tint = new T.Color()
export function instances(parent, geometry, n, material = '#ffffff') {
  const obj = new T.InstancedMesh(geometry, pigment(material), n)
  obj.frustumCulled = false
  obj.count = 0
  parent.add(obj)
  obj.addAt = (p, c, w, h = w, d = w, q) => {
    if (obj.count >= n) throw Error('Instance capacity exceeded')
    temp.position.copy(v3(p))
    temp.scale.set(w, h, d)
    if (q?.isQuaternion) temp.quaternion.copy(q)
    else if (q) temp.rotation.set(...q)
    else temp.quaternion.identity()
    temp.updateMatrix()
    obj.setMatrixAt(obj.count, temp.matrix)
    obj.setColorAt(obj.count++, tint.set(c))
  }
  obj.stick = (p, q, r, c) => {
    const a = v3(p),
      b = v3(q)
    obj.addAt(
      a.clone().lerp(b, 0.5),
      c,
      r,
      max(0.00001, a.distanceTo(b)),
      r,
      new T.Quaternion().setFromUnitVectors(Y, V().subVectors(b, a).normalize()),
    )
  }
  obj.flush = () => {
    obj.instanceMatrix.needsUpdate = true
    if (obj.instanceColor) obj.instanceColor.needsUpdate = true
  }
  return obj
}
// Sweep arbitrary cross sections and keep vertex identity through a deformation.
export function grid(cols, rows, fn, reverse = false) {
  const g = new T.BufferGeometry()
  const stride = cols + 1,
    count = stride * (rows + 1)
  const Index = count > 65535 ? Uint32Array : Uint16Array
  const idx = new Index(6 * cols * rows)
  const p = new T.BufferAttribute(new Float32Array(3 * count), 3)
  const uv = new T.BufferAttribute(new Float32Array(2 * count), 2)
  let next = 0
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      const a = i + j * stride,
        b = a + stride
      uv.setXY(a, i / cols, j / rows)
      if (i === cols || j === rows) continue
      idx[next++] = a
      idx[next++] = a + 1
      idx[next++] = b
      idx[next++] = b
      idx[next++] = a + 1
      idx[next++] = b + 1
    }
  g.setAttribute('position', p)
  g.setAttribute('uv', uv)
  g.setIndex(new T.BufferAttribute(reverse ? idx.reverse() : idx, 1))
  g.reshape = (surface) => {
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++) {
        const v = surface(i / cols, j / rows, i, j)
        if (v.isVector3) p.setXYZ(i + j * stride, v.x, v.y, v.z)
        else p.setXYZ(i + j * stride, v[0], v[1], v[2])
      }
    p.needsUpdate = true
    g.computeVertexNormals()
    g.boundingSphere = null
    return g
  }
  return fn ? g.reshape(fn) : g
}
// A continuous stain on a swept surface. Use the original grid coordinates
// so a moving section carries its shading with it.
export function stain(geometry, paint) {
  const { uv } = geometry.attributes
  const color = new T.BufferAttribute(new Float32Array(3 * uv.count), 3)
  for (let i = 0; i < uv.count; i++) {
    const c = paint(uv.getX(i), uv.getY(i))
    color.setXYZ(i, c.r, c.g, c.b)
  }
  return geometry.setAttribute('color', color)
}
export function merge(parent, c, geos) {
  const g = mergeGeometries(geos)
  for (const a of geos) a.dispose()
  return mesh(parent, g, c)
}

let halo
export function light(parent, c, size, p = [0, 0, 0], intensity = 0.52) {
  if (!halo) {
    const data = new Uint8Array(96 * 96 * 4)
    for (let y = 0; y < 96; y++)
      for (let x = 0; x < 96; x++) {
        const r = Math.hypot(x - 47.5, y - 47.5) / 47
        data.set(
          [255, 255, 255, Math.round(255 * clamp(Math.exp(-r * r * 5.5) * (1 - r)))],
          (y * 96 + x) * 4,
        )
      }
    halo = new T.DataTexture(data, 96, 96)
    halo.magFilter = T.LinearFilter
    halo.needsUpdate = true
  }
  const o = new T.Sprite(
    new T.SpriteMaterial({
      map: halo,
      color: c,
      opacity: intensity,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      fog: false,
    }),
  )
  parent.add(o)
  o.scale.setScalar(size)
  return at(o, p)
}
// A highlighted teaching marker and a few positions on its recent path.
// The path can be traversed backward without leaving any stored trail.
export function tracer(parent, color = gold, r = 0.12, geometry = orb) {
  const g = group(parent)
  const head = ell(g, tissue(color, { glow: 0.66 }), [0, 0, 0], r, r, r, geometry)
  const flare = light(head, color, 9)
  const tail = instances(g, dot, 16, tissue('#ffffff', { opacity: 0.55, glow: 0.23 }))
  return {
    g,
    head,
    move(path, u, f = 1, length = 0.12) {
      g.visible = f > 0.001
      const t = clamp(u)
      head.position.copy(point(path, t))
      head.scale.setScalar(max(0.0001, r * f))
      head.rotation.set(t * 4, t * 7, 0)
      flare.material.opacity = 0.46 * f
      tail.count = 0
      for (let i = 1; i <= 16 && length; i++) {
        const v = t - (length * i) / 16
        if (v < 0) break
        tail.addAt(point(path, v), color, r * 0.56 * (1 - i / 18) * f)
      }
      tail.flush()
      return head.position
    },
  }
}

// Shot keys contain local seconds, target, vertical span and camera yaw/pitch.
// Span is interpolated in log space to keep deep approaches readable.
export function shot(t, keys) {
  let k = keys.findIndex((a) => a[0] > t)
  if (k < 0) k = keys.length - 1
  if (k === 0) k = 1
  const a = keys[k - 1],
    b = keys[k]
  const p = ease(t, a[0], b[0])
  return {
    target: v3(a[1]).clone().lerp(v3(b[1]), p),
    span: Math.exp(mix(Math.log(a[2]), Math.log(b[2]), p)),
    yaw: mix(a[3] || 0, b[3] || 0, p),
    pitch: mix(a[4] || 0, b[4] || 0, p),
    roll: mix(a[5] || 0, b[5] || 0, p),
  }
}
export function shoot(target, span, yaw = 0, pitch = 0, roll = 0) {
  return { target: v3(target).clone(), span, yaw, pitch, roll }
}
