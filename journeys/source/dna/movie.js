import { advance } from '../shared/runtime/clock.ts'
import { guidedView, screenPoint } from '../shared/camera/orbit.ts'
import { placeLabel, sourceLink } from '../shared/presentation/overlay.ts'
import { bodyMap, creditNotice } from '../shared/anatomy.js'
import { marrow } from '../shared/marrow.js'
import overview from '../assets/overview.json'
import { revealPath } from '../shared/reveal.js'
import { approachToMarrow, site } from '../shared/geography.js'
import { globinSkin, surfaceGeometry } from '../shared/density.js'
import { player, cinemaMode, factIcon, updateTip } from '../shared/player.ts'
import { gene as timeline } from '../shared/timeline.ts'
let position = timeline.sample(0)
import { connect } from '../shared/connect.js'
import { sphere, low, cyl, mat, mesh, batch, heme } from '../shared/shapes.js'
import { erythroblast } from '../shared/erythroblast.js'
import { band, staticBand, blade, basePlate, globinRibbon, clearLoops } from '../shared/forms.js'
import { beats, terms, refs, mechanism } from './story.ts'
import { exploration } from '../shared/explore.js'
import { messageAt, anticodonY, linkLength, peptideY, residue } from './message.js'
import { nuclearPore, exportCoat } from './pore.js'
import { surroundings } from './surroundings.js'
import { measurements } from './scale.js'
import * as T from 'three'
import machines from './models.json'
import globins from '../assets/2hhb.json'
const baseGeometry = basePlate()
const data = { ...machines, ...globins }
const $ = (id) => document.getElementById(id),
  film = $('film'),
  scene = $('scene'),
  canvas = $('world'),
  scrub = $('scrub'),
  info = $('info')
const Y = new T.Vector3(0, 1, 0)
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
  nest.focus(renderer, world, activeCamera)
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
  // Keep the cargo sharp while looking through the near side of the pore.
  const crossing = smooth(cursor, 42.3, 44) * (1 - smooth(cursor, 52, 54))
  // Keep focus on the assembled molecule until the surrounding
  // precursor resolves. Its depth changes as the camera pulls back.
  if (index === 11 && !isolated) {
    const center = bases[9].root.getWorldPosition(new T.Vector3())
    const distance = -lens.worldToLocal(center).z
    const lock = smooth(sec, 286, 289) * (1 - smooth(sec, 293, 297))
    glass.uniforms.focus.value = mix(glass.uniforms.focus.value, distance, lock)
  }
  glass.uniforms.iris.value = 1.12 - 0.96 * crossing
  renderer.setRenderTarget(plate)
  renderer.render(world, lens)
  renderer.setRenderTarget(null)
  renderer.render(screen, quadCam)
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
  b.onclick = () => {
    if (t === selection) return ui.back()
    ui.enter()
    inspect(t)
  }
  return t
}
function cell() {
  const { body, nuc, shell, spot, cluster, portal } = erythroblast(root, group, keep, rnd)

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
    'Free ribosomes read the exported RNA outside the nucleus. The three ribosomes are enlarged to show where translation occurs.',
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
      batch(s, 54, baseGeometry),
      band(s, mat(i ? '#a0c4ff' : '#b1faff'), 208),
      batch(s, 54, residue),
    ]),
    machine = group(h),
    rna = group(h)
  const dots = batch(rna, 80, baseGeometry),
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
      const [rail, plates, rim, joints] = batches[j],
        pts = [],
        guides = [],
        edge = []
      joints.count = plates.count = 0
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
        const turn = trans ? phase - engagement * (x * w + spin + w * Math.sign(d) * untwisted) : phase
        const a = turn + j * PI + (j ? 0.11 : -0.11) * (1 - open)
        const radial = V(0, cos(a), sin(a))
        let center = V(xx, 0.16 * sin(xx * 0.71), 0),
          p = center.clone().addScaledVector(radial, rad + 0.18 * open)
        pts.push(p)
        guides.push(V(1, 0, 0))
        edge.push(p.clone().addScaledVector(radial, 0.086))
        if (n % 4) continue
        joints.put(p, j ? '#96bcff' : '#89eadf', 0.124, 0.135, 0.135)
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
      joints.update()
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
    markings = [],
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
    const bases = batch(p, 12, baseGeometry)
    bases.material = mat('#ffffff', 0.99).clone()
    markings.push(bases)
    for (let i = 0; i < 12; i++) {
      let x = (i + 0.5) / 6 - 1,
        y = 0.13 * (1 - x * x)
      blade(
        bases,
        V(x, y - 0.03, 0),
        V(x + 0.015 * sin(i), y - 0.19 - 0.052 * sin(1.58 * i + j), 0.138 * cos(i * 0.71 + j)),
        0.095,
        0.059,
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
    const trim = batch(p, 22, baseGeometry)
    for (let i = 2; i < 44; i += 2) {
      blade(trim, pts[i], pts[i].clone().add(V(0, 0, 0.15)), 0.064, 0.054, '#d7b6ff')
    }
  }
  const capBody = mesh(cap, baseGeometry, cyan)
  capBody.scale.set(0.29, 0.39, 0.18)
  capBody.rotation.z = 1.96
  const tailPts = range(24).map((i) =>
    V(i * 0.081, -i * 0.021 + 0.14 * sin(i * 0.22), 0.16 * sin(i * 0.36)),
  )
  staticBand(tail, mat('#ffd575'), tailPts, 0.084, 0.043, 48, 0.015)
  const adenines = batch(tail, 12, baseGeometry)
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
    for (const marks of markings) marks.material.opacity = 1 - smooth(cursor, 51, 54.77)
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
  return -1.96 - (PI - 1.96) * smooth(t, 42, 48) + 1.95 * smooth(t, 48, 53.6)
}
const poreOpening = revealPath()
const hemeOpening = revealPath()
function showPassages() {
  poreOpening.clear()
  hemeOpening.clear()
  if (isolated || !ui.settings.reveal) return
  if (index === 4 && cast.gate.visible) {
    // Hold one sightline along the basket and the channel. The message
    // travels independently through it, including in the steady view.
    const amount = smooth(cursor, 42.5, 44.3) * (1 - smooth(cursor, 52, 53.6))
    poreOpening.follow(activeCamera, cast.gate, V(0, 0, -3.35), V(0, 0, 2.65), 1.42, amount)
  }
  if (index === 9 && cast.iron && cast.exposure > 0) {
    hemeOpening.follow(activeCamera, cast.fold, cast.iron, cast.iron, 1.35, cast.exposure)
  }
}
function pore() {
  let gate = group(root),
    wall = group(gate),
    rna = group(root),
    unit = group(gate)
  gate.rotation.y = 0.53
  gate.rotation.z = -0.13
  nuclearPore(wall, unit, surface)
  const cover = exportCoat(rna)
  poreOpening.softenGroup(gate, 0.97)
  // Outside the sightline these are solid sectors. Keep the nearest
  // surface, also when looking into the basket from the opposite side.
  unit.traverse((o) => {
    if (o.material) o.material.depthWrite = true
  })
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
      13 * smooth(cursor, 50.1, 54.8)
    gate.position.copy(V(0, 0, -distance).applyEuler(gate.rotation))
    gate.scale.setScalar(0.002 + 0.998 * smooth(cursor, 38, 42))
    cover(cast.message, smooth(cursor, 42, 44) * (1 - smooth(cursor, 50, 52.3)))
  }
}
// Both sides of the termination handoff share this strand, including its base spacing.
function messageTrack(parent, wide, stop = false) {
  const n = wide ? 151 : 75
  const rail = band(parent, mat(amber), n - 1, 10)
  const strands = Object.fromEntries(
    Array.from('ACGU', (letter) => [letter, batch(parent, 27, surfaceGeometry(data['base' + letter]))]),
  )
  const transcript = codons.join('')
  const rot = new T.Quaternion(),
    tilt = new T.Euler()
  return function draw(shift, highlight, align = 1) {
    for (const bases of Object.values(strands)) bases.count = 0
    const points = []
    for (let j = 0; j < n; j++) {
      let i = j - 29,
        x = (i - 1) * 0.36 - 0.53 + shift
      let local = (x + 0.15) / 2.16
      local -= 2 * Math.round(local / 2)
      const p = V(x, -0.94 - 0.117 * (1 - local * local), 1.18).lerp(messageAt(x), align)
      points.push(p)
      // Resolve only the annotated sequence near a decoding site. Do
      // not fill the skipped sequence between the excerpt and the stop.
      const letter = stop ? 'UAA'[i - 18] : transcript[i]
      const localDetail = smooth(align, 0.01, 0.97) * (1 - smooth(Math.abs(x), 1.78, 4.06))
      if (!letter || localDetail <= 0) continue
      const active = i >= highlight && i < highlight + 3
      const angle =
        0.16 * sin(x * 1.4) +
        smooth(Math.abs(x), 1.18, 3.31) * (0.89 * sin(x * 1.5) + 0.27 * sin(3 * i))
      rot.setFromEuler(tilt.set(angle, 0.21 * sin(1.54 * i), 0.068 * sin(x * 3.1)))
      const height = active ? 0.353 : 0.301
      const baseScale = (height * localDetail) / ('AG'.includes(letter) ? 9.61 : 8.62)
      strands[letter].put(
        p,
        active ? '#fff6d7' : i % 3 ? '#ee955a' : '#fdba6c',
        0.033 * localDetail,
        baseScale,
        0.032 * localDetail,
        rot,
      )
    }
    rail.trace(
      points,
      points.map(({ x }, i) => 0.087 + 0.012 * cos(1.7 * i + x * 0.43)),
      0.061,
      points.map(({ x }) => V(0, 0.32 * sin(x * 2.9), 1)),
    )
    for (const bases of Object.values(strands)) bases.update()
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
        0.25 * (1 - blend),
        0.246 * (1 - blend),
        0.214 * (1 - blend),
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
    amino.scale.set(0.25, 0.246, 0.214)
    amino.position.set(0, linkLength, 0)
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
    let dock = smooth(cursor, 49, 56)
    rib.position.set(1.8 * (1 - dock), -2.3 * (1 - dock), -2.88 - 15 * (1 - dock))
    rib.scale.setScalar(0.001 + 0.999 * smooth(cursor, 49.5, 52.4))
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
        anticodonY + shift * 0.9 + (start ? 2.55 * (1 - smooth(u, 0.12, 0.47)) : 0),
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
            peptideY + 0.32 * f + 0.2 * sin(PI * join),
            1.52 + 0.18 * sin(f * 1.7) + 0.27 * sin(PI * join),
          ),
        )
      }
      if (join > 0) points.push(V(0.55 - 1.08 * advance, peptideY, 1.52))
      synthesize(points)
      peptide.end = points[0]
    }
    strip('read', start ? 0 : k + (v > 0.2 ? 1 : 0))
  }
}
let skinEnabled = true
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
    let cofactor = heme(chain, data[name][1], scale, cen)
    const skin = globinSkin(chain, name, color, scale, cen)
    const ribbon = mat(color).clone()
    const draw = globinRibbon(chain, ribbon, name, pts, scale)
    if (assemble) {
      draw()
      // Keep the visible shell in the focus buffer even where no
      // opaque ribbon lies behind it.
      skin.material.depthWrite = true
      units.push([chain, center, skin])
    } else {
      hemeOpening.soften(ribbon, 0.98)
      hemeOpening.soften(skin.material, 0.95)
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
        const fold = smooth(u, 0.12, 0.49)
        const path = pts.map((v, i) => {
          let f = i / 145
          let p = loose[i].clone().lerp(extended[i], smooth(cursor, 91, 92.7))
          p.z += 0.32 * sin(f * PI * 6) * sin(PI * fold)
          return p.lerp(v, smooth(u, 0.1 + 0.09 * f, 0.425 + 0.06 * f))
        })
        clearLoops(path, fold)
        draw(path, fold)
        // Reveal the cofactor seated in its own pocket instead of passing it through a helix.
        const reveal = smooth(u, 0.415, 0.49)
        const revealPocket = smooth(u, 0.37, 0.43) * (1 - smooth(u, 0.84, 0.99))
        cast.exposure = revealPocket
        skin.visible = u > 0.49 && skinEnabled
        skin.material.opacity = 0.21 * smooth(u, 0.49, 0.68)
        const fe = V(...data.B[1].find((a) => a[3] === 'Fe').slice(0, 3))
          .sub(cen)
          .multiplyScalar(scale)
        cast.iron = fe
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
      // On the pullback, the same four chain surfaces gradually cover
      // the ribbons before the heme atoms become subpixel highlights.
      const distant = index === 11 ? smooth(sec, 287, 293) : 0
      for (let [m, c, skin] of units) {
        skin.visible = skinEnabled
        skin.material.opacity = mix(0.21 + 0.23 * smooth(u, 0.66, 0.97), 1, distant)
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
  tr.position.set(-0.53, anticodonY, 1.52)
  tr.rotation.y = PI - 0.55
  const track = messageTrack(msg, false, true),
    releaseChain = chainTrace(chain, 12)
  const protein = surface(factor, 'release', '#f2a2d8', 0.0227)
  protein.position.y = -0.24
  protein.rotation.z = 0.47
  label(
    'Release factor',
    lilac,
    factor,
    V(0, 0.55, 0),
    0.82,
    0.32,
    'A protein recognizes the stop signal. It promotes cleavage of the link between the completed peptide and the last tRNA. The free human protein is shown in a staged pose.',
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
      m.position.y = (m === tr ? anticodonY : m === factor ? -0.35 + 1.16 * (1 - t) : 0) - 10 * depart
    }
    let skip = smooth(u, 0, 0.25)
    track(-5.4 * skip, 18)
    const length = 6 + 3 * skip
    chain.position.set(
      -0.53 * (1 - r),
      (peptideY + length * 0.16) * (1 - r),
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
  el.innerHTML = '<b>' + String(i + 1).padStart(2, '0') + '</b>' + b.short
  el.onclick = () => jump(i)
  $('chapters').append(el)
})
scrub.max = timeline.length
$('duration').textContent = clock(timeline.length)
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
      if (key === 'heme') heme(sample, data.B[1], 1, V())
      else if (key === 'A' || key === 'B') {
        let pts = data[key][0].map((p) => V(...p))
        globinRibbon(sample, mat(t.c), key, pts, 1)()
        heme(sample, data[key][1], 1, V())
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

  film.classList.toggle('isolated', isolated)
  film.classList.toggle('detail', !!t)
}
function inspect(t, concept = null) {
  selection = t
  term = concept
  if (t) play(false)
  isolate(t)
  const b = beats[index]
  $('eyebrow').textContent = t ? 'Inspect  /  ' + b.short : b.place
  const shortTitle = {
    '40S subunit': 'Small subunit',
    '60S subunit': 'Large subunit',
    'HBB gene': 'β-globin gene',
  }
  $('heading').textContent = t ? shortTitle[t.name] || t.name : b.title
  delete $('copy').dataset.cue
  if (t) {
    const full =
      concept?.name ||
      {
        'Transfer RNA': 'Transfer ribonucleic acid (tRNA)',
        '40S subunit': '40 Svedbergs (40S)',
        '60S subunit': '60 Svedbergs (60S)',
        DNA: 'Deoxyribonucleic acid (DNA)',
        'mRNA cargo': 'Messenger ribonucleic acid (mRNA)',
      }[t.name]
    $('copy').textContent =
      (full && full !== $('heading').textContent ? full + ' · ' : '') +
      (concept?.description || t.detail)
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
      line.className = terms[id].color
      line.textContent = terms[id].name
      termKey.append(line)
    }
  }
  $('back').hidden = !t
  for (let tag of tags) {
    tag.b.classList.toggle('active', tag === t)
    tag.b.setAttribute('aria-pressed', String(t === tag))
  }
  dirty = true
}
$('back').onclick = () => ui.back()
// Camera coordinates are keyed to the original animation timeline.
// Time in authored movement coordinates. Targets and lens distances are composition coordinates.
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
  [50, 0, 0, 0, 10.7, -0.12, 0, -0.07],
  [52, 0, 0, 0, 12.1, 0, 0, -0.13],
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
    const approach = k * (1 - u)
    cell.scale.setScalar(k)
    cell.position.set(
      -2.12 * approach,
      -(0.16 + 0.31 * (1 - u) ** 2) * approach,
      -1.82 * approach - 24 * (1 - smooth(sec, 286, 293)),
    )
    // Carry the assembled molecule into a clear patch of cytoplasm.
    // The label stays on this same tetramer as the remaining copies resolve.
    const arc = sin(PI * u)
    protein.position.set(2.037 * u + 2.37 * arc, 0.142 * u + (1.67 - 0.53 * u) * arc, 1.07 * u + 2.01 * arc)
    protein.scale.setScalar(0.072 ** u)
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
    cell.position.z -= 8.8 * smooth(t, 5.4, 8.1) + 120 * smooth(t, 7.87, 11.8)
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
const anatomy = bodyMap(stage, overview),
  nest = marrow(stage)
const inBody = () => position.insert && !selection
function opening() {
  const cell = bases[0].root
  const intro = inBody()
  anatomy.g.visible = !!intro
  nest.visible =
    !isolated &&
    ui.settings.anatomy &&
    ui.settings.opacity > 0 &&
    (intro || (index === 0 && cursor < 6) || index === 11)
  if (intro) {
    const t = position.elapsed
    const sec = 25 + 1.85 * t
    const a = { sec, t: 0, point: site, focusKidney: 0, ...approachToMarrow(sec) }
    const view = anatomy.update({ ...a, tour: true, network: 0 }, ui.settings, reduce)
    cell.position.copy(view.nestOrigin)
    cell.scale.setScalar(view.nestSize)
    cell.visible = a.sec > 44
    if (!reduce) {
      const u = smooth(t, 16, 20)
      lens.rotation.set(mix(view.tilt, 0.18, u), mix(view.pan, -0.25, u), -0.065 * u, 'YXZ')
      const distance = mix(view.d, 20.5, u)
      lens.position.set(0, 0, distance).applyQuaternion(lens.quaternion)
      glass.uniforms.focus.value = distance
    }
  }
  if (nest.visible) {
    nest.expose(ui.settings.opacity * 0.04 * (index === 0 && !intro ? 1 - smooth(cursor, 2.8, 5.7) : 1))
    nest.scale.copy(cell.scale)
    nest.position.copy(cell.position)
    nest.position.z -= 16 * smooth(cursor, 2.8, 5.7) * (index === 0 ? 1 : 0)
  }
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
  const base = bases[beats[i].scene].tags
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
  step = beat.scene
  stripIndex = ''
  $('strip').hidden = true
  tags = actors(i)
  for (let t of tags) {
    $('tags').append(t.b)
    $('leaders').append(t.l)
  }
  inspect(null)
  if (!playing) reset()
  Array.from($('chapters').children).forEach((b, j) => b.setAttribute('aria-current', String(i === j)))
  $('rate').innerHTML =
    icon(factIcon(beat.fact)) + '<div>' + beat.fact + '<span>' + beat.detail + '</span></div>'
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
    row.href = refs[source].url
    row.target = '_blank'
    row.rel = 'noopener'
    row.title = refs[source].title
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
    s.place +
    '</small><h2>Sources & limits</h2><p>Film seconds show teaching time. Study timings refer to the systems named below.</p><p><b>Scale.</b> In the body view a millimeter (mm) is one million nanometers (nm). The bar is at the depth of the left femur. It pauses for the enlarged marrow view and then tracks each named subject at its center depth. The reference cell is 15,000 nm across. Insets, adjacent objects and shortened strands may use different scales. Travel, cutaways and background counts are illustrative.</p>' +
    [...new Set([...s.sources.split(' '), ...(term ? [term.ref] : [])])]
      .map((k) => sourceLink(refs[k]))
      .join('') +
    '<details><summary>Models and credits</summary><p>Surfaces derived from smoothed atomic densities. Subunits and strands are independently positioned for visibility. No molecular dynamics or verified docking is implied.</p><p>' +
    ['8XRJ', '6QZP', '1EHZ', '2HHB', '7TBJ', '1DT9', '2CV5']
      .map((k) => '<a href="' + refs[k].url + '" target="_blank" rel="noopener">' + k + '</a>')
      .join(' · ') +
    ' via the Protein Data Bank · <a href="https://www.rcsb.org/pages/usage-policy" target="_blank" rel="noopener">Worldwide Protein Data Bank public domain dedication</a>. Three.js release 180. License included in this file.</p></details><p>Space plays or pauses. M switches camera flight on or off. C cycles guided, captioned and clean views. G opens the glossary. D opens layers. L toggles labels. F toggles full screen. Home rewinds. Escape returns to the guided view.</p>'
  $('notes').append(creditNotice())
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
  seekFilm(timeline.at(t))
}
function seekFilm(seconds) {
  position = timeline.sample(seconds)
  const t = position.stage
  sec = clamp(t, 0, filmLength)
  let i = beats.findLastIndex((b) => b.start <= sec),
    b = beats[i],
    end = beats[i + 1] || { start: filmLength, motion: 115 }
  cursor = mix(b.motion, end.motion, (sec - b.start) / (end.start - b.start))
  wide = smooth(sec, 195, 202) * (1 - smooth(sec, 212, 220))
  if (reduce) wide = i === 7 ? 1 : 0
  if (i !== index) chapter(i)
  if (sec === filmLength) play(false)
  dirty = true
}
function play(on) {
  dirty = true
  if (on) {
    ui.close(false)
    ui.resume()
    if (sec >= filmLength) seekFilm(0)
    inspect(null)
    settle = { yaw, pitch, zoom, at: performance.now() }
  }
  playing = on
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
  renderer.setPixelRatio(Math.min(2, Math.max(devicePixelRatio, Math.min(1.4, 1920 / W))))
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
  ['β-globin', 'β-globin', 'Heme', 'Heme'],
  ['β chain', 'α chain', 'β chain'],
  ['Hemoglobin', 'Hemoglobin', 'Hemoglobin'],
]
function render() {
  const b = beats[index],
    elapsed = sec - b.start,
    left = (beats[index + 1]?.start || filmLength) - sec
  const cue = b.cues.findLast((c) => c.at <= elapsed) || b.cues[0]
  if (!selection && !inBody() && $('copy').dataset.cue !== index + '/' + cue.at) {
    $('copy').innerHTML = ui.marked(cue.text)
    $('copy').dataset.cue = index + '/' + cue.at
  }
  setCamera()
  skinEnabled = ui.settings.surface
  compose()
  const settings = ui.settings
  const output = surround({
    t: cursor,
    sec,
    wide,
    opacity: settings.opacity / 100,
    activity: settings.activity,
    visible: !isolated && !inBody(),
    anatomy: settings.anatomy,
    quiet: reduce,
    showCell: index === 11 || (index === 0 && cursor < 7),
  })
  if (index === 11) {
    const body = bases[0].root
    output.position.copy(body.position)
    output.scale.copy(body.scale)
    output.quaternion.copy(cast.body.quaternion)
  }
  opening()
  showPassages()
  photograph()
  measure({
    intro: inBody() ? { pin: anatomy.pin, scaled: position.elapsed < 11 } : null,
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
  $('copy').style.opacity = playing && !reduce && cue.at ? smooth(elapsed - cue.at, 0, 0.38) : 1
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
          Heme: cursor < 96.85,
          'α chain': cursor < 106,
          'Release factor': cursor < 84,
          Ribosomes: playing && sec < 10,
          'Nuclear pore': playing && index === 0 && sec < 6,
          Cytoplasm: playing && index === 0 && sec < 12,
        }[t.name]
      t.b.style.visibility = t.l.style.visibility = active ? 'visible' : 'hidden'
      let a = typeof t.pos === 'function' ? t.pos() : t.pos
      let v = t.obj.localToWorld(a.clone()).project(activeCamera),
        [x, y] = screenPoint(v, W, H)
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
      placeLabel(t.b, t.l, x, y, bx, by, W, H, rect)
      let strength = selection && selection !== t ? 0.3 : 1
      if (playing && !selection) {
        const focus = cueTargets[index][b.cues.indexOf(cue)]
        if (t.name !== focus) strength = 0
      }
      t.b.style.pointerEvents = strength < 0.05 ? 'none' : 'auto'
      if (!strength) t.b.style.visibility = 'hidden'
      if (playing) strength *= smooth(Math.min(x, W - x, y, H - y), 0, 38)
      if (Number($('tags').style.opacity) < 0.05 || strength < 0.05) t.b.style.visibility = 'hidden'
      t.l.style.opacity = t.b.style.opacity = strength
    }
  if (inBody()) {
    const t = position.elapsed
    film.classList.add('approach')
    $('eyebrow').textContent = 'Human body   /   Red marrow'
    $('heading').textContent =
      t < 6 ? 'Find the thighbone' : t < 13 ? 'Inside the bone' : 'A developing red cell'
    const line =
      t < 6
        ? 'The highlighted <b>femur</b> is one place where blood cells develop.'
        : t < 13
          ? 'Look through the lattice of bone. <r>Red marrow</r> fills the spaces.'
          : 'This young cell still has a <v>nucleus</v>. Its genes guide protein production.'
    if ($('copy').dataset.line !== line) {
      $('copy').innerHTML = ui.marked(line)
      $('copy').dataset.line = line
    }
    delete $('copy').dataset.cue
    $('place').textContent = t < 6 ? 'Thighbone' : t < 13 ? 'Red marrow' : 'Enlarged cell'
    $('map').classList.remove('overview')
    $('map').classList.toggle('bone', t >= 6 && t < 13)
    $('map').classList.toggle('body', t < 6)
  } else if (film.classList.contains('approach')) {
    delete $('copy').dataset.line
    film.classList.remove('approach')
    $('map').classList.remove('body', 'bone')
    if (!selection) {
      $('eyebrow').textContent = b.place
      $('heading').textContent = b.title
    }
  }
  updateTip(
    !inBody() &&
      $('tags').style.visibility !== 'hidden' &&
      tags.some((tag) => tag.b.style.visibility === 'visible'),
    isolated,
  )
  scrub.value = position.elapsed
  $('time').textContent = clock(position.elapsed)
  scrub.setAttribute('aria-valuetext', b.short + ' ' + clock(position.elapsed))
  $('prev').disabled = index === 0
  $('next').disabled = index === beats.length - 1
  dirty = false
}
let settle
function tick(now) {
  if (playing && settle) {
    ;({ yaw, pitch, zoom, settle } = guidedView(settle, now, 750, reduce))
  }
  if (playing) seekFilm(advance(position.elapsed, now - last, parseFloat($('speed').value)))
  last = now
  if (dirty) render()
  requestAnimationFrame(tick)
}
function flightToggle() {
  ui.cancel()
  reduce = !reduce
  inspect(null)
  reset()
  seekFilm(position.elapsed)
  $('flight').setAttribute('aria-pressed', String(!reduce))
}
function cinema(n) {
  ui.close()
  ui.resume()
  mode = n
  inspect(null)
  cinemaMode(n)
  resize()
}
const surround = surroundings({ stage, surface, smooth, amber, coral })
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
  bases[9].root,
  V(),
  0.82,
  0.63,
  'This is the hemoglobin molecule that just assembled. The smaller copies are a sample. The mature cell count refers to a later stage.',
)
const finalTags = [
  ...tags,
  ...bases[0].tags.filter((t) => t.name === 'Nucleus' || t.name === 'HBB gene'),
]
tags = [...manyTags, ...tags]
const ui = exploration({
  route: {
    termTarget(key) {
      return timeline.target(key)
    },
    restart() {
      inspect(null)
      reset()
      seekFilm(0)
    },
    get current() {
      return position.insert
        ? {
            place: 'Upper femur',
            short: 'Red marrow',
            vocab: 'marrow nucleus gene',
            mechanism: [
              'Developing red cell',
              'A blood-forming site in bone',
              'A closer look inside the nucleus',
            ],
          }
        : null
    },
    get closeUp() {
      return position.insert
        ? position.inspection.closer
        : [
            'nucleus',
            'template',
            'polymerase',
            'intron',
            'pore',
            'small',
            'trna',
            'polysome',
            'factor',
            'heme',
            'alpha',
            'hemoglobin',
          ][index]
    },
    get canReveal() {
      return index === 4 || index === 9
    },
    get surface() {
      return [9, 10, 11].includes(index)
    },
    heading:
      '<small>Developing red cell</small><h2>Follow the route</h2><p>Choose a compartment. The marker shows an example location.</p>',
    places: [
      'Whole cell',
      'Nucleus',
      'Nucleus',
      'Nucleus',
      'Pore',
      'Cytoplasm',
      'Cytoplasm',
      'Cytoplasm',
      'Cytoplasm',
      'Cytoplasm',
      'Cytoplasm',
      'Whole cell',
    ],
    details(panel, i) {
      const key = { 2: 'pol', 3: 'pol', 4: 'export', 6: 'humanSpeed', 7: 'poly' }[i]
      if (!key) return
      const d = document.createElement('details')
      d.innerHTML = '<summary>What was measured?</summary><p>' + refs[key].note + '</p>'
      panel.append(d)
    },
  },
  beats,
  terms,
  mechanism,
  $,
  film,
  icon,
  button,
  get: () => ({ index, sec: position.elapsed, actors, mode }),
  openTerm: ({ chapter: dest, time }, t, key) => {
    if (time !== undefined) {
      inspect(null)
      reset()
      seekFilm(time)
      term = t
      $('back').hidden = false
      return
    }
    const proposed = actors(dest).find((a) => t.labels.includes(a.name))
    const needFrame =
      position.insert ||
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
  play,
  capture: () => ({ sec: position.elapsed, selection, term, zoom, yaw, pitch, reduce }),
  restore(saved) {
    seekFilm(saved.sec)
    inspect(saved.selection, saved.term)
    $('back').hidden = !(selection || term)
    ;({ zoom, yaw, pitch, reduce } = saved)
    settle = null
    $('flight').setAttribute('aria-pressed', String(!reduce))
  },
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
player({
  refresh: () => (dirty = true),
  button,
  resize,
  reset,
  play,
  cinema,
  flight: flightToggle,
  sources: showSources,
  zoom: changeZoom,
  state: () => ({ yaw, pitch, playing, mode }),
  step: (d) => jump(index + d),
  exit: () => {
    if (selection || term) ui.back()
    else cinema(0)
  },
  scrub: (t) => {
    ui.close()
    ui.cancel()
    play(false)
    inspect(null)
    seekFilm(t)
  },
  orbit: (y, p) => {
    yaw = y
    pitch = p
    dirty = true
  },
})
$('flight').setAttribute('aria-pressed', String(!reduce))
resize()
const linked = connect({
  id: 'dna',
  duration: timeline.length,
  ui,
  seek: seekFilm,
  play,
  state: () => ({ sec: position.elapsed, zoom, yaw, pitch, reduce }),
  restore: (s) => {
    zoom = s.zoom
    yaw = s.yaw
    pitch = s.pitch
    reduce = s.reduce
    $('flight').setAttribute('aria-pressed', String(!reduce))
  },
})
play(!linked && !reduce && !document.hidden)
requestAnimationFrame(tick)
