import { T, V, group, ease, mix } from '../../../journeys/source/metabolism/art.js'
import finish from './finish.glsl'

// Each pose gives film time, subject, visible height, yaw, pitch, roll,
// minimum width/height for portrait, and subject position on the screen.
// Move the subject in proportion to the changing field of view. A straight
// interpolation in world space would swing past it on a long push in.
export function track(time, keys) {
  const i = Math.max(
    0,
    keys.findLastIndex(([at]) => time >= at),
  )
  const [a, p, h, yaw = 0, pitch = 0, roll = 0, fit = 1.3, x = 0.5, y = 0.43] = keys[i]
  const [b, q, k, turn = 0, tilt = 0, bank = 0, width = 1.3, u = 0.5, v = 0.43] =
    keys[i + 1] ?? keys[i]
  const f = a === b ? 0 : ease(time, a, b)
  const height = h * (k / h) ** f
  const move = Math.abs(h - k) < 0.0001 ? f : (height - h) / (k - h)
  return {
    target: V(...p).lerp(V(...q), move),
    height,
    yaw: mix(yaw, turn, f),
    pitch: mix(pitch, tilt, f),
    roll: mix(roll, bank, f),
    fit: mix(fit, width, f),
    x: mix(x, u, f),
    y: mix(y, v, f),
  }
}

const vertexShader = `
varying vec2 uvScreen;
void main(){
  uvScreen = uv;
  gl_Position = vec4(position.xy, 1., 1.);
}`

function fullscreen(fragmentShader, uniforms) {
  const quad = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      depthTest: false,
      depthWrite: false,
    }),
  )
  quad.frustumCulled = false
  return quad
}

function plate() {
  // Store the dark gradients in perceptual space between passes. The
  // sampler converts them back to linear light before the final blend.
  const target = new T.WebGLRenderTarget(1, 1, { samples: 2, colorSpace: T.SRGBColorSpace })
  target.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType)
  return target
}

export function lens(canvas, { sets, transitions }) {
  const renderer = new T.WebGLRenderer({ canvas, powerPreference: 'high-performance' })
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(33)
  const sky = fullscreen(
    `
    varying vec2 uvScreen;
    uniform vec3 color;
    void main(){
      vec2 p=uvScreen-vec2(.4,.63);
      float f=exp(-dot(p,p)*5.);
      gl_FragColor=vec4(mix(vec3(.0015,.006,.013),color,f),1.);
    }`,
    { color: { value: new T.Color() } },
  )
  sky.renderOrder = -100
  scene.add(sky)
  const key = new T.DirectionalLight(0xffebcd, 2.56)
  key.position.set(-4.5, 6, 3)
  const edge = new T.DirectionalLight(0x89f5ff, 2.34)
  edge.position.set(2, 2.7, -4)
  const warm = new T.DirectionalLight(0xff8e75, 0.76)
  warm.position.set(2, -3, 0)
  scene.add(key, edge, warm, new T.HemisphereLight(0xc6e0ff, 0x85546d, 0.95))
  scene.fog = new T.Fog('#072035')
  const a = plate(),
    b = plate()
  const u = {
    imageA: { value: a.texture },
    imageB: { value: b.texture },
    depthA: { value: a.depthTexture },
    depthB: { value: b.depthTexture },
    pixel: { value: new T.Vector2() },
    alpha: { value: 0 },
    focus: { value: new T.Vector2() },
  }
  const grade = fullscreen(finish, u)
  const stock = new Map()
  let width = 1,
    height = 1
  function expose(id, t, steady, target) {
    const build = sets[id]
    if (!stock.has(build)) {
      const root = group(scene)
      stock.set(build, { root, pose: build(root) })
    }
    const { root, pose } = stock.get(build)
    root.visible = true
    const frame = pose(t, steady, width / height, id)
    const {
      target: center,
      fit,
      x,
      y,
      yaw,
      pitch,
      roll,
      background = '#103c4c',
      aperture = 1,
    } = frame
    const h = frame.height * Math.max(1, (fit * height) / width)
    const distance = (0.5 * h) / Math.tan((camera.fov * Math.PI) / 360)
    camera.near = distance * 0.04
    camera.far = distance * 6
    camera.setViewOffset(width, height, width * (0.5 - x), height * (0.5 - y), width, height)
    camera.quaternion.setFromEuler(new T.Euler(-pitch, yaw, roll, 'YXZ'))
    camera.position.set(0, 0, distance).applyQuaternion(camera.quaternion).add(center)
    sky.material.uniforms.color.value.set(background)
    scene.fog.color.set(background)
    scene.fog.near = distance * 1.045
    scene.fog.far = distance * (frame.far ?? 1.8)
    renderer.setRenderTarget(target)
    renderer.render(scene, camera)
    root.visible = false
    return aperture
  }
  function resize() {
    const w = Math.max(1, canvas.clientWidth),
      h = Math.max(1, canvas.clientHeight)
    const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(2600000 / (w * h)))
    width = Math.round(w * dpr)
    height = Math.round(h * dpr)
    renderer.setSize(width, height, false)
    a.setSize(width, height)
    b.setSize(width, height)
    u.pixel.value.set(1 / width, 1 / height)
  }
  function render(t, steady) {
    const index = transitions.findLastIndex(([at]) => t >= at)
    const [at, id, blend] = transitions[index]
    const f = blend && !steady ? ease(t, at, at + blend) : 1
    u.alpha.value = f < 1 ? f : 0
    if (f < 1) {
      u.focus.value.x = expose(transitions[index - 1][1], t, steady, a)
      u.focus.value.y = expose(id, t, steady, b)
    } else u.focus.value.x = expose(id, t, steady, a)
    renderer.setRenderTarget(null)
    renderer.render(grade, camera)
  }
  return { resize, render }
}
