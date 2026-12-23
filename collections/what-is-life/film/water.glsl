// Texture travels in the coordinates of the channel. The same ripple bends
// with the water all the way through the frame.
varying vec2 st;
uniform float clock;
float hash(vec2 p) {
  vec3 a=fract(p.xyx*vec3(.1071,.1031,.0973));
  a+=dot(a,a.yzx+19.19);
  return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
  vec2 a=floor(p),b=fract(p);
  b=b*b*(3.-2.*b);
  return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y);
}
void main(){
  float y=st.y*2.-1.;
  float side=abs(y);
  float x=st.x-clock*1.5;
  float phase=y+.072*sin(st.x*1.7-clock*.46+y*2.8)+.027*sin(st.x*4.+y*24.+clock*.7);
  vec2 p=vec2(x,phase*7.);
  float m=noise(p*.61);
  float f=.57*noise(p*2.6+m)+.31*noise(p*vec2(4.2,6.5)+1.39*m)+.12*noise(p*10.7);
  vec3 deep=vec3(.003,.046,.086);
  vec3 sea=vec3(.021,.294,.35);
  vec3 light=vec3(.52,.84,.7);
  vec3 c=mix(deep,sea,mix(f,m,.26));
  c+=light*.39*pow(f,5.);
  c+=light*smoothstep(.68,.98,f)*(.18+.26*m);
  c+=vec3(.28,.173,.059)*smoothstep(.69,1.,side)*(.33+.67*f);
  gl_FragColor=vec4(c,1.);
}
