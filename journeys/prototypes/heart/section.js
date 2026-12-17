import * as T from 'three'
import { heart as productionHeart } from '../../source/rbc/heart.js'
import { revealPath } from '../../source/shared/reveal.js'
import { ease } from '../../source/shared/geometry.js'
import raw from 'prototype:volume'
import sectionField from './section.glsl'
export const review = { baseline: false, occlusion: true, interior: true, timing: true, time: 0 }
const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0))
const model = new T.BufferGeometry()
model.setAttribute(
  'position',
  new T.Float32BufferAttribute(
    Float32Array.from(new Int16Array(bytes(raw.xyz).buffer), (x) => x / 4000),
    3,
  ),
)
model.setAttribute('layers', new T.BufferAttribute(bytes(raw.layers), 3, true))
model.setIndex(new T.BufferAttribute(new Uint16Array(bytes(raw.idx).buffer), 1))
model.computeVertexNormals()
let volume
export async function loadSection() {
  const stream = new Blob([bytes(raw.field)]).stream().pipeThrough(new DecompressionStream('gzip'))
  const data = new Uint8Array(await new Response(stream).arrayBuffer())
  volume = new T.Data3DTexture(data, ...raw.dimensions)
  volume.format = T.RedFormat
  volume.type = T.UnsignedByteType
  volume.minFilter = volume.magFilter = T.LinearFilter
  volume.unpackAlignment = 1
  volume.needsUpdate = true
}
// The three phases are scheduled against each passage, independent of
// the red cell's actual coordinates and the direction of the camera.
export function openings(time, side, anticipate) {
  const windows =
    side === 'right'
      ? [
          [278, 281.6, 292, 296, 281.6, 289.4],
          [282, 286.6, 303.2, 307.4, 289.4, 303.1],
          [295.2, 300.1, 311.4, 315.8, 303.1, 313.4],
        ]
      : [
          [418, 421.8, 431, 435, 421.6, 429.1],
          [422, 426.8, 441.8, 446.8, 429.1, 441.1],
          [433.7, 438.8, 449.6, 452.8, 441.1, 451.6],
        ]
  return windows.map(([open, hold, leave, closed, begin, end]) =>
    anticipate
      ? ease(time, open, hold) * (1 - ease(time, leave, closed))
      : Number(time >= begin && time < end),
  )
}
function surface(source, uniforms, cap) {
  const vertexShader =
    sectionField +
    source.vertexShader
      .replace('attribute vec4 layers;', cap ? '' : 'attribute vec3 layers;')
      .replace(
        'vec3 v=position;',
        cap
          ? 'vec3 v=vec3(position.xy,roof(position.xy));vec4 layerData=vec4(1.,0.,0.,0.);'
          : 'vec3 v=position;vec4 layerData=vec4(0.,layers);',
      )
      .replace('(1.-layers.g)', '(1.-layerData.g)')
      .replace('P=position;L=layers', 'P=rest;L=layerData')
      .replace('float q=pump', 'vec3 rest=v;float q=pump')
  const material = source.fragmentShader
  const shading = material.slice(
    material.indexOf(' varying vec4 L;'),
    material.indexOf('   // Cut a rolling window'),
  )
  const fragmentShader =
    sectionField +
    `
 uniform highp sampler3D tissue;
 uniform vec3 cellCenter;
 uniform float fidelity;
 ` +
    shading.replace('uniform float side,focus;', 'uniform float focus;').replace(
      'vec3 n=normalize(N),v=normalize(D);',
      `
   #ifdef CAP
    vec3 tex=((P-vec3(-2.64,-2.64,-2.04))/.03+.5)/vec3(textureSize(tissue,0));
    float solid=texture(tissue,tex).r;
    if(solid>.549)discard;
    vec3 n=normalize(cross(dFdx(D),dFdy(D)));
   #else
    #ifdef BRIDGE
     if(P.z<=roof(P.xy)-.001)discard;
    #else
     if(P.z>roof(P.xy)-.001)discard;
    #endif
    vec3 n=normalize(N);
   #endif
   vec3 v=normalize(D);`,
    ) +
    `
   #ifdef CAP
    float edge=smoothstep(.22,.56,solid);
    float stripe=sin(P.x*64.+16.*P.y+spot*6.+flow*4.);
    vec3 crossSection=mix(vec3(.32,.061,.043),vec3(.84,.284,.139),.5+.39*flow+.15*grain+.12*stripe);
    crossSection*=.44+.53*max(0.,dot(n,key))+.29*edge;
    crossSection*=.89+.15*noise(P*18.)+.12*grain;
    col=mix(vec3(.36,.066,.048),crossSection,fidelity);
   #else
    float cavity=smoothstep(.12,.91,lumen);
    vec3 simpleColor=mix(vec3(.34,.055,.044),vec3(.055,.163,.236),venous)*(.49+.42*diffuse);
    // In the plain interior comparison, keep the exterior identically lit.
    float interiorMask=1.-smoothstep(.76,.99,lumen);
    float insideAmount=interiorMask*smoothstep(.01,.21,roof(P.xy)-P.z);
    col=mix(col,simpleColor*.72,(1.-fidelity)*insideAmount);
    float gap=length((P-cellCenter)*vec3(1.,1.,.62));
    col*=1.-.55*fidelity*exp(-12.*gap*gap);
    // Fine, branching relief follows the intact outer muscle, anchored in
    // object space. Keep the cavity and the cut face free of exterior detail.
    float epicardium=smoothstep(.19,.59,P.z)*(1.-smoothstep(.49,.98,P.y))*(1.-lumen)*(1.-venous);
    float groove=P.x-.17+.28*P.y-.09*sin(P.y*3.);
    float v1=abs(groove);
    float v2=abs(groove+.34+.29*P.y+.06*sin(6.*P.y));
    float v3=abs(groove-.32+.32*P.y+.048*sin(7.*P.y));
    float ridge=1.-smoothstep(.009,.047,v1);
    float branch=(1.-smoothstep(.003,.024,min(v2,v3)))*smoothstep(-1.42,.01,P.y);
    float strength=epicardium;
    col*=1.-strength*.52*(1.-smoothstep(.03,.135,v1));
    col+=strength*(ridge+.63*branch)*vec3(.35,.092,.043);
    col+=strength*(1.-smoothstep(.004,.027,abs(groove-.063)))*vec3(.07,.092,.143);
    // Small secondary relief follows the ventricular contour.
    float lateral=P.x+.24*P.y;
    float r=abs(lateral-.77+.063*sin(3.35*P.y)+.19*P.y);
    float left=abs(lateral+.79-.036*sin(4.53*P.y)-.28*P.y);
    float arc=abs(P.y-.50+.21*P.x+.06*cos(P.x*3.9));
    float fork=min(min(r,left)+.028*smoothstep(.27,.49,P.y),arc);
    float surfaceFactor=(1.-lumen)*(1.-venous)*smoothstep(.28,.53,P.z)*(1.-smoothstep(.42,.68,P.y));
    col*=1.-surfaceFactor*.36*(1.-smoothstep(.008,.081,fork));
    col+=surfaceFactor*(1.-smoothstep(.007,.026,fork))*vec3(.33,.079,.031);
    float rimDepth=roof(P.xy)-P.z;
    col*=1.-mix(1.,fidelity,interiorMask)*.38*cavity*smoothstep(.015,.22,rimDepth);
    col+=fidelity*vec3(.11,.046,.015)*(1.-smoothstep(.0,.047,rimDepth));
   #endif
   #ifdef BRIDGE
    // Preserve the silhouette of the crossing vessel at its true depth.
    // The removed segment is tethered to the same vessel at both ends.
    float keep=side<0.?smoothstep(.73,1.03,-P.x)*(1.-smoothstep(1.49,1.7,-P.x))*smoothstep(-.83,-.64,P.z):smoothstep(.14,.37,P.z);
    float coverage=keep*smoothstep(1.84,2.09,P.y)*(1.-smoothstep(2.58,2.96,P.y))*smoothstep(.18,.9,windows.z);
    if(coverage<.01)discard;
    gl_FragColor=vec4(mix(col,vec3(.067,.234,.32),.72),coverage*(.27+.49*rim));
   #else
    gl_FragColor=vec4(col,1.);
   #endif
   #include <colorspace_fragment>
 }`
  return new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    defines: cap ? { CAP: 1 } : {},
    side: cap ? T.DoubleSide : T.FrontSide,
  })
}
export function heart(parent, guide) {
  const valveReveal = revealPath(2)
  const rig = productionHeart(parent, valveReveal)
  const [anterior, ghost, ...fittings] = rig.heart.children
  const source = anterior.material
  const uniforms = {
    ...source.uniforms,
    tissue: { value: volume },
    windows: { value: new T.Vector3() },
    fidelity: { value: 1 },
    cellCenter: { value: new T.Vector3() },
  }
  const exterior = new T.Mesh(model, surface(source, uniforms, false))
  const grid = new T.PlaneGeometry(5.22, 6.66, 218, 274)
  grid.translate(0, 0.706, 0)
  const cut = new T.Mesh(grid, surface(source, uniforms, true))
  cut.frustumCulled = false
  const bridgeMaterial = surface(source, uniforms, false)
  bridgeMaterial.defines = { BRIDGE: 1 }
  bridgeMaterial.transparent = true
  bridgeMaterial.depthWrite = false
  const bridge = new T.Mesh(model, bridgeMaterial)
  bridge.renderOrder = 3
  rig.heart.add(exterior, cut, bridge)
  const update = rig.set
  rig.set = (phase, side, focus, pixels, center) => {
    for (const part of fittings) {
      part.visible = true
      part.material.opacity = 1
    }
    update(phase, side, focus, pixels)
    const base = review.baseline
    anterior.visible = ghost.visible = base
    exterior.visible = cut.visible = bridge.visible = !base
    // The release passes one shared camera-space reveal to body and valves.
    // The prototype never sends it to the heart tissue.
    valveReveal.slot.value = base ? guide.slot.value : empty
    if (base) return
    const values = openings(review.time, side, review.timing)
    uniforms.windows.value.set(...values)
    uniforms.fidelity.value = +review.interior
    uniforms.cellCenter.value.copy(center)
    bridge.visible = values[2] > 0.17
    cut.visible = values.some((x) => x > 0)
    const right = side === 'right'
    const filling = right ? 289.45 : 429.02
    const ejection = right ? 303.12 : 441.07
    for (const part of fittings) {
      if (!part.morphTargetInfluences && part.geometry.type === 'CylinderGeometry')
        part.visible &&= review.interior
      const cord = part.geometry.type === 'CylinderGeometry'
      const outlet = !cord && Math.abs(part.position.x) < 0.1
      const pulmonary = part.position.z < 0
      const selectedSide = pulmonary === right
      if (outlet) {
        part.visible = selectedSide && values[2] > 0.48
      }
      const crossing = outlet ? ejection : filling
      const near = Math.abs(review.time - crossing - (outlet ? 0.12 : 0.64))
      const attenuate =
        review.occlusion || !part.morphTargetInfluences ? 0 : 1 - ease(near, 1.64, 2.52)
      part.material.opacity = (1 - 0.94 * attenuate) * (outlet ? ease(values[2], 0.48, 0.85) : 1)
    }
  }
  const empty = valveReveal.slot.value
  return rig
}
