varying vec3 direction;
uniform float breeze;
float hash(vec2 p){
  vec3 t=fract(p.xyx*vec3(.1138,.1031,.1149)); t+=dot(t,t.yzx+33.33);
  return fract((t.x+t.y)*t.z);
}
float noise2(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);
}
float clouds(vec2 p){
 float v=.5*noise2(p);p=mat2(1.74,1.,-1.,1.74)*p;
 v+=.25*noise2(p);p=mat2(1.86,-.86,.86,1.86)*p;
 v+=.125*noise2(p);p=p*2.05;
 return v+.0625*noise2(p);
}
void main(){
 vec3 d=normalize(direction);
 vec3 sun=normalize(vec3(.268,.085,-1.));
 float h=d.y+.041,dh=abs(h);
 vec3 sky=mix(vec3(.83,.303,.146),vec3(.227,.233,.425),smoothstep(-.069,.31,dh));
 sky=mix(sky,vec3(.012,.058,.174),smoothstep(.12,.62,dh));
 float dist=length(sun-d);
 vec2 st=vec2(atan(d.x,-d.z),dh);
 float field=clouds(st*vec2(3.1,19.)-vec2(breeze*.012,0.));
 float haze=smoothstep(.36,.66,field+sin(st.y*53.+st.x*3.)*.039);
 sky+=haze*mix(vec3(.47,.214,.064),vec3(.084,.063,.118),smoothstep(.063,.46,dh));
 sky+=exp(-dist*6.9)*vec3(.94,.469,.14)+vec3(.92,.73,.434)*(1.-smoothstep(.0301,.0336,dist));
 float land=.039*clouds(vec2(12.*st.x,2.42))+.008*sin(st.x*14.)-.007;
 if(h<land)sky=mix(sky,vec3(.31,.173,.195)+.131*vec3(1.,.61,.3)*exp(-dist*3.14),smoothstep(0.,.004,land-h));
 if(h<.0){
  float horizon=1.-smoothstep(-.20,0.,h);
  float waves=clouds(vec2(7.*st.x+8.*h,368.*h+breeze*.48));
  float glimmer=exp(-abs(st.x-.264+waves*.156-.073)*14.)*smoothstep(.441,.554,waves);
  sky=mix(vec3(.31,.263,.378),vec3(.013,.081,.164),horizon)+.12*vec3(1.,.81,.773)*waves+glimmer*vec3(1.4,.66,.16);
 }
 gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
}
