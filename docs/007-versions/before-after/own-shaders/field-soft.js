// One shader per screen: folds, dusk, silk, halftone. Colors come from data-colors, from first to last.
const FS=`precision highp float;uniform vec2 R;uniform float px,T,mode,N;uniform vec3 C[6];
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 pal(float t){t=clamp(t,0.,1.)*5.;vec3 c=lin(C[0]);for(int i=0;i<5;i++)c=mix(c,lin(C[i+1]),smoothstep(0.,1.,clamp(t-float(i),0.,1.)));return pow(c,vec3(1./2.2));}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y*px-gl_FragCoord.y)/px,u=p/R;vec3 c;vec3 z3=fract((floor(p*px)+7.).xyx*.1031);z3+=dot(z3,z3.yzx+33.33);float g=fract((z3.x+z3.y)*z3.z)-.5;
if(mode<.5){float k=floor(u.x*N),x=fract(u.x*N);float m=k<.5?.62:k<1.5?-.58:.95;
 float up=1.-u.y;float d=u.y*1.22+(x-.5)*m*up+.15*sin(x*3.14159)*up*(k<1.5&&k>.5?-1.:1.);float t=smoothstep(-.14,.80,d)*.97;
 c=pal(t);c=mix(c,c*vec3(.50,.56,.80),smoothstep(.80,1.,x)*.75);c=mix(c,vec3(1.),.14*smoothstep(.07,0.,x)*(1.-u.y));c+=g*.03;}
else if(mode<1.5){float w=.10*sin(u.x*4.2+.6)+.08*(n(vec2(u.x*2.,T))-.5);float t=u.x*1.0-.17+(.5-u.y)*.36+w;c=pal(t)+g*.035;}
else if(mode<2.5){vec2 q=(u-.5)*vec2(1.5,2.3);float j=1.;for(int i=0;i<4;i++){q+=vec2(.62,.5)/j*sin(q.yx*j*vec2(1.25,1.05)+vec2(T,T*1.3)+j);j+=1.;}float t=.5+.5*sin(q.x*1.35+q.y*.8);c=pal(t);c+=g*.12;}
else if(mode>5.5){vec2 a=(u-vec2(.96,-.10))*vec2(1.02,1.62);float t=length(a)+.10*sin(atan(a.y,a.x)*2.+.6)+.05*(n(u*2.+T)-.5);c=pal(smoothstep(.02,1.02,t))+g*.03;}
else if(mode>4.5){float X=(N+u.x)/3.;float b=.60+.34*sin(X*6.6+.5)+.10*sin(X*13.);float t=u.y/max(b,.12);c=pal(smoothstep(-.25,1.12,t*mix(1.,.9,u.y)))+g*.025*(1.-smoothstep(.8,1.1,t));}
else if(mode>3.5){float t=u.y*1.04-.10+.16*(u.x-.5)*(u.x-.5)*4.-.10*sin(u.x*2.6+.3);c=pal(t)+g*.035;}
else{float s=13.;vec2 i=floor(p/s),f=abs(fract(p/s)-.5);float e=.5+.5*sin(i.x*.42+2.6*sin(i.y*.36+i.x*.07)+T);e*=mix(.55,1.,i.x/27.);float z=mix(.06,.37,e*e);c=mix(C[0],C[1],step(max(f.x,f.y),z));}
gl_FragColor=vec4(c,1);}`;
for(const c of document.querySelectorAll('canvas[data-look]')){const gl=c.getContext('webgl',{preserveDrawingBuffer:true,antialias:false});if(!gl)continue;const P=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}'],[gl.FRAGMENT_SHADER,FS]]){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(P,o)}gl.linkProgram(P);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(P,0,'p');gl.vertexAttribPointer(gl.getAttribLocation(P,'p'),2,gl.FLOAT,false,0,0);
const U=x=>gl.getUniformLocation(P,x);const draw=()=>{const d=Math.min(devicePixelRatio,2),w=c.clientWidth,H=c.clientHeight;c.width=w*d;c.height=H*d;gl.viewport(0,0,c.width,c.height);gl.uniform2f(U('R'),w,H);gl.uniform1f(U('px'),d);gl.uniform1f(U('T'),+(c.dataset.t||0));gl.uniform1f(U('N'),+(c.dataset.n??1));gl.uniform1f(U('mode'),['folds','dusk','silk','halftone','fade','glow','lamp'].indexOf(c.dataset.look));const a=(document.documentElement.classList.contains('dark')&&c.dataset.dark||c.dataset.colors).split(' ');gl.uniform3fv(U('C[0]'),Array.from({length:6},(_,i)=>a[Math.min(i,a.length-1)]).flatMap(h=>[1,3,5].map(j=>parseInt(h.slice(j,j+2),16)/255)));gl.drawArrays(gl.TRIANGLES,0,3)};draw();new ResizeObserver(draw).observe(c)}
