import * as T from 'three'
import { group, V, mix, span, ease, seed, clamp, part } from './geometry.js'
import pieces from './torso.json'
import notices from './organ-notices.txt'

// Anatomical positions in mm relative to a common origin. The camera scales the
// complete assembly around a target. Never fit an organ to its own bounding box.
const stored = new Map()
function geometry(key) {
  if (stored.has(key)) return stored.get(key)
  const [v, f] = pieces[key].map((s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0)))
  const geo = new T.BufferGeometry()
  geo.setAttribute(
    'position',
    new T.Float32BufferAttribute(
      Float32Array.from(new Int16Array(v.buffer), (n) => n / 32),
      3,
    ),
  )
  geo.setIndex(new T.BufferAttribute(new Uint16Array(f.buffer), 1))
  geo.computeVertexNormals()
  stored.set(key, geo)
  return geo
}
// Original distribution notices travel with the offline film.
export function creditNotice() {
  const block = document.createElement('details')
  const summary = document.createElement('summary')
  summary.textContent = 'Anatomy Workshop · original notices and licenses'
  const copy = document.createElement('p')
  copy.style.whiteSpace = 'pre-wrap'
  copy.textContent = notices
  block.append(summary, copy)
  return block
}
const vertex = `
varying vec3 P,N,D;
void main(){
  P=position;
  N=normalMatrix*normal;
  vec4 view=modelViewMatrix*vec4(position,1.);
  D=-view.xyz;
  gl_Position=projectionMatrix*view;
}`
const fragment = `
varying vec3 P,N,D;
uniform vec3 tint;
uniform float opacity,mode,lightUp,peel;
float hash(vec3 p){
 p=fract(p*.1031);
 p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float noise(vec3 p){
 vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),
 mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
 mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
void main(){
 vec3 n=normalize(N),view=normalize(D);
 float rim=pow(1.-abs(dot(n,view)),2.35);
 vec3 key=normalize(vec3(-.46,.78,.65));
 float lit=max(.0,dot(n,key)*.68+.45);
 float edge=max(0.,dot(n,normalize(vec3(.8,.4,-.48))));
 float glint=pow(max(0.,dot(n,normalize(key+view))),26.);
 float alpha=opacity*smoothstep(-422.,-327.,P.y)*(1.-smoothstep(335.,407.,P.y));
 float textureScale=mode>2.5?1.32:.18;
 float fleck=noise(P*textureScale)*.7+noise(P*textureScale*4.)*.3;
 vec3 color=tint*(.15+.86*lit+.21*(fleck-.5)) + vec3(.18,.28,.36)*edge*edge + vec3(.14,.13,.12)*glint;
 color+=rim*(tint*.34+vec3(.041,.063,.099));
 if(mode==0.){
  // Frosted anatomical silhouette with a dim transparent center.
  alpha*=.038+.19*lit+.76*rim;
  color=tint*(.21+.51*lit)+rim*vec3(.21,.58,.78)+glint*.17;
  alpha*=1.-.95*(1.-smoothstep(40.,111.,abs(P.x)))*(1.-smoothstep(-300.,-180.,P.y));
 }else if(mode==1.){
  color*=.75+.25*smoothstep(-98.,60.,P.z);
 }else if(mode==2.){
  color+=tint*(.12+.42*lightUp)+vec3(.44,.15,.045)*lightUp*rim;
  color+=vec3(.15,.054,.023)*smoothstep(.67,.94,fleck);
 }else if(mode==3.){
  color*=.21+.77*smoothstep(-39.,-16.,P.z);
  color+=vec3(.09,.039,.008)*fleck;
 }else{
  color*=.65+.78*fleck;
 }
 if(peel>0.){
   // Project the opening around the camera axis so that the near and far
   // surfaces clear the same sightlines throughout the handoff.
   float r=length(D.xy)/max(.01,D.z);
   alpha*=smoothstep(peel*.30,peel*1.65+.018,r);
 }
 if(alpha<.002)discard;
 gl_FragColor=vec4(color,alpha);
 #include <colorspace_fragment>
}`
function surface(parent, key, color, mode, order) {
  const uniforms = {
    mode: { value: mode },
    tint: { value: new T.Color(color) },
    opacity: { value: 1 },
    lightUp: { value: 0 },
    peel: { value: 0 },
  }
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: mode !== 0,
    side: T.FrontSide,
  })
  const m = new T.Mesh(geometry(key), material)
  parent.add(m)
  m.renderOrder = order
  m.fade = (opacity, light = 0, peel = 0) => {
    m.visible = opacity > 0.001
    uniforms.opacity.value = opacity
    uniforms.lightUp.value = light
    uniforms.peel.value = peel
    material.depthWrite = mode !== 0 && (opacity > 0.66 || mode > 2.5)
  }
  return m
}
function lamp(parent, color, size) {
  const mat = new T.ShaderMaterial({
    uniforms: { color: { value: new T.Color(color) }, strength: { value: 1 } },
    vertexShader:
      'varying vec2 p; void main(){p=uv-.5;gl_Position=projectionMatrix*(modelViewMatrix*vec4(0.,0.,0.,1.)+vec4(position.xy*length(modelViewMatrix[0].xyz),0.,0.));}',
    fragmentShader:
      'varying vec2 p;uniform vec3 color;uniform float strength;void main(){float d=dot(p,p);gl_FragColor=vec4(color,strength*(.42*exp(-19.*d)+.55*exp(-106.*d)+1.1*exp(-1450.*d)));}',
    depthWrite: false,
    depthTest: false,
    blending: T.AdditiveBlending,
    transparent: true,
  })
  const o = new T.Mesh(new T.PlaneGeometry(size, size), mat)
  o.renderOrder = 36
  parent.add(o)
  o.brightness = (x) => {
    o.visible = x > 0.001
    mat.uniforms.strength.value = x
  }
  return o
}
const site = V(118.6, -265.1, -26)
const kidney = V(67, -9, 46),
  spleen = V(80, 72, -12)
export function bodyMap(parent) {
  const g = group(parent)
  const skin = surface(g, 'skin', '#6ca8cb', 0, 30)
  const ribs = surface(g, 'ribs', '#f0ddbd', 1, 18)
  const spine = surface(g, 'spine', '#e4cdb3', 1, 1)
  const shoulder = surface(g, 'shoulders', '#e7d4bb', 1, 2)
  const pelvis = surface(g, 'pelvis', '#ffe2bd', 1, 6)
  const femur = surface(g, 'femur', '#ffdda4', 1, 8)
  const cortex = surface(g, 'cortex', '#ffe3b9', 3, 9)
  const filling = surface(g, 'marrow', '#992238', 4, 10)
  const lattice = surface(g, 'struts', '#f3bc82', 3, 11)
  const organs = {}
  for (const k of Object.keys(pieces)) {
    const color = k.startsWith('lung')
      ? '#b56274'
      : k.startsWith('kidney')
        ? '#ec5742'
        : {
            heart: '#cd3d4a',
            trachea: '#abc9c7',
            aorta: '#de3b3e',
            liver: '#944048',
            spleen: '#995cb6',
          }[k]
    if (color)
      organs[k] = surface(
        g,
        k,
        color,
        2,
        k === 'spleen' || k.startsWith('kidney') ? 4 : k === 'heart' ? 7 : 5,
      )
  }
  const signal = new T.CatmullRomCurve3([
    kidney,
    V(50, -24, 47),
    V(19, -54, 61),
    V(28, -137, 83),
    V(94, -201, 68),
    V(119, -247, 33),
    site,
  ])
  const pulses = Array.from({ length: 17 }, () => lamp(g, '#ffcb61', 26))
  const beacon = lamp(g, '#ffac4a', 66)
  beacon.position.copy(site)
  const tracer = group(g)
  const path = new T.Mesh(
    new T.TubeGeometry(signal, 128, 0.78, 8),
    new T.MeshBasicMaterial({
      color: '#ffc973',
      transparent: true,
      depthWrite: false,
      depthTest: false,
    }),
  )
  g.add(path)
  path.renderOrder = 34
  const pin = group(g, ...site.toArray())
  function update(t, settings, steady) {
    const recycle = t > 400
    const passage = span(t, 436, 447, 450, 457),
      home = span(t, 496, 502, 509, 521)
    const kidneyShot = span(t, 3, 13, 19, 28),
      down = ease(t, 17, 30)
    const cut = ease(t, 26, 30),
      reveal = ease(t, 39, 45)
    const strength = recycle ? Math.max(passage, home) : 1 - reveal
    const env = settings.anatomy ? clamp(0.4 + settings.opacity * 0.03, 0, 1.6) : 0
    const wide = 1 - ease(t, 26, 35)
    const skeleton = strength * (recycle ? 0.72 : wide) * env
    const organAlpha = strength * (recycle ? 1 : 1 - ease(t, 22, 30))
    skin.fade(0.81 * skeleton * (1 - 0.66 * kidneyShot))
    ribs.fade(skeleton * (0.39 - 0.27 * kidneyShot))
    shoulder.fade(0.69 * skeleton)
    spine.fade(0.49 * skeleton)
    pelvis.fade((recycle ? 0.55 : 0.77) * skeleton)
    femur.fade(strength * (recycle ? 0.6 : 1 - cut))
    for (const [k, o] of Object.entries(organs)) {
      const active = recycle ? k === 'spleen' || (home && k === 'liver') : k.startsWith('kidney')
      o.fade(
        organAlpha *
          (active
            ? 1
            : env *
              (recycle
                ? 0.28
                : (k === 'heart' ? 0.86 : k === 'liver' ? 0.76 : 0.65) * (1 - 0.82 * kidneyShot))),
        active ? (recycle ? 0.65 : 0.15 + 0.7 * kidneyShot) : 0,
      )
    }
    const cavity = recycle ? 0 : strength * cut
    cortex.fade(cavity * (1 - ease(t, 36, 39)), 0, 0)
    filling.fade(cavity, 0, reveal * 1.12)
    lattice.fade(cavity * (1 - ease(t, 38.4, 42)), 0, reveal * 1.35)
    const flow = span(t, 16, 19, 27, 30)
    path.visible = flow > 0
    path.material.opacity = flow * 0.65
    const front = ease(t, 17, 27)
    path.geometry.setDrawRange(0, Math.floor(front * 128) * 48)
    tracer.position.copy(signal.getPointAt(front))
    pulses.forEach((o, i) => {
      const u = front - i * 0.042
      o.position.copy(signal.getPointAt(clamp(u)))
      o.brightness(flow * (u >= 0 ? 1 - i / 18 : 0))
    })
    beacon.brightness(span(t, 23, 27, 30, 35) * 0.92 + span(t, 35, 38, 40, 42) * 0.32)
    beacon.scale.setScalar(1 - 0.85 * cut)
    const center = V(0, 2, 0)
    let size = 26,
      pan = 0,
      tilt = 0
    if (!recycle) {
      center.lerp(V(10, -30, 18), ease(t, 1, 14)).lerp(site, down)
      center.lerp(V(106, -265, -26), span(t, 25, 31, 33, 39))
      size = 26 - 12 * ease(t, 2, 14) + 1.2 * span(t, 14, 18, 19, 24)
      size = mix(size, 4.05, ease(t, 20, 32))
      size *= Math.exp(-2.52 * ease(t, 32, 43))
      pan = steady
        ? 0
        : -0.49 + 0.93 * ease(t, 0, 16) - 0.61 * ease(t, 16, 29) + 0.17 * ease(t, 29, 37)
      tilt = steady ? 0 : 0.12 - 0.16 * ease(t, 0, 17) + 0.04 * ease(t, 24, 33)
    } else {
      const z = span(t, 445, 451, 452, 457)
      center.lerp(spleen, z)
      size = 26 - 14 * z
      pan = steady ? 0 : 0.33 * strength
    }
    // Keep the focal plane at a stable camera depth even at marrow magnification.
    const d = recycle ? 16.7 + 9.3 * strength : 16.7
    const scale = (0.016 * d) / size
    g.visible = strength > 0.001
    g.scale.setScalar(scale)
    g.position.copy(center).multiplyScalar(-scale)
    if (recycle) g.position.z -= 12 * (1 - strength)
    return { d, pan, tilt }
  }
  return { g, kidney, spleen, pin, tracer, update }
}

// Magnified teaching view. Use a deeper patch of the same strut mesh as
// environmental context. Its spacing and the number of cells are illustrative.
export function marrow(parent) {
  const g = group(parent),
    rng = seed(704)
  const struts = new T.Mesh(
    geometry('struts'),
    new T.MeshPhongMaterial({ color: 0xc37e58, shininess: 18 }),
  )
  struts.scale.setScalar(0.67)
  struts.position.set(-77, 178, 5.4)
  struts.userData.context = 0.32
  g.add(struts)
  const s = new T.SphereGeometry(1, 16, 12)
  for (let j = 0; j < 130; j++) {
    const a = rng() * 6.283,
      r = 3.7 + rng() * 9
    const x = 1.26 * r * Math.cos(a),
      y = r * Math.sin(a),
      z = -0.9 - rng() * 4.9
    const size = 0.28 + rng() * 0.61
    const n = group(g, x, y, z)
    const tissue = part(
      n,
      ['#a33a50', '#bb5452', '#7e5088', '#e07758'][j % 4],
      0,
      0,
      0,
      size,
      size * (0.82 + 0.28 * rng()),
      size,
      s,
    )
    tissue.rotation.z = a
    part(n, '#582f6a', 0.07, 0, 0.52 * size, size * 0.62, size * 0.56, size * 0.57, s)
  }
  return g
}
