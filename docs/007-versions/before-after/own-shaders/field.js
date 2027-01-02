// A shape of light (fade, silk, glow, lamp, streak) drawn in a material.
// Materials: smooth, reeded, lines, stipple, halftone, dither, ascii, contour, mosaic.
const LOOK=['fade','silk','glow','lamp','streak'],MAT=['smooth','reeded','lines','stipple','halftone','dither','ascii','contour','mosaic'];
const FS=`precision highp float;uniform vec2 R;uniform float px,T,look,mat,N;uniform vec3 C[6];
float h(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n(vec2 p){vec2 i=floor(p)+40.,f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 pal(float t){t=clamp(t,0.,1.)*5.;vec3 c=pow(C[0],vec3(2.2));for(int i=0;i<5;i++)c=mix(c,pow(C[i+1],vec3(2.2)),smoothstep(0.,1.,clamp(t-float(i),0.,1.)));return pow(c,vec3(1./2.2));}
vec3 stop_(float k){k=clamp(k,0.,5.);vec3 c=C[0];for(int i=1;i<6;i++)if(k>float(i)-.5)c=C[i];return c;}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}float b4(vec2 a){return b2(.5*a)*.25+b2(a);}float b8(vec2 a){return b4(.5*a)*.25+b2(a);}
float tone(vec2 p){vec2 u=p/R;
if(look<.5)return u.y*1.04-.10+.64*(u.x-.5)*(u.x-.5)-.10*sin(u.x*2.6+.3);
if(look<1.5){vec2 q=(u-.5)*vec2(1.5,2.3);float j=1.;for(int i=0;i<4;i++){q+=vec2(.62,.5)/j*sin(q.yx*j*vec2(1.25,1.05)+vec2(T,T*1.3)+j);j+=1.;}return .5+.5*sin(q.x*1.35+q.y*.8);}
if(look<2.5){float X=(N+u.x)/3.;float b=.60+.34*sin(X*6.6+.5)+.10*sin(X*13.);return smoothstep(-.25,1.12,u.y/max(b,.12)*mix(1.,.9,u.y));}
if(look<3.5){vec2 a=(u-vec2(.96,-.10))*vec2(1.02,1.62);return smoothstep(.02,1.02,length(a)+.10*sin(atan(a.y,a.x)*2.+.6));}
float X=(N+u.x)/3.,v=0.;for(int i=0;i<4;i++){float k=float(i);float y=-.10+.30*k*.5+(.62-.12*k)*pow(abs(X*1.15-.30-.16*k),1.35)+.05*sin(X*7.+k*2.);float d=u.y-y;v+=(d>0.?exp(-d*(7.+k*3.)):exp(d*60.))*(.95-.17*k);}return 1.-clamp(v*smoothstep(1.,.45,u.y),0.,1.);}
float glyph(float k,vec2 f){vec2 g=floor(f*vec2(6.,8.))-vec2(0.,1.);if(g.x>4.||g.y<0.||g.y>6.)return 0.;vec2 c=abs(g-vec2(2.,3.));
if(k<1.)return 0.;if(k<2.)return step(c.x+c.y,.5);if(k<3.)return step(c.y,.5)*step(c.x,1.5);if(k<4.)return step(c.x,.5)*step(c.y,2.5)*.999+step(c.y,.5)*step(c.x,2.5)*step(.5,c.x);
if(k<5.)return step(abs(c.y-1.),.5)*step(c.x,2.5);if(k<6.)return step(1.5,c.x)*step(c.y,2.5)+step(2.5,c.y)*step(c.x,1.5);
return step(abs(c.x-1.),.5)+step(abs(c.y-1.),.5)*step(abs(c.x-1.)-.5,9.);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y*px-gl_FragCoord.y)/px;float g=h(floor(p*px)+1.)-.5;vec3 c,bg=C[5];float s,t;
if(mat<.5){c=pal(tone(p))+g*(look>.5&&look<1.5?.11:.03);}
else if(mat<1.5){s=floor(R.x/22.+.5);s=R.x/s;float i=floor(p.x/s),x=fract(p.x/s);float m=look<.5?.45:1.;float bend=((x-.5)*s*7.+(x-.5)*(x-.5)*(x-.5)*s*26.)*m;t=tone(vec2(clamp(p.x+bend,0.,R.x),p.y+(x-.5)*s*2.4*m));if(look<.5)t*=mix(.84,1.,smoothstep(.5,.9,p.y/R.y));c=pal(t);c+=.16*m*pow(1.-x,7.)-.20*pow(x,6.)*(.3+lum(c));c+=g*.03;}
else if(mat<2.5){s=8.;float w=(n(vec2(p.x/R.x*3.2,p.y/R.y*2.+T))-.5)*60.+sin(p.x/R.x*5.+p.y/R.y*3.)*16.;float y=p.y+w,i=floor(y/s);t=tone(vec2(p.x,(i+.5)*s-w));c=pal(t);float a=abs(fract(y/s)-.5)*s;float th=mix(.5,3.4,smoothstep(0.,1.,abs(t-.5)*1.1+.18*n(p*.01)+.1));vec3 back=mix(pal(t)*.22,bg,look>1.5?1.:0.);c=mix(back,c,smoothstep(th+.5/px,th-.5/px,a));}
else if(mat<3.5){s=1.5;vec2 i=floor(p/s);t=tone((i+.5)*s)*5.;float r=h(i+3.);float k=floor(t+mix(.5,r,1.));c=stop_(k);}
else if(mat<4.5){s=10.;vec2 i=floor(p/s),f=abs(fract(p/s)-.5);t=tone((i+.5)*s);c=pal(t);float e=look>1.5?1.-smoothstep(0.,1.,t):.5+.5*cos(t*6.283);float z=mix(.03,.46,e);vec3 back=look>1.5?bg:C[0]*.6;c=mix(back,c,step(max(f.x,f.y),z));}
else if(mat<5.5){s=3.;vec2 i=floor(p/s);t=clamp(tone((i+.5)*s),0.,1.)*5.;c=stop_(floor(t+b8(i)+.01));}
else if(mat<6.5){vec2 q=vec2(9.,13.);vec2 i=floor(p/q);t=tone((i+.5)*q);c=pal(t);float e=look>1.5?(look<2.5?1.05:.95)*(1.-t):.5-.5*cos(t*9.4+.6);float k=floor(clamp(e+(h(i)-.5)*.16,0.,.999)*7.);vec3 back=look>1.5?bg:pal(t)*.20;c=mix(back,lum(bg)>.5?c*mix(vec3(1.),vec3(.52,.62,.92),1.-t):mix(c,vec3(1.),.12),clamp(glyph(k,fract(p/q)),0.,1.));}
else if(mat<7.5){t=tone(p);float K=22.,e=.75;float gx=tone(p+vec2(e,0.))-tone(p-vec2(e,0.)),gy=tone(p+vec2(0.,e))-tone(p-vec2(0.,e));float d=length(vec2(gx,gy))/(2.*e)*K;float a=abs(fract(t*K)-.5)/max(d,.004);vec3 k=pal(t);vec3 back=look>1.5?bg:mix(C[0]*.55,k,.16);c=mix(back,k,smoothstep(1.35,.55,a));}
else{s=R.x/floor(R.x/30.+.5);vec2 i=floor(p/s);t=tone((i+.5)*s)+(h(i+9.)-.5)*.13;c=pal(t);}
gl_FragColor=vec4(c,1);}`;
const Q=new URLSearchParams(location.search);document.documentElement.dataset.mat=Q.get('m')||document.querySelector('canvas[data-look]')?.dataset.mat||'smooth';
for(const c of document.querySelectorAll('canvas[data-look]')){const gl=c.getContext('webgl',{preserveDrawingBuffer:true,antialias:false});if(!gl)continue;const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(P,o)}gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const at=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
const U=x=>gl.getUniformLocation(P,x);const draw=()=>{const d=Math.min(devicePixelRatio,2),w=c.clientWidth,H=c.clientHeight;if(!w)return;c.width=w*d;c.height=H*d;gl.viewport(0,0,c.width,c.height);gl.uniform2f(U('R'),w,H);gl.uniform1f(U('px'),d);gl.uniform1f(U('T'),+(c.dataset.t||0));gl.uniform1f(U('N'),+(c.dataset.n??1));const lk=Q.get('f')||c.dataset.look;gl.uniform1f(U('look'),LOOK.indexOf(lk));gl.uniform1f(U('mat'),MAT.indexOf(Q.get('m')||c.dataset.mat||'smooth'));const a=(Q.get('c')?.replaceAll('.',' #').replace(/^/,'#')||document.documentElement.classList.contains('dark')&&c.dataset.dark||c.dataset.colors).split(' ');gl.uniform3fv(U('C[0]'),Array.from({length:6},(_,i)=>a[Math.min(i,a.length-1)]).flatMap(h=>[1,3,5].map(j=>parseInt(h.slice(j,j+2),16)/255)));gl.drawArrays(gl.TRIANGLES,0,3)};draw();new ResizeObserver(draw).observe(c)}
