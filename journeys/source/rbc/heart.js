// The section and the leaflet anchors are authored in one local coordinate frame.
import * as T from 'three'
import { revealPath } from '../shared/reveal.js'
import atlas from '../assets/heart.json'
import { V, group, mix, ease } from '../shared/geometry.js'
import { detailLevel } from '../shared/detail.ts'
const decode = (s, Type) => new Type(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer)
const coordinates = (s) =>
  new T.Float32BufferAttribute(
    Float32Array.from(decode(s, Int16Array), (x) => x / 4000),
    3,
  )
function geometry({ xyz, faces, delta }) {
  const g = new T.BufferGeometry()
  g.setAttribute('position', coordinates(xyz))
  g.setIndex(new T.BufferAttribute(decode(faces, Uint16Array), 1))
  g.computeVertexNormals()
  if (delta) {
    g.morphAttributes.position = [coordinates(delta)]
    g.morphTargetsRelative = true
    const moved = g.clone()
    moved.attributes.position.array.forEach(
      (v, i, a) => (a[i] = v + g.morphAttributes.position[0].array[i]),
    )
    moved.computeVertexNormals()
    const normals = moved.attributes.normal
    normals.array.forEach((v, i, a) => (a[i] = v - g.attributes.normal.array[i]))
    g.morphAttributes.normal = [normals]
  }
  return g
}
// Both the support attachments and ventricular muscle use this deformation.
// Keep the fibrous base still. Shortening and untwisting increase toward the apex.
function contract(p, amount) {
  const q = amount * ease(0.57 - p.y, 0, 1.95)
  p.x += q * (0.11 * (0.24 - p.x) - 0.093 * p.z)
  p.z += q * (0.075 * p.x - 0.125 * p.z)
  p.y += q * (0.58 - p.y) * 0.116
  return p
}
function wall(reveal) {
  const geo = geometry(atlas.section)
  geo.setAttribute(
    'layers',
    new T.BufferAttribute(decode(atlas.section.shading, Uint8Array), 4, true),
  )
  const vertexShader = `
 attribute vec4 layers;
 varying vec4 L; varying vec3 P,N,D;
 uniform float pump,fill;
 void main(){
   vec3 v=position;
   float q=pump*smoothstep(0.,1.95,.57-v.y);
   v.x+=q*(.11*(.24-v.x)-.093*v.z);
   v.z+=q*(.075*v.x-.125*v.z);
   v.y+=q*(.58-v.y)*.116;
   float a=fill*smoothstep(.73,1.34,v.y)*(1.-smoothstep(1.48,2.23,v.y))*(1.-layers.g);
   v.x-=a*.071*v.x;
   v.y-=a*.048;
   v.z-=a*.073*v.z;
   vec4 view=modelViewMatrix*vec4(v,1.);
   N=normalMatrix*normal;
   D=-view.xyz;P=position;L=layers;
   gl_Position=projectionMatrix*view;
 }`
  const fragmentShader =
    reveal.glsl +
    `
 varying vec4 L; varying vec3 P,N,D;
 uniform float side,focus;
 float hash(vec3 p){
   p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);
   return fract((p.x+p.y)*p.z);
 }
 float noise(vec3 p){
   vec3 f=fract(p);f=f*f*(3.-2.*f); vec3 i=floor(p);
   vec2 k=vec2(0,1);
   return mix(mix(mix(hash(i),hash(i+k.yxx),f.x),mix(hash(i+k.xyx),hash(i+k.yyx),f.x),f.y),
     mix(mix(hash(i+k.xxy),hash(i+k.yxy),f.x),mix(hash(i+k.xyy),hash(i+1.),f.x),f.y),f.z);
 }
 void main(){
   vec3 n=normalize(N),v=normalize(D);
   vec3 key=normalize(vec3(-.51,.75,.52));
   float rim=pow(1.-clamp(dot(n,v),0.,1.),2.35);
   float diffuse=.25+.89*smoothstep(-.64,.92,dot(n,key));
   float wet=pow(max(0.,dot(n,normalize(v+key))),27.);
   float cut=L.r,venous=L.g,ao=L.b,lumen=L.a;
   float scale=max(length(dFdx(P)),length(dFdy(P)));
   float spot=noise(P*4.2);
   vec3 fibers=vec3(P.x+.3*P.y+.12*P.y*P.y+.065*spot,P.y,P.z);
   float grain=(noise(fibers*vec3(74.,11.,38.))-.5)*(1.-smoothstep(.008,.028,scale));
   float fine=(noise(P*144.)-.5)*(1.-smoothstep(.003,.013,scale));
   float flow=noise(fibers*vec3(26.,5.,13.))-.5;
   float muscle=1.+.28*(spot-.5)+.32*flow+.35*grain+.22*fine;
   vec3 tissue=mix(vec3(.46,.067,.055),vec3(.25,.022,.032),lumen);
   vec3 face=mix(vec3(.685,.175,.105),vec3(.99,.47,.236),.45*spot+.28*grain+.17*flow);
   vec3 tint=mix(tissue,face,cut);
   tint=mix(tint,mix(vec3(.065,.225,.296),vec3(.035,.093,.165),lumen),venous*.94);
   float path=smoothstep(-.33,.32,side*P.x);
   tint*=mix(.99,.64,focus*(1.-path));
   float scatter=pow(max(0.,dot(n,normalize(vec3(.55,.53,-.62)))),2.);
   vec3 col=tint*(diffuse*muscle*(1.-.79*ao)+.145*rim);
   col+=vec3(.97,.33,.172)*scatter*.31*(1.-venous);
   col+=vec3(.58,.79,.89)*(.14*rim+.102*wet)*(1.-ao*.8);
   col+=vec3(.027,.004,.008)*(1.-venous);
   // Tinted bounce near the section edges and deeper shadow in the chambers.
   col*=1.-.24*lumen*smoothstep(.09,.73,-P.z);
   col+=cut*vec3(.052,.02,.008)*smoothstep(.68,.98,spot);
   // Cut a rolling window into the near wall. Retain the original
   // lumen behind the cell and light the exposed section edge.
   float windowAmount=foreground(-D);
   #ifdef REMNANT
   if(windowAmount<=.48)discard;
   float opacity=(.11+.18*rim+.072*venous)*smoothstep(.48,.7,windowAmount);
   #else
   if(windowAmount>.48)discard;
   float opacity=1.;
   #endif
   col=mix(col,col*1.38+vec3(.115,.048,.023),smoothstep(.045,.46,windowAmount));
   gl_FragColor=vec4(col,opacity);
   #include <colorspace_fragment>
 }`
  const uniforms = {
    passage: reveal.slot,
    pump: { value: 0 },
    fill: { value: 0 },
    side: { value: 1 },
    focus: { value: 0 },
  }
  return new T.Mesh(geo, new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader }))
}
const fits = {
  Mitral: [0.24, -0.1, 0.063],
  Tricuspid: [-0.216, -0.117, -0.02],
  Aortic: [0, 0.015, 0.384],
  Pulmonary: [0, 0, -0.105],
}
function tethers(parent, m, mitral) {
  const g = m.geometry,
    rest = g.attributes.position,
    delta = g.morphAttributes.position[0]
  const candidates = Array.from({ length: rest.count }, (_, i) => i).sort(
    (a, b) => delta.getY(a) - delta.getY(b),
  )
  const attachments = []
  for (const i of candidates) {
    const start = V().fromBufferAttribute(rest, i).add(m.position)
    const shift = V().fromBufferAttribute(delta, i)
    if (shift.y > -0.126 || attachments.some((a) => a.start.distanceTo(start) < 0.093)) continue
    const anchors = mitral
      ? [
          [0.45, -0.52, -0.312],
          [1.074, -0.446, -0.275],
        ]
      : [
          [-0.99, -0.23, -0.34],
          [-0.404, -0.406, -0.34],
        ]
    const base = V(...anchors[+(start.x > (mitral ? 0.8 : -0.85))])
    const cord = new T.Mesh(
      new T.CylinderGeometry(0.006, 0.012, 1, 6),
      new T.MeshPhongMaterial({ color: '#ebb69a', shininess: 14 }),
    )
    parent.add(cord)
    attachments.push({ start, shift, base, cord })
    if (attachments.length === 4) break
  }
  const up = V(0, 1, 0),
    a = V(),
    b = V()
  return (valve, pump, shown) => {
    for (const { start, shift, base, cord } of attachments) {
      cord.visible = shown
      if (!shown) continue
      a.copy(start).addScaledVector(shift, valve)
      contract(b.copy(base), pump)
      cord.position.copy(a).lerp(b, 0.5)
      cord.scale.y = a.distanceTo(b)
      cord.quaternion.setFromUnitVectors(up, a.sub(b).normalize())
    }
  }
}
export function heart(parent, reveal = revealPath(2)) {
  const heart = group(parent),
    muscle = wall(reveal)
  heart.add(muscle)
  // Retain a faint view of the near wall over the opening so a crossing
  // vessel still reads as continuous. Share the exact contraction and depth.
  const shell = new T.Mesh(
    muscle.geometry,
    new T.ShaderMaterial({
      vertexShader: muscle.material.vertexShader,
      fragmentShader: muscle.material.fragmentShader,
      uniforms: muscle.material.uniforms,
      defines: { REMNANT: 1 },
      transparent: true,
      depthWrite: false,
    }),
  )
  shell.renderOrder = 2
  heart.add(shell)
  const valves = atlas.parts.map((part) => {
    const key = part.name.split(' ')[0],
      ring = part.name.includes('annulus')
    const m = new T.Mesh(
      geometry(part),
      new T.MeshPhongMaterial({
        color: ring ? '#b77055' : '#f8d2a3',
        specular: 0x392e28,
        shininess: 14,
        side: T.DoubleSide,
      }),
    )
    m.position.set(...fits[key])
    heart.add(m)
    return {
      m,
      weights: part.weights,
      key,
      cords:
        !ring && ['Mitral', 'Tricuspid'].includes(key) ? tethers(heart, m, key === 'Mitral') : null,
    }
  })
  heart.traverse((o) => {
    if (o.material?.isMeshPhongMaterial) reveal.soften(o.material, 0.85)
  })
  return {
    heart,
    set(phase, side, focus, pixels) {
      const u = phase * 24,
        k = Math.floor(u)
      const sample = (w) => mix(w[k], w[Math.min(24, k + 1)], u - k)
      const uniforms = muscle.material.uniforms
      uniforms.pump.value = sample(atlas.tracks.pump)
      uniforms.fill.value = sample(atlas.tracks.fill)
      uniforms.side.value = side === 'right' ? -1 : 1
      uniforms.focus.value = focus
      const close = detailLevel(pixels, false) === 'close'
      for (const { m, weights, key, cords } of valves) {
        const outlet = key === 'Pulmonary' || key === 'Aortic'
        const active = (
          side === 'right' ? ['Tricuspid', 'Pulmonary'] : ['Mitral', 'Aortic']
        ).includes(key)
        const eject = ease(phase, 0.025, 0.175) * (1 - ease(phase, 0.46, 0.65))
        const accent = focus * (outlet ? eject : 1 - eject)
        if (weights) {
          const q = sample(weights)
          m.morphTargetInfluences[0] = q
          if (cords) cords(q, uniforms.pump.value, close)
        }
        m.material.emissive.setRGB(0.184, 0.088, 0.032).multiplyScalar(active ? accent : 0)
      }
    },
  }
}
