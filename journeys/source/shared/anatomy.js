import { revealPath } from './reveal.js'
import * as T from 'three'
import { group, V, mix, span, ease, clamp } from './geometry.js'
import { kidney, spleen, site, vessels, branches, nestUnit } from './geography.js'
import { refine } from '../rbc/smooth.mjs'
import notices from '../rbc/organ-notices.txt'

// Original distribution notices travel with the offline film.
export function creditNotice() {
  const block = document.createElement('details')
  const summary = document.createElement('summary')
  summary.textContent = 'Anatomy Workshop · credits and license'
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
uniform float opacity,mode,lightUp,section;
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
 // Resolve the grain only near the opening. Both the shading relief
 // and its filter follow the bone in the original millimeter frame.
 float relief=0.;
 if(mode==3.||mode==4.){
   vec3 dx=dFdx(P),dy=dFdy(P);
   float w=max(length(dx),length(dy));
   float grain=(noise(P*6.2)-.5)*(1.-smoothstep(.041,.13,w));
   float mineral=(noise(P*21.4)-.5)*(1.-smoothstep(.008,.038,w));
   relief=.66*grain+.34*mineral;
   float height=.026*grain+.006*mineral;
   vec2 slope=vec2(dFdx(height),dFdy(height))/max(vec2(.0001),vec2(length(dx),length(dy)));
   n=normalize(n-vec3(slope,0.));
 }
 float rim=pow(max(0.,1.-abs(dot(n,view))),2.35);
 vec3 key=normalize(vec3(-.46,.78,.65));
 float lit=max(.0,dot(n,key)*.68+.45);
 float edge=max(0.,dot(n,normalize(vec3(.8,.4,-.48))));
 float glint=pow(max(0.,dot(n,normalize(key+view))),26.);
 float alpha=opacity*smoothstep(-422.,-327.,P.y)*(1.-smoothstep(335.,407.,P.y));
 // Filter both octaves as each becomes subpixel. Keep grain in material space.
 vec3 uv=P*(mode>2.5?.66:.115);
 float footprint=max(length(dFdx(uv)),length(dFdy(uv)));
 float fleck=.5+.74*(noise(uv)-.5)*(1.-smoothstep(.17,.66,footprint))
       +.26*(noise(uv*3.)-.5)*(1.-smoothstep(.06,.22,footprint));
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
  float stain=noise(P*1.74+.65*fleck);
  color*=.18+.66*smoothstep(-39.,-16.,P.z);
  color+=vec3(.081,.038,.021)*fleck;
  color*=.82+.32*stain+.44*relief;
  #ifdef TRABECULAE
    // At the cut surface the fine branches submerge into the marrow.
    float exposed=smoothstep(-22.42,-17.4,P.z+.52*(stain-.5));
    color=mix(vec3(.151,.024,.04)+.14*color,color,exposed);
    color+=vec3(.041,.047,.056)*exposed;
    float sink=smoothstep(-24.,-22.25,P.z)*(1.-smoothstep(-22.25,-20.63,P.z+.28*(stain-.5)));
    alpha*=1.-sink;
  #endif
 }else if(mode==5.){
  color*=.82+.23*fleck;
  float lip=mix(-212.,-366.,section);
  color+=vec3(.5,.21,.047)*(1.-smoothstep(0.,2.,abs(P.y-lip)));
 }else{
  float field=noise(P*1.25+1.3*fleck);
  float stitch=noise(P*vec3(2.3,1.21,1.8)+2.4*field);
  color=tint*(.24+.62*fleck+.73*field+.52*relief)+vec3(.032,.012,.015)*stitch;
  color*=1.-.14*(1.-smoothstep(.02,.23,abs(stitch-.36)));
 }
 if(mode==5. && section>0.){
   // Sweep the cut plane from the head down the shaft. The cutaway is in
   // the same model coordinates as the exterior.
   if(P.y>mix(-212.,-366.,section))discard;
 }
 if(mode==4. || mode==3.){
   float behind=smoothstep(17.,26.,D.z);
   color=mix(color,vec3(.014,.008,.024),behind);
   alpha*=1.-smoothstep(23.,28.,D.z);
 }
 float opening=foreground(-D);
 alpha*=1.-.973*opening;
 if(alpha<.002||opening>.91)discard;
 gl_FragColor=vec4(color,alpha);
 #include <colorspace_fragment>
}`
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
export function bodyMap(parent, pieces) {
  const reveal = revealPath(2)
  // Anatomical positions in mm relative to a common origin. The camera scales the
  // complete assembly around a target. Never fit an organ to its own bounding box.
  const stored = new Map()
  function geometry(key) {
    if (stored.has(key)) return stored.get(key)
    const [v, f] = pieces[key].map((s) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0)))
    const geo = new T.BufferGeometry()
    let positions = Float32Array.from(new Int16Array(v.buffer), (n) => n / 32),
      indices = Array.from(new Uint16Array(f.buffer))
    if (key === 'struts' || key === 'cortex' || key === 'femur')
      [positions, indices] = refine(positions, indices, key === 'struts' ? 0.72 : 0.6)
    geo.setAttribute('position', new T.BufferAttribute(positions, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    stored.set(key, geo)
    return geo
  }
  function surface(parent, key, color, mode, order) {
    const uniforms = {
      passage: reveal.slot,
      mode: { value: mode },
      tint: { value: new T.Color(color) },
      opacity: { value: 1 },
      lightUp: { value: 0 },
      section: { value: 0 },
    }
    const material = new T.ShaderMaterial({
      uniforms,
      defines: key === 'struts' ? { TRABECULAE: 1 } : {},
      vertexShader: vertex,
      fragmentShader: reveal.glsl + fragment,
      transparent: true,
      depthWrite: mode >= 3 || key === 'femur' || key.startsWith('kidney'),
      side: T.FrontSide,
    })
    const m = new T.Mesh(geometry(key), material)
    parent.add(m)
    m.renderOrder = order + Object.keys(pieces).indexOf(key) / 100
    m.fade = (opacity, light = 0) => {
      m.visible = opacity > 0.001
      uniforms.opacity.value = opacity
      uniforms.lightUp.value = light
    }
    return m
  }

  const g = group(parent)
  const skin = surface(g, 'skin', '#6ca8cb', 0, 30)
  const ribs = surface(g, 'ribs', '#f0ddbd', 1, 18)
  const spine = surface(g, 'spine', '#e4cdb3', 1, 1)
  const shoulder = surface(g, 'shoulders', '#e7d4bb', 1, 2)
  const pelvis = surface(g, 'pelvis', '#ffe2bd', 1, 6)
  const femur = surface(g, 'femur', '#ffdda4', 5, 8)
  const cortex = surface(g, 'cortex', '#ffe3b9', 3, 9)
  const filling = surface(g, 'marrow', '#621c37', 4, -18)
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
  const pin = group(g, ...site.toArray())
  // The signal is an indicator, separate from the pre-existing precursor.
  // Its end position is just outside the 2.32-unit membrane.
  const cue = group(pin)
  const glow = lamp(cue, '#ffba44', nestUnit * 1.7)
  const hormone = new T.Mesh(
    new T.IcosahedronGeometry(0.078 * nestUnit, 2),
    new T.MeshBasicMaterial({ color: 0xffce65, transparent: true }),
  )
  cue.add(hormone)
  hormone.renderOrder = 35
  const tracer = group(g)
  const circuit = group(g)
  const channels = [...vessels, ...branches].map((curve, i) => {
    const primary = i < vessels.length
    const material = new T.MeshPhongMaterial({
      color: [0, 1, 2, 6, 7, 8, 9, 11, 12].includes(i) ? 0x498fa9 : 0xe7574e,
      transparent: true,
      depthWrite: false,
      shininess: 26,
      specular: 0x415675,
    })
    reveal.soften(material)
    const tube = new T.Mesh(
      new T.TubeGeometry(curve, 64, primary ? (i === 0 ? 5 : 4.4) : 2.3, 14, false),
      material,
    )
    circuit.add(tube)
    tube.renderOrder = 20 + i * 0.01
    return tube
  })
  const pulses = Array.from({ length: 24 }, () => lamp(circuit, '#ffd077', 24))
  const outlets = branches.map(() => lamp(circuit, '#ffc061', 16))
  const destination = lamp(g, '#ffbe59', 66)
  destination.position.copy(site)
  const trail = lamp(circuit, '#ffe2a0', 32)
  trail.material.depthTest = true
  function update(frame, settings, steady) {
    const { sec, t, leg, u, network, cut, descend, focusKidney, approach } = frame
    const recycle = t > 400
    const passage = span(t, 436, 447, 450, 457),
      home = span(t, 496, 502, 509, 521)
    const strength = recycle ? Math.max(passage, home) : 1
    const env = settings.anatomy ? clamp(0.4 + settings.opacity * 0.03, 0, 1.45) : 0
    const skeleton = strength * (recycle ? 0.72 : 1 - ease(sec, 35, 45)) * env
    const organAlpha = strength * (recycle ? 1 : 1 - ease(sec, 32, 40))
    skin.fade(0.76 * skeleton * (1 - 0.62 * focusKidney))
    ribs.fade(skeleton * (0.37 - 0.25 * focusKidney - 0.14 * network * (1 - focusKidney)))
    shoulder.fade(0.6 * skeleton)
    spine.fade(0.45 * skeleton)
    pelvis.fade((recycle ? 0.55 : 0.74) * skeleton)
    femur.fade(strength * (recycle ? 0.6 : 1 - ease(sec, 41, 45)))
    femur.material.uniforms.section.value = recycle ? 0 : cut
    for (const [k, o] of Object.entries(organs)) {
      const active = recycle
        ? k === 'spleen' || (home && k === 'liver')
        : !frame.tour && k.startsWith('kidney')
      const base = k === 'heart' ? 0.9 : k === 'liver' ? 0.7 : 0.65
      o.fade(
        organAlpha * (active ? 1 : env * (recycle ? 0.28 : base * (1 - 0.77 * focusKidney))),
        active ? (recycle ? 0.65 : 0.17 + 0.54 * focusKidney) : 0,
      )
    }
    // Open the exterior while the viewer still sees the hip socket.
    // All three surfaces stay in the original femur frame throughout entry.
    const cavity = recycle ? 0 : ease(sec, 35, 37)
    cortex.fade(cavity)
    filling.fade(cavity)
    lattice.fade(cavity)
    circuit.visible = network > 0
    tracer.position.copy(frame.point)
    if (circuit.visible) {
      channels.forEach((channel, i) => {
        channel.material.opacity =
          network *
          ((i < 6 ? 0.69 : 0.52) +
            (i < 6 ? 0.17 * ease(1 - Math.abs(i - leg - u + 0.5), 0, 0.5) : 0))
      })
      // Many circulating copies. The kidney releases a pulse, the network
      // distributes it, and attention transfers to one responding niche.
      trail.position.copy(frame.point)
      trail.brightness(frame.tour ? 0 : span(sec, 15.5, 16.5, 33, 34.6) * 0.83)
      pulses.forEach((o, i) => {
        const progress = frame.tour ? -1 : leg + u - i * 0.069
        const link = Math.floor(progress)
        if (link < 0 || link >= vessels.length) {
          o.visible = false
          return
        }
        o.position.copy(vessels[link].getPointAt(progress - link))
        o.brightness(network * (1 - i / 28) * 0.52)
      })
      outlets.forEach((o, i) => {
        const progress = (sec - (i < 3 ? 21.5 : i < 8 ? 25.2 : 28.5) - 0.37 * (i % 3)) / 4
        o.position.copy(branches[i].getPointAt(clamp(progress)))
        o.brightness(frame.tour ? 0 : network * 0.58 * span(progress, 0, 0.12, 0.88, 1))
      })
    }
    destination.brightness(0.52 * span(sec, 2, 5, 8, 11) + 0.76 * span(sec, 26, 30, 36, 40))
    const dock = ease(sec, 53, 58)
    const response = span(sec, 52, 54, 60.5, 62)
    cue.visible = !frame.tour && response > 0.001
    cue.position
      .set(-6 + 4.06 * dock, 2.63 - 1.46 * dock, 1.17 - 0.32 * dock)
      .multiplyScalar(nestUnit)
    glow.brightness(response * (0.82 + 0.34 * span(sec, 57, 58.5, 59, 60.5)))
    hormone.material.opacity = response
    const center = V(0, 2, 0)
    let pan = 0,
      tilt = 0,
      d = 16.7,
      distance
    if (!recycle) {
      // One arc towards the near kidney. Pull back to show the circuit before
      // following its descending arterial leg. The last move is a true dolly.
      center.lerp(V(50, -10, 40), focusKidney)
      center.lerp(V(0, -27, 10), ease(sec, 21, 26))
      center.lerp(V(103, -260, -22), descend).lerp(site, ease(sec, 39, 46))
      distance = 1560 - 1060 * focusKidney
      distance = mix(distance, 1320, ease(sec, 21, 26))
      distance = mix(distance, 274, descend)
      distance *= Math.exp(-Math.log(274 / (d * nestUnit)) * approach)
      pan = steady ? 0 : -0.42 * (1 - ease(sec, 0, 38)) - 0.056 * span(sec, 38, 44, 47, 53)
      tilt = steady ? 0 : 0.085 * (1 - ease(sec, 1, 38))
    } else {
      const z = span(t, 445, 451, 452, 457)
      center.lerp(spleen, z)
      d = 16.7 + 9.3 * strength
      distance = (26 - 14 * z) / 0.016
      pan = steady ? 0 : 0.33 * strength
    }
    if (steady && !recycle) {
      // Locked establishing, section and microscope framings. Geometry still moves.
      distance = sec < 40 ? 1560 : sec < 48 ? 274 : sec < 54 ? 32 : d * nestUnit
      center.copy(sec < 40 ? V(0, 2, 0) : sec < 48 ? V(103, -260, -22) : site)
    }
    const scale = d / distance
    g.visible = strength > 0.001
    g.scale.setScalar(scale)
    g.position.copy(center).multiplyScalar(-scale)
    if (recycle) g.position.z -= 12 * (1 - strength)
    return {
      d,
      pan,
      tilt,
      nestOrigin: site.clone().sub(center).multiplyScalar(scale),
      nestSize: scale * nestUnit,
    }
  }
  return { reveal, g, kidney, spleen, pin, tracer, cue, struts: lattice, update }
}
