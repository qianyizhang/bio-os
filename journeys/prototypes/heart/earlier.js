// The previous front section belongs only to the side-by-side study.
import * as T from 'three'
import { section } from '../../source/assets/heart.json'
import { geometry, deformation, tissueLight } from '../../source/rbc/heart.js'

export function earlierWall(heart, reveal, uniforms) {
  const geo = geometry(section)
  geo.setAttribute(
    'layers',
    new T.BufferAttribute(
      Uint8Array.from(atob(section.shading), (c) => c.charCodeAt(0)),
      4,
      true,
    ),
  )
  const vertexShader = deformation
  const fragmentShader =
    reveal.glsl +
    'uniform float side;\n' +
    tissueLight +
    `
   // Cut a rolling window into the near wall. Retain the original
   // lumen behind the cell and light the exposed section edge.
   float windowAmount=foreground(-D);
   #ifdef REMNANT
   if(windowAmount<=.48)discard;
   float opacity=(.11+.18*rim+.072*venous)*smoothstep(.48,.7,windowAmount);
   #else
   if(windowAmount>.48)discard;
   float opacity=1.;
   #endif
   col=mix(col,col*1.38+vec3(.115,.048,.023),smoothstep(.045,.46,windowAmount));
   gl_FragColor=vec4(col,opacity);
   #include <colorspace_fragment>
 }`
  const muscle = new T.Mesh(geo, new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader }))
  heart.add(muscle)
  // Retain a faint view of the near wall over the opening so a crossing
  // vessel still reads as continuous. Share the exact contraction and depth.
  const shell = new T.Mesh(
    muscle.geometry,
    new T.ShaderMaterial({
      vertexShader: muscle.material.vertexShader,
      fragmentShader: muscle.material.fragmentShader,
      uniforms: muscle.material.uniforms,
      defines: { REMNANT: 1 },
      transparent: true,
      depthWrite: false,
    }),
  )
  shell.renderOrder = 2
  heart.add(shell)
  return [muscle, shell]
}
