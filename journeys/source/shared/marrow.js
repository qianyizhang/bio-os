import {
  T,
  V,
  group,
  grid,
  stain,
  tissue,
  mesh,
  merge,
  seed,
  ease,
  sin,
  cos,
  tau,
} from '../metabolism/art.js'
import { packedCell } from '../metabolism/packing.js'

// The same enlarged neighborhood sits under the trabecular fork in all
// three films. A few islands rise from a folded bed, leaving a sightline
// to the precursor. The visible neighbors are illustrative.
export function marrow(parent) {
  const g = group(parent),
    random = seed(704)
  const umber = new T.Color('#38172e')
  const ochre = new T.Color('#ad4852')
  const floor = (x, y) =>
    -5.5 +
    0.63 * sin(0.74 * x + 0.23 * y) +
    0.37 * cos(1.43 * y - x * 0.56) +
    0.21 * cos(2.1 * x + 0.69 * y)
  const wall = grid(136, 96, (u, v) => {
    const x = 46 * (u - 0.5),
      y = 34 * (v - 0.5)
    return [x, y, floor(x, y) - 0.018 * (x * x + y * y)]
  })
  stain(wall, (u, v) => {
    const x = 46 * (u - 0.5),
      y = 34 * (v - 0.5)
    return umber
      .clone()
      .lerp(ochre, 0.14 + 0.065 * cos(x - 0.24 * y) + 0.055 * sin(1.8 * y + 0.6 * sin(x)))
  })
  function silk(grain) {
    return tissue('#ffffff', {
      vertexColors: true,
      texture: grain,
      soft: true,
      shine: 28,
      specular: 0x23131f,
      rim: 0.19,
    })
  }
  mesh(g, wall, silk(0.97))
  const sites = []
  for (const [x, y, z, r, n] of [
    [-6.3, 3.48, -2.06, 3.9, 10],
    [4.85, 5.51, -3.8, 4.43, 8],
    [7.54, -2.5, -2.32, 4.2, 10],
    [-6.22, -4.7, -3.05, 3.33, 6],
    [1.45, -6.88, -4.49, 4, 6],
    [-11.8, -0.58, -3.11, 4, 8],
    [12.6, 3.79, -4, 4.27, 9],
    [-1.55, 8.91, -5.22, 5.2, 11],
  ]) {
    let placed = 0
    for (let i = 0; i < 145 && placed < n; i++) {
      const a = random() * tau,
        s = r * Math.sqrt(random())
      const p = V(x + s * cos(a), y + s * sin(a), z + 0.73 * cos(1.1 * s) + 0.76 * random())
      const size = 0.797 + 0.87 * random()
      if (
        Math.hypot(p.x, p.y) < size + 3.33 ||
        sites.some((b) => b.p.distanceToSquared(p) < (0.936 * (size + b.r)) ** 2)
      )
        continue
      placed++
      sites.push({ p, r: size })
    }
  }
  const neighbors = []
  for (const cell of sites) {
    const { p, r } = cell,
      phase = random() * tau
    const tone = new T.Color('#9c435c').lerp(new T.Color('#e27a68'), random() ** 1.37)
    if (random() < 0.32) tone.lerp(new T.Color('#68416a'), 0.72)
    const deep = new T.Color('#462949').lerp(tone, 0.111)
    const dim = (0.37 + 0.42 * ease(p.z, -5.5, -1.4)) * (1 - 0.53 * ease(p.length(), 6, 14.1))
    const geo = packedCell(cell, sites, tone, { detail: 6, fullness: 1.29 })
    const { position, color } = geo.attributes
    // A diffuse internal shadow replaces the opaque dot on the outside.
    const pigment = new T.Color()
    for (let i = 0; i < position.count; i++) {
      const x = position.getX(i) / r,
        y = position.getY(i) / r,
        z = position.getZ(i) / r
      const arc = Math.hypot(x - 0.37 * cos(phase), y - 0.35 * sin(phase) + 0.148 * sin(3 * x + phase))
      const shade = (1 - ease(arc, 0.18, 0.94)) * 0.44 * ease(z, 0.03, 0.9)
      pigment
        .fromBufferAttribute(color, i)
        .lerp(deep, shade)
        .multiplyScalar(dim * (0.83 + 0.17 * ease(z, -1, 0.5)))
      color.setXYZ(i, pigment.r, pigment.g, pigment.b)
    }
    neighbors.push(geo.translate(p.x, p.y, p.z))
  }
  merge(g, silk(2.14), neighbors)
  // Curled folds behind the near bank keep the neighbors in a tissue
  // plane when looking through the opening or orbiting the section.
  const webs = []
  for (const sign of [-1, 1])
    for (let j = 0; j < 2; j++) {
      const strip = grid(28, 105, (u, v) => {
        const x = (v - 0.5) * 35,
          a = tau * u
        const y =
          sign * (4.09 + j * 2.37) +
          1.12 * sin(0.45 * x + j * 0.45 + sign) +
          0.51 * cos(1.09 * x - 2 * j)
        const w = (0.26 + 0.141 * sin(0.77 * x + sign * 1.7)) * (1 - ease(Math.abs(x), 5.3, 14))
        return [x, y + w * cos(a), -3.56 + 0.38 * j + 0.79 * sin(0.56 * x + j) + sin(a) * w * 0.66]
      })
      webs.push(
        stain(strip, (u, v) =>
          new T.Color(j % 2 ? '#933a4d' : '#b55c5f').multiplyScalar(
            0.61 + 0.12 * sin(32 * v + u * tau),
          ),
        ),
      )
    }
  merge(g, silk(2.78), webs)
  // Render the neighboring tissue to its own depth buffer. Its soft
  // contours keep their parallax and never paint over the front struts.
  for (const child of g.children) child.layers.set(2)
  const field = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    generateMipmaps: true,
    minFilter: T.LinearMipmapLinearFilter,
    colorSpace: T.SRGBColorSpace,
  })
  const strength = { value: 0 }
  const layer = mesh(
    g,
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: {
        tissueImage: { value: field.texture },
        rangeMap: { value: field.depthTexture },
        strength,
      },
      vertexShader: `varying vec2 st; varying vec3 pocket;
    void main(){
      vec4 c=projectionMatrix*modelViewMatrix[3];
      pocket=vec3(.5+c.xy*.5/c.w,.5*projectionMatrix[1][1]*length(modelViewMatrix[0].xyz)/c.w);
      st=uv; gl_Position=vec4(position.xy,1.,1.);
    }`,
      fragmentShader: `varying vec2 st;
    varying vec3 pocket;
    uniform sampler2D tissueImage, rangeMap;
    uniform float strength;
    void main(){
      float depth=texture2D(rangeMap,st).r;
      float d=length(st-.5);
      float r=(.0029+.0052*d)*float(textureSize(tissueImage,0).y);
      float lod=log2(1.+r);
      vec2 span=r/vec2(textureSize(tissueImage,0));
      vec4 bg=.25*(textureLod(tissueImage,st+span,lod)+textureLod(tissueImage,st-span,lod)
         +textureLod(tissueImage,st+vec2(span.x,-span.y),lod)+textureLod(tissueImage,st-vec2(span.x,-span.y),lod));
      vec2 sz=vec2(textureSize(tissueImage,0));
      float offset=length((st-pocket.xy)*sz)/(sz.y*max(.001,pocket.z));
      float near=smoothstep(.034,.087,pocket.z);
      bg.a*=mix((1.-smoothstep(4.,9.3,offset))*.69,1.,near);
      if(bg.a*strength<.004)discard;
      gl_FragDepth=depth;
      gl_FragColor=vec4(bg.rgb*(.76-.48*d),bg.a*strength);
      #include <colorspace_fragment>
    }`,
      transparent: true,
      depthWrite: false,
    }),
  )
  layer.frustumCulled = false
  layer.renderOrder = -12
  g.expose = (level) => {
    strength.value = Math.min(0.96, Math.max(0, level))
  }
  const size = new T.Vector2()
  g.focus = (renderer, scene, camera) => {
    if (!g.visible || strength.value < 0.004) return
    renderer.getDrawingBufferSize(size)
    field.setSize(Math.ceil(size.x / 2), Math.ceil(size.y / 2))
    const mask = camera.layers.mask
    for (const light of scene.children) if (light.isLight) light.layers.enable(2)
    camera.layers.set(2)
    renderer.setRenderTarget(field)
    if (!renderer.autoClear) renderer.clear()
    renderer.render(scene, camera)
    renderer.setRenderTarget(null)
    camera.layers.mask = mask
  }
  return g
}
