varying vec2 st;
uniform float clock, surface;
float hash(float x){return fract(sin(x*79.47)*1853.17);}
float beam(float x){
  float p=fract(x);
  return mix(hash(floor(x)),hash(floor(x)+1.),p*p*(3.-2.*p));
}
void main(){
  float depth=surface-st.y;
  float ray=(st.x-.25+.165*depth)/(.55+depth*.52);
  float f=.49*beam(9.*ray+.33*clock)+.33*beam(21.*ray+.44*clock)+.18*beam(93.*ray+.8*clock);
  float u=max(depth,.005);
  float surf=beam(23.*(st.x-.07*clock)+2.45*sin(1./(u+.03)+clock))*exp(-13.*u);
  vec3 bottom=vec3(.002,.015,.036);
  vec3 light=vec3(.032,.32,.286)*(.45+.98*f)+vec3(.26,.27,.13)*pow(f,3.);
  vec3 col=mix(bottom,light,exp(-2.25*u));
  col+=vec3(.36,.37,.22)*surf;
  col+=vec3(.38,.34,.145)*exp(-5.6*length(vec2(st.x-.247,u)));
  col=mix(vec3(.017,.06,.14),col,smoothstep(-.012,.036,depth));
  gl_FragColor=vec4(col,1.);
}
