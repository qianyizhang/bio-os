import { T, seed, group } from '../../../journeys/source/metabolism/art.js'
import { suspension } from '../film/atmosphere.js'

// Lighting for the independent cuts. Nothing behind the subject is a
// selectable actor. Keep comparison plates free of moving texture.
const palettes = {
  canopy: ['#061e22', '#326555', '#dca558'],
  pond: ['#031b29', '#14605e', '#a8dc81'],
  nucleus: ['#0d1028', '#39305b', '#beb0ef'],
  cell: ['#160e24', '#582838', '#f79f61'],
  water: ['#041323', '#0b4a60', '#6edbc4'],
  protein: ['#080f24', '#18345c', '#73cce9'],
  plate: ['#041321', '#14344c', '#72b6c4'],
}
const sets = {
  canopy: ['limits', 'worlds', 'seeds'],
  pond: ['individual', 'inversion', 'labor', 'juvenile', 'unit', 'carbon', 'light', 'excite'],
  nucleus: ['division', 'daughters', 'contact', 'sites'],
  cell: ['building', 'egg', 'release', 'sides', 'partition', 'respire'],
  water: ['producers', 'split', 'sinks', 'tube', 'extract', 'remove', 'restore'],
  protein: ['letters', 'rings', 'leak', 'return', 'food'],
}
const textures = new Map()

// A soft, out-of-focus field of light. Generate once per palette, in
// linear-filtered texture space, so a seek or steady camera never flickers.
function backdrop(kind) {
  if (textures.has(kind)) return textures.get(kind)
  const canvas = document.createElement('canvas')
  const w = (canvas.width = 1024),
    h = (canvas.height = 640)
  const c = canvas.getContext('2d')
  const [shade, mid, key] = palettes[kind]
  const rng = seed(514)
  c.fillStyle = shade
  c.fillRect(0, 0, w, h)
  const glow = (x, y, r, color, opacity, core = 0) => {
    const gradient = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * h)
    gradient.addColorStop(0, color)
    if (core) gradient.addColorStop(core, color + 'c0')
    gradient.addColorStop(1, color + '00')
    c.globalAlpha = opacity
    c.fillStyle = gradient
    c.fillRect(0, 0, w, h)
  }
  glow(0.5, 0.47, 0.62, mid, 0.86)
  if (kind !== 'plate') {
    const forest = kind === 'canopy'
    glow(0.33, 0.18, 0.49, key, forest ? 0.56 : 0.19)
    glow(0.69, 0.52, 0.36, mid, 0.54)
    if (forest) {
      // Distant trunks leave broken pools of light behind the feeding pair.
      c.filter = 'blur(19px)'
      for (let j = 0; j < 19; j++) {
        c.fillStyle = j % 3 ? '#081e20' : '#587245'
        c.globalAlpha = 0.18 + 0.43 * rng()
        c.save()
        c.translate(w * rng(), 0)
        c.rotate(0.23 * rng() - 0.13)
        c.fillRect(-20, -10, 21 + rng() * 63, h * 1.2)
        c.restore()
      }
      c.filter = 'none'
    }
    for (let i = 0; i < (forest ? 138 : 55); i++) {
      const x = 0.08 + 0.84 * rng(),
        y = 0.1 + 0.79 * rng()
      const bright = (1 - y) ** 2
      const strength = forest ? 0.52 : 0.13
      glow(
        x,
        y,
        0.013 + 0.095 * rng() ** 2,
        i % 3 ? key : shade,
        (0.09 + bright) * strength * rng(),
        i % 4 ? 0.36 : 0.7,
      )
    }
  }
  const texture = new T.CanvasTexture(canvas)
  texture.colorSpace = T.SRGBColorSpace
  textures.set(kind, texture)
  return texture
}

function environment(root, kind) {
  const plate = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: { image: { value: backdrop(kind) } },
      depthTest: false,
      depthWrite: false,
      vertexShader: `
      varying vec2 coord;
      void main() {
        // Follow the actual off-axis lens. Parallax is deliberately small.
        vec2 center = position.xy + projectionMatrix[2].xy;
        float aspect = projectionMatrix[1].y/projectionMatrix[0].x;
        coord = .5 + center*vec2(.22*min(aspect,2.1),.35)
                    + vec2(viewMatrix[0].z,viewMatrix[1].z)*.045;
        gl_Position=vec4(position.xy,1.,1.);
      }`,
      fragmentShader: `
      varying vec2 coord;
      uniform sampler2D image;
      void main() {
        vec2 p=(coord-.5)*vec2(1.5,1.);
        vec3 radiance=texture2D(image,coord).rgb;
        radiance*=1.-.82*smoothstep(.20,.59,length(p));
        gl_FragColor=vec4(radiance,1.);
        #include <colorspace_fragment>
      }`,
    }),
  )
  plate.renderOrder = -99
  plate.frustumCulled = false
  plate.layers.enable(1)
  root.add(plate)
  return plate
}

// Give shaded surfaces more depth and retain the model's own colors,
// emissive events, section masks and moving vertex shader.
function relief({ material: m }) {
  if (!m?.isMeshPhongMaterial) return
  const prepare = m.onBeforeCompile,
    key = m.customProgramCacheKey()
  // A KaiC cutaway copies the hook and extends its cache key. A check
  // on material identity would light the copy twice on a return visit.
  if (key.includes('-relief')) return
  m.customProgramCacheKey = () => key + '-relief'
  m.onBeforeCompile = function (shader, renderer) {
    prepare.call(this, shader, renderer)
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      vec3 eye=normalize(vViewPosition);
      float sweep=dot(normal,normalize(vec3(-.54,.78,.28)));
      float reliefRim=pow(1.-abs(clamp(dot(eye,normal),-1.,1.)),2.);
      float bounce=smoothstep(-.3,.94,dot(normal,normalize(vec3(.86,.42,-.38))));
      outgoingLight *= .58+.62*smoothstep(-.8,.65,sweep);
      outgoingLight += reliefRim*bounce*(.16*vec3(.50,.84,1.)+.56*diffuseColor.rgb);
      outgoingLight += reliefRim*max(0.,sweep)*vec3(.16,.1,.047);
      #include <opaque_fragment>
    `,
    )
  }
}

export function illuminate(builders) {
  return Object.fromEntries(
    Object.entries(builders).map(([id, build]) => {
      const name = id.split('_').at(-1)
      const kind = Object.keys(sets).find((k) => sets[k].includes(name)) ?? 'plate'
      return [
        id,
        (root) => {
          const run = build(root)
          const bg = environment(root, kind)
          const drifting =
            kind !== 'plate' &&
            ![
              'limits',
              'worlds',
              'sinks',
              'split',
              'extract',
              'remove',
              'restore',
              'tube',
              'carbon',
            ].includes(name)
          const volume = group(root)
          const haze = drifting ? suspension(volume, 360, [2.4, 1.4, 1.7], 738) : null
          root.traverse(relief)
          return (t, state) => {
            const frame = run(t, state)
            bg.visible = state.settings.activity
            if (haze) {
              volume.position.copy(frame.target)
              volume.scale.setScalar(frame.span)
              haze(state.reduce ? 0 : t, state.settings.activity ? 0.53 : 0)
            }
            frame.dust = false
            return frame
          }
        },
      ]
    }),
  )
}
