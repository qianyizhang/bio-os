import {
  T,
  V,
  mesh,
  group,
  seed,
  PI,
  tau,
  sin,
  cos,
} from '../../../../journeys/source/metabolism/art.js'
import land from './land.json'
let texture
function map() {
  if (!texture) {
    const canvas = document.createElement('canvas')
    canvas.width = 2048
    canvas.height = 1024
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, 2048, 1024)
    ctx.fillStyle = 'white'
    for (const region of land) {
      ctx.beginPath()
      for (const ring of region) {
        for (const [i, [lon, lat]] of ring.entries())
          ctx[i ? 'lineTo' : 'moveTo'](
            ((lon + 18000) * 2048) / 36000,
            ((9000 - lat) * 1024) / 18000,
          )
        ctx.closePath()
      }
      ctx.fill('evenodd')
    }
    texture = new T.CanvasTexture(canvas)
    texture.wrapS = T.RepeatWrapping
  }
  return texture
}
const fields = `
varying vec3 pos, normalWorld, surface;
varying vec2 st;
uniform vec3 sun;
uniform float wind;
uniform bool ancient;
uniform bool atmosphere;
uniform sampler2D shore;
float hash(vec3 p){
  p=fract(p*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yxz+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise(vec3 p) {
  vec3 a=floor(p), u=fract(p);
  u=u*u*(3.-2.*u);
  vec2 b=vec2(0.,1.);
  return mix(mix(mix(hash(a),hash(a+b.yxx),u.x),
    mix(hash(a+b.xyx),hash(a+b.yyx),u.x),u.y),
    mix(mix(hash(a+b.xxy),hash(a+b.yxy),u.x),
    mix(hash(a+b.xyy),hash(a+b.yyy),u.x),u.y),u.z);
}
float fbm(vec3 p){
  float f=0., a=.515;
  for(int i=0;i<5;i++){
    f+=a*noise(p);
    p=p.yzx*2.09+vec3(1.29,7.14,-3.8);a*=.5;
  }
  return f;
}
`
const vert = `
varying vec3 pos, normalWorld, surface;
varying vec2 st;
void main(){
  vec4 world=modelMatrix*vec4(position,1.);
  pos=position;
  surface=world.xyz;
  st=uv;
  normalWorld=normalize(mat3(modelMatrix)*normal);
  gl_Position=projectionMatrix*viewMatrix*world;
}`
const fragment =
  fields +
  `
void main(){
  vec3 n=normalize(normalWorld);
  vec3 view=normalize(cameraPosition-surface);
  vec3 local=normalize(pos);
  float light=dot(n,sun);
  float rim=1.-max(dot(n,view),0.);
  float lit=smoothstep(-.09,.21,light);
  float h=fbm(local*17.);
  float coast=ancient?smoothstep(.57,.592,fbm(local*3.33+8.)+.078*h):texture2D(shore,st).r;
  vec3 continent=mix(vec3(.022,.137,.078),vec3(.54,.36,.14),smoothstep(.36,.72,h-abs(abs(local.y)-.44)*.43));
  if(ancient)continent=mix(vec3(.13,.042,.027),vec3(.48,.23,.105),h);
  vec3 sea=mix(vec3(.002,.025,.095),vec3(.009,.154,.263),h*h);
  if(ancient)sea=mix(vec3(.004,.055,.068),vec3(.08,.19,.135),h*h);
  vec3 color=mix(sea,continent,coast);
  if(!ancient) color=mix(color,vec3(.67,.81,.89),smoothstep(.925,.98,abs(local.y)+.052*h));
  vec3 a=local*7.;
  a.x+=wind*.035+sin(local.y*19.+wind*.015)*.44;
  float streaks=fbm(a+1.27*fbm(a*1.61));
  float clouds=smoothstep(.48,.72,streaks);
  if(atmosphere) color=mix(color,vec3(.78,.9,1.),clouds*.84);
  float glint=pow(max(0.,dot(n,normalize(view+sun))),75.)*(1.-coast)*(1.-clouds);
  if(ancient) glint*=.32;
  vec3 dusk=mix(vec3(.37,.42,.81),vec3(1.,.68,.44),smoothstep(-.17,.14,light));
  vec3 glow=ancient?vec3(.97,.28,.094):vec3(.157,.57,1.);
  vec3 result=color*(.048+lit*(.18+1.34*max(light,0.)))+glint*vec3(.81,.87,.98);
  if(atmosphere) result+=pow(rim,3.6)*glow*(.10+lit)+.086*dusk*exp(-abs(light+.01)*14.);
  gl_FragColor=vec4(result,1.);
  #include <colorspace_fragment>
}`
export function earth(root, early = false) {
  const g = group(root)
  const uniforms = {
    wind: { value: 0 },
    ancient: { value: early },
    atmosphere: { value: true },
    shore: { value: map() },
    sun: { value: V(-1, 0.21, 0.19).normalize() },
  }
  mesh(
    g,
    new T.SphereGeometry(2.5, 128, 88),
    new T.ShaderMaterial({ uniforms, vertexShader: vert, fragmentShader: fragment }),
  )
  const shell = mesh(
    g,
    new T.SphereGeometry(2.63, 128, 72),
    new T.ShaderMaterial({
      uniforms,
      vertexShader: vert,
      side: T.BackSide,
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      fragmentShader:
        fields +
        `void main(){
    vec3 n=normalize(normalWorld);
    float d=max(0.,-dot(n,normalize(cameraPosition-surface)));
    vec3 color=ancient?vec3(1.,.46,.22):vec3(.27,.70,1.);
    gl_FragColor=vec4(color,smoothstep(.035,.34,d)*(.11+.72*smoothstep(-.35,.45,dot(n,sun))));
    #include <colorspace_fragment>
   }`,
    }),
  )
  function pose(angle, t, settings) {
    g.rotation.y = angle - PI / 2
    shell.visible = uniforms.atmosphere.value = settings.anatomy
    uniforms.wind.value = settings.activity ? t : 0
  }
  return { g, pose, uniforms }
}
export function stars(parent) {
  const rng = seed(1955)
  const points = []
  for (let k = 0; k < 1850; k++) {
    const a = tau * rng(),
      z = 2 * rng() - 1,
      r = Math.sqrt(1 - z * z)
    points.push(34 * r * sin(a), 34 * r * cos(a), 34 * z)
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  const field = new T.Points(
    geo,
    new T.PointsMaterial({
      color: '#bcd9e9',
      size: 0.093,
      opacity: 0.66,
      transparent: true,
      depthWrite: false,
      fog: false,
    }),
  )
  parent.add(field)
  return field
}
