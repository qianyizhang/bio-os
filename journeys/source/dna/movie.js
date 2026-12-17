import {
  band,
  staticBand,
  blade,
  tile,
  residue,
  lobe,
  chip,
  globinRibbon,
  clearLoops,
} from './forms.js'
import { beats, terms, extraRefs } from './story.js'
import { exploration } from './explore.js'
import { surroundings } from './surroundings.js'
import { measurements } from './scale.js'
import * as T from 'three'
import data from './models.json'
const $ = (id) => document.getElementById(id),
  film = $('film'),
  scene = $('scene'),
  canvas = $('world'),
  scrub = $('scrub'),
  info = $('info')
const V = (...p) => new T.Vector3(...p),
  tau = 2 * Math.PI,
  { sin, cos, PI } = Math,
  clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (v, a = 0, b = 1) => {
    let t = clamp((v - a) / (b - a))
    return t * t * (3 - 2 * t)
  }
let seed = 12
function rnd() {
  seed = (1664525 * seed + 1013904223) >>> 0
  return seed / 4294967296
}
const range = (n) => Array.from({ length: n }, (_, i) => i),
  seq = 'ATGGTGCACCTGACTCCTGAGGAGAAG',
  codons = seq.replaceAll('T', 'U').match(/.../g),
  aa = 'Met Val His Leu Thr Pro Glu Glu Lys'.split(' ')
const cyan = '#44d6eb',
  blue = '#508eee',
  mint = '#64ebc4',
  amber = '#ffba47',
  coral = '#ff755f',
  lilac = '#b99bff',
  pink = '#f796c5',
  ice = '#b6e9ff',
  ruby = '#fc455d'
let renderer
try {
  renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
} catch (e) {
  $('error').hidden = false
  throw e
}
const world = new T.Scene(),
  cam = new T.OrthographicCamera(-8, 8, 4.5, -4.5, 0.1, 90)
cam.position.z = 25
function group(p = world, ...xyz) {
  let g = new T.Group()
  p.add(g)
  if (xyz.length) g.position.set(...xyz)
  return g
}
const stage = group(),
  sets = group(stage),
  lens = new T.PerspectiveCamera(31, 1, 0.055, 150)
let root, activeCamera, rendering
const cast = {},
  bases = []
world.fog = new T.Fog(0x0d2536, 21, 46)
function keep(name, object) {
  cast[name] = object
  return object
}
world.add(new T.HemisphereLight(0xe2faff, 0x83669b, 1))
function light(col, i, x, y, z) {
  let a = new T.DirectionalLight(col, i)
  a.position.set(x, y, z)
  world.add(a)
}
light(0xfff4dc, 2.05, -5, 7, 4)
light(0x78daff, 3.9, 2, 3, -4)
light(0x6f97fc, 1.3, 4, -4, 1)
// Draw the cell environment with parallax. These are atmospheric motes, not counted molecules.
const motes = new T.BufferGeometry()
motes.setAttribute(
  'position',
  new T.Float32BufferAttribute(
    range(1250).flatMap(() => [(rnd() - 0.5) * 46, (rnd() - 0.5) * 32, 7 - rnd() * 34]),
    3,
  ),
)
motes.setAttribute(
  'seed',
  new T.Float32BufferAttribute(
    range(1250).map(() => rnd()),
    1,
  ),
)
const dustMaterial = new T.ShaderMaterial({
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
  uniforms: { time: { value: 0 }, resolution: { value: 720 } },
  vertexShader: `
 attribute float seed;
 uniform float time,resolution;
 varying float intensity;
 void main(){
   vec3 p=position;
   p.x+=.37*sin(time*.29+seed*85.);
   p.y+=.22*cos(time*.42+seed*100.);
   p.z+=1.6*sin(time*.34+seed*42.);
   vec4 mv=modelViewMatrix*vec4(p,1.);
   float z=-mv.z;
   float soft=clamp(abs(p.z)*.12,0.,1.);
   intensity=(.09+.23*seed)*(1.-soft*.75)*smoothstep(1.8,6.,z)*(1.-smoothstep(20.,38.,z));
   gl_PointSize=clamp(resolution*(.013+seed*seed*.072)*(1.+soft*2.)/max(z,1.),1.4,58.);
   gl_Position=projectionMatrix*mv;
 }`,
  fragmentShader: `
 varying float intensity;
 void main(){
   float r=length(gl_PointCoord-.5);
   gl_FragColor=vec4(.42,.81,1.,intensity*(1.-smoothstep(.04,.5,r)));
 }`,
})
const stars = new T.Points(motes, dustMaterial)
stars.frustumCulled = false
world.add(stars)

// Depth-dependent, edge-aware lens blur. Keep in-focus surfaces sharp at the point of interest.
const plate = new T.WebGLRenderTarget(1, 1, { depthTexture: new T.DepthTexture(1, 1), samples: 2 })
const screen = new T.Scene(),
  quadCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
const glass = new T.ShaderMaterial({
  transparent: true,
  depthTest: false,
  depthWrite: false,
  uniforms: {
    image: { value: plate.texture },
    depthMap: { value: plate.depthTexture },
    focus: { value: 16 },
    pixel: { value: new T.Vector2() },
    iris: { value: 1 },
  },
  vertexShader: `varying vec2 tex; void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader: `
 varying vec2 tex;
 uniform sampler2D image,depthMap;
 uniform vec2 pixel;
 uniform float focus,iris;
 float depth(vec2 uv){
  float v=texture2D(depthMap,uv).x;
  return 8.25/(150.-149.945*v);
 }
 void main(){
  float z=depth(tex);
  float radius=iris*min(1.,max(0.,abs(1.-focus/z)-.102)*1.9);
  vec4 col=texture2D(image,tex);
  if(radius>.04&&z<100.){
   vec2 ray=vec2(1.,0.);
   float weight=1.;
   for(int i=0;i<12;i++){
    ray=mat2(-.73737,.67549,-.67549,-.73737)*ray;
    vec2 uv=tex+ray*radius*sqrt((float(i)+.5)/12.)*pixel;
    float w=1.-smoothstep(.5,2.5,z-depth(uv));
    col+=w*texture2D(image,uv);
    weight+=w;
   }
   col/=weight;
  }
  if(col.a>0.)col.rgb/=max(col.a,.001);
  col.a*=1.-smoothstep(26.,45.,z-max(0.,focus-17.))*(1.-step(149.,z));
  col.rgb*=1.04-.25*dot(tex-.5,tex-.5);
  gl_FragColor=col;
  #include <colorspace_fragment>
 }`,
})
screen.add(new T.Mesh(new T.PlaneGeometry(2, 2), glass))
function photograph() {
  stars.visible = !isolated && !reduce
  dustMaterial.uniforms.time.value = cursor
  if (activeCamera === cam || !renderer.capabilities.isWebGL2) {
    renderer.render(world, activeCamera)
    return
  }
  const size = renderer.getDrawingBufferSize(new T.Vector2())
  dustMaterial.uniforms.resolution.value = size.y
  plate.setSize(size.x, size.y)
  glass.uniforms.pixel.value.set((0.006 * size.y) / size.x, 0.006)
  glass.uniforms.iris.value = 1.12
  renderer.setRenderTarget(plate)
  renderer.render(world, lens)
  renderer.setRenderTarget(null)
  renderer.render(screen, quadCam)
}
const mats = new Map(),
  sphere = new T.SphereGeometry(1, 24, 16),
  low = new T.SphereGeometry(1, 10, 8),
  cyl = new T.CylinderGeometry(1, 1, 1, 12)
function mat(color, opacity = 1, vertexColors = false) {
  const id = [color, opacity, vertexColors].join()
  if (!mats.has(id)) {
    let m = new T.MeshPhongMaterial({
      color,
      vertexColors,
      shininess: 48,
      specular: 0x25313c,
      side: T.DoubleSide,
      transparent: opacity < 1,
      opacity,
      depthWrite: opacity === 1,
    })
    m.onBeforeCompile = (s) =>
      (s.fragmentShader = s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 float rim = pow(1.0-abs(dot(normal,normalize(vViewPosition))),3.0);
 outgoingLight+=rim*(diffuseColor.rgb*.41+vec3(.016,.044,.07));
 #include <opaque_fragment>`,
      ))
    mats.set(id, m)
  }
  return mats.get(id)
}
function mesh(p, geo, c, o = 1) {
  let m = new T.Mesh(geo, typeof c === 'string' ? mat(c, o) : c)
  p.add(m)
  return m
}
function ball(p, c, r, v = V(), o = 1) {
  let m = mesh(p, sphere, c, o)
  m.position.copy(v)
  m.scale.setScalar(r)
  return m
}
function tor(p, c, r, s, ...pos) {
  let m = mesh(p, new T.TorusGeometry(r, s, 14, 100), c)
  m.position.set(...pos)
  return m
}
function tube(p, c, pts, r, n = pts.length * 3, o = 1) {
  return mesh(p, new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, 10), c, o)
}
function line(p, c, r, a, b) {
  let m = mesh(p, cyl, c)
  stretch(m, r, a, b)
  return m
}
const Y = V(0, 1, 0)
function stretch(m, r, a, b) {
  m.position.lerpVectors(a, b, 0.5)
  m.scale.set(r, a.distanceTo(b), r)
  m.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize())
}
const dummy = new T.Object3D()
function batch(p, n, geo = low) {
  let m = new T.InstancedMesh(geo, mat('#ffffff'), n)
  p.add(m)
  m.frustumCulled = false
  m.count = 0
  m.put = (v, c, r, y = r, z = r, q = null) => {
    dummy.position.copy(v)
    dummy.scale.set(r, y, z)
    dummy.rotation.set(0, 0, 0)
    if (q) dummy.quaternion.copy(q)
    dummy.updateMatrix()
    m.setMatrixAt(m.count, dummy.matrix)
    m.setColorAt(m.count++, new T.Color(c))
  }
  m.bar = (a, b, r, c) =>
    m.put(
      a.clone().lerp(b, 0.5),
      c,
      r,
      a.distanceTo(b),
      r,
      new T.Quaternion().setFromUnitVectors(Y, b.clone().sub(a).normalize()),
    )
  m.update = () => {
    m.instanceMatrix.needsUpdate = true
    if (m.instanceColor) m.instanceColor.needsUpdate = true
  }
  return m
}
const surfaces = {}
function surface(p, key, c, s, o = 1) {
  if (!surfaces[key]) {
    let [a, b, d] = data[key].map((t) => Uint8Array.from(atob(t), (x) => x.charCodeAt(0))),
      g = new T.BufferGeometry()
    g.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        Float32Array.from(new Int16Array(a.buffer), (x) => x / 100),
        3,
      ),
    )
    g.setIndex(new T.BufferAttribute(new Uint16Array(b.buffer), 1))
    g.setAttribute(
      'color',
      new T.Float32BufferAttribute(
        Array.from(d).flatMap((v) => [v / 255, v / 255, v / 255]),
        3,
      ),
    )
    g.computeVertexNormals()
    surfaces[key] = g
  }
  let m = mesh(p, surfaces[key], mat(c, o, true))
  m.scale.setScalar(s)
  return m
}
let tags = [],
  selection = null,
  stripIndex = '',
  step = 0
function label(name, c, obj, pos, x, y, detail) {
  const b = document.createElement('button')
  b.className = 'tag'
  const display = {
    'HBB gene': 'β-globin gene',
    '40S subunit': 'Small subunit',
    '60S subunit': 'Large subunit',
    'mRNA cargo': 'Messenger RNA',
    'Transfer RNA': 'Transfer RNA',
    'RNA polymerase II': 'Polymerase II',
  }
  b.innerHTML = '<i></i>' + (display[name] || name)
  b.style.setProperty('--c', c)
  $('tags').append(b)
  const l = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  l.innerHTML =
    '<path stroke="' + c + '" opacity=".77"/><circle r="3.2" fill="' + c + '" stroke="#071219"/>'
  $('leaders').append(l)
  const t = { b, l, name, c, obj, pos, x, y, detail }
  tags.push(t)
  b.onclick = () => inspect(t === selection ? null : t)
  return t
}
function cell() {
  const body = group(root),
    shell = group(body),
    nuc = group(body, -0.64, 0.18, 0.32),
    chrom = group(nuc)
  function cup(p, r, c, edge, angle) {
    const m = mesh(p, new T.SphereGeometry(r, 90, 64, 0, tau, angle, PI - angle), c)
    m.rotation.x = PI / 2
    const z = r * cos(angle),
      a = r * sin(angle)
    tor(p, edge, a, 0.046, 0, 0, z)
    tor(p, c, a - 0.085, 0.033, 0, 0, z)
    tor(p, ice, a - 0.013, 0.011, 0, 0, z + 0.046)
    tor(p, c, a - 0.083, 0.012, 0, 0, z + 0.032)
  }
  cup(shell, 3.38, '#185378', cyan, 1.25)
  cup(nuc, 2.08, '#383773', '#a6a1fe', 1.08)
  // Separate sinuous fibers in successive laminae. Limit their front extent
  // so that the inward camera path remains clear.
  // A continuous folded coil on each shell. Slowly modulate the pitch and radius.
  for (let j = 0; j < 5; j++) {
    const z = 0.69 - 0.36 * j,
      p = group(chrom, 0, 0, z)
    p.rotation.z = 0.89 * j + 0.22
    const pts = range(241).map((i) => {
      const f = i / 240,
        a = f * 5.2 * PI + 0.2 * j
      const radius =
        (0.19 + 1.39 * f) * (1 + 0.125 * sin(4 * a + 0.6 * j) + 0.062 * sin(7 * a - 0.5 * j))
      return V(
        radius * cos(a) + 0.17 * sin(2 * a + j),
        radius * sin(a) + 0.15 * cos(3 * a + j),
        0.082 * sin(3.27 * a + j),
      )
    })
    const main = band(p, mat(['#5185cf', '#8273c3', '#467ebe', '#7566be', '#406693'][j]), 240)
    main.trace(pts, 0.079, 0.046, null, 0.031)
    tube(
      p,
      j % 2 ? '#b69ff1' : '#65e0ed',
      pts.map((v) => v.clone().add(V(0, 0, 0.066))),
      0.016,
      320,
    )
  }
  keep('body', body)
  const portal = keep('portal', group(nuc, 1.83, 0.04, 0.96))
  tor(portal, cyan, 0.153, 0.05, 0, 0, 0)
  for (let i = 0; i < 8; i++) {
    const angle = (i * PI) / 4
    let sub = mesh(portal, lobe, ice)
    sub.position.set(0.154 * cos(angle), 0.154 * sin(angle), 0.04)
    sub.scale.set(0.048, 0.058, 0.044)
    sub.rotation.z = angle
  }
  const cluster = keep('cluster', group(shell, 1.98, -0.63, 1.01))
  tube(cluster, amber, [V(-0.36, 0, 0), V(0, -0.04, 0), V(0.36, 0.04, 0)], 0.018)
  for (let x of [-0.25, 0.01, 0.27]) {
    for (let j of [-1, 1]) {
      const sub = mesh(cluster, lobe, j === 1 ? lilac : '#8474d0')
      sub.position.set(x, 0.078 * j, -0.018)
      sub.scale.set(0.13, j > 0 ? 0.104 : 0.076, 0.09)
    }
  }
  const spot = keep('marker', group(chrom, 0.48, 0.38, 1.05))
  tor(spot, amber, 0.9, 0.12, 0, 0, 0)
  tor(spot, '#ffecaf', 0.57, 0.05, 0, 0, 0)
  // Internal membrane sheets and curled cristae leave a clear route to the pore.
  for (let j = 0; j < 6; j++) {
    let m = group(shell)
    const a = [-1.65, -1.03, -0.58, 0.19, 0.73, 1.27][j]
    const r = [2.61, 2.54, 2.69, 2.66, 2.61, 2.6][j]
    m.position.set(r * cos(a), r * sin(a), 0.45 + 0.12 * cos(j * 2))
    m.rotation.z = a + 0.08 * sin(j * 2)
    const curve = range(33).map((i) => {
      let t = i / 32
      return V(0.13 * cos(PI * 2 * t), 0.95 * (t - 0.5), 0.028 * sin(t * PI))
    })
    const outer = band(m, mat('#db6950'), 32)
    outer.trace(
      curve,
      curve.map((v, i) => 0.03 + 0.205 * Math.pow(sin((i * PI) / 32), 0.46)),
      0.091,
      curve.map(() => V(1, 0, 0)),
    )
    for (let k = 0; k < 6; k++) {
      const q = 5 + 4 * k,
        flip = k % 2 ? 1 : -1
      let rib = curve[q]
      tube(
        m,
        '#ffc17b',
        [
          V(rib.x - 0.112 * flip, rib.y - 0.035, 0.118),
          V(rib.x + 0.062 * flip, rib.y, 0.123),
          V(rib.x - 0.105 * flip, rib.y + 0.039, 0.118),
        ],
        0.019,
        14,
      )
    }
  }
  for (let side of [-1, 1])
    for (let j = 0; j < 4; j++) {
      const points = range(60).map((i) => {
        const t = side * (0.26 + i * 0.014 + 0.06 * sin(j)),
          r = 2.19 + 0.117 * j + 0.033 * cos(9 * t + j * 0.3)
        return V(-0.64 + r * cos(t), 0.18 + r * sin(t), -0.11 + 0.105 * sin(t * 9 + j * 0.4))
      })
      const lamina = band(shell, mat(j % 2 ? '#39a69b' : '#4bb7b2'), 59)
      lamina.trace(
        points,
        0.217,
        0.043,
        points.map(() => V(0, 0, 1)),
      )
      tube(
        shell,
        '#90edcf',
        points.map((v) => v.clone().add(V(0.01, 0, 0.213))),
        0.016,
        65,
      )
    }
  const grain = batch(shell, 260, chip)
  for (let i = 0; i < 260; i++) {
    let t = rnd() * tau,
      r = 1.85 + rnd() * 1.3
    const v = V(r * cos(t), r * sin(t), (rnd() - 0.5) * 1.65)
    if (
      v.distanceTo(nuc.position) < 2.21 ||
      v.length() > 3.15 ||
      (v.z > 0.18 && r > 2.27 && Math.abs(Math.atan2(v.y, v.x)) < 1.95)
    )
      continue
    grain.put(v, i % 2 ? '#689ebc' : '#928acf', 0.025 + rnd() * 0.045, 0.035, 0.044)
  }
  label(
    'Nucleus',
    cyan,
    nuc,
    V(-1.37, 1.38, 0.83),
    0.38,
    0.27,
    'A double membrane encloses the chromosomes. This cell will lose its nucleus as it matures.',
  )
  label(
    'HBB gene',
    blue,
    spot,
    V(),
    0.77,
    0.24,
    'Hemoglobin subunit beta (HBB) is the gene that encodes β-globin. The marker shows an illustrative site on chromatin.',
  )
  label(
    'Nuclear pore',
    cyan,
    portal,
    V(),
    0.855,
    0.4,
    'The message leaves through a selective gateway in the nuclear envelope. The pore marker is enlarged.',
  )
  label(
    'Ribosomes',
    lilac,
    cluster,
    V(),
    0.84,
    0.65,
    'Free ribosomes read the exported RNA outside the nucleus. The three symbols mark a site of translation, enlarged for visibility.',
  )
  label(
    'Cytoplasm',
    cyan,
    shell,
    V(1.32, -2.36, 0.68),
    0.42,
    0.67,
    'Outside the nucleus, free ribosomes will read the exported message and build β-globin.',
  )
  return (u) => {
    body.rotation.y = mix(-0.24, 0.18, u)
    body.rotation.z = 0.12 * u
    spot.scale.setScalar(
      (0.125 + 0.014 * sin(u * 20)) * (reduce || index === 11 ? 1 : 1 - smooth(cursor, 5.3, 7.25)),
    )
  }
}
function helix(trans) {
  let h = group(root),
    strands = [group(h), group(h)],
    batches = strands.map((s, i) => [
      band(s, mat(i ? blue : cyan), 208),
      batch(s, 54, tile),
      band(s, mat(i ? '#a0c4ff' : '#b1faff'), 208),
    ]),
    machine = group(h),
    rna = group(h)
  const dots = batch(rna, 80, tile),
    thread = band(rna, mat(amber), 72)
  const step = 0.385,
    rad = 1.04
  h.rotation.z = 0.24
  if (!trans) cast.helix = h
  const colors = [cyan, blue]
  if (trans) {
    let pol = keep('pol', surface(machine, 'pol', lilac, 0.033))
    pol.rotation.y = 0.45
    pol.position.z = -3.96
    label(
      'RNA polymerase II',
      lilac,
      machine,
      V(0.5, 1.48, 0.28),
      0.8,
      0.21,
      'This enzyme reads the template strand 3′ to 5′. Its surface is offset behind the DNA to expose the active region.',
    )
    label(
      'New RNA',
      amber,
      rna,
      () => rna.point,
      0.455,
      0.19,
      'Ribonucleic acid (RNA) grows here. New bases join at the 3′ end inside the polymerase. The free end is the 5′ end.',
    )
    label(
      'DNA',
      blue,
      h,
      V(4, -0.25, 0.35),
      0.84,
      0.64,
      'The two strands separate locally and pair again after the polymerase passes. The DNA stays in the nucleus.',
    )
  } else {
    label(
      'Coding strand',
      cyan,
      h,
      () => h.coding,
      0.74,
      0.18,
      'Read 5′ to 3′, its sequence matches the RNA copy except for T in place of U. The strip shows the start of the coding region.',
    )
    label(
      'Template strand',
      blue,
      h,
      () => h.template,
      0.41,
      0.69,
      'Polymerase reads this strand. The template triplet TAC pairs with the coding triplet ATG.',
    )
    label(
      'Base pair',
      ice,
      h,
      () => h.pair,
      0.83,
      0.58,
      'A pairs with T and G pairs with C. The sequence along one strand carries information. The rails are sugar–phosphate backbones.',
    )
  }
  return (u) => {
    const engagement = smooth(cursor, 18, 20.8),
      release = smooth(cursor, 28, 31)
    const x = trans ? mix(-1.25, 1.9, u) : 0
    machine.position.z = -9 * (1 - engagement)
    machine.position.y = 4 * (1 - engagement)
    machine.scale.setScalar(0.002 + 0.998 * smooth(cursor, 18, 20))
    machine.position.x = x
    h.rotation.y = 0.16 * sin((cursor - 9) * 0.27)
    const spin = 2.5 * sin((clamp((cursor - 9) / 9) * PI) / 2) - 0.14 * smooth(cursor, 18, 31)
    h.rotation.z = 0.32 - 0.2 * smooth(cursor, 15, 22)
    for (let m of [...strands, machine]) {
      m.position.y = -14 * release + (m === machine ? 4 * (1 - engagement) : 0)
      m.position.z = -7 * release - (m === machine ? 9 * (1 - engagement) : 0)
    }
    for (let j = 0; j < 2; j++) {
      const [rail, plates, rim] = batches[j],
        pts = [],
        guides = [],
        edge = []
      plates.count = 0
      for (let n = 0; n <= 208; n++) {
        let i = n / 4 - 26,
          xx = i * step,
          d = xx - x
        let open = trans ? engagement * (1 - smooth(Math.abs(d), 0.8, 3.6)) : 0
        // Unwind the two strands about a shared axis. Interpolating their
        // Cartesian positions directly would pull opposing rails through each other.
        let phase = (i * tau) / 10.5 + spin
        const w = tau / (10.5 * step)
        // Integrate the local twist rate across the open region. Rotation is
        // monotone on both shoulders even when the enzyme crosses a full turn.
        const q = clamp((Math.abs(d) - 0.8) / 2.8)
        const untwisted = Math.min(Math.abs(d), 0.8) + 2.8 * (q - q * q * q + 0.5 * q ** 4)
        const turn = trans
          ? phase - engagement * (x * w + spin + w * Math.sign(d) * untwisted)
          : phase
        const a = turn + j * PI + (j ? 0.11 : -0.11) * (1 - open)
        const radial = V(0, cos(a), sin(a))
        let center = V(xx, 0.16 * sin(xx * 0.71), 0),
          p = center.clone().addScaledVector(radial, rad + 0.18 * open)
        pts.push(p)
        guides.push(V(1, 0, 0))
        edge.push(p.clone().addScaledVector(radial, 0.086))
        if (n % 4) continue
        const start = p.clone().addScaledVector(radial, -0.035)
        const end = center.clone().addScaledVector(radial, 0.012 + 0.68 * open)
        const base = [ice, '#9ae6cd', '#c3bbfd', '#8fbcf5'][
          (i * i + 3 * i + 53 + j * 2 + Math.floor(i / 3)) % 4
        ]
        blade(plates, start, end, 0.247, 0.168, base)
        if (!j && i === 4) h.coding = p
        if (j && i === -4) h.template = p
        if (i === 1) h.pair = center
      }
      rail.trace(pts, 0.165, 0.089, guides)
      rim.trace(edge, 0.036, 0.016, guides)
      plates.update()
    }
    if (trans) {
      dots.count = 0
      const path = []
      let last
      const count = 1 + Math.floor(72 * smooth(cursor, 19.25, 28))
      rna.scale.setScalar(0.001 + 0.999 * smooth(cursor, 19, 20))
      for (let i = 0; i < count; i++) {
        let t = i * 0.105,
          p = V(x - t * 0.8, 0.74 * t + 0.26 * sin(2 * t) - 1.06, 1.76 + 0.12 * sin(2.6 * t))
        if (i > 16) p.y -= 0.09 * (t - 1.73) ** 2
        const unfurl = smooth(cursor, 28.15, 31)
        let f = 1 - i / 72,
          ex = Math.min(2, Math.floor(f * 3)),
          local = f * 3 - ex
        let dest = V((ex - 1) * 2.32 + 2 * local - 1, 0.13 * (1 - (local * 2 - 1) ** 2), 0)
        dest
          .applyEuler(new T.Euler(0, 0.32, 0.16))
          .add(V(0, -0.3, 0))
          .applyQuaternion(h.quaternion.clone().invert())
        p.lerp(dest, unfurl)
        p.y += 0.75 * sin(PI * unfurl) * sin(f * PI)
        path.push(p)
        if (i % 3 === 0) {
          const end = p.clone().add(V(0.13 * (1 - unfurl), mix(0.235, -0.28, unfurl), 0.045))
          blade(dots, p, end, 0.102, 0.08, '#ffdd8a')
        }
        last = p
      }
      rna.point = last
      rna.visible = path.length >= 2 && cursor < 30.82
      if (rna.visible) thread.trace(path, 0.085, 0.057, null, 0.012)
      dots.update()
    }
    strip(trans ? 'copy' : 'dna', Math.min(4, Math.floor(u * 5)))
  }
}
function splice() {
  const g = keep('message', group(root)),
    exons = [],
    loops = [],
    tail = group(g),
    cap = group(g)
  g.rotation.z = 0.16
  g.position.y = -0.3
  for (let j = 0; j < 3; j++) {
    const p = group(g)
    exons.push(p)
    const pts = range(33).map((i) => {
      let x = i / 16 - 1
      return V(x, 0.13 * (1 - x * x), 0)
    })
    const strand = band(p, mat(amber), 32)
    strand.trace(
      pts,
      0.093,
      0.052,
      pts.map(() => V(0, 0, 1)),
    )
    const bases = batch(p, 12, tile)
    for (let i = 0; i < 12; i++) {
      let x = (i + 0.5) / 6 - 1,
        y = 0.13 * (1 - x * x)
      blade(
        bases,
        V(x, y - 0.03, 0),
        V(x, y - 0.28, 0.023 * cos(i)),
        0.101,
        0.09,
        i % 3 ? '#ffcf71' : '#ffe0a6',
        V(0, 0, 1),
      )
    }
  }
  for (let j = 0; j < 2; j++) {
    let p = group(g)
    loops.push(p)
    const pts = range(46).map((i) => {
      let t = i / 45
      return V(-0.16 + 0.32 * t - 0.68 * sin(t * tau), 2.04 * sin(t * PI), 0.33 * sin(t * tau))
    })
    staticBand(p, mat(lilac), pts, 0.089, 0.047, 64, 0.027)
    const trim = batch(p, 22, tile)
    for (let i = 2; i < 44; i += 2) {
      blade(trim, pts[i], pts[i].clone().add(V(0, 0, 0.15)), 0.064, 0.054, '#d7b6ff')
    }
  }
  const capBody = mesh(cap, lobe, cyan)
  capBody.scale.set(0.21, 0.18, 0.15)
  const tailPts = range(24).map((i) =>
    V(i * 0.081, -i * 0.021 + 0.14 * sin(i * 0.22), 0.16 * sin(i * 0.36)),
  )
  staticBand(tail, mat('#ffd575'), tailPts, 0.084, 0.043, 48, 0.015)
  const adenines = batch(tail, 12, tile)
  for (let i = 1; i < 24; i += 2)
    blade(
      adenines,
      tailPts[i],
      tailPts[i].clone().add(V(0, -0.21, 0)),
      0.118,
      0.086,
      '#ffe3a3',
      V(0, 0, 1),
    )
  label(
    'Intron',
    lilac,
    loops[0],
    V(-0.46, 1.84, 0),
    0.41,
    0.22,
    'The spliceosome cuts out this intervening RNA. Released introns form lariats and are usually degraded. The machinery is omitted.',
  )
  label(
    'Exon',
    amber,
    exons[1],
    V(),
    0.46,
    0.65,
    'These portions remain in mature mRNA. Some exon sequence lies outside the protein code.',
  )
  label(
    '5′ cap',
    cyan,
    cap,
    V(),
    0.35,
    0.42,
    'A modified nucleotide is attached early in transcription. The cap helps protect the RNA and recruit the translation machinery.',
  )
  label(
    'Poly(A) tail',
    amber,
    tail,
    V(0.4, 0, 0),
    0.84,
    0.63,
    'Cleavage creates a new 3′ end. An enzyme adds many adenosines here. The tail is shortened for display.',
  )
  return (u) => {
    let t = smooth(u, 0.25, 0.66)
    cap.scale.setScalar(0.01 + 0.99 * smooth(cursor, 31, 31.9))
    exons.forEach((p, i) => {
      p.position.x = (i - 1) * (2 + 0.32 * (1 - t))
      // Swap representations on the matched backbone, never draw two messages at once.
      p.visible = cursor >= 30.82
    })
    loops.forEach((p, i) => {
      let d = smooth(u, 0.18 + i * 0.08, 0.9)
      p.position.set((2 * i - 1) * (1.16 + d * 1.08), d * 2.6, -d * 1.45)
      p.scale.setScalar(
        (0.01 + 0.99 * smooth(cursor, 31, 32.7)) * (1 - 0.77 * d) * (1 - smooth(cursor, 40, 42.1)),
      )
      p.rotation.y = d * 1.26
    })
    cap.position.x = exons[0].position.x - 1.15
    tail.position.x = exons[2].position.x + 1
    tail.scale.setScalar(0.01 + smooth(u, 0.59, 0.92))
    const align = smooth(cursor, 40, 47),
      exit = smooth(cursor, 51, 54.9)
    // The longitudinal direction of the pore is its local Z axis. Stage
    // the strand parallel to that line with a small residual angle to read its length.
    const through = gateAngle(cursor) + PI / 2 + 0.115
    g.rotation.y = mix(0.32 * cos(u * PI), through, smooth(cursor, 40, 44)) * (1 - exit)
    g.rotation.z = 0.16 * (1 - align) + 0.08 * sin(cursor * 1.4) * align * (1 - exit)
    // Turn the bases toward the incoming small subunit. Preserve pitch as the frame widens.
    g.scale.set(
      1 - 0.45 * align + 1.61 * exit,
      1 - 0.45 * align + 0.35 * exit,
      1 - 0.45 * align + 0.57 * exit,
    )
    g.rotation.x = PI * smooth(cursor, 51.1, 54.25)
    g.position.set(-0.15 * exit, mix(-0.3, 0, align) - 0.94 * exit, 1.18 * exit)
    g.visible = cursor < 54.8
    tail.scale.multiplyScalar(1 - smooth(cursor, 52.9, 54.75))
    cap.scale.multiplyScalar(1 - smooth(cursor, 52, 54.6))
  }
}
function gateAngle(t) {
  return -1.96 - (PI - 1.96) * smooth(t, 42, 49.5)
}
function pore() {
  let gate = group(root),
    wall = group(gate),
    rna = group(root),
    unit = group(gate)
  gate.rotation.y = 0.53
  gate.rotation.z = -0.13
  for (let z of [-0.64, 0.64]) {
    let m = mesh(wall, new T.RingGeometry(2.37, 7.5, 100), '#327798', 0.27)
    m.position.z = z
    tor(wall, cyan, 2.42, 0.09, 0, 0, z)
    for (let i = 0; i < 11; i++) tor(wall, '#29668b', 2.55 + 0.31 * i, 0.014, 0, 0, z)
  }
  for (let j = 0; j < 8; j++) {
    let a = (j * tau) / 8
    for (let k = -1; k < 2; k++) {
      let r = 1.94 + 0.17 * Math.abs(k),
        z = k * 0.92
      let pts = range(16).map((i) => {
        let f = a + (i - 7.5) * 0.047
        return V(r * cos(f), r * sin(f), z + 0.13 * sin(f * 8))
      })
      const arcs = band(unit, mat(k === 0 ? '#416abe' : cyan), 15)
      const normals = pts.map((p) => V(p.x, p.y, 0).normalize())
      arcs.trace(
        pts,
        pts.map((v, i) => 0.2 + 0.13 * sin((i * PI) / 15) ** 2),
        0.16,
        normals,
      )
      for (let n of [1, -1]) {
        const trim = band(unit, mat(k === 0 ? '#72b9f1' : '#90ecf2'), 15)
        trim.trace(
          pts.map((v, i) =>
            v
              .clone()
              .addScaledVector(normals[i], 0.138 * n)
              .add(V(0, 0, 0.155)),
          ),
          0.037,
          0.024,
          normals,
        )
      }
    }
    line(
      unit,
      ice,
      0.13,
      V(1.86 * cos(a), 1.86 * sin(a), -0.91),
      V(1.86 * cos(a), 1.86 * sin(a), 0.91),
    )
    for (let shift of [-0.097, 0.097]) {
      let t = a + shift
      staticBand(
        unit,
        mat('#aa96ed'),
        [
          V(2 * cos(t), 2 * sin(t), -1),
          V(1.79 * cos(t), 1.79 * sin(t), -1.65),
          V(1.19 * cos(t), 1.19 * sin(t), -2.35),
        ],
        0.046,
        0.025,
        12,
      )
    }
  }
  tor(unit, lilac, 1.19, 0.072, 0, 0, -2.35)
  const cargo = batch(rna, 12, lobe)
  keep('gate', gate)
  keep('coating', rna)
  label(
    'Nuclear pore',
    cyan,
    unit,
    V(0, 2, 0.9),
    0.78,
    0.22,
    'Eight groups of proteins surround a selective channel. The basket projects into the nucleus. Transport factors and flexible barriers are omitted.',
  )
  label(
    'Envelope',
    blue,
    wall,
    V(-2.3, -1.95, 0.64),
    0.39,
    0.69,
    'Two membranes separate the nucleus from the cytoplasm. Follow the message through the opening. They join around each pore.',
  )
  label(
    'mRNA cargo',
    amber,
    rna,
    () => rna.tip,
    0.84,
    0.63,
    'Export proteins accompany the folded message through the channel. Only a short stretch of the RNA and a few proteins are illustrated.',
  )
  return (u) => {
    rna.position.set(0, 0, 0)
    rna.rotation.y = 0
    gate.rotation.y = gateAngle(cursor)
    const distance =
      -23 +
      16 * smooth(cursor, 38, 43) +
      9.6 * smooth(cursor, 43, 49.8) +
      23 * smooth(cursor, 48.9, 54.8)
    gate.position.copy(V(0, 0, -distance).applyEuler(gate.rotation))
    gate.scale.setScalar(0.002 + 0.998 * smooth(cursor, 38, 42))
    let coating = smooth(cursor, 42, 44) * (1 - smooth(cursor, 50, 52.3))
    cargo.count = 0
    for (let i = 0; i < 5; i++) {
      let t = i * 0.31 - 0.6
      cast.message.updateMatrix()
      let v = V(t * 2.6, 0.19, 0.06).applyMatrix4(cast.message.matrix)
      cargo.put(v, '#f69763', 0.147 * coating, 0.136 * coating, 0.171 * coating)
      if (i === 2) rna.tip = v
    }
    cargo.update()
  }
}
// Both sides of the termination handoff share this strand, including its base spacing.
function messageTrack(parent, wide) {
  const n = wide ? 151 : 75
  const rail = band(parent, mat(amber), n - 1, 10)
  const bases = batch(parent, n, tile)
  return function draw(shift, highlight, align = 1) {
    bases.count = 0
    const points = []
    for (let j = 0; j < n; j++) {
      let i = j - 29,
        x = (i - 1) * 0.36 - 0.53 + shift
      let local = (x + 0.15) / 2.16
      local -= 2 * Math.round(local / 2)
      const p = V(
        x,
        mix(-0.94 - 0.117 * (1 - local * local), -0.977 + 0.022 * sin(x * 1.7), align),
        mix(1.18, 1.52 + 0.064 * cos(x), align),
      )
      points.push(p)
      const active = i >= highlight && i < highlight + 3
      blade(
        bases,
        p.clone().add(V(0, 0.03, 0)),
        p.clone().add(V(0, 0.33, 0)),
        0.248,
        0.138,
        active ? '#fff6d1' : i % 3 ? '#ffc362' : '#ffdc87',
        V(0, 0, 1),
      )
    }
    rail.trace(
      points,
      0.106,
      0.076,
      points.map(() => V(0, 0, 1)),
    )
    bases.update()
    return points[30]
  }
}
function chainTrace(parent, capacity) {
  const strand = band(parent, mat(coral), capacity * 6)
  const groups = batch(parent, capacity + 1, residue)
  return (points, blend = 0) => {
    strand.visible = points.length > 1
    if (strand.visible) {
      let path = new T.CatmullRomCurve3(points).getPoints((points.length - 1) * 6)
      strand.trace(path, 0.098 + 0.024 * blend, 0.065 + 0.008 * blend, null, 0.041 * (1 - blend))
    }
    groups.count = 0
    points.forEach((p, i) => {
      let dir = points[Math.min(i + 1, points.length - 1)]
        .clone()
        .sub(points[Math.max(i - 1, 0)])
        .normalize()
      const rotation = new T.Quaternion().setFromUnitVectors(Y, dir)
      rotation.multiply(new T.Quaternion().setFromAxisAngle(Y, i * 1.27))
      groups.put(
        p,
        i % 2 ? '#fa705c' : '#ff9177',
        0.285 * (1 - blend),
        0.2 * (1 - blend),
        0.204 * (1 - blend),
        rotation,
      )
    })
    groups.update()
  }
}
function translate(start) {
  let rib = group(root),
    upper = group(rib),
    lower = group(rib),
    msg = group(root),
    cargo = group(root),
    peptide = group(root)
  keep(start ? 'startLarge' : 'buildLarge', surface(upper, 'large', '#9383ea', 0.022))
  surface(lower, 'small', '#9072d9', 0.022)
  rib.position.z = -2.88
  rib.rotation.y = 0.14
  let trnas = range(3).map((i) => {
    let p = group(cargo)
    let m = surface(p, 'trna', mint, 0.021)
    m.rotation.y = PI - 0.55
    const amino = mesh(p, residue, coral)
    amino.scale.set(0.285, 0.2, 0.204)
    amino.position.set(0, 1.765, 0)
    return p
  })
  const track = messageTrack(msg, !start),
    synthesize = chainTrace(peptide, 10)
  label(
    '40S subunit',
    lilac,
    lower,
    V(75 * 0.022, -1, 1),
    0.825,
    0.69,
    'The smaller ribosomal subunit positions the messenger RNA (mRNA) for decoding. The two subunits are pulled apart here to show their interface.',
  )
  label(
    '60S subunit',
    lilac,
    upper,
    V(-1.4, 1.06, 1.4),
    0.43,
    0.22,
    'The large subunit contains the RNA catalytic center that forms peptide bonds. The growing chain passes through an exit tunnel.',
  )
  label(
    'Transfer RNA',
    mint,
    cargo,
    () => cargo.anchor,
    0.83,
    0.38,
    'An anticodon at one end recognizes a codon. The other end carries the appropriate amino acid. A yeast tRNA fold stands in for the different human tRNAs.',
  )
  if (!start)
    label(
      'Peptide',
      coral,
      peptide,
      () => peptide.end,
      0.76,
      0.19,
      'The growing chain transfers to the incoming amino acid. The coral links represent amino acids. This short segment is shown in front of the tunnel.',
    )
  else
    label(
      'Start codon',
      amber,
      msg,
      () => msg.at,
      0.43,
      0.62,
      'The first adenine–uracil–guanine (AUG) of the coding region pairs with the initiator tRNA, setting the frame for reading the next triplets.',
    )
  return (u) => {
    let t = start ? 0 : Math.min(5.99999, u * 6),
      k = Math.floor(t),
      v = t - k,
      join = smooth(v, 0.34, 0.56),
      advance = smooth(v, 0.64, 0.93)
    upper.position.y = start ? mix(3, 0.53, smooth(u, 0.48, 0.92)) : 0.53
    lower.position.y = start ? mix(-1.7, -0.77, smooth(u, 0, 0.36)) : -0.77
    let scan = start ? 2.4 * (1 - smooth(u, 0, 0.42)) : 0
    let dock = smooth(cursor, 49.5, 56)
    rib.position.set(1.8 * (1 - dock), -2.3 * (1 - dock), -2.88 - 26 * (1 - dock))
    rib.scale.setScalar(0.001 + 0.999 * smooth(cursor, 49.5, 52.7))
    cargo.position.y = 5 * (1 - dock)
    msg.visible = cursor >= 54.8
    msg.at = track(
      -1.08 * (k + advance) + scan,
      3 * (k + (v > 0.22 ? 1 : 0)),
      smooth(cursor, 54.8, 56.2),
    )
    trnas.forEach((m, i) => {
      let current = k % 3 === i,
        next = (k + 1) % 3 === i,
        exit = !next && !current
      let deliver = smooth(v, 0.04, 0.35)
      m.visible = start ? i === 0 : !exit || (k > 0 && v < 0.32)
      m.scale.setScalar(
        start
          ? smooth(cursor, 53, 55.8)
          : current && k === 5
            ? 1 - smooth(v, 0.89, 1)
            : next
              ? 0.02 + 0.98 * smooth(v, 0, 0.11)
              : exit
                ? 1 - 0.99 * smooth(v, 0.17, 0.32)
                : 1,
      )
      let x = current ? -0.53 : next ? 0.55 : -1.61
      let shift = exit ? smooth(v, 0, 0.32) * 1.6 : next ? 1 - deliver : 0
      m.position.set(
        x - 1.08 * advance + (exit ? -1 : 1) * shift * 1.8,
        -0.406 + shift * 0.9 + (start ? 2.55 * (1 - smooth(u, 0.12, 0.47)) : 0),
        1.52 + shift * 0.77,
      )
      m.rotation.z = (next ? -1 : 1) * shift * 0.39
      m.children[1].visible = start || (next && join === 0)
      if (current && !start) cast.adapter = () => trnas[(k + (v > 0.88 ? 1 : 0)) % 3].children[0]
      if (current) cargo.anchor = m.position.clone().add(V(0.02, 0.65, 0))
    })
    if (!start) {
      const points = []
      // Lift the attached end before sweeping across to the incoming amino acid.
      // Both carrier and chain then advance together by exactly one codon.
      for (let i = 0; i <= k; i++) {
        const f = k - i + join
        points.push(
          V(
            -0.53 + 1.08 * (join - advance) - 0.2 * sin(0.87 * f),
            1.359 + 0.32 * f + 0.2 * sin(PI * join),
            1.52 + 0.18 * sin(f * 1.7) + 0.27 * sin(PI * join),
          ),
        )
      }
      if (join > 0) points.push(V(0.55 - 1.08 * advance, 1.359, 1.52))
      synthesize(points)
      peptide.end = points[0]
    }
    strip('read', start ? 0 : k + (v > 0.2 ? 1 : 0))
  }
}
function heme(p, key, s, origin) {
  const g = group(p),
    a = data[key][1].map(([x, y, z, el]) => [V(x, y, z).sub(origin).multiplyScalar(s), el])
  for (let [v, e] of a) {
    ball(
      g,
      e === 'Fe' ? amber : e === 'O' ? coral : e === 'N' ? blue : ruby,
      s * (e === 'Fe' ? 1.31 : 0.56),
      v,
    )
    for (let [w] of a)
      if (w !== v && v.distanceTo(w) < s * 2.14 && w.x >= v.x) line(g, ruby, s * 0.28, v, w)
  }
  return g
}
function globin(assemble) {
  let g = group(root),
    scale = 0.128,
    cen = V(13.56, -9.23, 9.8)
  keep(assemble ? 'complex' : 'fold', g)
  let units = [],
    update
  for (let name of assemble ? 'ABCD' : 'B') {
    let chain = group(g),
      pts = data[name][0].map((p) =>
        V(...p)
          .sub(cen)
          .multiplyScalar(scale),
      ),
      color = 'AC'.includes(name) ? cyan : coral
    let center = pts
      .reduce((a, b) => a.add(b), V())
      .divideScalar(pts.length)
      .addScaledVector(cen, scale)
    let cofactor = heme(chain, name, scale, cen)
    const draw = globinRibbon(chain, mat(color), name, pts, scale)
    if (assemble) {
      draw()
      units.push([chain, center])
    } else {
      const loose = pts.map((_, i) => {
        let f = i / 145
        return V(0.22 * sin(f * 8), 1.45 - 2.9 * f, 0.19 * sin(f * 13))
      })
      // Propagate a bend along a continuous strand. Establish the helices before
      // the final packing stage, keeping the deposited endpoint unchanged.
      const extended = pts.map((_, i) => {
        let f = i / 145
        return V(
          7.15 * (f - 0.5),
          0.84 * sin(10 * f) + 0.47 * sin(33 * f),
          0.69 * sin(22 * f) + 0.25 * cos(36 * f),
        )
      })
      update = (u) => {
        const fold = smooth(u, 0.21, 0.83)
        const path = pts.map((v, i) => {
          let f = i / 145
          let p = loose[i].clone().lerp(extended[i], smooth(cursor, 91, 93.7))
          p.z += 0.32 * sin(f * PI * 6) * sin(PI * fold)
          return p.lerp(v, smooth(u, 0.2 + 0.12 * f, 0.72 + 0.11 * f))
        })
        clearLoops(path, fold)
        draw(path, fold)
        // Reveal the cofactor seated in its own pocket instead of passing it through a helix.
        const reveal = smooth(u, 0.79, 0.89)
        const fe = V(...data.B[1].find((a) => a[3] === 'Fe').slice(0, 3))
          .sub(cen)
          .multiplyScalar(scale)
        cofactor.position.copy(fe).multiplyScalar(1 - reveal)
        cofactor.scale.setScalar(reveal)
        cofactor.visible = reveal > 0
        chain.anchor = path[path.length - 1]
      }
      label(
        'β-globin',
        coral,
        chain,
        () => chain.anchor,
        0.81,
        0.59,
        'The initial methionine is removed. Broad ribbons trace helices in the folded 146-residue chain. The endpoint follows Protein Data Bank entry 2HHB.',
      )
      label(
        'Heme',
        ruby,
        cofactor,
        V(...data.B[1].find((a) => a[3] === 'Fe').slice(0, 3))
          .sub(cen)
          .multiplyScalar(scale),
        0.43,
        0.29,
        'A separate iron-containing group fits into a pocket in each globin. The film reveals heme in its final position. Globin folding and heme binding can overlap.',
      )
    }
  }
  if (assemble) {
    label(
      'α chain',
      cyan,
      units[2][0],
      units[2][1].clone().addScaledVector(cen, -scale),
      0.39,
      0.23,
      'Two α chains come from separate genes. Each contributes a heme pocket to the adult hemoglobin complex.',
    )
    label(
      'β chain',
      coral,
      units[1][0],
      V(),
      0.82,
      0.62,
      'Two copies of the chain whose instructions we followed join two α chains. The camera shows adult hemoglobin in its deoxygenated state.',
    )
  }
  return (u) => {
    g.rotation.y = assemble ? 1.85 + 1.97 * smooth(u, 0, 1) : mix(-0.41, 1.85, smooth(u, 0.08, 1))
    g.rotation.x = 0.3 * sin((assemble ? 1 + u : u) * 4)
    if (assemble) {
      let gather = smooth(u, 0.01, 0.74),
        wide = smooth(u, 0, 0.59)
      for (let [m, c] of units) {
        let other = m !== units[1][0]
        m.position.copy(c).multiplyScalar(other ? 3.9 * (1 - gather) : 0)
        m.scale.setScalar(other ? smooth(u, 0, 0.12) : 1)
      }
      let k = 1 - 0.32 * wide
      g.scale.setScalar(k)
      g.position
        .copy(cen)
        .multiplyScalar(scale * k * wide)
        .applyEuler(g.rotation)
    } else update(u)
  }
}
function stop() {
  const rib = group(root),
    upper = group(rib),
    lower = group(rib),
    msg = group(root),
    factor = group(root),
    chain = group(root)
  keep('stopLarge', surface(upper, 'large', '#9383ea', 0.022))
  surface(lower, 'small', '#9072d9', 0.022)
  rib.position.z = -2.88
  rib.rotation.y = 0.14
  upper.position.y = 0.53
  lower.position.y = -0.77
  const tr = surface(root, 'trna', mint, 0.021)
  tr.position.set(-0.53, -0.406, 1.52)
  tr.rotation.y = PI - 0.55
  const track = messageTrack(msg, false),
    releaseChain = chainTrace(chain, 12)
  for (let i = 0; i < 3; i++) {
    let part = mesh(factor, lobe, i === 1 ? '#b488ea' : '#e0a6dc')
    part.position.set(0.088 * sin(i * 2), 0.22 + i * 0.51, 0)
    part.scale.set(0.28 + 0.055 * i, 0.36, 0.26)
    part.rotation.y = i * 1.1
  }
  label(
    'Release factor',
    lilac,
    factor,
    V(0, 0.55, 0),
    0.82,
    0.32,
    'A protein recognizes the stop signal. It promotes cleavage of the link between the completed peptide and the last tRNA. This shape is schematic.',
  )
  label(
    'Stop codon',
    amber,
    msg,
    V(0.55, -0.8, 1.3),
    0.81,
    0.69,
    'Uracil–adenine–adenine (UAA) is the stop signal in this HBB reading frame. It does not add another amino acid.',
  )
  label(
    'β-globin chain',
    coral,
    chain,
    V(0, 0, 0),
    0.42,
    0.25,
    'Only a short segment stands for the completed 147-residue translation product. The initial methionine is removed during maturation.',
  )
  return (u) => {
    let t = smooth(u, 0.06, 0.48),
      r = smooth(u, 0.53, 0.96)
    let depart = smooth(u, 0.68, 1)
    factor.position.set(0.56 + 2 * (1 - t), -0.35 + 1.16 * (1 - t), 1.5)
    factor.scale.setScalar(0.001 + 0.999 * smooth(u, 0, 0.14))
    for (let m of [rib, msg, tr, factor]) {
      m.position.x = (m === tr ? -0.53 : m === factor ? 0.56 + 2 * (1 - t) : 0) + 15 * depart
      m.position.y = (m === tr ? -0.406 : m === factor ? -0.35 + 1.16 * (1 - t) : 0) - 10 * depart
    }
    let skip = smooth(u, 0, 0.25)
    track(-5.4 * skip, 18)
    const length = 6 + 3 * skip
    chain.position.set(
      -0.53 * (1 - r),
      (1.359 + length * 0.16) * (1 - r),
      1.52 * (1 - r) + 0.44 * sin(PI * r),
    )
    chain.rotation.z = 0.32 * sin(PI * r)
    let path = []
    for (let i = 0; i <= Math.floor(length); i++) {
      const f = i / length
      const p = V(-0.2 * sin(i * 0.87), 0.32 * i - length * 0.16, 0.18 * sin(i * 1.7))
      p.lerp(
        V(0.22 * sin((1 - f) * 8), 2.9 * f - 1.45, 0.19 * sin((1 - f) * 13)).applyEuler(
          new T.Euler(0, -0.41, 0),
        ),
        r,
      )
      path.unshift(p)
    }
    releaseChain(path, smooth(u, 0.64, 0.99))
    strip('stop', 0)
  }
}
const refs = {
  ...extraRefs,
  cell: [
    'Human erythroblasts',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC8864112/',
    'Human erythropoiesis by electron microscopy. Discussion of histology reference diameters for basophilic erythroblasts. The stage and organelle arrangement here are illustrative.',
  ],
  gene: [
    'Hemoglobin subunit beta (HBB) · European Nucleotide Archive V00499.1',
    'https://www.ebi.ac.uk/ena/browser/view/V00499.1',
    'Human β-globin genomic sequence. The strip uses the first coding bases and the final stop. Selected triplets are aligned for reading. Helix colors and RNA markers do not encode the full sequence.',
  ],
  dna: [
    'B-DNA geometry',
    'https://www.ncbi.nlm.nih.gov/books/NBK21134/',
    'Brown, Genomes, chapter 1, “The double helix has structural flexibility.” Approximate rise of 0.34 nm per base pair.',
  ],
  rna: [
    'From DNA to RNA',
    'https://www.ncbi.nlm.nih.gov/books/NBK26887/',
    'Alberts et al., Molecular Biology of the Cell, chapter 6. Transcription, capping, splicing, 3′ end formation and nuclear export. These processes can overlap.',
  ],
  pol: [
    'Transcription and splicing times',
    'https://pubmed.ncbi.nlm.nih.gov/24035393/',
    'Martin et al. (2013), abstract. Labeled β-globin reporters in living human cells. 3–6 kilobases per minute converts to 50–100 bases per second. Intron timing includes transcription and excision. These rates do not time this particular erythroblast.',
  ],
  pore: [
    'Pore diameter and symmetry',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC10054137/',
    'Nuclear pore cytoplasmic ring study, introduction. Approximate vertebrate outer diameter and eightfold architecture.',
  ],
  export: [
    'Single-message export',
    'https://pubmed.ncbi.nlm.nih.gov/20844488/',
    'Grünwald and Singer (2010), abstract. Labeled β-actin mRNA in mouse cells. The total includes docking, transport and release. This is a comparison across transcripts and species.',
  ],
  read: [
    'From RNA to protein',
    'https://www.ncbi.nlm.nih.gov/books/NBK26829/',
    'Alberts et al., chapter 6. Codon table, initiator tRNA, peptide transfer, translocation, stop recognition and protein folding. Many factors, energy carriers and intermediate states are omitted.',
  ],
  speed: [
    'Translation speed',
    'https://pubmed.ncbi.nlm.nih.gov/22056041/',
    'Ingolia et al. (2011), harringtonine run-off linear fit in mouse embryonic stem cells. An average elongation rate, separate from initiation and termination.',
  ],
  beta: [
    'Human β-globin · P68871',
    'https://www.uniprot.org/uniprotkb/P68871/entry',
    'UniProt sequence and processing features. The 147-residue product loses its initial methionine. The mature chain corresponds to residues 2–147.',
  ],
  heme: [
    'Hemoglobin assembly',
    'https://pmc.ncbi.nlm.nih.gov/articles/PMC4040894/',
    'Heme and erythropoiesis, discussion of HbA assembly. Heme is a cofactor. The subunits move apart and together here to reveal composition.',
  ],
  '8XRJ': [
    'Polymerase II · Protein Data Bank 8XRJ',
    'https://www.rcsb.org/structure/8XRJ',
    'Kujirai et al. Human RNA polymerase II, chains A–L. DNA, RNA and nucleosome from the deposit are excluded. A surface span of roughly 15 nm comes from the simplified mesh.',
  ],
  '6QZP': [
    'Human ribosome · Protein Data Bank 6QZP',
    'https://www.rcsb.org/structure/6QZP',
    'Natchiar et al. Subunits grouped by L and S author chains, excluding tRNA S6. The larger mesh spans about 28 nm. The interface is opened and the decoding events are staged in front.',
  ],
  '1EHZ': [
    'tRNA · Protein Data Bank 1EHZ',
    'https://www.rcsb.org/structure/1EHZ',
    'Shi and Moore. Yeast phenylalanine tRNA, chain A, used only to show the shape. About 7 nm from the anticodon center to the 3′ oxygen in this deposit.',
  ],
  '2HHB': [
    'Deoxyhemoglobin · Protein Data Bank 2HHB',
    'https://www.rcsb.org/structure/2HHB',
    'Fermi et al. Human α chains A and C, β chains B and D. Cα traces and heme atoms in their deposited arrangement at the end. Approximate extents from coordinate spans.',
  ],
}
const shots = [
  cell,
  () => helix(false),
  () => helix(true),
  splice,
  pore,
  () => translate(true),
  () => translate(false),
  stop,
  () => globin(false),
  () => globin(true),
]
const starts = [0, 9, 18, 31, 43, 53, 63, 83, 91, 103, 115]
const stops = [0, 29, 54, 83, 113, 141, 171, 207, 225, 254, 279, 298]
let index = -1,
  sec = 0,
  wide = 0,
  term = null
const filmLength = 300
const icon = (path) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>'
function button(id, title, path, fn, name = '') {
  let b = $(id)
  b.title = title
  b.setAttribute('aria-label', title)
  b.innerHTML = icon(path) + (name ? '<span>' + name + '</span>' : '')
  b.onclick = fn
}
let cursor = 0,
  playing = false,
  zoom = 1,
  yaw = 0,
  pitch = 0,
  mode = 0,
  W,
  H,
  narrow,
  dirty = true,
  last = 0,
  reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
const clock = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0')
beats.forEach((b, i) => {
  const el = document.createElement('button')
  el.innerHTML = '<b>' + String(i + 1).padStart(2, '0') + '</b>' + b[3]
  el.onclick = () => jump(i)
  $('chapters').append(el)
})
scrub.max = filmLength
$('duration').textContent = clock(filmLength)
function strip(type, i) {
  if (rendering !== step || index === 7 || index === 11) return
  let id = type + i
  if (id === stripIndex) return
  stripIndex = id
  let first = Math.min(Math.max(i - 2, 0), 4)
  $('strip').hidden = false
  $('strip').innerHTML =
    type === 'stop'
      ? '<span>… CAC<br><em>His</em></span><span class=on><b>UAA</b><br>Stop</span>'
      : range(5)
          .map((q) => {
            let k = first + q,
              words =
                type === 'dna'
                  ? [seq.slice(3 * k, 3 * k + 3)]
                  : type === 'copy'
                    ? [seq.slice(3 * k, 3 * k + 3), '<b>' + codons[k] + '</b>']
                    : ['<b>' + codons[k] + '</b>', '<em>' + aa[k] + '</em>']
            return '<span class="' + (k === i ? 'on' : '') + '">' + words.join('<br>') + '</span>'
          })
          .join('')
  let legend = document.createElement('span')
  legend.innerHTML = {
    dna: 'Coding DNA',
    copy: 'Coding DNA<br><b>RNA</b>',
    read: '<b>mRNA</b><br><em>Amino acid</em>',
    stop: '<b>mRNA</b><br><em>Signal</em>',
  }[type]
  $('strip').prepend(legend)
  const alphabet = { A: 'Adenine', T: 'Thymine', G: 'Guanine', C: 'Cytosine', U: 'Uracil' }
  const names = [
    'Methionine',
    'Valine',
    'Histidine',
    'Leucine',
    'Threonine',
    'Proline',
    'Glutamate',
    'Glutamate',
    'Lysine',
  ]
  const active = type === 'stop' ? 'UAA' : type === 'dna' ? seq.slice(3 * i, 3 * i + 3) : codons[i]
  const key = document.createElement('div')
  key.className = 'decode'
  key.textContent =
    active
      .split('')
      .map((c) => alphabet[c])
      .join(' · ') + (type === 'read' ? ' → ' + names[i] : type === 'stop' ? ' → Stop' : '')
  $('strip').append(key)
}
const solo = group(stage)
let isolated = false,
  unitScale
function isolate(t) {
  if (isolated) {
    solo.traverse((m) => {
      if (m.geometry && ![sphere, cyl, low, ...Object.values(surfaces)].includes(m.geometry))
        m.geometry.dispose()
    })
    solo.clear()
    reset()
  }
  isolated = false
  if (t) {
    const key = {
      'RNA polymerase II': 'pol',
      '40S subunit': 'small',
      '60S subunit': 'large',
      'Transfer RNA': 'trna',
      'β chain': 'B',
      'β-globin': 'B',
      'α chain': 'A',
      Heme: 'heme',
    }[t.name]
    if (key) {
      let sample = group(solo)
      if (key === 'heme') heme(sample, 'B', 1, V())
      else if (key === 'A' || key === 'B') {
        let pts = data[key][0].map((p) => V(...p))
        globinRibbon(sample, mat(t.c), key, pts, 1)()
        heme(sample, key, 1, V())
      } else surface(sample, key, t.c, 1)
      let box = new T.Box3().setFromObject(sample),
        size = box.getSize(V())
      sample.position.copy(box.getCenter(V())).negate()
      unitScale = 5.6 / Math.max(size.x, size.y, size.z)
      solo.scale.setScalar(unitScale)
      isolated = true
      reset()
    }
  }
  solo.visible = isolated
  sets.visible = !isolated
  $('tags').hidden = isolated
  $('ruler').hidden = !isolated
  film.classList.toggle('isolated', isolated)
  film.classList.toggle('detail', !!t)
  $('tip').textContent = isolated
    ? 'Drag to rotate · Scroll to zoom'
    : 'Drag to orbit · Select a label to inspect'
}
function inspect(t, concept = null) {
  selection = t
  term = concept
  if (t) play(false)
  isolate(t)
  const b = beats[index]
  $('eyebrow').textContent = t ? 'Inspect  /  ' + b[3] : b[4]
  const shortTitle = {
    '40S subunit': 'Small subunit',
    '60S subunit': 'Large subunit',
    'HBB gene': 'β-globin gene',
  }
  $('heading').textContent = t ? shortTitle[t.name] || t.name : b[5]
  delete $('copy').dataset.cue
  if (t) {
    const full =
      concept?.[0] ||
      {
        'Transfer RNA': 'Transfer ribonucleic acid (tRNA)',
        '40S subunit': '40 Svedbergs (40S)',
        '60S subunit': '60 Svedbergs (60S)',
        DNA: 'Deoxyribonucleic acid (DNA)',
        'mRNA cargo': 'Messenger ribonucleic acid (mRNA)',
      }[t.name]
    $('copy').textContent =
      (full && full !== $('heading').textContent ? full + ' · ' : '') + (concept?.[2] || t.detail)
  }
  const termKey = $('termKey')
  termKey.replaceChildren()
  if (!t) {
    const ids = [
      ['gene'],
      ['dna', 'gene'],
      ['rna'],
      ['precursor'],
      ['mrna'],
      ['trna', 'mrna'],
      ['trna', 'mrna'],
      ['mrna'],
      ['trna'],
      [],
      [],
      ['gene'],
    ][index]
    for (let id of ids) {
      const line = document.createElement('span')
      line.className = terms[id][1]
      line.textContent = terms[id][0]
      termKey.append(line)
    }
  }
  $('back').hidden = !t
  $('back').textContent = t ? '← Back to film' : ''
  for (let tag of tags) {
    tag.b.classList.toggle('active', tag === t)
    tag.b.setAttribute('aria-pressed', String(t === tag))
  }
  dirty = true
}
$('back').onclick = () => ui.back()
// Camera coordinates are keyed to the original animation timeline.
// Time in film seconds. Targets and lens distances are composition coordinates.
// Continuous monotone Hermite channels keep the camera moving through chapter cues.
// t, focus x/y/z, distance, azimuth, elevation, roll
const path = [
  [0, 0, 0, 0, 20.5, -0.25, 0.18, -0.065],
  [4, -0.11, 0.25, 0.3, 16, -0.09, 0.04, -0.03],
  [7, 0, 0, 0, 14, 0.04, -0.02, 0.01],
  [10, 0, 0, 0, 13.4, 0.19, -0.12, 0.04],
  [14, 1.12, 0, 0, 11.9, 0.37, 0.12, 0.13],
  [18, -0.26, 0, 0, 15.4, 0.17, 0.18, 0.09],
  [21, -0.7, 0, 0, 17.3, -0.04, 0.11, 0.02],
  [25, 0, 0.12, 0.64, 14.1, -0.26, -0.025, -0.08],
  [28, 0.3, 0.55, 1.2, 13.2, -0.32, -0.11, -0.12],
  [31, -0.56, 0.32, 0.2, 15, -0.12, -0.06, -0.09],
  [35, 0, 0.46, 0, 14.3, 0.19, 0.13, 0.04],
  [39, 0.1, 0.21, 0, 13.9, 0.29, 0.08, 0.14],
  [43, 0.58, 0, 0, 16.4, 0.05, -0.08, 0.18],
  [46, 0.75, 0, 0, 14.5, -0.22, -0.04, 0.08],
  [48, 0, 0, 0, 11.8, -0.12, 0.02, 0],
  [50, 0, 0, 0, 9, 0, 0, -0.07],
  [52, 0, 0, 0, 9.8, 0, 0, -0.13],
  [55, 0, -0.3, 0.4, 14.7, 0.19, -0.1, -0.06],
  [59, 0.07, -0.54, 0.9, 16.4, 0.28, 0.13, 0.035],
  [63, -0.1, 0, 0, 18.6, 0.18, 0.1, 0.08],
  [68, -0.12, 0.12, 0.6, 14.4, -0.09, 0.02, 0.03],
  [73, 0.07, 0.24, 1.36, 10.7, -0.35, -0.16, -0.06],
  [78, 0, 0.31, 1.02, 12.1, -0.17, 0.055, -0.11],
  [83, 0, 0.36, 0.67, 16.8, 0.18, 0.17, -0.025],
  [86, 0.1, 0.66, 1, 14.6, 0.25, 0.07, 0.03],
  [88, -0.31, 1.52, 1.43, 10.1, 0.17, -0.09, 0.08],
  [91, 0, 0, 0, 8.6, -0.07, -0.04, 0.09],
  [94, 0, 0.06, 0, 15, -0.22, 0.12, 0.035],
  [98, 0, 0.12, 0.3, 16.2, -0.12, 0.19, -0.05],
  [103, 0, 0.08, 0.3, 14.6, 0.16, 0.07, -0.06],
  [107, 0, 0, 0, 21, 0.31, -0.07, 0.035],
  [111, 0, 0, 0, 17.7, 0.12, -0.13, 0.03],
  [115, 0, 0, 0, 15, 0.04, -0.09, 0],
]
function cameraPose(t) {
  let i = clamp(
      path.findLastIndex((x) => x[0] <= t),
      0,
      path.length - 2,
    ),
    a = path[i],
    b = path[i + 1]
  let h = b[0] - a[0],
    v = (t - a[0]) / h
  return a.slice(1).map((x, j) => {
    let k = j + 1,
      y = b[k],
      s = (y - x) / h
    const slope = (p, q) => (q[k] - p[k]) / (q[0] - p[0])
    const tangent = (d) => (s * d > 0 ? (2 * s * d) / (s + d) : 0)
    let l = i ? tangent(slope(path[i - 1], a)) : s,
      r = i + 2 < path.length ? tangent(slope(b, path[i + 2])) : 0
    return mix(x, y, smooth(v)) + h * v * (1 - v) * (l * (1 - v) - r * v)
  })
}
function layer(i) {
  if (!bases[i]) {
    let previous = tags
    tags = []
    seed = 1832
    root = group(sets)
    const motion = shots[i]()
    for (const t of tags) {
      t.b.remove()
      t.l.remove()
    }
    bases[i] = { root, tags, motion }
    tags = previous
  }
  return bases[i]
}
function pose(i) {
  const { root, motion } = layer(i)
  rendering = i
  root.visible = true
  root.position.set(0, 0, 0)
  root.scale.setScalar(1)
  motion(clamp((cursor - starts[i]) / (starts[i + 1] - starts[i])))
  return root
}
function compose() {
  for (let s of bases) if (s) s.root.visible = false
  const t = cursor
  if (index === 11) {
    let u = smooth(sec, 286, 297.5),
      cell = pose(0),
      protein = pose(9)
    const k = reduce ? 1 : Math.exp(2.7 * (1 - u))
    cell.scale.setScalar(k)
    cell.position.set(
      -2 * k * (1 - u),
      0.75 * k * (1 - u),
      -k * 1.82 * (1 - u) - 24 * (1 - smooth(sec, 286, 293)),
    )
    protein.position.set(2 * u, -0.75 * u, 1.25 * u + 1.72 * sin(PI * u))
    protein.scale.setScalar(0.015 + 0.985 * (1 - smooth(sec, 286, 293)))
    return
  }
  if (reduce) {
    if (step === 4) pose(3)
    pose(step)
    if (step === 4) {
      const x = mix(-4.15, 4.15, smooth(cursor, 43, 53))
      cast.gate.position.set(0, 0, 0)
      cast.gate.rotation.y = -2.22
      cast.message.position.set(x, 0, 0.76 * x)
      cast.message.rotation.set(0, -0.65, 0)
      cast.message.scale.setScalar(0.55)
      cast.coating.position.copy(cast.message.position)
      cast.coating.rotation.y = -0.65 - (gateAngle(cursor) + PI / 2 + 0.115)
    }
    if ((step === 5 && t < 55.35) || (step === 2 && t >= 30.35)) pose(3)
    return
  }
  if (t < 11.8) {
    const cell = pose(0),
      pin = cast.marker
    cell.updateMatrixWorld(true)
    const center = pin.getWorldPosition(V()).applyMatrix4(sets.matrixWorld.clone().invert())
    const enter = smooth(t, 2.9, 7.2),
      dive = smooth(t, 4.35, 10.35)
    const k = Math.exp(4.55 * dive)
    cell.scale.setScalar(k)
    cell.position.copy(center).multiplyScalar(-enter * k)
    // Recede beyond the lens as resolution changes instead of dropping the chromatin backdrop.
    cell.position.z -= 1.7 * smooth(t, 5.2, 7.45) + 120 * smooth(t, 8, 11.8)
    if (t > 5.15) {
      let dna = pose(1)
      dna.position.copy(center).multiplyScalar(k * (1 - enter))
      dna.scale.setScalar(
        (k * smooth(t, 5.15, 6.95)) / (Math.exp(4.55) * (0.55 + 0.45 * smooth(t, 8, 10.35))),
      )
    }
  } else if (step === 1) pose(1)
  if (step === 2) pose(2)
  if (t >= 30.35 && t < 55.35) pose(3)
  if (t >= 38 && t < 54.8) pose(4)
  if (t >= 49.5 && t < 63) pose(5)
  if (step >= 6) pose(step)
}
function setCamera() {
  let ar = W / H,
    sz = Math.min(1, ar / (narrow ? 1.26 : 1.72))
  let flat = isolated || reduce
  let offset = narrow || mode === 2 ? 0 : ar < 1.35 ? 0.27 : 0.215
  stage.position.set(
    flat ? cam.right * offset : 0,
    flat ? (narrow ? (isolated ? -0.48 : 0) : mode ? 0.02 : 0.43) : 0,
    0,
  )
  stage.rotation.set(pitch, yaw, 0, 'YXZ')
  stage.scale.setScalar(
    flat ? zoom * sz * (mode ? 1.04 : 0.94) * ([5, 6, 7].includes(step) ? 0.8 : 1) : 1,
  )
  stars.rotation.z = reduce ? 0 : cursor * 0.005
  world.fog.near = flat ? 50 : 21 + wide * 25
  world.fog.far = flat ? 89 : 46 + wide * 25
  if (flat) {
    activeCamera = cam
    if (wide && !isolated) {
      stage.scale.multiplyScalar(0.31)
      stage.position.x -= stage.scale.x * 11.7
    }
    if (isolated) {
      stage.scale.setScalar(sz * zoom * (narrow ? 0.82 : 1))
    }
    return
  }
  let [x, y, z, d, pan, tilt, roll] = cameraPose(cursor)
  x = mix(x, 11.7, wide)
  d = mix(d, 39, wide)
  pan *= 1 - wide
  tilt *= 1 - wide
  roll *= 1 - wide
  if (index === 11) d = mix(d, 18, smooth(sec, 286, 298))
  activeCamera = lens
  glass.uniforms.focus.value = d
  lens.aspect = ar
  lens.zoom = sz * zoom * (mode ? 1 : 0.89)
  lens.rotation.set(tilt, pan, roll, 'YXZ')
  lens.position
    .set(0, 0, d)
    .applyQuaternion(lens.quaternion)
    .add(V(x, y, z))
  lens.updateProjectionMatrix()
  lens.projectionMatrix.elements[8] = -offset
  lens.projectionMatrix.elements[9] = mode || narrow ? 0 : -0.102
  lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert()
}

function actors(i) {
  const base = bases[beats[i][2]].tags
  if (i === 7) return manyTags
  if (i === 11) return finalTags
  return base
}
function chapter(i) {
  for (let t of tags) {
    t.b.remove()
    t.l.remove()
  }
  index = i
  let beat = beats[i]
  step = beat[2]
  stripIndex = ''
  $('strip').hidden = true
  tags = actors(i)
  for (let t of tags) {
    $('tags').append(t.b)
    $('leaders').append(t.l)
  }
  inspect(null)
  if (!playing) reset()
  Array.from($('chapters').children).forEach((b, j) =>
    b.setAttribute('aria-current', String(i === j)),
  )
  $('rate').innerHTML =
    icon('M12 3a9 9 0 1 0 .01 0M12 7v5l4 2') +
    '<div>' +
    beat[7] +
    '<span>' +
    beat[8] +
    '</span></div>'
}
$('rate').onclick = showSources
$('scale').onclick = () => {
  ui.close()
  play(false)
  const sizes = [
    ['Cell diameter', 15000, 'cell', [0, 11]],
    ['Pore outer ring', 120, 'pore', [4]],
    ['Large ribosomal subunit', 28, '6QZP', [5, 7, 8]],
    ['RNA polymerase II', 15, '8XRJ', [2]],
    ['tRNA functional ends', 7, '1EHZ', [6]],
    ['Hemoglobin A', 6, '2HHB', [10]],
    ['Folded β backbone', 4, '2HHB', [9]],
    ['DNA · ten base steps', 3.4, 'dna', [1]],
  ]
  $('notes').innerHTML =
    '<small>Reference lengths</small><h2>How small is it?</h2><p>Compare each length with a 15,000 nm developing red cell. The dots use a logarithmic scale. Each interval is ten times larger.</p><div id="sizes"><div class="axis"><span>1</span><span>10</span><span>100</span><span>1k</span><span>10k</span><span>100k nm</span></div></div>'
  for (let [name, n, source, scenes] of sizes) {
    const row = document.createElement('a')
    row.href = refs[source][1]
    row.target = '_blank'
    row.rel = 'noopener'
    row.title = refs[source][0]
    const count = Math.round(15000 / n)
    const note =
      n === 15000 ? 'Example diameter' : '~' + count.toLocaleString('en-US') + '× across cell'
    row.innerHTML =
      '<b>' +
      name +
      ' ↗</b><span>' +
      n.toLocaleString('en-US') +
      ' nm</span><small>' +
      note +
      '</small><i style="--pos:' +
      20 * Math.log10(n) +
      '%"></i>'
    if (scenes.includes(index)) row.className = 'current'
    $('sizes').append(row)
  }
  $('notes').insertAdjacentHTML(
    'beforeend',
    '<p>Approximate dimensions along different axes. The ruler in the film follows one object at a time. A camera move between scenes has no fixed physical length.</p>',
  )
  info.showModal()
  info.scrollTop = 0
}
function showSources() {
  ui.close()
  play(false)
  let s = beats[index]
  $('notes').innerHTML =
    '<small>' +
    s[4] +
    '</small><h2>Sources & limits</h2><p>Film seconds show teaching time. Study timings refer to the systems named below.</p><p><b>Scale.</b> The bar tracks the named subject at its center depth. The reference cell is 15,000 nm across. Insets, adjacent objects and shortened strands may use different scales. Travel, cutaways and background counts are illustrative.</p>' +
    [...new Set([...s[9].split(' '), ...(term ? [term[4]] : [])])]
      .map((k) => {
        let [title, url, text] = refs[k]
        return (
          '<p><a target="_blank" rel="noopener" href="' +
          url +
          '">' +
          title +
          ' ↗</a><br>' +
          text +
          '</p>'
        )
      })
      .join('') +
    '<details><summary>Models and credits</summary><p>Surfaces derived from smoothed atomic densities. Subunits and strands are independently positioned for visibility. No molecular dynamics or verified docking is implied.</p><p>' +
    ['8XRJ', '6QZP', '1EHZ', '2HHB']
      .map((k) => '<a href="' + refs[k][1] + '" target="_blank" rel="noopener">' + k + '</a>')
      .join(' · ') +
    ' via the Protein Data Bank · <a href="https://www.rcsb.org/pages/usage-policy" target="_blank" rel="noopener">Worldwide Protein Data Bank public domain dedication</a>. Three.js release 180. License included in this file.</p></details><p>Space plays or pauses. M switches camera flight on or off. C cycles guided, captioned and clean views. G opens the glossary. D opens layers. L toggles labels. F toggles full screen. Home rewinds. Escape returns to the guided view.</p>'
  info.showModal()
  info.scrollTop = 0
}
$('close').onclick = () => info.close()
// Direct entry frames expose the named objects even when the continuous flight is still approaching them.
function jump(i) {
  if (!beats[i]) return
  ui.close()
  ui.cancel()
  play(false)
  inspect(null)
  reset()
  seek(stops[i])
}
function seek(t) {
  sec = clamp(t, 0, filmLength)
  let i = beats.findLastIndex((b) => b[0] <= sec),
    b = beats[i],
    end = beats[i + 1] || [filmLength, 115]
  cursor = mix(b[1], end[1], (sec - b[0]) / (end[0] - b[0]))
  wide = smooth(sec, 195, 202) * (1 - smooth(sec, 212, 220))
  if (reduce) wide = i === 7 ? 1 : 0
  if (i !== index) chapter(i)
  if (sec === filmLength) play(false)
  dirty = true
}
function play(on) {
  playing = on
  dirty = true
  if (on) {
    ui.close(false)
    ui.resume()
    if (sec >= filmLength) seek(0)
    inspect(null)
    settle = { yaw, pitch, zoom, at: performance.now() }
  }
  film.classList.toggle('running', on)
  button(
    'play',
    on ? 'Pause (Space)' : 'Play (Space)',
    on ? 'M7 4v16h3V4zM14 4v16h3V4z' : 'M6 4v16l14-8z',
    () => play(!playing),
  )
  $('play').querySelector('svg').style.fill = 'currentColor'
}
function resize() {
  W = scene.clientWidth
  H = scene.clientHeight
  narrow = innerWidth <= 720
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  renderer.setSize(W, H, false)
  cam.left = (-4.5 * W) / H
  cam.right = -cam.left
  cam.updateProjectionMatrix()
  dirty = true
}
function reset() {
  zoom = 1
  yaw = pitch = 0
  dirty = true
}
function changeZoom(f) {
  if (!mode) play(false)
  zoom = clamp(zoom * f, 0.52, 3.2)
  dirty = true
}
const cueTargets = [
  ['Nucleus', 'HBB gene', 'Nuclear pore', 'Ribosomes'],
  ['Base pair', 'Base pair', 'Template strand', 'Coding strand'],
  ['RNA polymerase II', 'New RNA', 'DNA', 'RNA polymerase II', 'New RNA'],
  ['5′ cap', 'Intron', 'Exon', 'Poly(A) tail'],
  ['Nuclear pore', 'mRNA cargo', 'Nuclear pore', 'mRNA cargo'],
  ['40S subunit', 'Transfer RNA', 'Start codon', '60S subunit'],
  ['Transfer RNA', 'Peptide', 'Transfer RNA', '40S subunit', 'Peptide'],
  ['Shared mRNA', 'Polysome', 'Polysome', 'Shared mRNA'],
  ['Stop codon', 'Release factor', 'β-globin chain'],
  ['β-globin', 'β-globin', 'Heme', 'β-globin'],
  ['β chain', 'α chain', 'β chain'],
  ['Hemoglobin', 'Hemoglobin', 'Hemoglobin'],
]
function render() {
  const b = beats[index],
    elapsed = sec - b[0],
    left = (beats[index + 1]?.[0] || filmLength) - sec
  const cue = b[6].findLast((c) => c[0] <= elapsed) || b[6][0]
  if (!selection && $('copy').dataset.cue !== index + '/' + cue[0]) {
    $('copy').innerHTML = ui.marked(cue[1])
    $('copy').dataset.cue = index + '/' + cue[0]
  }
  setCamera()
  compose()
  const settings = ui.settings
  const output = surround({
    t: cursor,
    sec,
    wide,
    opacity: settings.opacity / 100,
    activity: settings.activity,
    visible: !isolated,
    anatomy: settings.anatomy,
    quiet: reduce,
    showCell: index === 11 || (index === 0 && cursor < 7),
  })
  if (index === 11) {
    const body = bases[0].root
    output.position.copy(body.position)
    output.scale.copy(body.scale)
  }
  photograph()
  measure({
    index,
    t: cursor,
    sec,
    W,
    H,
    mode,
    isolated,
    unitScale,
    selection,
    narrow,
    quiet: reduce,
  })
  const textOpacity =
    playing && !reduce
      ? Math.min(index ? smooth(elapsed, 0, 0.48) : 1, index < 11 ? smooth(left, 0, 0.48) : 1)
      : 1
  for (let id of ['story', 'facts', 'strip']) $(id).style.opacity = textOpacity
  const tip = $('termKey')
  if (!selection && tip.childElementCount) {
    for (const node of tip.children)
      node.hidden = $('copy').textContent.toLowerCase().includes(node.textContent.toLowerCase())
  }
  $('copy').style.opacity = playing && !reduce && cue[0] ? smooth(elapsed - cue[0], 0, 0.38) : 1
  $('tags').style.opacity =
    reduce || selection
      ? 1
      : Math.min(
          textOpacity,
          index === 0 ? 1 - smooth(cursor, 4.1, 5.6) : 1,
          step === 2 ? 1 - smooth(cursor, 27.4, 29.6) : 1,
          step === 4 ? 1 - smooth(cursor, 48, 50) : 1,
          step === 7 ? 1 - smooth(cursor, 88, 90) : 1,
          index === 7 ? smooth(wide, 0.6, 1) : 1,
          index === 11 ? smooth(sec, 293, 296) : 1,
        )
  $('tags').style.visibility = Number($('tags').style.opacity) < 0.05 ? 'hidden' : 'visible'
  if (mode !== 2 && !isolated && !film.classList.contains('nolabel'))
    for (let t of tags) {
      let active =
        selection ||
        !{
          'RNA polymerase II': cursor < 19.5,
          'New RNA': cursor < 20,
          Intron: cursor > 40 || cursor < 32,
          'Poly(A) tail': cursor < 39,
          '60S subunit': cursor < 55,
          'Transfer RNA': cursor < 55,
          'Start codon': cursor < 55,
          Heme: cursor < 100.75,
          'α chain': cursor < 106,
          'Release factor': cursor < 84,
          Ribosomes: playing && sec < 10,
          'Nuclear pore': playing && index === 0 && sec < 6,
          Cytoplasm: playing && index === 0 && sec < 12,
        }[t.name]
      t.b.style.visibility = t.l.style.visibility = active ? 'visible' : 'hidden'
      let a = typeof t.pos === 'function' ? t.pos() : t.pos
      let v = t.obj.localToWorld(a.clone()).project(activeCamera),
        x = ((1 + v.x) * W) / 2,
        y = ((1 - v.y) * H) / 2
      let bx = narrow ? (t.x < 0.55 ? 0.19 : 0.81) * W : t.x * W,
        by = narrow ? (t.y < 0.46 ? 0.085 : 0.79) * H : t.y * H
      if (
        narrow &&
        tags.some(
          (q) =>
            q !== t &&
            q.x < 0.55 === t.x < 0.55 &&
            q.y < 0.46 === t.y < 0.46 &&
            tags.indexOf(q) < tags.indexOf(t),
        )
      )
        by += by > H / 2 ? -36 : 36
      let rect = t.b.getBoundingClientRect()
      bx = clamp(bx, rect.width / 2 + 5, W - rect.width / 2 - 5)
      t.b.style.left = bx - rect.width / 2 + 'px'
      t.b.style.top = by - rect.height / 2 + 'px'
      t.l.firstChild.setAttribute('d', 'M' + x + ' ' + y + ' L' + bx + ' ' + by)
      t.l.lastChild.setAttribute('cx', x)
      t.l.lastChild.setAttribute('cy', y)
      let strength = selection && selection !== t ? 0.3 : 1
      if (playing && !selection) {
        const focus = cueTargets[index][b[6].indexOf(cue)]
        if (t.name !== focus) strength = 0
      }
      t.b.style.pointerEvents = strength < 0.05 ? 'none' : 'auto'
      if (!strength) t.b.style.visibility = 'hidden'
      if (playing) strength *= smooth(Math.min(x, W - x, y, H - y), 0, 38)
      if (Number($('tags').style.opacity) < 0.05 || strength < 0.05) t.b.style.visibility = 'hidden'
      t.l.style.opacity = t.b.style.opacity = strength
    }
  scrub.value = sec
  $('time').textContent = clock(sec)
  scrub.setAttribute('aria-valuetext', b[3] + ' ' + clock(sec))
  $('prev').disabled = index === 0
  $('next').disabled = index === beats.length - 1
  dirty = false
}
let settle
function tick(now) {
  if (playing && settle) {
    const rest = reduce ? 0 : 1 - smooth(now - settle.at, 0, 750)
    yaw = settle.yaw * rest
    pitch = settle.pitch * rest
    zoom = mix(1, settle.zoom, rest)
    if (!rest) settle = null
  }
  if (playing) seek(sec + Math.min(0.1, (now - last) / 1000) * parseFloat($('speed').value))
  last = now
  if (dirty) render()
  requestAnimationFrame(tick)
}
button('prev', 'Previous step', 'M6 5v14M18 5v14L8 12z', () => jump(index - 1))
button('next', 'Next step', 'M18 5v14M6 5v14l10-7z', () => jump(index + 1))
button('out', 'Zoom out', 'M5 12h14', () => changeZoom(0.8))
button('increase', 'Zoom in', 'M5 12h14M12 5v14', () => changeZoom(1.25))
function flightToggle() {
  ui.cancel()
  reduce = !reduce
  inspect(null)
  reset()
  seek(sec)
  $('flight').setAttribute('aria-pressed', String(!reduce))
}
button(
  'flight',
  'Camera flight (M)',
  'M3 6h12v12H3zM15 10l6-4v12l-6-4z',
  flightToggle,
  'Camera flight',
)
$('flight').setAttribute('aria-pressed', String(!reduce))
button('reset', 'Reset view', 'M3 10a9 9 0 1 1 1 7M3 4v6h6', reset)
button(
  'sources',
  'Sources and controls',
  'M5 3h9l5 5v13H5zM14 3v5h5M9 12h6M9 16h5',
  showSources,
  'Sources',
)
function labels() {
  film.classList.toggle('nolabel')
  $('labels').setAttribute('aria-pressed', String(!film.classList.contains('nolabel')))
  dirty = true
}
button(
  'labels',
  'Toggle labels (L)',
  'M2 12Q12-4 22 12Q12 28 2 12M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  labels,
  'Labels',
)
$('labels').setAttribute('aria-pressed', 'true')
function cinema(n) {
  ui.close()
  ui.resume()
  mode = n
  inspect(null)
  film.classList.toggle('cinema', !!n)
  film.classList.toggle('clean', n === 2)
  resize()
  if (n === 1) {
    $('hint').textContent = 'Space to play · C for clean video · Esc or double-click to return'
    $('hint').hidden = false
    clearTimeout(window.hintTimer)
    window.hintTimer = setTimeout(() => ($('hint').hidden = true), 2600)
  } else $('hint').hidden = true
}
button(
  'cinema',
  'Cinema (C) · press C again for clean video, Esc to exit',
  'M3 5h18v14H3zM4 9h16M4 15h16M8 5v4m8-4v4M8 15v4m8-4v4',
  () => cinema(1),
  'Cinema',
)
button('full', 'Full screen (F)', 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6', async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    const note = $('hint')
    note.hidden = false
    note.textContent =
      'Full screen unavailable here. Use the browser’s View menu or press C for Cinema.'
    clearTimeout(window.hintTimer)
    window.hintTimer = setTimeout(() => (note.hidden = true), 3700)
  }
})
scrub.oninput = () => {
  ui.close()
  ui.cancel()
  play(false)
  inspect(null)
  seek(+scrub.value)
}
let drag
canvas.onpointerdown = (e) => {
  if (!mode) play(false)
  canvas.setPointerCapture(e.pointerId)
  drag = [e.clientX, e.clientY, yaw, pitch]
}
canvas.onpointermove = (e) => {
  if (!drag) return
  yaw = drag[2] + (e.clientX - drag[0]) * 0.009
  pitch = clamp(drag[3] + (e.clientY - drag[1]) * 0.009, -1.5, 1.5)
  dirty = true
}
canvas.onlostpointercapture = () => (drag = null)
canvas.ondblclick = () => (mode ? cinema(0) : reset())
canvas.onwheel = (e) => {
  e.preventDefault()
  changeZoom(Math.exp(-0.001 * e.deltaY))
}
document.addEventListener('keydown', (e) => {
  if (info.open || e.ctrlKey || e.metaKey || e.altKey) return
  let k = e.key.toLowerCase()
  if (k === 'escape') {
    if (selection) ui.back()
    else cinema(0)
    return
  }
  if (k === 'm') {
    flightToggle()
    return
  }
  if (k === 'c') {
    cinema((mode + 1) % 3)
    return
  }
  if (k === 'l' || k === 'f') {
    $(k === 'l' ? 'labels' : 'full').click()
    return
  }
  if (e.target.matches('select,input') && !mode && k !== ' ') return
  if (k === ' ' && (!e.target.matches('button') || mode || e.target.matches('#play'))) {
    e.preventDefault()
    play(!playing)
  }
  if (k === 'home') {
    e.preventDefault()
    ui.close()
    ui.cancel()
    inspect(null)
    reset()
    seek(0)
  }
  if (k === '+' || k === '-') changeZoom(k === '+' ? 1.2 : 1 / 1.2)
  if (k.startsWith('arrow') && e.target === canvas) {
    e.preventDefault()
    yaw += k === 'arrowleft' ? -0.14 : k === 'arrowright' ? 0.14 : 0
    pitch += k === 'arrowup' ? -0.14 : k === 'arrowdown' ? 0.14 : 0
    dirty = true
  }
})
window.onresize = resize
document.onvisibilitychange = () => {
  if (document.hidden) play(false)
}
const surround = surroundings({
  T,
  V,
  group,
  world,
  stage,
  ball,
  batch,
  tube,
  tor,
  surface,
  mat,
  low,
  cyl,
  sphere,
  smooth,
  clamp,
  mix,
  blue,
  amber,
  lilac,
  cyan,
  coral,
})
for (let i = 0; i < shots.length; i++) layer(i)
label(
  'Polysome',
  lilac,
  sets,
  V(15.6, 1, 0),
  0.73,
  0.26,
  'Four ribosomes share one mRNA. The spacing and count illustrate concurrent translation.',
)
label(
  'Shared mRNA',
  amber,
  sets,
  V(7.8, -0.85, 1.24),
  0.44,
  0.64,
  'Each ribosome reads the same sequence, but each builds its own chain.',
)
const manyTags = tags
tags = []
label(
  'Hemoglobin',
  coral,
  cast.cluster,
  V(),
  0.82,
  0.63,
  'The colored clusters represent a sample of hemoglobin. The mature cell count refers to a later stage.',
)
const finalTags = [
  ...tags,
  ...bases[0].tags.filter((t) => t.name === 'Nucleus' || t.name === 'HBB gene'),
]
tags = [...manyTags, ...tags]
const ui = exploration({
  $,
  film,
  icon,
  button,
  get: () => ({ index, sec, actors, mode }),
  openTerm: (dest, t, key) => {
    const proposed = actors(dest).find((a) => t[3].split('|').includes(a.name))
    const needFrame =
      dest !== index ||
      !proposed ||
      proposed.b.style.visibility === 'hidden' ||
      $('tags').style.visibility === 'hidden' ||
      (index === 11 && sec < 295)
    if (needFrame)
      seek(
        dest === 3 && key === 'tail'
          ? 98
          : dest === 9 && key === 'heme'
            ? 264
            : dest === 10 && key === 'alpha'
              ? 281
              : dest === 5 && key === 'large'
                ? 149
                : stops[dest],
      )
    inspect(proposed, t)
  },
  restore: seek,
  inspect,
  pause: () => play(false),
  jump,
  sources: showSources,
  refs,
  refresh: () => {
    dirty = true
  },
  cinema,
})
const measure = measurements({
  $,
  camera: () => activeCamera,
  settings: ui.settings,
  cast,
  stage,
  V,
  T,
  film,
})
resize()
seek(0)
play(!reduce && !document.hidden)
requestAnimationFrame(tick)
