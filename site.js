/* Anuprava Das, portfolio. No libraries: every figure is drawn here.
   scene(id, setup) sizes a canvas, runs it only while it is on screen, and honours "pause motion". */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const C={bg:'#050816',deep:'#03050f',line:'#26346a',ink:'#eef2ff',soft:'#aab7de',aqua:'#7fb2ff',night:'#040818',coral:'#ff86b0'};
const FT='Figtree,system-ui,sans-serif',TAU=Math.PI*2;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,out=t=>1-(1-clamp(t))**4;
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let still=calm||store.get('still')==='1';
const live=new Set(),views=$$('main[data-page]');

function scene(id,make){
  const cv=typeof id==='string'?document.getElementById(id):id;if(!cv)return;
  const g=make.gl?null:cv.getContext('2d');let W=0,H=0,on=false,raf=0,last=0,t=0,dirty=true;
  const api={cv,g,get W(){return W},get H(){return H},redraw(){dirty=true;kick()}};
  const draw=make(api);if(!draw)return;
  function size(){const r=cv.getBoundingClientRect();if(!r.width)return;const d=Math.min(2,devicePixelRatio||1);W=r.width;H=r.height;cv.width=Math.round(W*d);cv.height=Math.round(H*d);if(g)g.setTransform(d,0,0,d,0,0);api.redraw()}
  function tick(now){raf=0;const dt=Math.min(.05,(now-last)/1000||.016);last=now;if(!W)return;
    const run=!still;if(run)t+=dt;if(run||dirty){dirty=false;if(g)g.clearRect(0,0,W,H);draw(t,run?dt:0)}
    if(on&&(run||dirty))kick()}
  function kick(){if(!raf&&(on||dirty))raf=requestAnimationFrame(tick)}
  const ro=new ResizeObserver(size);ro.observe(cv);
  const io=new IntersectionObserver(e=>{on=e[0].isIntersecting;if(on)kick()},{rootMargin:'60px'});io.observe(cv);
  live.add(api);return api;
}
const text=(g,s,x,y,{c=C.ink,z=15,w=500,a='left'}={})=>{g.fillStyle=c;g.font=`${w} ${z}px ${FT}`;g.textAlign=a;g.textBaseline='middle';g.fillText(s,x,y)};
const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};

/* ---------- The sky: a slow spiral galaxy of gas and dust behind every page, with no stars ---------- */
const glsl=(gl,v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,'#version 300 es\nprecision highp float;'+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);return p};
const has3d=!!document.createElement('canvas').getContext('webgl2');
let skyDraw=()=>{};
{
  const cv=document.createElement('canvas');cv.id='sky';cv.setAttribute('aria-hidden','true');document.body.prepend(cv);
  const gl=has3d&&cv.getContext('webgl2',{alpha:false,antialias:false});if(!gl)cv.className='flat';
  if(gl){
    const p=glsl(gl,`in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`,`uniform vec2 R;uniform vec3 G;uniform float T;out vec4 o;
      float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.5;}return s;}
      vec2 ro(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
      void main(){vec2 p=(gl_FragCoord.xy-G.xy*R)/R.y;p=ro(p,.42);p.y*=1.75;float r=length(p)+.001;
        float w=1.9*log(r+.3);vec2 q=ro(p,w-T*.012);
        float a=fb(q*2.3+3.),b=fb(q*4.6+a*1.8+11.),arm=.5+.5*cos(2.*atan(p.y,p.x)+2.*w*1.55-T*.024+a*2.6);
        float d=exp(-r*1.55),gas=smoothstep(.22,.86,a)*(.28+.95*arm*arm)*d*smoothstep(-.12,.34,r);
        vec3 c=vec3(.017,.027,.072);c+=vec3(.07,.20,.62)*gas*.95;c+=vec3(.36,.16,.52)*gas*b*.62*(1.-arm*.5);c+=vec3(.50,.13,.30)*pow(b,3.)*arm*d*.75*smoothstep(.0,.3,r);
        c+=vec3(.26,.34,.62)*exp(-r*5.2)*.34;c*=1.-.5*smoothstep(.46,.74,b)*smoothstep(1.3,.1,r);
        c=mix(vec3(.017,.027,.072),c,G.z);c+=(h(gl_FragCoord.xy+fract(T))-.5)/200.;o=vec4(c,1.);}`);
    gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
    const u=n=>gl.getUniformLocation(p,n),at={home:[.72,.56,1],index:[.72,.56,1],research:[.94,.86,.62],projects:[.06,.8,.6],skills:[.9,.3,.6],education:[.12,.24,.6],contact:[.6,.2,.8]};
    let c=null,was=0;const goal=()=>at[(document.querySelector('main:not([hidden])')||{dataset:{}}).dataset.page]||at.home;
    skyDraw=()=>{const g=goal();c=c&&!still?c.map((v,i)=>mix(v,g[i],.05)):[...g];gl.viewport(0,0,cv.width,cv.height);gl.uniform2f(u('R'),cv.width,cv.height);gl.uniform3f(u('G'),...c);gl.uniform1f(u('T'),still?40:Date.now()/1000%5000);gl.drawArrays(gl.TRIANGLES,0,3)};
    const fit=()=>{const k=Math.min(.55,620/innerWidth+.1);cv.width=Math.max(2,innerWidth*k|0);cv.height=Math.max(2,innerHeight*k|0);skyDraw()};addEventListener('resize',fit);fit();
    const loop=now=>{requestAnimationFrame(loop);if(!still&&now-was>38){was=now;skyDraw()}};requestAnimationFrame(loop);
  }
}

/* ---------- Home: a real network reading handwritten digits (WebGL2) ---------- */
function hero(api){
  const D=window.NET;if(!D)return;const gl=has3d&&api.cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
  const size=[64,40,20,10],X=[-3.15,-.7,1.15,2.75],pos=size.map((n,l)=>Array.from({length:n},(_,i)=>{
    if(l===0)return[X[0]+(i%8-3.5)*.2,(3.5-(i>>3))*.29,-(i%8-3.5)*.19];if(l===3)return[X[3],(4.5-i)*.31,0];
    const r=(l===1?.225:.255)*Math.sqrt(i+.6),a=i*2.39996;return[X[l]+Math.cos(r*1.4)*.12,r*Math.sin(a),r*Math.cos(a)]}));
  const edge=gl&&glsl(gl,`in vec2 g;in vec3 A;in vec3 B;in vec2 k;uniform mat4 M;uniform vec2 R;out vec4 v;
      vec3 bz(float t){float d=(B.x-A.x)*.55;vec3 c=A+vec3(d,0,0),e=B-vec3(d,0,0);float s=1.-t;return s*s*s*A+3.*s*s*t*c+3.*s*t*t*e+t*t*t*B;}
      void main(){vec4 p=M*vec4(bz(g.x),1.),q=M*vec4(bz(g.x+.012),1.);vec2 d=normalize((q.xy/q.w-p.xy/p.w)*R+1e-6);float w=(1.2+2.3*abs(k.x))*(7.5/p.w);
        p.xy+=vec2(-d.y,d.x)*g.y*w/R*2.*p.w;v=vec4(k.y+g.x,k.x,g.y,fract(sin(dot(A.yz+B.zy,vec2(12.9,78.2)))*43758.5));gl_Position=p;}`,
    `in vec4 v;uniform float P;uniform float T;uniform float F;uniform float S;out vec4 o;void main(){float k=abs(v.y),h=exp(-pow((v.x-P)*3.4,2.)),l=smoothstep(v.x-.02,v.x+.35,P);
        float f=pow(.5+.5*sin(v.x*5.-T*2.1+v.w*6.28),10.);float a=(.03+k*(.08+.26*l+.42*l*f)+h*(.16+.8*k))*F*S*smoothstep(1.,.15,abs(v.z));
        vec3 c=mix(vec3(.36,.60,1.),vec3(1.,.42,.66),smoothstep(-.05,.05,-v.y));c=mix(c,vec3(1.),h*.45);o=vec4(c*a,0.);}`);
  const node=gl&&glsl(gl,`in vec4 p;in vec4 c;uniform mat4 M;uniform float D;out vec4 v;void main(){v=c;gl_Position=M*vec4(p.xyz,1.);gl_PointSize=p.w*D*7.5/gl_Position.w;}`,
    `in vec4 v;uniform float P;uniform float F;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float on=v.x*smoothstep(v.y-.1,v.y+.25,P)*F,hit=exp(-pow((v.y-P)*4.,2.))*v.x*F;
        if(v.z>.5){float d=max(abs(q.x),abs(q.y))*1.9,s=1.-smoothstep(.78,.92,d);float r=smoothstep(.62,.74,d)*s;vec3 c=vec3(.10,.16,.36)*s*.5+vec3(.20,.31,.66)*r*.55+vec3(.74,.85,1.)*s*v.x*F*.95;o=vec4(c,s*.55);return;}
        float d=length(q),core=1.-smoothstep(.30,.36,d),halo=pow(max(0.,1.-d),2.6);vec3 hue=mix(vec3(.46,.68,1.),vec3(1.,.45,.68),v.w);
        vec3 c=hue*core*(.26+on*.95)+vec3(1.)*core*(on*.42+hit*.5)+hue*halo*(on*.75+hit*.8);o=vec4(c,core*.85);}`);
  const N=28,strip=new Float32Array((N+1)*4);for(let i=0;i<=N;i++)strip.set([i/N,-1,i/N,1],i*4);
  const attr=(p,n,s,st,of,div)=>{const a=gl.getAttribLocation(p,n);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,s,gl.FLOAT,false,st,of);if(div)gl.vertexAttribDivisor(a,1)};
  let va,eb,vb,nb,E,Q;if(gl){va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,strip,gl.STATIC_DRAW);attr(edge,'g',2,8,0);eb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,eb);attr(edge,'A',3,32,0,1);attr(edge,'B',3,32,12,1);attr(edge,'k',2,32,24,1);
    vb=gl.createVertexArray();gl.bindVertexArray(vb);nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,nb);attr(node,'p',4,32,0);attr(node,'c',4,32,16);}
  const uni=(p,o)=>{for(const n in o){const l=gl.getUniformLocation(p,n),v=o[n];v.length===16?gl.uniformMatrix4fv(l,false,v):v.length===2?gl.uniform2f(l,...v):gl.uniform1f(l,v)}};
  let ne=0,nn=0,won=0,sure=0,si=0;
  /* the forward pass, exactly as trained: ReLU, ReLU, softmax */
  const load=()=>{const a=[D.S[si].map(v=>v/16)];D.W.forEach((W,l)=>{const y=D.B[l].slice();a[l].forEach((x,i)=>{if(x)W[i].forEach((w,j)=>y[j]+=x*w)});if(l<2)a.push(y.map(v=>Math.max(0,v)));else{const m=Math.max(...y),e=y.map(v=>Math.exp(v-m)),s=e.reduce((p,q)=>p+q);a.push(e.map(v=>v/s))}});
    won=a[3].indexOf(Math.max(...a[3]));sure=a[3][won];E=[];Q=[];const keep=[130,95,50];
    D.W.forEach((W,l)=>{const c=[];W.forEach((r,i)=>r.forEach((w,j)=>{const v=a[l][i]*w;if(v&&(l===2||a[l+1][j]>0))c.push([Math.abs(v),v,i,j])}));c.sort((p,q)=>q[0]-p[0]);const m=c.length?c[0][0]:1;c.slice(0,keep[l]).forEach(([,v,i,j])=>E.push(...pos[l][i],...pos[l+1][j],v/m,l))});
    pos.forEach((L,l)=>{const m=Math.max(...a[l])||1;L.forEach((q,i)=>Q.push(...q,l===0?25:l===3?(i===won?44:26):27,a[l][i]/m,l,l===0?1:0,l===3&&i===won?1:0))});
    if(gl){gl.bindBuffer(gl.ARRAY_BUFFER,eb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(E),gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(Q),gl.DYNAMIC_DRAW);}ne=E.length/8;nn=Q.length/8;told=false};
  const outs=$('#outs'),say=$('#netSay');outs.innerHTML=size.slice(3).map(()=>Array.from({length:10},(_,i)=>`<span>${i}</span>`).join('')).join('');const lab=[...outs.children];
  let told=false,age=0,P=-.4,F=still?1:0,leave=false,yaw=.62,pit=.16,ty=.62,tp=.16;const M=new Float32Array(16);load();
  const next=()=>{leave=true;if(still){si=(si+1)%D.S.length;load();leave=false;api.redraw()}};$('#netNext').onclick=next;
  api.cv.parentNode.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=api.cv.getBoundingClientRect();ty=.62-((e.clientX-r.left)/r.width-.6)*.55;tp=.16+((e.clientY-r.top)/r.height-.5)*.4});
  function cam(t){const w=api.W/api.H,wide=api.W>980,y=yaw+Math.sin(t*.23)*.09,e=pit+Math.sin(t*.31)*.03,ce=Math.cos(e),se=Math.sin(e),ca=Math.cos(y),sa=Math.sin(y),d=9,f=wide?Math.min(2.6,1.5*w):Math.min(3.3,2.5*w),
    r=[ca,0,-sa],u=[-sa*se,ce,-ca*se],b=[sa*ce,se,ca*ce],n=.1,Z=40,sx=wide?.44:.02,sy=0,A=f/w,z0=(Z+n)/(n-Z),z1=2*Z*n/(n-Z);
    for(let i=0;i<3;i++){M[i*4]=A*r[i]-sx*b[i];M[i*4+1]=f*u[i]-sy*b[i];M[i*4+2]=z0*b[i];M[i*4+3]=-b[i]}M[12]=sx*d;M[13]=sy*d;M[14]=-z0*d+z1;M[15]=d}
  /* the same network drawn flat, for computers where 3D graphics are switched off */
  function flat(){const g=api.g,pj=(x,y,z)=>{const w=M[3]*x+M[7]*y+M[11]*z+M[15];return[((M[0]*x+M[4]*y+M[8]*z+M[12])/w+1)/2*api.W,(1-(M[1]*x+M[5]*y+M[9]*z+M[13])/w)/2*api.H]},s=Math.min(1,api.W/760);
    g.lineCap='round';g.globalCompositeOperation='lighter';for(let i=0;i<E.length;i+=8){const k=Math.abs(E[i+6]),l=E[i+7],d=(E[i+3]-E[i])*.55,a=pj(E[i],E[i+1],E[i+2]),b=pj(E[i]+d,E[i+1],E[i+2]),c=pj(E[i+3]-d,E[i+4],E[i+5]),e=pj(E[i+3],E[i+4],E[i+5]),u=P-l,on=clamp(u*1.5),c0=E[i+6]>0?'#5c99ff':'#ff6ba8';
      g.globalAlpha=clamp((.07+k*(.16+.5*on))*F);g.strokeStyle=c0;g.lineWidth=(.8+1.9*k)*s;g.beginPath();g.moveTo(...a);g.bezierCurveTo(...b,...c,...e);g.stroke();
      if(u>0&&u<1&&!still){const v=1-u,q=n=>v*v*v*a[n]+3*v*v*u*b[n]+3*v*u*u*c[n]+u*u*u*e[n];g.globalAlpha=(.35+.65*k)*F;dot(g,q(0),q(1),(1.2+1.8*k)*s,'#fff')}}
    g.globalCompositeOperation='source-over';for(let i=0;i<Q.length;i+=8){const[x,y]=pj(Q[i],Q[i+1],Q[i+2]),v=Q[i+4]*clamp((P-Q[i+5]+.1)*3)*F,z=s*4.6;g.globalAlpha=1;if(Q[i+6]){g.fillStyle='#0f1a3d';g.fillRect(x-z,y-z,z*2,z*2);g.globalAlpha=v;g.fillStyle='#dce8ff';g.fillRect(x-z,y-z,z*2,z*2)}else{const w=Q[i+7];dot(g,x,y,z*.95,'#26376f');g.globalAlpha=v;if(w){g.globalAlpha=v*.3;dot(g,x,y,z*2.6,C.coral);g.globalAlpha=v}dot(g,x,y,z*(w?1.7:.95),w?'#ffd9e7':'#cfe0ff')}}g.globalAlpha=1}
  return(t,dt)=>{
    if(dt){yaw=mix(yaw,ty,.045);pit=mix(pit,tp,.045);if(leave){F-=dt*2.4;if(F<=0){F=0;leave=false;si=(si+1)%D.S.length;load();age=0;P=-.4}}else{F=Math.min(1,F+dt*1.7);age+=dt;P=-.4+4.1*(1-(1-clamp((age-.35)/2.7))**1.7);if(age>7.4)leave=true}}else if(still){P=4;F=1}
    cam(still?0:t);if(!gl)flat();else{const cv=api.cv;gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE,gl.ONE);gl.useProgram(edge);uni(edge,{M,R:[cv.width/(cv.width/api.W),cv.height/(cv.width/api.W)],P,T:t,F,S:clamp(api.W/900,.5,1)});gl.bindVertexArray(va);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(N+1)*2,ne);
    gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.useProgram(node);uni(node,{M,D:cv.width/api.W*Math.min(1,api.H/620)*(api.W>980?1:.86),P,F});gl.bindVertexArray(vb);gl.drawArrays(gl.POINTS,0,nn);}
    pos[3].forEach(([x,y,z],i)=>{const w=M[3]*x+M[7]*y+M[11]*z+M[15],sx=((M[0]*x+M[4]*y+M[8]*z+M[12])/w+1)/2*api.W,sy=(1-(M[1]*x+M[5]*y+M[9]*z+M[13])/w)/2*api.H,on=i===won&&P>3.1&&!leave;lab[i].style.transform=`translate(${sx+(api.W>980?20:13)}px,${sy-7.5}px)`+(on?' scale(1.55)':'');lab[i].classList.toggle('won',on)});
    if(P>3.1&&!told){told=true;say.textContent=`A working network: it reads this digit as ${won}, ${(sure*100).toFixed(1)}% sure.`}
  };
}
hero.gl=has3d;scene('hero',hero);

/* ---------- Home: four small pictures ---------- */
const glyphs={
  unet(g,W,H,t){const h=[.95,.68,.44,.24,.44,.68,.95],n=7,w=W/n,p=t*1.5%(n+2.5);g.lineWidth=1.4;for(let i=0;i<3;i++){const a=clamp(1-Math.abs(p-(6-i))*.8),y=H/2-h[i]*H*.42+4+i*3;g.strokeStyle=a>.02?C.coral:C.line;g.globalAlpha=a>.02?.35+.65*a:1;g.beginPath();g.moveTo(w*(i+.5)+7,y);g.lineTo(w*(6-i+.5)-7,y);g.stroke()}
    for(let i=0;i<n;i++){const on=clamp(1.1-Math.abs(p-i)*.75),b=h[i]*H*.84;g.globalAlpha=.32+.68*on;g.fillStyle=C.aqua;g.beginPath();g.roundRect(w*(i+.5)-6,H/2-b/2,12,b,4);g.fill()}g.globalAlpha=1},
  edge(g,W,H,t){const f=x=>H/2+Math.sin(x/W*5+t*.6)*H*.2+Math.sin(x/W*11-t*.35)*H*.07;for(let i=0;i<64;i++){const x=(Math.sin(i*127.1+3)*43758.5%1+1)%1*(W-12)+6,y=(Math.sin(i*311.7+1)*24634.6%1+1)%1*(H-12)+6,up=y<f(x);dot(g,x,y,3.4,up?C.aqua:C.coral)}
    g.strokeStyle=C.ink;g.lineWidth=2;g.beginPath();for(let x=0;x<=W;x+=4)g.lineTo(x,f(x));g.stroke()},
  tokens(g,W,H,t){const n=9,w=(W-8)/n,q=t*2.2%(n+3)|0;for(let j=0;j<q&&q<n;j++){const a=Math.sin(j*4.7+q*2.3)**2;g.globalAlpha=.15+.85*a;g.strokeStyle=C.aqua;g.lineWidth=1+2.4*a;const x0=4+w*(q+.5),x1=4+w*(j+.5);g.beginPath();g.moveTo(x0,H-22);g.quadraticCurveTo((x0+x1)/2,H-22-(x0-x1)*.95,x1,H-22);g.stroke()}g.globalAlpha=1;
    for(let i=0;i<n;i++){g.fillStyle=i===q?C.coral:i<q?C.aqua:C.line;g.beginPath();g.roundRect(4+w*i+2,H-19,w-4,15,4);g.fill()}},
  value(g,W,H,t){const n=9,m=5,s=Math.min((W-4)/n,(H-4)/m),ox=(W-s*n)/2,oy=(H-s*m)/2,k=t%6*3.4;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const d=Math.abs(i-7)+Math.abs(j-1);g.globalAlpha=.1+.9*.8**d*clamp(k-d);g.fillStyle=d?C.aqua:C.coral;g.beginPath();g.roundRect(ox+i*s+1.5,oy+j*s+1.5,s-3,s-3,3);g.fill()}g.globalAlpha=1;
    const p=clamp((t%6-3.4)/2.2)*10,q=Math.min(10,p),i=q<6?1+q:7,j=q<6?4:clamp(4-(q-6),1,4);if(t%6>3.3)dot(g,ox+(i+.5)*s,oy+(j+.5)*s,s*.22,C.ink)}
};
$$('[data-glyph]').forEach((cv,i)=>scene(cv,api=>t=>glyphs[cv.dataset.glyph](api.g,api.W,api.H,t+2.4+i*.8)));

/* ---------- Research: replay of the real NestPack layout ---------- */
scene('pack',api=>{
  const D=window.PACK,B=$('#packPlay'),S=$('#packAt'),li=$$('#stages li'),n=D.pieces.length,ends=[93,117,127];
  const area=p=>{let a=0;for(let i=0;i<p.length;i+=2){const j=(i+2)%p.length;a+=p[i]*p[j+1]-p[j]*p[i+1]}return Math.abs(a)/2e4};
  const cum=[0];D.pieces.forEach(p=>cum.push(cum.at(-1)+area(p)));const full=86.06/cum[n];
  const mid=D.pieces.map(p=>{let x=0,y=0;for(let i=0;i<p.length;i+=2){x+=p[i];y+=p[i+1]}return[x*2/p.length,y*2/p.length]});
  let at=still?n:0,go=!still,hold=0;const col=i=>i>=117?C.coral:i>=93?'#d5e2ff':`hsl(${212+i/93*26} ${78-i/93*18}% ${72-i/93*30}%)`;
  const sync=()=>{const k=Math.min(n,Math.floor(at+.001));S.value=k;S.style.setProperty('--v',k/n*100+'%');$('#packN').textContent=k;$('#packU').textContent=(cum[k]*full).toFixed(1)+'%';li.forEach((l,i)=>l.classList.toggle('on',k>(ends[i-1]||0)&&(k<=ends[i]||i===2)));B.textContent=go&&!still?'Pause':at>=n?'Replay':'Play'};
  B.onclick=()=>{if(still)setStill(false);if(go&&at<n)go=false;else{if(at>=n)at=0;go=true;hold=0}sync();api.redraw()};
  S.oninput=()=>{at=+S.value;go=false;sync();api.redraw()};
  li.forEach((l,i)=>l.firstChild.onclick=()=>{at=ends[i-1]||0;go=true;hold=0;if(still){at=ends[i];go=false}sync();api.redraw()});
  sync();
  return(t,dt)=>{const g=api.g,k=api.W/D.w/100;
    if(go&&dt){if(at<n){at=Math.min(n,at+dt*(at<93?17:at<117?8:3.2));sync()}else if((hold+=dt)>5){at=0;hold=0}}
    g.fillStyle='#0a1029';g.fillRect(0,0,api.W,api.H);g.lineJoin='round';
    const show=Math.min(n,Math.ceil(at));
    for(let i=0;i<show;i++){const p=D.pieces[i],e=still||!go?1:out((at-i)/(i<93?7:i<117?4:2)),[cx,cy]=mid[i];
      g.save();g.globalAlpha=Math.min(1,e*2);g.translate(cx*k,api.H-cy*k);g.translate((1-e)*api.W*.35*(i%2?1:-.4),-(1-e)*api.H*.55);g.rotate((1-e)*(i%2?1.5:-1.5));
      g.beginPath();for(let j=0;j<p.length;j+=2)g.lineTo((p[j]-cx)*k,-(p[j+1]-cy)*k);g.closePath();g.fillStyle=col(i);g.fill();g.strokeStyle=C.bg;g.lineWidth=1.4;g.stroke();g.restore()}
  }});

/* ---------- Research: martingale sums approaching the normal curve ---------- */
scene('clt',api=>{
  const S=$('#cltN'),bins=61,lo=-3.8,w=7.6/bins;let cnt=new Float64Array(bins),tot=0,n=1,auto=!still,age=0;
  const erf=x=>{const s=Math.sign(x);x=Math.abs(x);const t=1/(1+.3275911*x);return s*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x))},Phi=x=>.5*(1+erf(x/Math.SQRT2));
  const set=v=>{S.value=v;n=2**v;S.style.setProperty('--v',v/8*100+'%');$('#cltNv').textContent=n;cnt.fill(0);tot=0;age=0;api.redraw()};
  const sample=m=>{const sd=Math.sqrt(1+1.16*(n-1));for(let q=0;q<m;q++){let s=0,v=1;for(let k=0;k<n;k++){const e=Math.random()<.5?-1:1;s+=e*v;v=e>0?1.4:.6}const b=Math.floor((s/sd-lo)/w);if(b>=0&&b<bins)cnt[b]++;tot++}};
  S.oninput=()=>{auto=false;set(+S.value)};set(still?6:0);
  const shown=new Float64Array(bins);
  return(t,dt)=>{const g=api.g,W=api.W,H=api.H-26;if(tot<40000)sample(still?40000:Math.max(120,Math.min(1500,60000/n|0)));
    if(auto&&dt&&(age+=dt)>3.4)set((+S.value+1)%9);
    const top=.62,X=x=>(x-lo)/7.6*W;let F=0,D=0;
    for(let i=0;i<bins;i++){F+=cnt[i]/tot;D=Math.max(D,Math.abs(F-Phi(lo+(i+1)*w)));const d=cnt[i]/tot/w;shown[i]=still?d:mix(shown[i],d,.14);const h=Math.min(1,shown[i]/top)*H;g.fillStyle='#4a74d8';g.fillRect(i*W/bins+1,H-h,W/bins-2,h)}
    g.strokeStyle=C.coral;g.lineWidth=3.5;g.beginPath();for(let x=lo;x<=3.8;x+=.05)g.lineTo(X(x),H-Math.exp(-x*x/2)/2.5066/top*H);g.stroke();
    g.fillStyle=C.line;g.fillRect(0,H,W,1.5);for(const v of[-3,-2,-1,0,1,2,3])text(g,v,X(v),H+15,{c:C.soft,z:14,a:'center'});
    const lx=X(1.25);text(g,'Normal curve',Math.min(lx,W-100),H-Math.exp(-.78)/2.5066/top*H-14,{c:C.coral,z:15,w:600});
    $('#cltD').textContent=D.toFixed(3);$('#cltC').textContent=tot.toLocaleString('en-IN')}});

/* ---------- Research: finite-horizon Q-learning against the exact answer ---------- */
scene('ql',api=>{
  const n=5,HZ=8,A=[[0,-1],[1,0],[0,1],[-1,0]],goal=4,pit=[7,12,18],S=n*n,id=(h,s,a)=>(h*S+s)*4+a;
  const move=(s,a)=>{const x=clamp(s%n+A[a][0],0,n-1),y=clamp((s/n|0)+A[a][1],0,n-1);return y*n+x},rew=s=>s===goal?1:pit.includes(s)?-1:0,end=s=>s===goal||pit.includes(s);
  const best=(Q,h,s)=>h>=HZ||end(s)?0:Math.max(Q[id(h,s,0)],Q[id(h,s,1)],Q[id(h,s,2)],Q[id(h,s,3)]);
  const Qs=new Float64Array(HZ*S*4);for(let h=HZ-1;h>=0;h--)for(let s=0;s<S;s++)for(let a=0;a<4;a++){let v=0;for(let b=0;b<4;b++){const p=(b===a?.8:0)+.05,z=move(s,b);v+=p*(rew(z)+best(Qs,h+1,z))}Qs[id(h,s,a)]=v}
  let Q,N,ep,curve,hold;const free=[...Array(S).keys()].filter(s=>!end(s));
  const reset=()=>{Q=new Float64Array(HZ*S*4);N=new Float64Array(HZ*S*4);ep=0;curve=[];hold=0;rec()};
  const err=()=>{let e=0;for(let h=0;h<HZ;h++)for(const s of free)for(let a=0;a<4;a++)e=Math.max(e,Math.abs(Q[id(h,s,a)]-Qs[id(h,s,a)]));return e};
  const rec=()=>curve.push([ep,err()]);
  const play=()=>{let s=free[Math.random()*free.length|0];for(let h=0;h<HZ&&!end(s);h++){const a=Math.random()*4|0,b=Math.random()<.8?a:Math.random()*4|0,z=move(s,b),k=id(h,s,a);N[k]++;Q[k]+=(rew(z)+best(Q,h+1,z)-Q[k])/N[k]**.75;s=z}ep++};
  const MAX=300000;const run=m=>{for(let i=0;i<m&&ep<MAX;i++)play();rec()};
  reset();if(still)while(ep<MAX)run(Math.max(4,ep*.06));$('#qlRun').onclick=()=>{reset();if(still)while(ep<MAX)run(Math.max(4,ep*.06));api.redraw()};
  return(t,dt)=>{const g=api.g,W=api.W,H=api.H;if(dt){if(ep<MAX)run(Math.max(1,Math.min(2600,ep*.022)));else if((hold+=dt)>7)reset()}
    const side=W<560,z=side?Math.min(W*.56,H*.5):Math.min(W*.44,H-40),c=z/n,oy=side?0:(H-z)/2;
    for(let s=0;s<S;s++){const x=s%n*c,y=oy+(s/n|0)*c,v=best(Q,0,s);g.fillStyle=s===goal?C.coral:pit.includes(s)?'#02030a':`rgb(${mix(16,135,clamp(v))|0},${mix(26,184,clamp(v))|0},${mix(64,255,clamp(v))|0})`;g.beginPath();g.roundRect(x+2,y+2,c-4,c-4,6);g.fill();
      if(s===goal)text(g,'Goal',x+c/2,y+c/2,{c:'#2b0617',z:14,w:700,a:'center'});else if(pit.includes(s))text(g,'Trap',x+c/2,y+c/2,{c:C.soft,z:13,a:'center'});
      else if(ep>30){let b=0;for(let a=1;a<4;a++)if(Q[id(0,s,a)]>Q[id(0,s,b)])b=a;const r=c*.2;g.save();g.translate(x+c/2,y+c/2);g.rotate(Math.atan2(A[b][1],A[b][0]));g.strokeStyle=v>.45?C.night:C.ink;g.lineWidth=2.4;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(-r,0);g.lineTo(r,0);g.moveTo(r*.25,-r*.7);g.lineTo(r,0);g.lineTo(r*.25,r*.7);g.stroke();g.restore()}}
    const x0=side?34:z+66,x1=W-10,y0=side?z+46:46,y1=H-40,X=e=>x0+Math.log10(1+e)/Math.log10(1+MAX)*(x1-x0),Y=e=>y1-clamp(e/2)*(y1-y0);
    text(g,'Largest error',x0,y0-24,{c:C.soft});text(g,'Episodes',x1,H-4-8,{c:C.soft,a:'right',z:14});
    g.strokeStyle=C.line;g.lineWidth=1;for(const v of[0,1,2]){g.beginPath();g.moveTo(x0,Y(v));g.lineTo(x1,Y(v));g.stroke();text(g,v,x0-8,Y(v),{c:C.soft,z:13,a:'right'})}
    for(const[v,l]of[[10,'10'],[1000,'1,000'],[100000,'1 lakh']])if(X(v)<x1-90||v<1e5)text(g,l,X(v),y1+16,{c:C.soft,z:13,a:'center'});
    g.strokeStyle=C.aqua;g.lineWidth=3;g.lineJoin='round';g.beginPath();curve.forEach(([e,v])=>g.lineTo(X(e),Y(v)));g.stroke();const[le,lv]=curve.at(-1);dot(g,X(le),Y(lv),6,C.coral);text(g,lv.toFixed(2),Math.min(X(le),x1-18),Y(lv)-18,{w:700,a:'center',z:16})}});

/* ---------- Projects: three pictures of how the vision models work ---------- */
const sheet=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
scene('vit',api=>{const n=6,S=240,p=S/n;
  const cat=sheet(S,S,g=>{const b=g.createLinearGradient(0,0,0,S);b.addColorStop(0,'#1b2a6b');b.addColorStop(1,'#3b2a78');g.fillStyle=b;g.fillRect(0,0,S,S);const fur='#dfe7ff',tri=(a,c)=>{g.fillStyle=c;g.beginPath();a.forEach(q=>g.lineTo(...q));g.fill()};
    g.fillStyle=fur;g.beginPath();g.ellipse(120,262,84,72,0,0,TAU);g.fill();tri([[46,40],[62,130],[118,80]],fur);tri([[194,40],[178,130],[122,80]],fur);tri([[59,64],[69,108],[96,86]],C.coral);tri([[181,64],[171,108],[144,86]],C.coral);
    g.fillStyle=fur;g.beginPath();g.ellipse(120,138,78,66,0,0,TAU);g.fill();for(const x of[90,150]){g.fillStyle='#2c57c9';g.beginPath();g.ellipse(x,130,14,17,0,0,TAU);g.fill();g.fillStyle='#050816';g.beginPath();g.ellipse(x,130,5,14,0,0,TAU);g.fill()}
    tri([[111,156],[129,156],[120,167]],C.coral);g.strokeStyle='#5563a0';g.lineWidth=3;g.lineCap='round';for(const d of[-1,1]){for(const k of[-8,2,12]){g.beginPath();g.moveTo(120+d*34,164+k*.5);g.lineTo(120+d*84,160+k*1.5);g.stroke()}g.beginPath();g.arc(120+d*9,168,9,0,Math.PI);g.stroke()}});
  /* each patch is compared with the others by its own colours, then softmaxed */
  const px=cat.getContext('2d'),F=[];for(let i=0;i<n*n;i++){const d=px.getImageData(i%n*p,(i/n|0)*p,p,p).data,v=[0,0,0];for(let k=0;k<d.length;k+=4)for(let c=0;c<3;c++)v[c]+=d[k+c]/255/(p*p);F.push(v)}
  const att=q=>{const e=F.map((v,i)=>i===q?0:Math.exp(-((v[0]-F[q][0])**2+(v[1]-F[q][1])**2+(v[2]-F[q][2])**2)*26)),m=Math.max(...e);return e.map(v=>v/m)},Q=[13,15,7,26,20,0,10],W=Q.map(att);
  return t=>{const g=api.g,c=t%(Q.length*1.7+3),open=still?1:out(clamp((c-.9)/1.1))*(1-out(clamp((c-Q.length*1.7-2)/.8))),s=Math.min(api.H,api.W)-8,gap=open*s*.022,z=(s-gap*(n-1))/n,ox=(api.W-s)/2,oy=(api.H-s)/2,at=i=>[ox+(i%n)*(z+gap),oy+(i/n|0)*(z+gap)],k=still?0:Math.floor((c-1.9)/1.7),on=still?1:k>=0&&k<Q.length?clamp(((c-1.9)%1.7)*3)*clamp((1.7-(c-1.9)%1.7)*4):0,a=W[clamp(k,0,Q.length-1)],q=Q[clamp(k,0,Q.length-1)];
    for(let i=0;i<n*n;i++){const[x,y]=at(i);g.globalAlpha=i===q?1:mix(1,.16+.84*a[i],on);g.drawImage(cat,i%n*p,(i/n|0)*p,p,p,x,y,z+.4,z+.4)}g.globalAlpha=1;
    if(on){const[x0,y0]=at(q).map(v=>v+z/2);a.map((v,i)=>[v,i]).sort((u,v)=>v[0]-u[0]).slice(0,7).forEach(([v,i])=>{if(v<.25||i===q)return;const[x1,y1]=at(i).map(v=>v+z/2),mx=(x0+x1)/2-(y1-y0)*.22,my=(y0+y1)/2+(x1-x0)*.22;g.globalAlpha=on*v;g.strokeStyle=C.coral;g.lineWidth=1+2*v;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(mx,my,x1,y1);g.stroke();dot(g,x1,y1,3.5,C.coral)});g.globalAlpha=on;g.strokeStyle=C.coral;g.lineWidth=3;const[x,y]=at(q);g.strokeRect(x-1.5,y-1.5,z+3,z+3);g.globalAlpha=1}}});
scene('gan',api=>{const S=200,bag=(g,k)=>{const P=[f=>{f.moveTo(34,92);f.lineTo(166,92);f.lineTo(182,176);f.quadraticCurveTo(183,188,170,188);f.lineTo(30,188);f.quadraticCurveTo(17,188,18,176);f.closePath()},f=>{f.moveTo(62,92);f.bezierCurveTo(62,8,138,8,138,92)},f=>{f.moveTo(34,92);f.quadraticCurveTo(100,164,166,92)},f=>{f.moveTo(90,122);f.rect(88,118,24,22)}];return P.map(d=>{const q=new Path2D();d(q);return q})[k]};
  const pic=sheet(S,S,g=>{g.fillStyle='#101a44';g.fillRect(0,0,S,S);g.fillStyle='#0a1130';g.beginPath();g.ellipse(100,189,92,8,0,0,TAU);g.fill();g.lineWidth=11;g.strokeStyle='#a83c6c';g.stroke(bag(g,1));g.lineWidth=4;g.strokeStyle='#ffa7c6';g.stroke(bag(g,1));let b=g.createLinearGradient(20,90,180,188);b.addColorStop(0,'#ff9dc0');b.addColorStop(.6,'#e0608f');b.addColorStop(1,'#9c3563');g.fillStyle=b;g.fill(bag(g,0));b=g.createLinearGradient(0,92,0,130);b.addColorStop(0,'#ffc0d6');b.addColorStop(1,'#ea729f');g.fillStyle=b;g.fill(bag(g,2));g.strokeStyle='#8b2d57';g.lineWidth=2;g.stroke(bag(g,2));g.fillStyle='#ffe6b0';g.fill(bag(g,3));g.fillStyle='#b98a3c';g.fillRect(96,124,8,10)});
  const small=document.createElement('canvas'),sg=small.getContext('2d');
  return t=>{const g=api.g,c=still?6.2:t%8.4,z=Math.min((api.W-34)/2,api.H-34),oy=(api.H-z)/2-10,x1=api.W-z,k=z/S;
    g.save();g.translate(0,oy);g.scale(k,k);g.fillStyle='#0a1029';g.fillRect(0,0,S,S);g.strokeStyle=C.ink;g.lineWidth=2.6;g.lineCap='round';for(let i=0;i<4;i++){const p=clamp(c*1.5-i*.55);if(p){g.setLineDash([p*560,900]);g.stroke(bag(g,i))}}g.restore();g.setLineDash([]);
    g.fillStyle='#0a1029';g.fillRect(x1,oy,z,z);const r=clamp((c-2.3)/2.4);if(r){const n=r>=1?S:Math.max(5,Math.round(5*2**(r*4.4)));small.width=small.height=n;sg.imageSmoothingEnabled=true;sg.drawImage(pic,0,0,n,n);g.imageSmoothingEnabled=r>=1;g.globalAlpha=clamp(r*5);g.drawImage(small,x1,oy,z,z);g.globalAlpha=1;g.imageSmoothingEnabled=true}
    const m=5,q=z/m;if(c>4.9&&c<7.9)for(let i=0;i<m*m;i++){const d=(c-4.9)*17-i;if(d<0)continue;g.globalAlpha=still?.45:.85*clamp(1-(d-3)/9)+.12;g.strokeStyle=C.aqua;g.lineWidth=2;g.strokeRect(x1+i%m*q+2,oy+(i/m|0)*q+2,q-4,q-4)}g.globalAlpha=1;
    const f=clamp((c-1.9)*2)*clamp((5-c)*2),mx=z+(x1-z)/2;for(let i=0;i<3;i++){g.globalAlpha=still?.8:f*clamp(1.2-Math.abs((c*2.4)%1.6-.2-i*.4)*2.2)+.2;dot(g,mx-8+i*8,oy+z/2,2.8,C.coral)}g.globalAlpha=1;text(g,'Sketch',z/2,oy+z+18,{c:C.soft,a:'center'});text(g,c>4.9&&c<7.9?'Judged by patch':'Image',x1+z/2,oy+z+18,{c:C.soft,a:'center'})}});
scene('vid',api=>{const n=5,run=(g,x,y,s,ph)=>{const J=(ax,ay,a,l)=>[ax+Math.sin(a)*l,ay+Math.cos(a)*l],hip=[x-s*.02,y+s*.08+Math.abs(Math.sin(ph))*-s*.05],neck=[hip[0]+s*.09,hip[1]-s*.3],L=(...q)=>{g.beginPath();q.forEach(v=>g.lineTo(...v));g.stroke()};g.strokeStyle=C.ink;g.lineWidth=Math.max(2,s*.055);g.lineCap=g.lineJoin='round';L(hip,neck);dot(g,neck[0]+s*.04,neck[1]-s*.1,s*.085,C.ink);
      for(const d of[0,Math.PI]){const a=Math.sin(ph+d)*.85,kn=J(...hip,a+.2,s*.19);L(hip,kn,J(...kn,a-.35-.7*Math.max(0,Math.cos(ph+d)),s*.2));const b=Math.sin(ph+d+Math.PI)*.8,el=J(neck[0],neck[1]+s*.04,b,s*.14);L([neck[0],neck[1]+s*.04],el,J(...el,b+1.2,s*.13))}};
  return t=>{const g=api.g,W=api.W,H=api.H,gap=8,w=(W-gap*(n-1))/n,h=Math.min(w*1.2,92),c=still?9:t*1.25%(n+3.2),y1=h+18,y2=H-62;
    for(let i=0;i<n;i++){const x=i*(w+gap),on=clamp(c-i),hit=clamp(1-Math.abs(c-i-.5)*1.3);g.fillStyle=`rgb(${mix(10,30,hit)|0},${mix(16,44,hit)|0},${mix(41,104,hit)|0})`;g.beginPath();g.roundRect(x,0,w,h,6);g.fill();g.strokeStyle=C.line;g.lineWidth=1.5;g.beginPath();g.moveTo(x+6,h-9);g.lineTo(x+w-6,h-9);g.stroke();run(g,x+w/2,h*.5,Math.min(w,h)*.95,i*1.15+(still?0:t*3.2));
      const m=6,bh=(y2-y1-26)/m;for(let j=0;j<m;j++){const v=.2+.8*Math.abs(Math.sin(i*2.3+j*4.1));g.globalAlpha=mix(.12,1,out(clamp(on*2-j*.12)))*mix(.35,1,v);g.fillStyle=C.aqua;const bw=w*.62*v;g.beginPath();g.roundRect(x+w/2-bw/2,y1+j*bh,bw,Math.max(2,bh-3),2);g.fill()}g.globalAlpha=1;
      const l=clamp(c-i-.55);if(i<n-1){g.strokeStyle=C.line;g.lineWidth=3;g.beginPath();g.moveTo(x+w*.8,y2+4);g.lineTo(x+w+gap+w*.2,y2+4);g.stroke();const u=clamp(c-i-.8);if(u>0){g.strokeStyle=C.coral;g.beginPath();g.moveTo(x+w*.8,y2+4);g.lineTo(x+w*.8+(gap+w*.4)*u,y2+4);g.stroke()}}
      g.fillStyle=l?C.coral:'#1b2654';g.globalAlpha=l?mix(.5,1,l):1;g.beginPath();g.roundRect(x+w*.2,y2-12,w*.6,32,8);g.fill();g.globalAlpha=1}
    const done=c>n+.3;text(g,'LSTM reads the frames in order',0,H-14,{c:C.soft,z:14});if(done)text(g,'Running',W,H-14,{c:C.coral,z:16,w:700,a:'right'})}});

/* ---------- Projects ---------- */
scene('beam',api=>{const D=7,B=4;let tree=[],age=99;const grow=()=>{tree=[[{y:.5,s:0,k:1}]];for(let d=1;d<=D;d++){const kids=[];tree[d-1].forEach((p,i)=>{if(p.k)for(let b=0;b<3;b++)kids.push({p:i,s:p.s+Math.random(),k:0})});kids.forEach((c,i)=>c.y=(i+.5)/kids.length);[...kids].sort((a,b)=>b.s-a.s).slice(0,B).forEach(c=>c.k=1);tree.push(kids)}let i=tree[D].findIndex(c=>c.s===Math.max(...tree[D].map(k=>k.s)));for(let d=D;d>=0;d--){tree[d][i].w=1;i=tree[d][i].p}age=0};grow();
  return(t,dt)=>{age+=dt;if(age>11)grow();const g=api.g,W=api.W,H=api.H-30,f=still?99:age*1.15,X=d=>16+d*(W-32)/D,Y=y=>10+y*(H-20);
    for(let d=1;d<=D;d++)tree[d].forEach(c=>{const p=tree[d-1][c.p],a=clamp(f-d+1);if(!a)return;const e=out(a),win=c.w&&f>D+.6;g.globalAlpha=c.k?1:clamp(1.3-(f-d)*.9,.16,.8);g.strokeStyle=win?C.coral:c.k?C.aqua:'#5a6db0';g.lineWidth=win?4:c.k?2.2:1.2;const x0=X(d-1),y0=Y(p.y),x1=mix(x0,X(d),e),y1=mix(y0,Y(c.y),e);g.beginPath();g.moveTo(x0,y0);g.bezierCurveTo(mix(x0,x1,.5),y0,mix(x0,x1,.5),y1,x1,y1);g.stroke();dot(g,x1,y1,win?6:c.k?4.5:2.6,win?C.coral:c.k?C.aqua:'#5a6db0')});g.globalAlpha=1;dot(g,X(0),Y(.5),6,C.ink);
    text(g,'First piece',8,H+16,{c:C.soft});text(g,'Best order found',W-4,H+16,{c:f>D+.6?C.coral:C.soft,a:'right',w:600})}});

scene('tick',api=>{let m=1,share=.17,ps=[],due=0;const bt=$$('#tickMode button');bt.forEach((b,i)=>b.onclick=()=>{m=i;bt.forEach((c,j)=>{c.classList.toggle('on',i===j);c.setAttribute('aria-pressed',i===j)});api.redraw()});
  const mk=u=>({u,l:Math.random(),r:Math.random(),v:.8+Math.random()*.4});for(let i=0;i<150;i++)ps.push(mk(Math.random()));
  return(t,dt)=>{const g=api.g,W=api.W,H=api.H,goal=m?.17:.46;share=dt?mix(share,goal,.05):goal;const cx=W*.4,sp=u=>u*u*(3-2*u),band=H-60,cut=30+band*(1-share);
    ps.forEach((p,i)=>{p.u+=dt*.2*p.v;if(p.u>1)ps[i]=p=mk(0);const man=p.r>1-share,ty=man?mix(cut+16,H-34,p.l):mix(36,cut-10,p.l),sy=H/2+(p.l-.5)*H*.24,x=p.u*(W-150),k=sp(clamp((x-cx*.75)/(W*.3))),y=mix(sy,ty,k);g.fillStyle=k<.05?C.ink:man?C.coral:C.aqua;g.beginPath();g.roundRect(x,y-4,14,8,3);g.fill()});
    const ax=W-128;g.fillStyle=C.aqua;g.fillRect(ax-10,30,4,cut-34);g.fillStyle=C.coral;g.fillRect(ax-10,cut+2,4,H-32-cut);
    const y1=(30+cut)/2,y2=Math.min(H-34,(cut+H-30)/2);text(g,Math.round((1-share)*100)+'%',ax,y1-12,{z:28,w:700});text(g,'routed by model',ax,y1+13,{c:C.soft});text(g,Math.round(share*100)+'%',ax,y2-10,{z:28,w:700});text(g,'to a person',ax,y2+14,{c:C.soft});text(g,'Tickets in',0,H/2-H*.12-22,{c:C.soft})}});

scene('agents',api=>{const N=[['Planner',.09,.5],['Researcher',.33,.17],['Researcher',.33,.5],['Researcher',.33,.83],['Supervisor',.57,.5],['Writer',.72,.83],['Critic',.91,.62],['Fact-checker',.88,.36],['Publish',.72,.12]],
  /* one run: plan, research, write, review, revise once, review again, publish */
  S=[[[0,1],[0,2],[0,3]],[[1,4],[2,4],[3,4]],[[4,5]],[[5,6],[5,7]],[[6,4],[7,4]],[[4,5]],[[5,6],[5,7]],[[6,4],[7,4]],[[4,8]]],E=[...new Set(S.flat().map(String))].map(e=>e.split(',').map(Number));
  return t=>{const g=api.g,W=api.W,H=api.H,z=W<440?13:15,c=still?8.9:t*.85%(S.length+1.6),k=Math.min(S.length-1,Math.floor(c)),u=clamp((c-k)*1.35),P=i=>[N[i][1]*W,16+N[i][2]*(H-36)],now=c<S.length?S[k].map(String):[],hot=new Set(c<S.length?S[k].map(e=>e[u>.92?1:0]):[8]);
    const bend=(a,b)=>{const[x0,y0]=P(a),[x1,y1]=P(b);return[(x0+x1)/2-(y1-y0)*.12,(y0+y1)/2+(x1-x0)*.12]};
    E.forEach(([a,b])=>{const on=now.includes(a+','+b),[x0,y0]=P(a),[x1,y1]=P(b),[mx,my]=bend(a,b);g.strokeStyle=on?C.aqua:C.line;g.lineWidth=on?2.4:1.4;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(mx,my,x1,y1);g.stroke();if(on)for(const d of[0,.07,.14]){const v=clamp(out(u)-d),w=1-v;g.globalAlpha=1-d*5;dot(g,w*w*x0+2*w*v*mx+v*v*x1,w*w*y0+2*w*v*my+v*v*y1,5-d*14,C.coral)}g.globalAlpha=1});
    N.forEach(([l],i)=>{const[x,y]=P(i),on=hot.has(i);g.font=`600 ${z}px ${FT}`;const w=g.measureText(l).width+18,h=30,X=clamp(x,w/2+1,W-w/2-1);g.fillStyle=on?C.coral:'#101a44';g.beginPath();g.roundRect(X-w/2,y-h/2,w,h,8);g.fill();g.strokeStyle=on?C.coral:'#33488c';g.lineWidth=1.3;g.stroke();text(g,l,X,y+1,{c:on?'#2b0617':C.ink,z,w:600,a:'center'})})}});

scene('flow',api=>{const st=[['Raw files','#5a6db0'],['Bronze','#c98a5b'],['Silver','#d3dbee'],['Gold','#f0c65a'],['Dashboard',C.aqua]],ps=Array.from({length:130},()=>({u:Math.random(),l:Math.random()*2-1,v:.75+Math.random()*.5}));
  return(t,dt)=>{const g=api.g,W=api.W,H=api.H,cy=H/2,n=st.length,X=i=>W*(i+.5)/n,spread=x=>{const s=clamp((x/W*n-.5)/(n-1));return mix(H*.3,H*.05,s)};
    ps.forEach(p=>{p.u=(p.u+dt*.085*p.v)%1;const x=p.u*W,s=clamp(Math.floor(x/W*n),0,n-1),wob=(1-clamp(x/W*1.5))*Math.sin(t*2+p.l*20)*9;dot(g,x,cy+p.l*spread(x)+wob,3.2,st[s][1])});
    st.forEach(([l,c],i)=>{const h=spread(X(i))+16;g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.moveTo(X(i),cy-h);g.lineTo(X(i),cy+h);g.stroke();const y=i%2?cy-h-16:cy+h+18;text(g,l,X(i),y,{a:'center',w:600,z:W<460?14:16})})}});

$$('#filters button').forEach((b,_,all)=>b.onclick=()=>{const f=b.dataset.f,go=()=>{all.forEach(c=>{c.classList.toggle('on',c===b);c.setAttribute('aria-pressed',c===b)});$$('[data-area]').forEach(a=>a.hidden=f!=='all'&&!a.dataset.area.split(' ').includes(f));$$('.grp').forEach(g=>g.hidden=!g.querySelector('[data-area]:not([hidden])'))};document.startViewTransition&&!still?document.startViewTransition(go):go()});

/* ---------- Skills: an attention map between skills and projects ---------- */
if($('#att')){
  const pr={nest:'NestPack',vir:'Viralize',tix:'IT Ticket Intelligence',flow:'Flowlytics AI',risk:'Credit Risk',meet:'Meeting Intelligence',vit:'Vision Transformer',pix:'Sketch-to-Image GAN',vid:'Video classification',agent:'Agentic Research Studio',veri:'VeriCast',iiser:'Q-learning proof',mart:'Convergence-rate paper'};
  const sk={'Python':'nest vir tix flow risk meet vit pix vid agent veri','TensorFlow':'vid','PyTorch':'nest vit pix','Scikit-learn':'vir tix risk','XGBoost':'risk','LightGBM':'vir','SHAP':'tix risk','SQL':'flow vir','Snowflake':'flow','dbt':'flow','Airflow':'flow','DuckDB':'flow','FastAPI':'risk agent veri','Streamlit':'vir tix flow meet vit','Docker':'nest agent','LangChain':'meet agent veri','LangGraph':'agent veri','FAISS':'veri','OpenCV':'vit pix vid','Gradio':'pix vid','Attention':'nest vir tix vit','EfficientNet':'vid','LSTM':'vid','Transfer learning':'vid','Generative models':'pix','LLMs':'tix flow meet agent veri','RAG':'tix flow meet agent veri','Clustering':'vir tix','Neural networks':'nest vit pix vid','Reinforcement learning':'nest iiser mart','Markov decision processes':'iiser','Dynamic programming':'iiser','Combinatorial optimisation':'nest','Computational geometry':'nest','Probability':'iiser mart'};
  const A=$('#att'),svg=A.querySelector('svg'),mk=(k,l)=>`<button type="button" data-k="${k}" aria-pressed="false">${l}</button>`;
  $('#attS').innerHTML=Object.keys(sk).map(k=>mk(k,k)).join('');$('#attP').innerHTML=Object.entries(pr).map(([k,l])=>mk(k,l)).join('');
  const sb=k=>A.querySelector(`#attS [data-k="${k}"]`),pb=k=>A.querySelector(`#attP [data-k="${k}"]`);let cur=['s','Attention'],auto=!still;
  const show=(anim=true)=>{const[ty,k]=cur,S=ty==='s'?[k]:Object.keys(sk).filter(s=>sk[s].split(' ').includes(k)),P=ty==='s'?sk[k].split(' '):[k];
    A.querySelectorAll('button').forEach(b=>{const on=b.parentNode.id==='attS'?S.includes(b.dataset.k):P.includes(b.dataset.k);b.classList.toggle('on',on);b.setAttribute('aria-pressed',b===(ty==='s'?sb(k):pb(k)))});
    $('#attT').textContent=ty==='s'?`${k}: used in ${P.length} project${P.length>1?'s':''}`:`${pr[k]}: ${S.length} skills`;
    const r=A.getBoundingClientRect();svg.innerHTML=S.flatMap(s=>P.map(p=>{const a=sb(s).getBoundingClientRect(),b=pb(p).getBoundingClientRect(),x0=a.left+a.width/2-r.left,y0=a.bottom-r.top,x1=b.left+b.width/2-r.left,y1=b.top-r.top,h=(y1-y0)*.55;return`<path pathLength="1" stroke-dasharray="1" d="M${x0} ${y0}C${x0} ${y0+h} ${x1} ${y1-h} ${x1} ${y1}"/>`})).join('');
    if(anim&&!still)svg.querySelectorAll('path').forEach((p,i)=>p.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:800,delay:i*40,easing:'cubic-bezier(.3,.7,.2,1)',fill:'backwards'}))};
  A.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;auto=false;cur=[b.parentNode.id==='attS'?'s':'p',b.dataset.k];show()});
  const tour=[['s','Attention'],['p','flow'],['s','Reinforcement learning'],['p','vir'],['s','Neural networks'],['p','veri'],['s','Python']];let ti=0;
  setInterval(()=>{if(auto&&!still&&!document.hidden&&A.offsetParent&&!A.matches(':focus-within')){cur=tour[ti=(ti+1)%tour.length];show()}},3600);
  const so=new ResizeObserver(()=>show(false));so.observe(A);document.fonts?.ready.then(()=>show(false));
}

/* ---------- Education ---------- */
scene('path',api=>t=>{const g=api.g,W=api.W,H=api.H,ev=[[2020.4,'ICSE'],[2022.4,'ISC'],[2023.6,'NIT Warangal'],[2025.4,'IISER Bhopal'],[2026.4,'IISc'],[2027.4,'Graduation']],d=new Date,x0=30,x1=W-46,X=y=>x0+(y-2020.4)/7*(x1-x0),Y=x=>{const u=(x-x0)/(x1-x0);return H-46-(H-96)*u**1.5-Math.sin(u*9)*5},now=X(Math.min(2027.4,d.getFullYear()+d.getMonth()/12+d.getDate()/365)),go=still?1:out(t/2.6),hx=mix(x0,now,go);
  g.lineWidth=3;g.lineCap='round';g.setLineDash([2,9]);g.strokeStyle=C.line;g.beginPath();for(let x=x0;x<=x1;x+=3)g.lineTo(x,Y(x));g.stroke();g.setLineDash([]);
  g.strokeStyle=C.aqua;g.lineWidth=4;g.beginPath();for(let x=x0;x<=hx;x+=3)g.lineTo(x,Y(x));g.stroke();
  ev.forEach(([y,l],i)=>{const x=X(y),on=x<=hx;dot(g,x,Y(x),7,on?C.aqua:C.line);dot(g,x,Y(x),3,C.deep);const small=W<620;if(!small||i%2===0||i===5)text(g,small?String(y|0):`${l}, ${y|0}`,x,Y(x)+(i%2?-24:26),{c:on?C.ink:C.soft,a:i===0?'left':i===5?'right':'center',z:14});});
  const q=.5+.5*Math.sin(t*3);g.globalAlpha=.25;dot(g,hx,Y(hx),12+q*8,C.coral);g.globalAlpha=1;dot(g,hx,Y(hx),8,C.coral)});
$$('[data-n]').forEach(d=>{const v=+d.dataset.n,p=(d.dataset.n.split('.')[1]||'').length;if(still)return;const o=new IntersectionObserver(e=>{if(!e[0].isIntersecting)return;o.disconnect();const s=performance.now(),f=n=>{const k=out((n-s)/1500);d.textContent=(v*k).toFixed(p);if(k<1)requestAnimationFrame(f);else d.textContent=d.dataset.n};requestAnimationFrame(f)});o.observe(d)});

/* ---------- Contact: slow ribbons of light ---------- */
scene('wave',api=>{let m=.5,tm=.5;api.cv.parentNode.addEventListener('pointermove',e=>{const r=api.cv.getBoundingClientRect();tm=(e.clientX-r.left)/r.width});
  return t=>{const g=api.g,W=api.W,H=api.H,n=26;m=mix(m,tm,.03);g.lineWidth=1.3;for(let i=0;i<n;i++){const k=i/(n-1),gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(127,178,255,0)');gr.addColorStop(clamp(m*.6+.2),`rgba(${mix(127,255,k)|0},${mix(178,134,k)|0},${mix(255,176,k)|0},${.12+.55*Math.sin(k*Math.PI)})`);gr.addColorStop(1,'rgba(127,178,255,0)');g.strokeStyle=gr;g.beginPath();
    for(let x=0;x<=W;x+=10){const u=x/W,a=Math.sin(u*Math.PI);g.lineTo(x,H-125+(k-.5)*70*Math.sin(u*4.2+t*.22)+a*(Math.sin(u*5+t*.45+k*1.7)*44+Math.sin(u*9-t*.3+k*3.2)*16))}g.stroke()}}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy]');if(!b)return;try{await navigator.clipboard.writeText(b.dataset.copy);b.textContent='Copied'}catch{b.textContent='Select to copy'}setTimeout(()=>b.textContent='Copy',1800)});

/* ---------- Pause motion, on every page ---------- */
function setStill(v){still=v;store.set('still',v?'1':'0');document.documentElement.classList.toggle('still',v);const b=$('#motion');if(b)b.textContent=v?'Play motion':'Pause motion';live.forEach(a=>a.redraw())}
document.documentElement.classList.toggle('still',still);
if($('#motion')){$('#motion').textContent=still?'Play motion':'Pause motion';$('#motion').onclick=()=>setStill(!still)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)live.forEach(a=>a.redraw())});

/* ---------- Preview build only: all tabs live in one file and the address after # picks one ---------- */
if(views.length>1){const go=()=>{const h=location.hash.slice(1),v=views.find(m=>m.dataset.page===h)||views[0];const sw=()=>{views.forEach(m=>m.hidden=m!==v);$$('.tabs a').forEach(a=>a.getAttribute('href')==='#'+v.dataset.page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));scrollTo(0,0)};document.startViewTransition&&!still&&document.readyState==='complete'?document.startViewTransition(sw):sw()};addEventListener('hashchange',go);go()}
$('.tabs [aria-current]')?.scrollIntoView({block:'nearest',inline:'center'});
}
