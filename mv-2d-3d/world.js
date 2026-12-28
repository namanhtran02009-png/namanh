import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
let seed=7;const R=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const rr=(a,b)=>a+(b-a)*R(),pick=a=>a[Math.floor(R()*a.length)];
export const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.3+vn(p*4.3+7.)*.2;}`;
export const FOG=new T.Color('#1b1d52');
const cv=(w,h,f)=>{const k=document.createElement('canvas');k.width=w;k.height=h;f(k.getContext('2d'),w,h);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};
export function build(scene){
 const G=new T.Group();scene.add(G);const power=[]; // {z,set(k)}
 const solid=[];const M=new T.Matrix4(),Q=new T.Quaternion(),EU=new T.Euler();
 const add=(g,col,x,y,z,rx=0,ry=0,rz=0,s=[1,1,1])=>{g=g.index?g.toNonIndexed():g;g.deleteAttribute('uv');M.compose(new T.Vector3(x,y,z),Q.setFromEuler(EU.set(rx,ry,rz)),new T.Vector3(...s));g.applyMatrix4(M);const c=new T.Color(col),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));solid.push(g);};
 const box=(col,x,y,z,w,h,d,ry=0)=>add(new T.BoxGeometry(w,h,d),col,x,y,z,0,ry);
 const cyl=(col,x,y,z,r,h,rz=0,rx=0,r2=r)=>add(new T.CylinderGeometry(r2,r,h,10),col,x,y,z,rx,0,rz);
 const basic=(col,k=1,o={})=>{const m=new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(k),...o});return m;};
 const reg=(m,z)=>{const c=m.color.clone();power.push({z,set:k=>m.color.copy(c).multiplyScalar(k)});};

 // ---------- facades
 const walls=['#d9a05b','#5fa39a','#c9736a','#8d86c9','#cfc3a5','#6f9ec4','#b9738f','#7fae7d'];
 const facade=walls.map((w,ti)=>{const fl=4,W=512,H=1024,lit=[];
  const rects=[];for(let f=0;f<fl;f++){const n=ti%2?2:3;for(let i=0;i<n;i++)rects.push([W*(i+.5)/n-(n===2?70:52),H-(f+1)*H/fl+52,n===2?140:104,150,R()<.55?pick(['#ffc36b','#ffdf9e','#ff9f6b','#9fe0ff']):null]);}
  const map=cv(W,H,(c)=>{c.fillStyle=w;c.fillRect(0,0,W,H);for(let i=0;i<260;i++){c.fillStyle=`rgba(${R()<.5?'20,10,50':'255,240,220'},${R()*.07})`;const x=R()*W,y=R()*H;c.fillRect(x,y,rr(8,90),rr(20,220));}
   for(let f=0;f<=fl;f++){c.fillStyle='rgba(255,255,255,.35)';c.fillRect(0,f*H/fl-9,W,12);c.fillStyle='rgba(20,10,50,.35)';c.fillRect(0,f*H/fl+3,W,12);}
   for(const[x,y,a,b,l]of rects){c.fillStyle='rgba(255,255,255,.55)';c.fillRect(x-9,y-9,a+18,b+18);c.fillStyle=l||'#232a55';c.fillRect(x,y,a,b);c.fillStyle='rgba(30,15,50,.7)';c.fillRect(x+a/2-3,y,6,b);c.fillRect(x,y+b*.34,a,5);
    if(!l){c.fillStyle='rgba(20,60,70,.85)';for(let q=0;q<9;q++)c.fillRect(x+4,y+6+q*16,a-8,9);}}});
  const em=cv(W,H,(c)=>{c.fillStyle='#000';c.fillRect(0,0,W,H);for(const[x,y,a,b,l]of rects)if(l){const g=c.createLinearGradient(0,y,0,y+b);g.addColorStop(0,l);g.addColorStop(1,'#7a3b2a');c.fillStyle=g;c.fillRect(x,y,a,b);c.fillStyle='rgba(60,15,30,.75)';c.fillRect(x,y,a*.24,b);c.fillRect(x+a*.8,y,a*.2,b);c.fillStyle='#000';c.fillRect(x+a/2-3,y,6,b);c.fillRect(x,y+b*.34,a,5);}});
  return{map,em};});
 const signT=['PHỞ','HOA TƯƠI','TRÀ SỮA','BÁNH MÌ','NHÀ SÁCH','KARAOKE','TIỆM TÓC','CƠM TẤM','BÚN BÒ','KHÁCH SẠN'];
 const neon=['#ff4f8b','#33e0ff','#ffc23d','#9d6bff','#3dffa8','#ff7a3d'];let si=0;
 const sign=(x,z,y,side)=>{const tx=signT[si%signT.length],co=neon[(si*5+1)%neon.length];si++;const vert=tx.length<9;const w=.86,h=vert?Math.max(2.1,tx.replace(' ','').length*.52+.4):3;
  const t=cv(256,Math.round(256*h/w),(c,W,H)=>{c.fillStyle='#140c2c';c.fillRect(0,0,W,H);c.strokeStyle=co;c.lineWidth=16;c.strokeRect(18,18,W-36,H-36);c.fillStyle='#fff';c.shadowColor=co;c.shadowBlur=30;c.textAlign='center';c.textBaseline='middle';const L=[...tx.replace(' ','')];c.font='800 118px BVN';L.forEach((q,i)=>c.fillText(q,W/2,70+(H-120)*(i+.5)/L.length));c.fillStyle=co;c.globalAlpha=.35;L.forEach((q,i)=>c.fillText(q,W/2,70+(H-120)*(i+.5)/L.length));});
  const m=basic('#fff',1.55,{map:t});reg(m,z);const s=new T.Mesh(new T.PlaneGeometry(w,h),m);s.position.set(x-side*.62,y,z+.07);G.add(s);const b=s.clone();b.rotation.y=Math.PI;b.position.z=z-.07;G.add(b);box('#1c1536',x-side*.62,y,z,w+.08,h+.08,.12);box('#1c1536',x-side*.12,y+h*.3,z,.3,.05,.05);
  return co;};
 // ---------- buildings
 for(const side of[-1,1]){let z=44,i=side>0?3:0;while(z>-52){const cafe=side>0&&z<=4.01&&z>3.9;const q=z-4,w=cafe?7:side>0&&q>0&&q<=5.4?q:side>0&&q>0&&q<9.4?q/2:rr(3.8,5);const cz=z-w/2,ti=(i*3+(side>0?1:0))%8,fh=3.1,fl=cafe?3:3+Math.floor(R()*3),h=fl*fh+(cafe?.3:0),x=side*5.6,y0=cafe?3.3:0;
   const fm=new T.MeshLambertMaterial({map:facade[ti].map.clone(),emissiveMap:facade[ti].em.clone(),emissive:'#ffffff',emissiveIntensity:1.15});
   const H=h-y0;for(const t of[fm.map,fm.emissiveMap]){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,H/fh/4);t.offset.y=(i%4)/4;t.needsUpdate=true;}
   power.push({z:cz,set:k=>fm.emissiveIntensity=1.15*k});
   const f=new T.Mesh(new T.PlaneGeometry(w,H),fm);f.rotation.y=-side*Math.PI/2;f.position.set(x-side*.01,y0+H/2,cz);G.add(f);
   if(cafe)box(walls[ti],x+side*4,y0+H/2,cz,8,H,w-.02);else box(walls[ti],x+side*4,h/2,cz,8,h,w-.02);
   box('#e9dcc8',x-side*.02,h+.12,cz,.5,.3,w+.05);
   for(let q=1;q<fl;q++){const y=q*fh+(cafe?.3:0);if(R()<.75||cafe){const bw=w*.82;box('#cfc4d6',x-side*.42,y,cz,.84,.13,bw);for(let r=0;r<=10;r++)box('#2c2850',x-side*.8,y+.45,cz-bw/2+bw*r/10,.03,.8,.03);box('#2c2850',x-side*.8,y+.88,cz,.06,.06,bw);
      if(R()<.7)for(let p=0;p<3;p++){const pz=cz+rr(-bw*.4,bw*.4);cyl('#b5583f',x-side*.6,y+.2,pz,.13,.26);add(new T.IcosahedronGeometry(rr(.22,.36),1),pick(['#3f8f5e','#2f7a5a','#5aa35a']),x-side*.6,y+.52,pz);}}
     if(R()<.6)box('#dfe3f2',x-side*.2,y+1.9,cz+w*.3*(R()<.5?1:-1),.36,.5,.8);}
   if(!cafe){box(pick(['#3b3568','#5b3f52','#35506a']),x-side*.03,1.25,cz,.1,2.5,w*.72);for(let q=0;q<9;q++)box('#262148',x-side*.09,.25+q*.27,cz,.03,.04,w*.7);
     const ac=pick(['#e2574c','#3c9d9b','#f0a33c','#5a6fd0']);for(let q=0;q<6;q++)add(new T.BoxGeometry(1.35,.05,w*.8/6),q%2?'#fff1e0':ac,x-side*.66,2.78,cz-w*.4+w*.8*(q+.5)/6,0,0,side*.3);
     const lt=basic(pick(['#ffb35c','#ffd9a0','#ff8f9f']),1.5);reg(lt,cz);const b=new T.Mesh(new T.BoxGeometry(.05,.12,w*.5),lt);b.position.set(x-side*.12,2.4,cz);G.add(b);
     if(i%2===(side>0?0:1)||R()<.45)sign(x,cz+w*.36,rr(4.4,5.6),side);}
   if(R()<.7){const tz=cz+rr(-1,1);cyl('#aab7d8',x+side*2,h+1.1,tz,.6,1.5);for(const a of[-.4,.4])box('#4a4570',x+side*2+a,h+.2,tz,.08,.6,.8);}
   z-=w;i++;}
  // sidewalk, kerb
  box('#6d6890',side*4.6,.07,-4,2.1,.14,100);box('#a7a0c4',side*3.56,.08,-4,.14,.17,100);
  for(let q=0;q<100;q++)box('#59547c',side*4.6,.142,46-q,2.1,.006,.03);
 }
 {const m=new T.MeshLambertMaterial({map:facade[4].map,emissiveMap:facade[4].em,emissive:'#fff',emissiveIntensity:1.1});power.push({z:-50,set:k=>m.emissiveIntensity=1.1*k});for(let i=0;i<4;i++){const f=new T.Mesh(new T.PlaneGeometry(5,14),m);f.position.set(-7.5+i*5,7,-50);G.add(f);}}
 // ---------- skyline caps
 for(let i=0;i<26;i++){const e=i%2?1:-1,h=rr(16,44);const t=new T.MeshBasicMaterial({map:cv(64,256,(c)=>{c.fillStyle='#20235c';c.fillRect(0,0,64,256);for(let y=4;y<250;y+=9)for(let x=4;x<60;x+=9)if(R()<.42){c.fillStyle=pick(['#ffc97a','#ffe7b0','#8fc7ff']);c.globalAlpha=rr(.35,1);c.fillRect(x,y,5,5);c.globalAlpha=1;}})});reg(t,e*70);const b=new T.Mesh(new T.BoxGeometry(rr(6,11),h,6),t);b.position.set(rr(-34,34),h/2-1,e>0?rr(56,82):-rr(62,95));G.add(b);}
 // ---------- cafe (z -3..4 on the right)
 {const x0=5.6;box('#6b3d33',9,1.65,.5,.1,3.3,7);box('#5a3230',7.3,1.65,-2.95,3.4,3.3,.1);box('#5a3230',7.3,1.65,3.95,3.4,3.3,.1);box('#8b5a3e',7.3,.1,.5,3.4,.08,7);
  for(const z of[-3,-.7,1.6,3.95])box('#3b2030',x0,1.6,z,.14,3.2,.14);box('#3b2030',x0,3.2,.5,.2,.3,7);box('#3b2030',x0,.35,.5,.16,.6,7);
  const wall=basic('#fff',1.05,{map:cv(1024,512,(c)=>{const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#ffb964');g.addColorStop(1,'#a8552f');c.fillStyle=g;c.fillRect(0,0,1024,512);for(let s=0;s<3;s++){c.fillStyle='#5b2c22';c.fillRect(60,120+s*110,900,12);for(let x=76;x<930;){const w=rr(12,34),h=rr(38,82);c.fillStyle=pick(['#e8604c','#3f7f86','#fff0d0','#d99a3c','#7a4a8a','#5c8f5a']);c.fillRect(x,120+s*110-h,w,h);x+=w+rr(3,24);}}})});reg(wall,0);
  const w=new T.Mesh(new T.PlaneGeometry(6.8,3.1),wall);w.rotation.y=-Math.PI/2;w.position.set(8.9,1.65,.5);G.add(w);for(const s of[-1,1]){const e=new T.Mesh(new T.PlaneGeometry(3.3,3.1),wall);e.rotation.y=s>0?0:Math.PI;e.position.set(7.3,1.65,.5-s*3.38);G.add(e);}box('#7a4632',7.9,.65,1.2,.7,1.1,3.4);box('#f3d6a8',7.9,1.23,1.2,.8,.07,3.5);
  const bulb=basic('#ffd08a',2.3);reg(bulb,0);for(let i=0;i<6;i++){const b=new T.Mesh(new T.SphereGeometry(.12,12,8),bulb);b.position.set(6.7+(i%2)*.8,2.4-(i%3)*.13,-2.3+i*1.15);G.add(b);cyl('#2a1528',b.position.x,2.9,b.position.z,.012,.9);}
  for(let q=0;q<14;q++)add(new T.BoxGeometry(1.9,.06,.5),q%2?'#fff3e2':'#e2483f',4.75,3.12,-2.75+q*.5,0,0,.24);
  for(let q=0;q<14;q++)add(new T.BoxGeometry(.05,.24,.5),q%2?'#fff3e2':'#e2483f',3.84,2.78,-2.75+q*.5);
  for(let i=0;i<15;i++){const b=new T.Mesh(new T.SphereGeometry(.055,8,6),bulb);b.position.set(3.8,2.6-.12*Math.sin((i%5)/4*Math.PI),-2.9+i*.485);G.add(b);}
  const nm=basic('#fff',1.05,{transparent:true,map:cv(1024,256,(c)=>{c.font='150px Pacifico';c.textAlign='center';c.textBaseline='middle';c.shadowColor='#ff5a8a';c.shadowBlur=36;c.fillStyle='#ffd0dc';for(let i=0;i<3;i++)c.fillText('Cà phê Mưa',512,120);})});reg(nm,0);
  const n=new T.Mesh(new T.PlaneGeometry(4.4,1.1),nm);n.rotation.y=-Math.PI/2;n.position.set(4.7,4.05,.5);G.add(n);
  for(const z of[-2.3,2.9]){cyl('#e2574c',4.3,.36,z,.16,.44);cyl('#e2574c',4.3,.6,z,.22,.05);cyl('#35506a',5,.42,z+.2,.05,.56);cyl('#e8dcc8',5,.72,z+.2,.36,.04);cyl('#fff',5,.79,z+.2,.05,.1);}
  for(const z of[-3.2,3.7]){cyl('#b5583f',4.9,.4,z,.26,.52,0,0,.32);for(let k=0;k<6;k++)add(new T.IcosahedronGeometry(.26,1),pick(['#3f8f5e','#2f7a5a','#66ad5c']),4.9+rr(-.2,.2),.9+rr(0,.5),z+rr(-.2,.2));}}
 // ---------- poles, wires, lamps
 const cone=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{k:{value:1}},vertexShader:'varying vec2 v;varying vec3 n,e;void main(){v=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 v;varying vec3 n,e;uniform float k;void main(){float f=pow(abs(dot(n,e)),2.);gl_FragColor=vec4(vec3(1.,.72,.38)*pow(v.y,1.8)*f*.32*k,1.);}'});
 power.push({z:-6,set:k=>cone.uniforms.k.value=k});
 const lamp=basic('#ffd9a0',4);reg(lamp,-6);const poles=[-40,-28,-16,-7,7.5,19,31,42];
 for(const side of[-1,1])for(const z of poles){const x=side*3.75;cyl('#4b466e',x,3.6,z,.09,7.2);box('#4b466e',x,6.4,z,1.5,.09,.09);box('#4b466e',x,6,z,1.1,.09,.09);cyl('#8d95b8',x+side*.25,5.3,z,.2,.6);
   if((side<0)===(poles.indexOf(z)%2===0)){box('#4b466e',x-side*.55,5,z,1.2,.07,.07);const b=new T.Mesh(new T.SphereGeometry(.15,12,8),lamp);b.position.set(x-side*1.1,4.9,z);G.add(b);const c=new T.Mesh(new T.CylinderGeometry(.12,1.7,4.8,24,1,true),cone);c.position.set(x-side*1.1,2.5,z);G.add(c);}}
 for(const side of[-1,1])for(let i=0;i<poles.length-1;i++)for(let k=0;k<7;k++){const a=new T.Vector3(side*3.75-.7+k*.23,k%2?6.45:6.05,poles[i]),b=a.clone();b.z=poles[i+1];const m=a.clone().lerp(b,.5);m.y-=rr(.5,1.5);add(new T.TubeGeometry(new T.QuadraticBezierCurve3(a,m,b),10,.014,4),'#0f0b24',0,0,0);}
 for(let i=0;i<6;i++){const z=-30+i*12+rr(-2,2),a=new T.Vector3(-3.75,6.2,z),b=new T.Vector3(3.75,6.4,z+rr(-4,4)),m=a.clone().lerp(b,.5);m.y-=1;add(new T.TubeGeometry(new T.QuadraticBezierCurve3(a,m,b),14,.014,4),'#0f0b24',0,0,0);
   const cs=['#ff5b5b','#ffc23d','#ff8f3d'];if(i===0||i===2)for(let k=1;k<6;k++){const p=new T.QuadraticBezierCurve3(a,m,b).getPoint(k/6),mt=basic(cs[k%3],1.35);reg(mt,z);const l=new T.Mesh(new T.SphereGeometry(.2,14,10),mt);l.scale.y=1.25;l.position.copy(p).y-=.3;G.add(l);}}
 // ---------- motorbikes, trees
 const moto=(x,z,ry,col)=>{const g0=solid.length,o=[];const L=(g,c,px,py,pz,rx=0,rz=0,s)=>add(g,c,px,py,pz,rx,0,rz,s);
  for(const d of[-.6,.6]){L(new T.TorusGeometry(.23,.075,8,18),'#17132b',d,.27,0);L(new T.CylinderGeometry(.1,.1,.06,10),'#c9cde4',d,.27,0,Math.PI/2);}
  L(new T.CapsuleGeometry(.17,.62,4,10),col,-.32,.58,0,0,Math.PI/2,[1,1,1]);L(new T.BoxGeometry(.5,.1,.3),col,.12,.36,0);L(new T.BoxGeometry(.09,.72,.36),col,.42,.68,0,0,.28);L(new T.BoxGeometry(.72,.11,.27),'#2a2038',-.3,.8,0);
  L(new T.CylinderGeometry(.025,.025,.7,6),'#c9cde4',.3,1.06,0,Math.PI/2);L(new T.SphereGeometry(.1,10,8),'#fff3cf',.38,1.02,0);for(const d of[-.27,.27])L(new T.SphereGeometry(.06,8,6),'#c9cde4',.24,1.25,d);
  M.makeRotationY(ry).setPosition(x,.12,z);for(let i=g0;i<solid.length;i++)solid[i].applyMatrix4(M);};
 [[-4.35,15,1.2,'#e2574c'],[-4.3,9.4,1.35,'#3c9d9b'],[-4.35,8.5,1.3,'#f0a33c'],[4.4,-5.2,1.9,'#5a6fd0'],[4.4,-6.2,1.8,'#e8e4f4'],[-4.3,-3.8,1.2,'#e2574c'],[4.4,8,1.9,'#3c9d9b'],[-4.4,-10,1.3,'#8d86c9'],[4.4,16,1.8,'#e2574c'],[4.4,15,1.8,'#f0a33c']].forEach(a=>moto(...a));
 for(const[x,z]of[[-3.95,12],[3.95,11.5],[-3.95,-1.8],[3.95,-11],[-3.95,-13],[-3.95,25],[3.95,24]]){cyl('#5d4038',x,1.7,z,.13,3.3,0,0,.09);for(let k=0;k<11;k++){const a=R()*6.28,q=rr(0,1);add(new T.IcosahedronGeometry(rr(.5,.85),1),pick(['#2f7a5a','#3f8f5e','#2a6a5c','#4f9a55']),x+Math.cos(a)*q,3.7+rr(-.35,.8),z+Math.sin(a)*q);}}
 const sm=new T.Mesh(mergeGeometries(solid),new T.MeshLambertMaterial({vertexColors:true}));sm.castShadow=sm.receiveShadow=true;G.add(sm);
 // ---------- title neon hanging over the street
 const tm=basic('#fff',1.02,{transparent:true,alphaTest:.12,map:cv(1400,900,(c)=>{c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const w=(s,y,f,col,g)=>{c.font=f;c.shadowColor=g;c.shadowBlur=30;c.fillStyle=col;for(let i=0;i<2;i++)c.fillText(s,700,y);};w('Hết Thương',240,'225px Pacifico','#ffe1ea','#ff3d78');w('Cạn Nhớ',560,'225px Pacifico','#ffe1ea','#ff3d78');w('ĐỨC PHÚC',800,'800 62px BVN','#d6f6ff','#29c8ff');})});
 const title=new T.Mesh(new T.PlaneGeometry(5,3.21),tm);title.position.set(-.15,7.3,17.5);G.add(title);reg(tm,20);
 // ---------- lights
 const L=(l,p,i,z)=>{l.position.set(...p);scene.add(l);power.push({z,set:k=>l.intensity=i*k});return l;};
 scene.add(new T.HemisphereLight('#7f8cff','#3a2458',1.5));
 const moon=new T.DirectionalLight('#9db2ff',1.5);moon.position.set(-9,20,12);moon.target.position.set(0,0,0);moon.castShadow=true;moon.shadow.mapSize.set(2048,2048);Object.assign(moon.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:60});moon.shadow.bias=-.002;scene.add(moon,moon.target);
 L(new T.PointLight('#ffa552',26,14,1.6),[3.7,1.9,.5],26,0);L(new T.PointLight('#ff4f8b',30,16,1.6),[-3.6,4.6,4],34,4);L(new T.PointLight('#33c8ff',30,16,1.6),[3.4,4.8,-9],34,-9);L(new T.PointLight('#ffb566',30,14,1.7),[-2.6,4.6,-7],30,-7);L(new T.PointLight('#ffb566',30,15,1.7),[-2.6,4.7,13],34,13);L(new T.PointLight('#a06bff',30,18,1.6),[2.6,5,22],34,22);
 // ---------- sky
 const sky=new T.Mesh(new T.SphereGeometry(150,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:NOISE+'varying vec3 p;void main(){float h=max(p.y,0.);vec3 c=mix(vec3(.10,.06,.24),vec3(.012,.018,.09),smoothstep(0.,.5,h));c+=vec3(.20,.07,.18)*exp(-h*9.);float n=fbm(p.xz/(p.y+.25)*2.);c+=vec3(.05,.05,.12)*smoothstep(.45,.8,n)*smoothstep(.02,.3,h);gl_FragColor=vec4(c,1.);}'}));scene.add(sky);
 // ---------- wet road: planar mirror + puddles + rain rings
 const road=new Reflector(new T.PlaneGeometry(7.1,140),{textureWidth:540,textureHeight:960,multisample:0,clipBias:.001,shader:{name:'road',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},t:{value:0},rain:{value:1},pw:{value:1},blob:{value:[new T.Vector4(),new T.Vector4(),new T.Vector4()]},fogC:{value:FOG.clone()}},
  vertexShader:'uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:NOISE+`uniform sampler2D tDiffuse;uniform float t,rain,pw;uniform vec4 blob[3];uniform vec3 fogC;varying vec4 u;varying vec3 w;
  vec2 rings(vec2 p,float s,float o){p=p*s+o;vec2 i=floor(p),f=fract(p)-.5;float h=h21(i),ph=fract(t*(.9+h*.5)+h*7.);vec2 q=f-(vec2(h21(i+3.),h21(i+9.))-.5)*.5;float d=length(q),r=ph*.42;float a=exp(-pow((d-r)*30.,2.))*(1.-ph);return q/(d+.001)*a;}
  void main(){vec2 p=w.xz;float n=fbm(p*.55),pud=smoothstep(.5,.62,n+.06*vn(p*6.));vec2 rg=(rings(p,2.2,0.)+rings(p,3.1,5.3)+rings(p,4.3,11.))*rain;
   vec2 uv=u.xy/u.w;vec2 off=rg*.018+(vec2(vn(p*9.),vn(p*9.+40.))-.5)*mix(.035,.004,pud);
   vec3 r=vec3(0.);for(int i=0;i<6;i++){float k=(float(i)-2.5)/2.5;r+=texture2D(tDiffuse,uv+off+vec2(0.,k*mix(.035,.003,pud))).rgb;}r/=6.;
   vec3 V=normalize(cameraPosition-w);float fr=.28+.72*pow(1.-max(V.y,0.),3.);
   vec3 c=mix(vec3(.045,.042,.11),vec3(.02,.02,.06),pud)*(.75+.5*vn(p*22.));
   float zb=step(.5,fract(p.x*.95+.25))*step(3.1,p.y)*step(p.y,5.6)*step(abs(p.x),3.2);c=mix(c,vec3(.30,.29,.42),zb*(.55+.35*vn(p*13.))*(1.-pud*.6));
   float y=step(abs(p.x),.06)*step(.45,fract(p.y*.25))*(1.-step(2.6,p.y)*step(p.y,6.));c=mix(c,vec3(.42,.30,.13),y*.7);
   c+=pw*(vec3(.36,.17,.05)*exp(-dot(p-vec2(3.6,.5),p-vec2(3.6,.5))*.13)+vec3(.20,.03,.11)*exp(-dot(p-vec2(-3.,4.),p-vec2(-3.,4.))*.10)+vec3(.02,.11,.18)*exp(-dot(p-vec2(3.,-9.),p-vec2(3.,-9.))*.08)+vec3(.24,.13,.05)*exp(-dot(p-vec2(-2.6,13.),p-vec2(-2.6,13.))*.12));
   for(int i=0;i<3;i++){vec2 d=(p-blob[i].xy)/max(blob[i].z,.01);c*=1.-.65*blob[i].w*exp(-dot(d,d)*2.);}
   c+=r*fr*mix(.55,1.,pud);c+=length(rg)*vec3(.35,.42,.7)*.13*exp(-length(cameraPosition-w)*.12);
   float D=length(cameraPosition-w);c=mix(c,fogC,1.-exp(-pow(D*.0155,2.)));gl_FragColor=vec4(c,1.);}`}});
 road.rotation.x=-Math.PI/2;road.position.set(0,0,-4);scene.add(road);
 power.push({z:0,set:k=>road.material.uniforms.pw.value=k});
 return{G,road,power,title};
}
export function makeRain(n=2600){const q=new T.PlaneGeometry(1,1),g=new T.InstancedBufferGeometry();g.index=q.index;g.attributes.position=q.attributes.position;const a=new Float32Array(n*4);seed=99;for(let i=0;i<n*4;i++)a[i]=R();g.setAttribute('r',new T.InstancedBufferAttribute(a,4));g.instanceCount=n;
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},len:{value:.55},wid:{value:.007},al:{value:.34},cam:{value:new T.Vector3()},box:{value:new T.Vector3(13,9,13)}},
  vertexShader:'attribute vec4 r;uniform float t,len,wid;uniform vec3 cam,box;varying vec2 v;varying float d;void main(){v=position.xy+.5;vec3 p=r.xyz*box;p.y-=t*(8.5+r.w*3.);p=mod(p-cam+box*.5,box)-box*.5+cam;vec3 rt=normalize(cross(vec3(0.,1.,0.),cameraPosition-p));d=distance(cameraPosition,p);p+=rt*position.x*wid*(1.+d*.12)+vec3(.05,1.,0.)*position.y*len;if(p.y<0.)p.y=-9.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:'varying vec2 v;varying float d;uniform float al;void main(){float a=smoothstep(0.,.5,v.x)*smoothstep(1.,.5,v.x)*smoothstep(0.,.25,v.y)*smoothstep(1.,.6,v.y);gl_FragColor=vec4(vec3(.62,.74,1.)*a*al*smoothstep(.5,1.6,d),1.);}'});
 const r=new T.Mesh(g,m);r.frustumCulled=false;return r;}
