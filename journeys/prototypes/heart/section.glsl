uniform vec3 windows;
uniform float side;
float softMin(float a,float b,float width){
 float h=max(0.,width-abs(a-b));
 return min(a,b)-.25*h*h/width;
}
float rise(float d){float q=max(0.,d);return q*q;}
// Section depths are fixed in the resting anatomy. The same contraction is
// applied to the moving heart and the cut surface. No camera or cell input.
float roof(vec2 xy){
 float x=xy.x,y=xy.y;
 float septum=side*(x+.22*y-.035);
 float middle=side*x;
 float atrium=-.19+.08*(y-1.15)+.042*cos(3.*x);
 atrium+=10.4*rise(.694-middle)+7.5*rise(y-1.63)+2.36*rise(.92-y);
 float ventricle=.038+.055*cos(2.6*x+y)-.04*y;
 ventricle+=10.2*rise(.11-septum)+4.9*rise(y-.66)+1.46*rise(-1.51-y);
 float channel;
 if(side>0.){
   // Ascending aorta and proximal arch. Open the transverse crossing once.
   float turn=smoothstep(2.23,3.14,y);
   float rightEdge=.59+.84*smoothstep(2.01,2.72,y);
   channel=.092-.26*turn-.62*smoothstep(.63,1.36,x);
   channel+=7.2*rise(.114-x)+6.5*rise(x-rightEdge)+2.9*rise(.91-y)+4.2*rise(y-3.01);
 }else{
   // Keep the adjacent atrium covered. The branch opens across the top.

   float trunk=.237+6.8*rise(abs(x+.37)-.221)+2.5*rise(.97-y)+2.*rise(y-2.06);
   float artery=.43-1.45*smoothstep(.34,1.05,-x);
   artery+=30.*rise(abs(y-2.30)-.098)+6.*rise(x+.09)+11.*rise(-x-1.76);
   channel=softMin(trunk,artery,.15);
 }
 vec3 depth=vec3(atrium,ventricle,channel)+vec3(1.53,1.39,2.5)*(1.-windows);
 return softMin(softMin(depth.x,depth.y,.188),depth.z,.15);
}
