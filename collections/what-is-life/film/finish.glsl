// All sets use the same near and far ratios. The focus plane is the
// director's subject, at one camera distance. Keep the principal action
// sharp and allow foreground and background detail to fall out of focus.
varying vec2 uvScreen;
uniform sampler2D imageA, imageB, depthA, depthB;
uniform vec2 pixel, focus;
uniform float alpha;
vec3 develop(sampler2D plate, sampler2D depth, float aperture) {
  vec2 p=uvScreen;
  float z=texture2D(depth,p).r;
  float distance=.24/(6.-5.96*z);
  float radius=smoothstep(.058,.63,abs(1.-1./distance))*aperture;
  // Dust and glints already have a soft profile. Never smear sharp
  // foreground silhouettes onto the distant, depthless background.
  if(z>.99998) radius=0.;
  vec2 reach=vec2(pixel.x/pixel.y,1.)*(radius*.009+.00015);
  vec3 c=texture2D(plate,p).rgb;
  if(radius>.02){
    vec3 blur=c;
    float total=1.;
    vec2 direction=vec2(.2,.1);
    for(int i=0;i<12;i++){
      direction=mat2(-.73737,.67549,-.67549,-.73737)*direction;
      vec2 sampleUV=p+direction*sqrt(1.+float(i)*1.69)*reach;
      float neighbor=texture2D(depth,sampleUV).r;
      float weight=1.-smoothstep(.0018,.0059,z-neighbor);
      blur+=texture2D(plate,sampleUV).rgb*weight;
      total+=weight;
    }
    c=mix(c,blur/total,smoothstep(.0,.19,radius)*.965);
  }
  return c;
}
void main(){
  vec3 c=develop(imageA,depthA,focus.x);
  if(alpha>0.) c=mix(c,develop(imageB,depthB,focus.y),alpha);
  vec2 q=(uvScreen-vec2(.5,.54))*vec2(1.06,1.1);
  c*=1.04-.55*smoothstep(.065,.58,dot(q,q));
  c=max(vec3(.0006,.002,.004),c*vec3(1.04,1.014,.98)-vec3(.002,.002,.002));
  c=c*(1.1+.32*c)/(1.+.5*c);
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  float grain=fract(52.982*.99*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  gl_FragColor.rgb+=vec3((grain-.5)*.009);
}
