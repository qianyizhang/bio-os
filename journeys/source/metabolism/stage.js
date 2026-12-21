import { T, V, group, clamp, ease, seed, world, v3 } from './art.js'
import { screenPoint } from '../shared/camera/orbit.ts'

// One perspective lens across the series. A field sets its own unit, landmarks
// and path. A short optical dissolve connects different scales or specimens.
export function stage(canvas, builders, prepare = []) {
  const gpu = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  })
  const camera = new T.PerspectiveCamera(34, 1, 0.01, 300)
  const scene = new T.Scene()
  const key = new T.DirectionalLight(0xffefd8, 2.15)
  key.position.set(-4, 7, 4)
  const fill = new T.DirectionalLight(0x82cdfd, 1.4)
  fill.position.set(3, 1, -3)
  const under = new T.DirectionalLight(0xffad9b, 0.65)
  under.position.set(-2, -4, -1)
  scene.add(key, fill, under, new T.HemisphereLight(0xc5ddff, 0x8d4760, 1.28))
  const sky = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms: { tint: { value: new T.Color() }, aspect: { value: 1 } },
      vertexShader: `varying vec2 st;
    void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader: `varying vec2 st;
    uniform vec3 tint;
    uniform float aspect;
    void main(){
      vec2 q=(st-vec2(.61,.54))*vec2(aspect*.76,1.);
      float halo=exp(-dot(q,q)*4.4);
      vec3 col=mix(vec3(.001,.003,.008),tint,halo);
      gl_FragColor=vec4(col,1.);
      #include <colorspace_fragment>
    }`,
    }),
  )
  sky.frustumCulled = false
  sky.renderOrder = -100
  scene.add(sky)
  const rand = seed(847),
    positions = []
  for (let i = 0; i < 1400; i++)
    positions.push((rand() - 0.5) * 2.8, (rand() - 0.5) * 1.9, rand() - 0.5)
  const dustGeo = new T.BufferGeometry()
  dustGeo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  const dust = new T.Points(
    dustGeo,
    new T.PointsMaterial({
      size: 0.009,
      transparent: true,
      opacity: 0.24,
      color: 0xa3e0ff,
      depthWrite: false,
      fog: false,
    }),
  )
  scene.add(dust)
  scene.fog = new T.Fog(0x081522, 1, 4)
  const sets = new Map()
  function field(id) {
    if (!sets.has(id)) {
      const root = group(scene)
      root.visible = false
      sets.set(id, { root, animate: builders[id](root) })
    }
    return sets.get(id)
  }
  // Only the costliest tissue meshes need to be assembled before the
  // first frame. They use the usual cache and stay hidden until their shot.
  for (const id of prepare) field(id)
  let width = 1,
    height = 1
  const targets = [0, 1].map(() => new T.WebGLRenderTarget(1, 1, { samples: 2 }))
  const blend = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: {
        a: { value: targets[0].texture },
        b: { value: targets[1].texture },
        alpha: { value: 0 },
      },
      vertexShader: 'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 st; uniform sampler2D a,b; uniform float alpha;
    void main(){
      gl_FragColor=mix(texture2D(a,st),texture2D(b,st),alpha);
      #include <colorspace_fragment>
    }`,
      depthWrite: false,
      depthTest: false,
    }),
  )
  blend.frustumCulled = false
  // Photograph just the surrounding tissue first. Defocus its color while
  // retaining depth for the subject, even when orbiting behind a fold.
  for (const child of scene.children) if (child.isLight || child === sky) child.layers.enable(1)
  const focusTarget = new T.WebGLRenderTarget(1, 1, {
    samples: 2,
    depthTexture: new T.DepthTexture(1, 1),
    minFilter: T.LinearMipmapLinearFilter,
    colorSpace: T.SRGBColorSpace,
    generateMipmaps: true,
  })
  const lens = new T.Mesh(
    blend.geometry,
    new T.ShaderMaterial({
      uniforms: {
        image: { value: focusTarget.texture },
        depth: { value: focusTarget.depthTexture },
        planes: { value: new T.Vector2() },
        blur: { value: 0 },
      },
      vertexShader: blend.material.vertexShader,
      fragmentShader: `varying vec2 st;
      uniform sampler2D image,depth;
      uniform float blur;
      uniform vec2 planes;
      void main(){
        float z=textureLod(depth,st,0.).x;
        float distance=planes.x*planes.y/mix(planes.y,planes.x,z);
        float radius=blur*max(smoothstep(1.,1.46,distance),1.-smoothstep(.66,.949,distance));
        float lod=log2(1.+radius*.45);
        vec2 px=.36*radius/vec2(textureSize(image,0));
        gl_FragColor=.25*(textureLod(image,st+px,lod)+textureLod(image,st-px,lod)
          +textureLod(image,st+vec2(px.x,-px.y),lod)+textureLod(image,st-vec2(px.x,-px.y),lod));
        gl_FragDepth=z;
        #include <colorspace_fragment>
      }`,
      depthFunc: T.AlwaysDepth,
    }),
  )
  lens.frustumCulled = false
  lens.renderOrder = -90
  scene.add(lens)
  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const dpr = Math.min(2, devicePixelRatio, Math.sqrt(3100000 / (width * height)))
    gpu.setPixelRatio(dpr)
    gpu.setSize(width, height, false)
    camera.aspect = width / height
    sky.material.uniforms.aspect.value = camera.aspect
    const size = gpu.getDrawingBufferSize(new T.Vector2())
    for (const rt of targets) rt.setSize(size.x, size.y)
  }
  let fixed = null
  function draw(ch, sec, state, buffer) {
    key.visible = fill.visible = under.visible = !state.unlit
    const { root, animate } = field(ch.scene)
    root.visible = true
    const t = clamp(sec - ch.start, 0, ch.seconds)
    const local = t - (ch.takeAt || 0) + (ch.offset || 0)
    const options = { ...state, chapter: ch, u: t / ch.seconds, clock: sec }
    const cue = ch.cues.findLast((c) => t >= c.at)
    if (
      state.reduce &&
      (!fixed ||
        fixed.cue !== cue ||
        fixed.experiment !== state.experiment ||
        fixed.variant !== state.variant)
    ) {
      const pose = animate((cue.at + cue.end) / 2 - (ch.takeAt || 0) + (ch.offset || 0), {
        ...options,
        u: (cue.at + cue.end) / 2 / ch.seconds,
        clock: ch.start + (cue.at + cue.end) / 2,
      })
      fixed = {
        cue,
        experiment: state.experiment,
        variant: state.variant,
        view: { ...pose, target: pose.target.clone() },
      }
    }
    const frame = animate(local, options)
    const pose = state.reduce ? fixed.view : frame
    const compact = width <= 720
    const wide = state.mode === 2
    const focus = frame.marks[state.term]
    const center = pose.target.clone()
    if (focus) center.lerp(focus.isObject3D ? world(focus) : v3(focus), 0.84)
    const span =
      ((pose.span * (state.reduce ? 1.09 : 1)) / state.zoom) *
      (focus ? 0.72 : 1) *
      (state.fit
        ? Math.max(1, state.fit / camera.aspect)
        : compact
        ? Math.max(1.04, 1.01 / camera.aspect)
        : wide
          ? 1.06
          : Math.max(0.96, 1.44 / camera.aspect))
    const pitch = clamp(pose.pitch + state.pitch, -1.55, 1.55)
    const distance = (span * 0.5) / Math.tan((camera.fov * Math.PI) / 360)
    const rotation = new T.Quaternion().setFromEuler(
      new T.Euler(-pitch, pose.yaw + state.yaw, pose.roll || 0, 'YXZ'),
    )
    camera.position.copy(center).add(V(0, 0, distance).applyQuaternion(rotation))
    camera.quaternion.copy(rotation)
    camera.near = distance * 0.009
    camera.far = distance * 9
    const x = compact || wide ? 0.5 : width <= 890 ? 0.666 : 0.632
    const y = compact || wide ? 0.5 : state.mode ? 0.49 : 0.447
    camera.setViewOffset(width, height, (0.5 - x) * width, (0.5 - y) * height, width, height)
    const tint = sky.material.uniforms.tint.value
    tint.set(frame.tint || '#183849')
    scene.fog.color.copy(tint).multiplyScalar(0.44)
    scene.fog.near = distance * 1.06
    scene.fog.far = distance * (frame.depth || 1.86)
    dust.visible = state.settings.activity && frame.dust !== false
    dust.scale.setScalar(span)
    dust.position.copy(center).add(V(0, 0, -span * 0.25).applyQuaternion(rotation))
    dust.quaternion.copy(rotation)
    dust.rotateZ(sec * 0.004)
    dust.material.size = span * 0.00245
    frame.beforeDraw?.(camera)
    lens.visible = Boolean(frame.backdrop?.visible)
    if (lens.visible) {
      if (!frame.backdrop.layers.isEnabled(1)) frame.backdrop.traverse((o) => o.layers.set(1))
      focusTarget.setSize(targets[0].width, targets[0].height)
      lens.material.uniforms.planes.value.set(camera.near / distance, camera.far / distance)
      lens.material.uniforms.blur.value = 0.014 * focusTarget.height
      camera.layers.set(1)
      gpu.setRenderTarget(focusTarget)
      gpu.render(scene, camera)
      camera.layers.set(0)
    }
    gpu.setRenderTarget(buffer)
    gpu.render(scene, camera)
    root.visible = false
    const anchors = {}
    for (const [id, p] of Object.entries(frame.marks)) {
      if (!p) continue
      const v = (p.isObject3D ? world(p) : v3(p)).clone().project(camera)
      if (Math.abs(v.x) < 0.995 && Math.abs(v.y) < 0.995 && Math.abs(v.z) < 1)
        anchors[id] = screenPoint(v, width, height)
    }
    const pxPerNm = frame.angstrom ? (height * frame.angstrom * 10) / span : null
    return {
      anchors,
      width,
      height,
      pxPerNm,
      site: frame.site,
      pin: frame.pin,
      strip: frame.strip,
      focus: frame.focus,
      labelRow: frame.labelRow,
    }
  }
  return {
    resize,
    render(ch, sec, state, next) {
      const cut = ch.takes?.findLast((t) => t.at <= sec - ch.start)
      const upcoming = ch.takes?.find((t) => t.at > sec - ch.start)
      if (cut) ch = { ...ch, ...cut, takeAt: cut.at }
      const stop = upcoming ? ch.start + upcoming.at : ch.end
      if (upcoming) next = { ...ch, ...upcoming, takeAt: upcoming.at }
      const length = ch.dissolve
      const alpha =
        next && length > 0 && !state.reduce && !state.term && !state.experiment
          ? ease(sec, stop - length, stop)
          : 0
      if (!alpha) return draw(ch, sec, state, null)
      const a = draw(ch, sec, state, targets[0])
      const b = draw(next, stop, state, targets[1])
      blend.material.uniforms.alpha.value = alpha
      gpu.setRenderTarget(null)
      gpu.render(blend, camera)
      return { ...(alpha < 0.5 ? a : b), anchors: {} }
    },
  }
}
