import * as T from 'three';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js';
import * as C from './chars.js';
import {build,makeRain,NOISE,FOG} from './world.js';
const q=new URLSearchParams(location.search),W=+(q.get('w')||540),H=W*16/9;
for(const[f,s]of[['Pacifico','pacifico/files/pacifico'],['BVN','be-vietnam-pro/files/be-vietnam-pro']])for(const u of['latin','latin-ext','vietnamese']){
 const ff=new FontFace(f,`url(node_modules/@fontsource/${s}-${u}-${f==='BVN'?800:400}-normal.woff2)`,{unicodeRange:{latin:'U+0000-00FF',  'latin-ext':'U+0100-0101,U+0104-0127,U+012A-0167',vietnamese:'U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+1EA0-1EF9'}[u],weight:f==='BVN'?'800':'400'});document.fonts.add(await ff.load());}
const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.setSize(W,H,false);document.body.append(r.domElement);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.NoToneMapping;
const scene=new T.Scene();scene.fog=new T.FogExp2(FOG,.0155);const world=build(scene),rain=makeRain();scene.add(rain);
const cam=new T.PerspectiveCamera(40,9/16,.05,400);
const lerp=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},V=(...a)=>new T.Vector3(...a);
const eio=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2, hash=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};

// ---------- 2D actors: canvas -> inked plane lit by the 3D scene (tint + rim), redrawn on twos
const S=1.78/815;
const actorMat=tex=>new T.ShaderMaterial({transparent:true,side:T.DoubleSide,uniforms:{m:{value:tex},tint:{value:new T.Color(1,1,1)},rim:{value:new T.Color(0,0,0)},rd:{value:new T.Vector2(1,.4)},px:{value:new T.Vector2()},seed:{value:0},boil:{value:1},fogK:{value:1},sat:{value:1},fogC:{value:FOG}},
 vertexShader:'varying vec2 v;varying float d;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);d=-p.z;gl_Position=projectionMatrix*p;}',
 fragmentShader:NOISE+`uniform sampler2D m;uniform vec3 tint,rim,fogC;uniform vec2 rd,px;uniform float seed,boil,fogK,sat;varying vec2 v;varying float d;
 void main(){vec2 g=v/px;vec2 u=v+(vec2(vn(g*.06+seed*17.),vn(g*.06+seed*17.+90.))-.5)*px*1.7*boil;vec4 c=texture2D(m,u);if(c.a<.06)discard;c.rgb/=max(c.a,.001)>.999?1.:1.;
  float a2=texture2D(m,u+rd*px*5.).a;float e=(1.-a2)*c.a;vec3 k=c.rgb*tint;k=mix(vec3(dot(k,vec3(.3,.6,.1))),k,sat);k+=rim*e*(.25+c.rgb);
  k=mix(k,fogC,(1.-exp(-pow(d*.0155,2.)))*fogK);gl_FragColor=vec4(k,c.a);}`});
class Actor{constructor(x0,y0,w,h,res,draw){Object.assign(this,{x0,y0,w,h,res,draw});this.k=document.createElement('canvas');this.k.width=w*res;this.k.height=h*res;this.c=this.k.getContext('2d');this.t=new T.CanvasTexture(this.k);this.t.colorSpace=T.SRGBColorSpace;this.t.anisotropy=4;
  this.mesh=new T.Mesh(new T.PlaneGeometry(w*S,h*S).translate((x0+w/2)*S,-(y0+h/2)*S,0),actorMat(this.t));this.u=this.mesh.material.uniforms;this.u.px.value.set(1/w,1/h);scene.add(this.mesh);this.mesh.visible=false;this.mesh.renderOrder=5;this.size=1;}
 show(t,pos,{size=1,tint='#fff',tk=1,rim='#000',rk=1,rd=[1,.4],face=true,flip=1,rot=0,sat=1,boil=1,...st}={}){const m=this.mesh;m.visible=true;m.position.copy(pos);m.scale.set(size*flip,size,1);m.rotation.set(0,0,0);if(face)m.rotation.y=Math.atan2(cam.position.x-pos.x,cam.position.z-pos.z);if(rot)m.rotateZ(rot);
  this.u.tint.value.set(tint).multiplyScalar(tk);this.u.rim.value.set(rim).multiplyScalar(rk);this.u.rd.value.set(rd[0]*flip,rd[1]);this.u.sat.value=sat;this.u.boil.value=boil;const f=Math.floor(t*12+1e-4);this.u.seed.value=hash(Math.floor(f/2));
  const c=this.c;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.k.width,this.k.height);c.setTransform(this.res,0,0,this.res,-this.x0*this.res,-this.y0*this.res);this.draw(c,f/12,st);this.t.needsUpdate=true;}}
const A={
 walk:new Actor(-260,-1010,600,1030,2.4,(c,t,s)=>C.boyWalk(c,t*6.6,s)),
 stand:new Actor(-330,-1040,640,1060,2.4,(c,t,s)=>C.boyStand(c,{br:Math.sin(t*2.2),...s})),
 pairCU:new Actor(-190,-850,420,420,5.5,(c,t,s)=>C.embrace(c,{br:Math.sin(t*1.8),sway:Math.sin(t*1.5),...s})),
 pair:new Actor(-190,-900,420,915,3,(c,t,s)=>C.embrace(c,{br:Math.sin(t*1.8),sway:Math.sin(t*1.5),...s})),
 face:new Actor(-250,-170,500,560,4,(c,t,s)=>C.bust(c,s.who||'boy',{sway:Math.sin(t*2),wob:Math.sin(t*9),...s})),
 umb:new Actor(-260,-110,520,470,1.4,(c,t,s)=>C.umbrella(c,0,0)),
 boq:new Actor(-130,-190,260,310,5,(c,t,s)=>C.bouquet(c,0,0,1,0,s.drop||0)),
};
// ---------- memories
const PW=.9,PH=1.1,mem=[];
for(let i=0;i<9;i++){const k=document.createElement('canvas');k.width=600;k.height=733;const c=k.getContext('2d');c.fillStyle='#fffaf0';c.fillRect(0,0,600,733);c.save();c.translate(36,36);c.beginPath();c.rect(0,0,528,570);c.clip();C.memory(c,i%6,528,570);c.restore();C.heart(c,300,668,24);
 const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const halves=[-1,1].map(s=>{const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,uniforms:{m:{value:t},s:{value:s},sat:{value:1},k:{value:1},op:{value:1},tear:{value:0}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:NOISE+'uniform sampler2D m;uniform float s,sat,k,op,tear;varying vec2 v;void main(){vec2 u=v;if(!gl_FrontFacing)u.x=1.-u.x;float e=.5+(vn(vec2(v.y*7.,3.))-.5)*.28+(vn(vec2(v.y*38.,9.))-.5)*.05;float q=(v.x-e)*s;if(tear>0.&&q<0.)discard;vec3 c=texture2D(m,u).rgb;if(tear>0.&&q<.022)c=vec3(.95);float g=dot(c,vec3(.3,.59,.11));c=mix(vec3(g)*vec3(.62,.68,.9),c,sat);gl_FragColor=vec4(c*k,op);}'});const h=new T.Mesh(new T.PlaneGeometry(PW,PH),m);h.renderOrder=6;scene.add(h);h.visible=false;return h;});mem.push(halves);}
// ---------- petals
const pg=new T.SphereGeometry(.05,14,7,0,Math.PI*2,0,1.25);pg.scale(1,.45,1.35);const pet=new T.InstancedMesh(pg,new T.MeshLambertMaterial({color:'#ff3355',emissive:'#a3132f',emissiveIntensity:.55,side:T.DoubleSide}),90);pet.frustumCulled=false;pet.visible=false;scene.add(pet);
const O=new T.Object3D();
function petals(t,o,n,{burst=1,up=1.5,g=1.6,sp=1.1}={}){pet.visible=true;pet.count=n;for(let i=0;i<n;i++){const a=hash(i)*6.283,v=.25+hash(i+50)*sp,u=.5+hash(i+90)*up,dr=1-Math.exp(-t*1.6);
  let y=o.y+u*t*burst-.5*g*t*t*(.45+hash(i+7)*.5);const x=o.x+Math.cos(a)*v*dr+Math.sin(t*2+i)*.05,z=o.z+Math.sin(a)*v*dr;const l=y<.03;y=Math.max(y,.025);O.position.set(x,y,z);l?O.rotation.set(.1*hash(i),a*3,.15):O.rotation.set(t*3+i,i+t*2,t*2.4+i*2);O.scale.setScalar(.42+hash(i+31)*.45);O.updateMatrix();pet.setMatrixAt(i,O.matrix);}pet.instanceMatrix.needsUpdate=true;}

// ---------- post
const hf={type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace},rt=new T.WebGLRenderTarget(W,H,{...hf,samples:4}),bg=new T.WebGLRenderTarget(W,H,{...hf,samples:4}),bl=new T.WebGLRenderTarget(W/2,H/2,hf);
const bloom=new UnrealBloomPass(new T.Vector2(W/2,H/2),.5,.55,.95);
const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const blurQ=new FullScreenQuad(new T.ShaderMaterial({uniforms:{m:{value:bg.texture},rad:{value:.01}},vertexShader:vs,fragmentShader:'uniform sampler2D m;uniform float rad;varying vec2 v;void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<56;i++){float f=float(i)+.5;float r=sqrt(f/56.),a=f*2.39996;vec3 c=min(texture2D(m,v+vec2(cos(a),sin(a)*.5625)*r*rad).rgb,vec3(6.));float k=1.+dot(c,vec3(.6));s+=c*k;w+=k;}gl_FragColor=vec4(s/w,1.);}'}));
const copyQ=new FullScreenQuad(new T.ShaderMaterial({uniforms:{m:{value:bl.texture}},depthTest:false,depthWrite:false,vertexShader:vs,fragmentShader:'uniform sampler2D m;varying vec2 v;void main(){gl_FragColor=vec4(texture2D(m,v).rgb,1.);}'}));
const fin=new FullScreenQuad(new T.ShaderMaterial({uniforms:{m:{value:rt.texture},t:{value:0},fade:{value:1},sat:{value:1},exp_:{value:1},ca:{value:0},flash:{value:0}},vertexShader:vs,fragmentShader:NOISE+`uniform sampler2D m;uniform float t,fade,sat,exp_,ca,flash;varying vec2 v;
 vec3 tm(vec3 x){return mix(x,.72+.28*(1.-exp(-(x-.72)/.28)),step(.72,x));}
 void main(){vec2 d=v-.5;vec3 c=vec3(texture2D(m,v+d*(.0016+ca)).r,texture2D(m,v).g,texture2D(m,v-d*(.0016+ca)).b)*exp_;
 c=tm(c);c=mix(vec3(dot(c,vec3(.25,.6,.15))),c,sat);c=pow(max(c,0.),vec3(1./2.2));
 c=mix(c,c*c*(3.-2.*c),.22);c+=vec3(.012,.0,.03)*(1.-c);c*=1.-.62*pow(length(d*vec2(.82,1.))*1.32,3.);
 c+=(h21(v*vec2(911.,1613.)+fract(t)*61.)-.5)*.028;c+=flash;gl_FragColor=vec4(c*fade,1.);}`}));

// ---------- direction. cut points follow the sung lines
const CAFE=V(4.35,.14,.9),BOY=V(-1.5,0,2.2),NIGHT='#aab2f0';
let F; // per-frame state
const look=(p,l,f,t,sh=1)=>{cam.position.set(p[0]+Math.sin(t*1.3)*.012*sh,p[1]+Math.sin(t*1.9+1)*.012*sh,p[2]);cam.lookAt(l[0]+Math.sin(t*.9)*.015*sh,l[1]+Math.cos(t*1.1)*.012*sh,l[2]);cam.fov=f;cam.updateProjectionMatrix();cam.updateMatrixWorld();};
const mix3=(a,b,k)=>a.map((x,i)=>lerp(x,b[i],k));
const couple=(t,o={},a=A.pair)=>a.show(t,CAFE,{tint:'#ffe3c4',tk:1.0,rim:'#ffb060',rk:.8,rd:[1,.5],flip:-1,...o});
const shots=[
[0,2.95,(t,u)=>{const k=eio(u*.5+0)*2*.0+ss(0,1,u);look(mix3([.6,11.2,36],[-.4,4.2,25.5],k),mix3([0,7.4,20],[-.9,3.2,12],k),lerp(50,46,k),t);const z=lerp(17.5,14.6,u);A.stand.show(t,V(-1.2,0,z),{back:true,umb:1,tint:NIGHT,tk:.95,rim:'#ffb566',rk:.7,rd:[0,1]});F.blob=[[-1.2,z,.5,1]];F.fade=ss(0,.7,t);}],
[2.95,5.75,(t,u)=>{const z=lerp(12.2,8.6,u);look([1.15,1.35,z+.35],[-4.5,1.28,z-.12],36,t);A.walk.show(t,V(-3.05,0,z),{tint:'#c9c6f6',tk:1,rim:'#ff9ac0',rk:.6,rd:[-1,.4]});F.blob=[[-3.05,z,.55,1]];}],
[5.75,8.95,(t,u)=>{const k=ss(0,1,u);const b=V(-1.75,0,3.6);look(mix3([-3.95,1.5,4.55],[-3.84,1.6,5.05],k),mix3([.5,1.35,2.6],[1.9,1.36,2.2],k),lerp(50,38,k),t);A.stand.show(t,b,{back:true,umb:1,tint:NIGHT,tk:.72,rim:'#ffb566',rk:1.2,rd:[1,.25]});couple(t);F.blob=[[b.x,b.z,.5,1],[4,.9,.5,.6]];}],
[8.95,12.0,(t,u)=>{look(mix3([.7,1.42,2.1],[1.75,1.5,1.55],u),[4.35,1.36,.9],lerp(31,29,u),t);couple(t);F.dof=.011;F.fg=[A.pair];F.exp=1.05;}],
[12.0,15.35,(t,u)=>{const k=ss(0,1,u);const d=lerp(2.5,1.15,k);const p=V(-1.5,1.62,2.2);look([p.x+d,1.6,p.z-.25*d],[p.x,1.55,p.z],2*Math.atan(.62/d)*57.3*lerp(1.1,.86,k),t);
  A.face.show(t,p,{who:'boy',T:lerp(.3,.05,k),open:t<12.35||(t>13.55&&t<13.68)?.75:lerp(1.05,1.22,ss(.1,.35,u)),brow:ss(.1,.6,u),mouth:t<12.5?'flat':'open',tear:ss(.35,.9,u),lookX:.12*Math.sin(Math.floor(t*4)*3),tint:'#d9d4ff',tk:.98,rim:'#ffb566',rk:1.1,rd:[-1,.2]});F.dof=.026;F.fg=[A.face];}],
[15.35,17.25,(t,u)=>{const o=t<16.0?0:ss(16.0,16.25,t)*1.18;look(mix3([1.9,1.6,1.6],[2.25,1.62,1.5],u),[4.3,1.6,.77],lerp(17,14,u),t);couple(t,{E:{open:o,mouth:t<16.3?'smile':'open',brow:ss(16.2,16.6,t),lookX:-.35,blush:.6,T:-.2}},A.pairCU);F.dof=.014;F.fg=[A.pairCU];F.exp=1.05;}],
[17.25,18.8,(t,u)=>{const k=1-Math.pow(1-u,2.2);look(mix3([.7,1.25,2],[2.9,1.0,1.75],k),[-1.5,1.12,2.2],lerp(42,47,k),t);A.stand.show(t,BOY,{E:{open:1.1,brow:1,mouth:'open',tear:1},boq:1,armR:.1,tint:'#c4c4f8',rim:'#ffb566',rk:.9,rd:[-1,.3]});const w=t-17.35,uy=1.55-ss(0,1.15,w)*1.18+Math.sin(w*4)*.04;A.umb.show(t,V(-1.62-w*.35,uy+.5,2.75+w*.35),{size:1,rot:.25+ss(0,1.2,w)*2.1,tint:'#c4c4f8',rim:'#ffb566',rk:.5});F.blob=[[-1.5,2.2,.5,1]];}],
[18.8,25.3,(t,u)=>{const a=lerp(-1.0,.95,u),d=lerp(4.4,3.3,ss(0,.85,u)),p=BOY;look([p.x+Math.sin(a)*d+.0,lerp(1.05,1.75,u),p.z+Math.cos(a)*d],[p.x,lerp(1.2,1.32,u),p.z],44,t);
  const fr=ss(18.8,19.3,t)*(1-ss(24.2,24.6,t));F.freeze=fr;const sat=1-ss(21.6,24.1,t),tear=ss(24.25,25.3,t);
  A.stand.show(t,p,{E:{open:lerp(1,.55,ss(20,23,t)),brow:1,mouth:t>21.5?'sad':'flat',tear:1,stream:ss(22,24.6,t),lookY:.4*ss(20,23,t),lookX:-Math.sin(a)*.5},boq:1,slump:ss(21,24,t),tint:'#d6d0ff',tk:.95,rim:sat>.3?'#ffcf8a':'#8fb0ff',rk:.8,rd:[0,1]});
  mem.forEach((h,i)=>{const ap=ss(18.9+i*.13,19.6+i*.13,t);if(ap<=0)return;const an=a+Math.PI+((i*5%9)/4-1)*1.75-a*.55,R=1.15+.45*hash(i+3),y=.62+(i/8)*1.95+Math.sin(t*1.1+i*2)*.05;
   h.forEach((m,j)=>{const s=j?1:-1;if(j&&tear<=0)return;m.visible=true;m.position.set(p.x+Math.sin(an)*R,y-tear*tear*1.5*(.6+hash(i+j*9)),p.z+Math.cos(an)*R);m.rotation.set(0,0,0);m.rotation.y=Math.atan2(cam.position.x-m.position.x,cam.position.z-m.position.z)+Math.sin(t*.8+i)*.35;m.rotateZ((hash(i)-.5)*.4+s*tear*.75);m.translateX(s*tear*.22);m.scale.setScalar(.62*ap*(1+.6*(1-ap)));const uu=m.material.uniforms;uu.sat.value=sat;uu.tear.value=tear;uu.k.value=lerp(.7,.86,sat);uu.op.value=1;});});
  F.sat=lerp(.72,1.06,sat);F.blob=[[p.x,p.z,.5,1]];F.flash=.32*(1-ss(18.8,19.25,t));}],
[25.3,27.75,(t,u)=>{look(mix3([-.62,.3,4.55],[-.8,.4,4.25],u),[-1.12,lerp(.62,.3,ss(0,.35,u)),2.5],40,t,.5);const w=t-25.3,hit=.62,o=V(-1.05,0,2.85);const y=w<hit?lerp(1.25,.17,(w/hit)**2):.17+Math.max(0,Math.sin((w-hit)*9))*.09*Math.exp(-(w-hit)*5);
  A.stand.show(t,V(-1.45,0,1.75),{E:{open:0,mouth:'sad'},slump:1,tint:'#a9a8e6',tk:.85,rim:'#ffb566',rk:.6,rd:[1,.2]});A.boq.show(t,V(o.x,y+.03,o.z),{size:1.15,rot:lerp(.5,1.85,ss(0,hit,w)),drop:w>hit?2:0,tint:'#efe2ff',tk:.86,rim:'#ffb566',rk:.6});if(w>hit)petals((w-hit)*.75,V(o.x-.15,.2,o.z-.15),80);F.blob=[[o.x,o.z,.32,ss(0,hit,w)],[-1.45,1.75,.45,1]];F.slow=.35;F.sat=.95;}],
[27.75,29.35,(t,u)=>{const p=V(-1.5,1.62,2.2);look([p.x+.35,1.56,p.z+lerp(1.75,1.5,u)],[p.x,1.54,p.z],45,t);A.face.show(t,p,{who:'boy',T:-.12,open:lerp(.55,0,ss(.45,.6,u)),brow:1.05,mouth:'sad',tear:1,stream:lerp(.55,1.05,u),lookY:.6,tint:'#c3c6ff',tk:.95,rim:'#8fc0ff',rk:.8,rd:[1,.4],rot:-.05});F.dof=.028;F.fg=[A.face];F.sat=.88;}],
[29.35,32.5,(t,u)=>{const k=ss(-.15,1,u);look(mix3([-1.1,2.6,7.2],[-.2,12.5,17.5],k),mix3([-1.4,1.2,2.2],[-.3,2.2,0],k),44,t);A.stand.show(t,BOY,{E:{open:0,brow:1,mouth:'sad'},slump:1.3,tint:'#b9bcf6',tk:lerp(1,1.12,k),rim:'#a9c6ff',rk:.9,rd:[0,1]});A.umb.show(t,V(-2.75,.42,3.1),{size:1,rot:2.55,tint:'#c4c4f8',rim:'#fff',rk:.2});A.boq.show(t,V(-1.0,.17,2.75),{size:1.1,rot:1.85,drop:2,tint:'#e8dcff'});petals(4,V(-1.0,.2,2.75),64);F.blob=[[-1.5,2.2,.5,1],[-2.75,3.1,.6,.8]];F.out=t;F.fade=1-ss(31.5,32.4,t);F.sat=.9;}],
];
const phase=[];// rain clock: integrates speed so it can slow and freeze
{let p=0;for(let i=0;i<=33*24;i++){phase.push(p);const t=i/24;let v=1;if(t>=18.8&&t<25.3)v=1-ss(18.8,19.3,t)*(1-ss(24.2,24.6,t))*.985;if(t>=25.3&&t<27.75)v=.35;p+=v/24;}}
export function frame(t){
 F={blob:[],dof:0,fg:[],fade:1,sat:1,exp:1,freeze:0,flash:0};for(const a of Object.values(A))a.mesh.visible=false;mem.flat().forEach(m=>m.visible=false);pet.visible=false;
 const s=shots.find(s=>t>=s[0]&&t<s[1])||shots.at(-1);s[2](t,(t-s[0])/(s[1]-s[0]));
 for(const p of world.power){let k=1;if(F.out){const at=29.9+cl((p.z+45)/100)*1.35;k=t>at?(t<at+.09?.25:t<at+.15?.8:.02):1;}p.set(k);}
 const fl=.93+.07*Math.sin(t*31)*Math.sin(t*7);if(t<3)world.title.material.color.multiplyScalar(t<.5&&hash(Math.floor(t*24))<.45?.25:fl);
 const pt=phase[Math.round(t*24)],ru=rain.material.uniforms;ru.t.value=pt+5;ru.len.value=lerp(.5,.024,F.freeze);ru.wid.value=lerp(.0065,.016,F.freeze);ru.al.value=lerp(.36,.42,F.freeze);ru.cam.value.copy(cam.position);
 const gu=world.road.material.uniforms;gu.t.value=pt;gu.rain.value=1-F.freeze*.8;for(let i=0;i<3;i++){const b=F.blob[i];gu.blob.value[i].set(...(b||[0,0,1,0]));}
 r.setRenderTarget(rt);r.autoClear=true;
 if(F.dof){F.fg.forEach(a=>a.mesh.visible=false);r.setRenderTarget(bg);r.render(scene,cam);blurQ.material.uniforms.rad.value=F.dof;r.setRenderTarget(bl);blurQ.render(r);r.setRenderTarget(rt);r.clear();r.autoClear=false;copyQ.render(r);r.clearDepth();
  const vis=scene.children.map(o=>o.visible);scene.children.forEach(o=>{if(!o.isLight)o.visible=F.fg.some(a=>a.mesh===o)||o===rain});r.shadowMap.autoUpdate=false;r.render(scene,cam);r.shadowMap.autoUpdate=true;scene.children.forEach((o,i)=>o.visible=vis[i]);}
 else r.render(scene,cam);
 r.autoClear=false;bloom.render(r,null,rt,0,false);r.autoClear=true;
 const u=fin.material.uniforms;u.t.value=t;u.fade.value=F.fade;u.sat.value=F.sat;u.exp_.value=F.exp;u.flash.value=F.flash;r.setRenderTarget(null);fin.render(r);}
window.grab=(t,ql=.95)=>{frame(t);return r.domElement.toDataURL('image/jpeg',ql).slice(23);};
window.ready=true;
