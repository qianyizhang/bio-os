import {
  T,
  V,
  group,
  tissue,
  seed,
  tube,
  light,
  instances,
  rod,
  tau,
  sin,
  cos,
} from '../../../journeys/source/metabolism/art.js'

// A volume of suspended specks. Each one has its own position in the water.
// Use eye distance to soften points in front of or behind the subject.
export function suspension(
  root,
  count,
  size,
  seedValue,
  palette = ['#a2ebdc', '#ffdaa1', '#7ab5de'],
) {
  const random = seed(seedValue)
  const geometry = new T.BufferGeometry()
  const pos = [],
    color = [],
    phase = []
  for (let i = 0; i < count; i++) {
    pos.push((random() - 0.5) * size[0], (random() - 0.5) * size[1], (random() - 0.5) * size[2])
    color.push(...new T.Color(palette[i % palette.length]).toArray())
    phase.push(random() * tau, random() ** 3, random())
  }
  for (const [name, data] of Object.entries({ position: pos, stain: color, phase }))
    geometry.setAttribute(name, new T.Float32BufferAttribute(data, 3))
  const u = { clock: { value: 0 }, amount: { value: 1 }, drift: { value: size[1] * 0.016 } }
  const mat = new T.ShaderMaterial({
    uniforms: u,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
      attribute vec3 phase, stain;
      uniform float clock, drift, amount;
      varying vec4 dust;
      void main(){
        vec3 p=position+drift*vec3(sin(phase.x+clock*.28),cos(phase.x*3.+clock*.2),sin(.16*clock+phase.y*14.));
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        float focus=clamp(abs(drift*55./max(.0001,-mv.z)-.54),0.,1.);
        float a=(.066+.44*phase.y)*(1.-focus*.5)*(.72+.28*cos(phase.x+.45*clock));
        gl_PointSize=2.+phase.z*4.+phase.y*focus*32.;
        dust=vec4(stain,a*amount);
      }`,
    fragmentShader: `
      varying vec4 dust;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        gl_FragColor=vec4(dust.rgb,dust.a*exp(-4.*dot(p,p)));
      }`,
  })
  const points = new T.Points(geometry, mat)
  points.frustumCulled = false
  root.add(points)
  return (t, strength = 1) => {
    u.clock.value = t
    u.amount.value = strength
    points.visible = strength > 0.001
  }
}

// The same double strand appears in the mitochondrion and in the ancestral
// comparison. Its winding is deliberately sparse enough to read in silhouette.
export function strand(root) {
  const g = group(root)
  const m = tissue('#6adebd', { shine: 36, glow: 0.45, rim: 0.68 })
  const n = tissue('#8bcfe6', { shine: 36, glow: 0.18, rim: 0.54 })
  const p = (a, s) => {
    const f = cos(a * 26) * 0.059 * s,
      r = 1 + 0.083 * cos(a * 3) + 0.039 * sin(a * 5) + f
    return V(
      r * cos(a),
      0.732 * r * sin(a) + 0.062 * cos(2 * a),
      0.18 * sin(3 * a) + 0.085 * cos(a) + 0.059 * s * sin(a * 26),
    )
  }
  for (const s of [-1, 1])
    tube(
      g,
      s === 1 ? m : n,
      new T.CatmullRomCurve3(
        Array.from({ length: 416 }, (_, i) => p((i * tau) / 416, s)),
        true,
      ),
      0.023,
      624,
      6,
    )
  const rungs = instances(g, rod, 156, tissue('#e3e5ad', { glow: 0.16 }))
  for (let i = 0; i < 156; i++)
    rungs.stick(p((i * tau) / 156, 1), p((i * tau) / 156, -1), 0.0105, '#fff3b4')
  rungs.flush()
  const halo = light(g, '#45e2cd', 4.6, [0, 0, -0.12], 0.08)
  return {
    g,
    illuminate(v) {
      halo.material.opacity = 0.032 + 0.23 * v
      m.emissive.set('#4feeac').multiplyScalar(0.08 + v * 0.73)
      n.emissive.set('#52d8ff').multiplyScalar(0.04 + v * 0.31)
    },
  }
}
