import * as T from 'three'

export const cutawayDefaults = Object.freeze({ reveal: true, interior: true, timing: true })

// Project a local passage into camera space. Test each participating surface
// fragment against the viewing ray to the subject. Geometry behind it stays
// intact, even if the camera is on the opposite side of the model.
export function revealPath(count = 1) {
  const points = Array.from({ length: 2 * count }, () => new T.Vector4(0, 0, 0, 0))
  const slot = { value: points }
  const glsl = `
 uniform vec4 passage[${2 * count}];
 float foreground(vec3 p){
   float reveal=0.;
   for(int i=0;i<${count};++i){
     vec4 a=passage[2*i], b=passage[2*i+1];
     if(b.w<=0. || max(a.z,b.z)>=-.001) continue;
     // Project onto the plane through the segment midpoint. Convert the
     // closest projected point back to perspective-correct depth.
     float z=.5*(a.z+b.z);
     bool persp=!isOrthographic;
     vec2 start=persp?a.xy*z/a.z:a.xy;
     vec2 edge=(persp?b.xy*z/b.z:b.xy)-start;
     vec2 ray=(persp?p.xy*z/p.z:p.xy)-start;
     float u=clamp(dot(ray,edge)/max(dot(edge,edge),.000001),0.,1.);
     float depth=persp?1./mix(1./a.z,1./b.z,u):mix(a.z,b.z,u);
     float r=max(.0001,a.w);
     float ahead=(p.z-depth)/r;
     float d=length(ray-u*edge)*(persp?depth/z:1.)/r;
     float lip=1.-smoothstep(.57,1.,d);
     reveal=max(reveal,b.w*lip*smoothstep(.0,.32,ahead));
   }
   return reveal;
 }`
  const m = new T.Matrix4(),
    a = new T.Vector3(),
    b = new T.Vector3(),
    scale = new T.Vector3()
  function clear() {
    for (let i = 1; i < points.length; i += 2) points[i].w = 0
  }
  function follow(camera, parent, start, end, radius, amount = 1, i = 0) {
    parent.updateWorldMatrix(true, false)
    camera.updateMatrixWorld()
    m.multiplyMatrices(camera.matrixWorldInverse, parent.matrixWorld)
    a.copy(start).applyMatrix4(m)
    b.copy(end).applyMatrix4(m)
    scale.setFromMatrixScale(m)
    points[i * 2].set(a.x, a.y, a.z, radius * scale.x)
    points[i * 2 + 1].set(b.x, b.y, b.z, amount)
  }
  // Only private materials receive the hook. A shared pigment elsewhere
  // must never pick up the current subject's window.
  function soften(material, transmission = 0.93) {
    const previous = material.onBeforeCompile
    const key = material.customProgramCacheKey()
    material.transparent = true
    material.depthWrite = false
    material.customProgramCacheKey = () => key + '-passage-' + count + '-' + transmission
    material.onBeforeCompile = function (shader, renderer) {
      previous.call(this, shader, renderer)
      shader.uniforms.passage = slot
      shader.fragmentShader =
        glsl +
        '\n' +
        shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          `diffuseColor.a *= 1.-${transmission.toFixed(3)}*foreground(-vViewPosition);
        #include <opaque_fragment>`,
        )
    }
  }
  function softenGroup(group, transmission) {
    const copies = new Map()
    group.traverse((o) => {
      const mat = o.material
      if (!mat?.isMeshPhongMaterial) return
      if (!copies.has(mat)) {
        const local = mat.clone()
        local.onBeforeCompile = mat.onBeforeCompile
        local.customProgramCacheKey = mat.customProgramCacheKey
        soften(local, transmission)
        copies.set(mat, local)
      }
      o.material = copies.get(mat)
    })
  }
  return { glsl, slot, clear, follow, soften, softenGroup }
}
