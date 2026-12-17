import * as T from 'three'
import { valveRig, deformation, tissueLight } from './heart.js'
import { revealPath } from '../shared/reveal.js'
import { ease } from '../shared/geometry.js'
import raw from '../assets/heart-volume.json'
import sectionField from './section.glsl'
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
  if (data.length !== raw.dimensions.reduce((a, b) => a * b)) throw Error('Incomplete heart volume')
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
  // Opening start, full exposure, release, closed, entry and exit.
  const windows =
    side === 'right'
      ? [
          [8, 11.6, 22, 26, 11.6, 19.4],
          [12, 16.6, 33.2, 37.4, 19.4, 33.1],
          [25.2, 30.1, 41.4, 45.8, 33.1, 43.4],
        ]
      : [
          [6, 9.8, 19, 23, 9.6, 17.1],
          [10, 14.8, 29.8, 34.8, 17.1, 29.1],
          [21.7, 26.8, 37.6, 40.8, 29.1, 39.6],
        ]
  return windows.map(([open, hold, leave, closed, begin, end]) =>
    anticipate
      ? ease(time, open, hold) * (1 - ease(time, leave, closed))
      : Number(time >= begin && time < end),
  )
}
function surface(uniforms, cap) {
  const vertexShader = sectionField + deformation
  const fragmentShader =
    sectionField +
    `
 uniform highp sampler3D wallField;
 uniform vec3 cellCenter;
 uniform float fidelity,transparentCrossing;
 ` +
    tissueLight +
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
    gl_FragColor=vec4(mix(col,vec3(.067,.234,.32),.72),coverage*mix(1.,.27+.49*rim,transparentCrossing));
   #else
    gl_FragColor=vec4(col,1.);
   #endif
   #include <colorspace_fragment>
 }`
  return new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    defines: cap ? { SECTION: 1, CAP: 1 } : { SECTION: 1 },
    side: cap ? T.DoubleSide : T.FrontSide,
  })
}
export function heart(parent, guide, earlierWall) {
  const valveReveal = revealPath(2)
  const rig = valveRig(parent, valveReveal, earlierWall)
  const { fittings, earlier } = rig
  const uniforms = {
    ...rig.uniforms,
    transparentCrossing: { value: 1 },
    wallField: { value: volume },
    windows: { value: new T.Vector3() },
    fidelity: { value: 1 },
    cellCenter: { value: new T.Vector3() },
  }
  const exterior = new T.Mesh(model, surface(uniforms, false))
  const grid = new T.PlaneGeometry(5.22, 6.66, 218, 274)
  grid.translate(0, 0.706, 0)
  const cut = new T.Mesh(grid, surface(uniforms, true))
  cut.frustumCulled = false
  const bridgeMaterial = surface(uniforms, false)
  bridgeMaterial.defines = { SECTION: 1, BRIDGE: 1 }
  bridgeMaterial.transparent = true
  bridgeMaterial.depthWrite = false
  const bridge = new T.Mesh(model, bridgeMaterial)
  bridge.renderOrder = 3
  rig.heart.add(exterior, cut, bridge)
  rig.exterior = exterior
  const update = rig.set
  rig.set = (phase, side, focus, pixels, center, settings, progress) => {
    // Map normalized travel to authored local seconds. Earlier shots can be retimed.
    const time = progress * (side === 'right' ? 52 : 46)
    for (const part of fittings) {
      part.visible = true
      part.material.opacity = 1
    }
    update(phase, side, focus, pixels)
    const base = Boolean(settings.previous)
    for (const mesh of earlier) mesh.visible = base
    exterior.visible = cut.visible = bridge.visible = !base
    // Only the earlier comparison used the camera-following window inside the heart.
    valveReveal.slot.value = base ? guide.slot.value : empty
    if (base) return
    const values = openings(time, side, settings.timing)
    uniforms.windows.value.set(...values)
    uniforms.transparentCrossing.value = +settings.reveal
    uniforms.fidelity.value = +settings.interior
    uniforms.cellCenter.value.copy(center)
    bridge.visible = values[2] > 0.17
    cut.visible = values.some((x) => x > 0)
    const right = side === 'right'
    const filling = right ? 19.45 : 17.02
    const ejection = right ? 33.12 : 29.07
    for (const part of fittings) {
      const { valve, leaflet } = part.userData
      if (!valve) {
        part.visible &&= settings.interior
        continue
      }
      const outlet = valve === 'Pulmonary' || valve === 'Aortic'
      if (outlet) part.visible = valve === (right ? 'Pulmonary' : 'Aortic') && values[2] > 0.48
      const crossing = outlet ? ejection : filling
      const near = Math.abs(time - crossing - (outlet ? 0.12 : 0.64))
      const attenuate = !settings.reveal || !leaflet ? 0 : 1 - ease(near, 1.64, 2.52)
      part.material.opacity = (1 - 0.94 * attenuate) * (outlet ? ease(values[2], 0.48, 0.85) : 1)
    }
  }
  const empty = valveReveal.slot.value
  return rig
}
