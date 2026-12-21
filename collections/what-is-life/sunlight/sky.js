import {
  T,
  V,
  mesh,
  ell,
  group,
  tube,
  instances,
  bead,
  tissue,
  light,
  shot,
  seed,
  ease,
  mix,
  sin,
  cos,
  PI,
  tau,
  loop,
  span,
  appear,
} from '../../../journeys/source/metabolism/art.js'
import { earth, stars } from '../art/planet/globe.js'

// A pulse is an annotation in space. The direction of travel and different
// wavelengths survive camera movement and orbit. There is no energy scale.
function packet(root, color, n) {
  const g = group(root)
  tube(
    g,
    tissue(color, { glow: 0.8 }),
    Array.from({ length: 55 }, (_, i) => {
      const u = i / 54
      return [-1.52 * (1 - u), 0.145 * sin(tau * n * u) * sin(PI * u), 0]
    }),
    0.028,
    96,
    6,
  )
  ell(g, tissue(color, { glow: 1.8 }), V(), 0.083)
  light(g, color, 1.46, V(), 0.86)
  return g
}
export function planet(root) {
  const globe = earth(root),
    sky = stars(root)
  const streams = Array.from({ length: 18 }, (_, i) => {
    const hot = i < 7,
      bounce = i === 7 || i === 8
    const p = packet(
      root,
      hot ? '#ffcf62' : bounce ? '#ffe8ac' : '#fb644e',
      hot || bounce ? 5 : 1.65,
    )
    const a = bounce ? 2.34 - (i - 7) * 0.95 : ((i - 9) * tau) / 9
    const run = V(cos(a), sin(a), 0.16).normalize()
    if (hot) run.copy(globe.uniforms.sun.value).negate()
    const offset = (i - 3) * 0.68
    const start = hot
      ? V(-Math.sqrt(6.26 - offset * offset), offset, 0.15)
      : run.clone().multiplyScalar(2.52)
    p.rotation.z = Math.atan2(run.y, run.x)
    return { p, start, run, hot, bounce, i }
  })
  return (t, { settings }) => {
    sky.visible = settings.activity
    globe.pose(0.27 + 0.05 * t, t, settings)
    for (const { p, start, run, hot, bounce, i } of streams) {
      const u = loop(0.187 * t + i * 0.491)
      const d = hot ? 5.36 * (u - 1) : 5.27 * u
      const on = hot ? 1 : bounce ? ease(t, 13, 16) : ease(t, 28, 32)
      p.position.copy(start).addScaledVector(run, d)
      appear(p, on * span(u, 0, 0.18, 0.83, 1), hot ? 0.86 : 1)
    }
    return {
      ...shot(t, [
        [0, [0, 0, 0], 8.89, -0.54, 0.16],
        [10, [-1.54, 0, 0.52], 10.6, -0.21, 0.13],
        [23, [-0.57, 0.17, 0], 8.83, 0.03, 0.23],
        [34, [0.46, 0.2, 0], 11.35, 0.16, 0.04],
        [48, [0, 0, 0], 14.2, -0.15, 0.13],
        [62, [-0.49, 0.31, 0], 9.7, -0.53, 0.05],
      ]),
      marks: {
        planet: V(-0.81, 0.03, 2.41),
        beam: V(-3.44, 0.29, 0.57),
        infrared: V(3.45, 0.43, 0.62),
      },
      strip:
        t < 28 ? 'Sunlight · incident and reflected' : 'Shortwave in · longwave out · reflection',
      dust: false,
      tint: '#07121e',
    }
  }
}

// Surface texture stays in the star's own coordinates through the dolly.
function sun(root) {
  const g = group(root)
  const mat = new T.ShaderMaterial({
    vertexShader: `varying vec3 p,n,eye;
  void main(){p=position;n=normalMatrix*normal;vec4 v=modelViewMatrix*vec4(position,1.);eye=-v.xyz;gl_Position=projectionMatrix*v;}`,
    fragmentShader: `varying vec3 p,n,eye;
  float h(vec3 x){
   x=fract(x*vec3(.1283,.1461,.1179));x+=dot(x,x.zxy+18.9);
   return fract((x.x+x.y)*x.z);
  }
  float texture3(vec3 u){
   vec3 i=floor(u),v=fract(u);v=v*v*(3.-2.*v);
   return mix(mix(mix(h(i),h(i+vec3(1,0,0)),v.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),v.x),v.y),
   mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),v.x),mix(h(i+vec3(0,1,1)),h(i+1.),v.x),v.y),v.z);
  }
  void main(){
   float f=texture3(3.6*p);
   f=.49*f+.32*texture3(32.*p+f)+.19*texture3(89.*p);
   float d=max(0.,dot(normalize(n),normalize(eye)));
   vec3 c=mix(vec3(1.,.045,.002),vec3(1.6,1.26,.27),smoothstep(.19,.85,f+.05));
   c*=.29+.86*pow(d,.41);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`,
  })
  mesh(g, new T.SphereGeometry(2.8, 112, 72), mat)
  light(g, '#ff7323', 19, V(), 0.9)
  light(g, '#ff952f', 12.4, V(), 0.75)
  const filaments = instances(g, bead, 4600, tissue('#ff8435', { glow: 0.68 }))
  const rng = seed(644)
  for (let k = 0; k < 140; k++) {
    const a = tau * rng(),
      b = 0.04 + 0.12 * rng(),
      size = 0.04 + Math.pow(rng(), 3) * 0.46
    for (let j = 0; j < 30; j++) {
      const v = j / 29,
        q = a + b * v,
        r = 2.78 + size * sin(v * PI) + 0.019 * rng()
      filaments.addAt(
        [r * cos(q), r * sin(q), 0.066 + 0.15 * sin(q * 54)],
        '#ffb234',
        0.008 + rng() * 0.015,
      )
    }
  }
  filaments.flush()
  return g
}
export function photon(root) {
  const solar = sun(root),
    globe = earth(root),
    back = stars(root)
  solar.position.x = -5.18
  globe.g.position.x = 4.61
  globe.g.scale.setScalar(0.38)
  const pulse = packet(root, '#ffe48b', 4)
  return (t, { settings }) => {
    solar.rotation.y = -0.045 + 0.006 * t
    globe.pose(1.4 + 0.08 * t, t, settings)
    back.visible = settings.activity
    pulse.position.set(mix(-2.41, 3.76, ease(t, 1.1, 17.39)), 0.17, 0.18)
    appear(pulse, span(t, 0, 1.8, 16.98, 17.65), 0.76)
    return {
      ...shot(t, [
        [0, [-2.86, 0, 0], 6.26, -0.06, 0.03],
        [4, [-1.95, 0.3, 0], 6.97, 0.07, 0.09],
        [9, [0.58, 0, 0], 10.48, 0.18, 0.12],
        [15, [3.72, 0.22, 0], 4.33, 0.13, 0.09],
        [19, [4.11, 0.15, 0.56], 1.61, -0.41, 0.06],
      ]),
      marks: { planet: globe.g, photon: pulse },
      strip: 'Solar surface to Earth · about 8 minutes',
      dust: false,
      tint: '#0f1723',
    }
  }
}
