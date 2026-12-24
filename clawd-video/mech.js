const gearCache={};
function gearPath(n,kind,k){const id=n+kind+k;if(gearCache[id])return gearCache[id];const p=new Path2D(),d=.5/n*TAU,ri=1-2.6/n;
  for(let i=0;i<n;i++){const a=i/n*TAU;[[ri,-.52],[1,-.27],[1,.27],[ri,.52]].forEach(([r,o],j)=>{const x=Math.cos(a+o*d)*r,y=Math.sin(a+o*d)*r;i||j?p.lineTo(x,y):p.moveTo(x,y)})}p.closePath();
  const ro=ri-.13;if(kind=='s')for(let i=0;i<k;i++){const a=i/k*TAU,w=.13,b=a+TAU/k;p.moveTo(Math.cos(a+w)*ro,Math.sin(a+w)*ro);p.arc(0,0,ro,a+w,b-w);p.lineTo(Math.cos(b-w*2.4)*.32,Math.sin(b-w*2.4)*.32);p.arc(0,0,.32,b-w*2.4,a+w*2.4,true);p.closePath()}
  if(kind=='h')for(let i=0;i<k;i++){const a=i/k*TAU,q=.17;p.moveTo(Math.cos(a)*.54+q,Math.sin(a)*.54);p.arc(Math.cos(a)*.54,Math.sin(a)*.54,q,0,TAU)}
  return gearCache[id]=p}
const MET={steel:['#eef1f5','#9298a3','#4d525c','#fff'],mid:['#8d939e','#5b606b','#31353d','#c4c9d2'],dark:['#5a5f69','#3a3e46','#1f2227','#858b96'],bg:['#6b707b','#4b4f59','#33363e','#8d929d'],bg2:['#50545e','#3b3f48','#2a2d34','#6b707b'],coral:['#f08a5c','#d9562c','#9c3214','#ffb48f']};
function gear(c,x,y,r,n,rot,m='steel',kind='s',k=5,depth=0,ex=[0,0]){const M=MET[m],p=new Path2D();p.addPath(gearPath(n,kind,k),new DOMMatrix().rotate(rot*180/Math.PI).scale(r));c.save();c.translate(x,y);
  c.fillStyle='rgba(0,0,0,.28)';for(const o of[.05,.1]){c.save();c.translate(r*o+3,r*o+5);c.fill(p,'evenodd');c.restore()}
  if(depth)for(let i=8;i>0;i--){c.save();c.translate(-ex[0]*depth*i/8,-ex[1]*depth*i/8);c.fillStyle=i>4?'#24272d':M[2];c.fill(p,'evenodd');c.restore()}
  const e=clamp(r*.022,1.1,3);c.save();c.translate(e,e);c.fillStyle='#0f1114';c.fill(p,'evenodd');c.restore();c.save();c.translate(-e,-e);c.fillStyle=M[3];c.fill(p,'evenodd');c.restore();
  const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,M[0]);g.addColorStop(.42,M[1]);g.addColorStop(.55,M[0]);g.addColorStop(1,M[2]);c.fillStyle=g;c.fill(p,'evenodd');
  c.lineWidth=Math.max(1,r*.025);c.strokeStyle='rgba(0,0,0,.35)';circ(c,0,0,r*.8*(1-1.2/n));c.stroke();
  const h=r*.2;circ(c,1.5,1.5,h*1.25);c.fillStyle='#15171b';c.fill();hex(c,0,0,h,rot);c.restore()}
function hex(c,x,y,r,rot=0,nut=false){c.save();c.translate(x,y);const g=c.createLinearGradient(-r,-r,r,r);g.addColorStop(0,'#fff');g.addColorStop(.5,'#8f95a0');g.addColorStop(1,'#4a4e57');c.beginPath();for(let i=0;i<6;i++)c.lineTo(Math.cos(rot+i*TAU/6)*r,Math.sin(rot+i*TAU/6)*r);c.closePath();
  if(nut){c.moveTo(r*.52,0);c.arc(0,0,r*.52,0,TAU,true)}c.fillStyle=g;c.fill('evenodd');c.lineWidth=Math.max(1,r*.09);c.strokeStyle='#1a1c20';c.stroke();if(!nut){circ(c,0,0,r*.55);c.strokeStyle='rgba(20,20,25,.4)';c.stroke()}c.restore()}
// [x,y,r,teeth,dir,metal,kind,holes,z]
const BG_=[ [235,165,235,34,1,'bg','s',5,80],[1180,120,215,30,-1,'bg','s',5,80],[720,40,190,28,1,'bg2','h',6,40],[95,640,205,28,-1,'bg2','h',6,40],[1330,640,190,26,1,'bg2','s',5,40],[1380,310,110,16,-1,'bg','h',5,90],[20,330,95,16,1,'bg','h',5,90],[500,330,120,18,-1,'bg2','s',5,10],[960,560,140,20,1,'bg2','s',6,10],[1560,60,170,24,1,'bg','s',5,60],[-130,60,170,24,1,'bg','s',5,60],[-160,560,190,24,1,'bg2','s',5,60],[1610,520,180,24,1,'bg2','s',5,60]];
const BODYG=[[360,146,118,22,1,'coral','s',6,60],[120,365,84,16,1,'steel','s',5,110],[298,356,104,20,-1,'steel','h',6,150],[470,366,78,15,1,'dark','s',5,120],[604,358,92,18,-1,'steel','h',5,160],[232,58,46,11,-1,'dark','h',0,40],[492,62,52,11,-1,'mid','h',0,40]];
const [nutsImg]=(()=>{const[e,c]=mk(BW,BH,2),r=rng(5),P=[...BODYG.map(g=>[g[0],g[1],g[2]+2]),[150,192,98],[570,192,98]];
  c.lineCap='round';for(let i=0;i<9;i++){c.strokeStyle='#23262c';c.lineWidth=12;c.beginPath();c.moveTo(24+i*14,20);c.lineTo(32+i*14,46);c.stroke();c.strokeStyle='#d5d9e0';c.lineWidth=8;c.stroke()}P.push([50,34,34],[110,34,34]);
  for(const[a,b,n]of[[20,26,300],[13,19,1500],[7,12,5000],[4,6,9000]])for(let i=0;i<n;i++){const R=a+r()*(b-a),x=R+6+r()*(BW-2*R-12),y=R+6+r()*(BH-2*R-12);if(P.some(q=>Math.hypot(q[0]-x,q[1]-y)<q[2]+R+1))continue;P.push([x,y,R]);const k=r();
    if(k<.5)hex(c,x,y,R,r()*3,true);else if(k<.75)hex(c,x,y,R,r()*3);else{circ(c,x,y,R*.85);c.lineWidth=R*.3;c.strokeStyle='#c9ced6';c.stroke();circ(c,x,y,R*.35);c.stroke();c.fillStyle='#eee';for(let q=0;q<7;q++){circ(c,x+Math.cos(q*TAU/7)*R*.6,y+Math.sin(q*TAU/7)*R*.6,R*.1);c.fill()}}}
  return[e]})();
function wrench(c,dir,x){c.save();c.translate(x,BY+300);c.scale(dir,1);const p=new Path2D('M-20 -28 L52 -28 Q70 -74 122 -76 L150 -62 L112 -34 L98 0 L112 34 L150 62 L122 76 Q70 74 52 28 L-20 28 Z');c.save();c.translate(5,8);c.fillStyle='rgba(0,0,0,.35)';c.fill(p);c.restore();const g=c.createLinearGradient(0,-76,40,76);g.addColorStop(0,'#f6f8fb');g.addColorStop(.45,'#a4aab5');g.addColorStop(.6,'#dfe3e9');g.addColorStop(1,'#6b707b');c.fillStyle=g;c.fill(p);c.lineWidth=4;c.strokeStyle='#e9ecf1';c.stroke(p);c.lineWidth=1.5;c.strokeStyle='#23262c';c.stroke(p);hex(c,30,0,15,.3);c.restore()}
function spring(c,x,y0,y1){const L=y1-y0;c.fillStyle='#8f95a0';c.fillRect(x-28,y0,56,16);c.fillStyle='#e8ebf0';c.fillRect(x-28,y0+2,56,4);const g=c.createLinearGradient(x-26,0,x+26,0);g.addColorStop(0,'#5a5f69');g.addColorStop(.3,'#fff');g.addColorStop(1,'#565b65');c.fillStyle='#2a2d33';c.fillRect(x-9,y0+10,18,L-20);c.lineCap='round';
  for(let i=0;i<7;i++){const y=y0+22+i*(L-46)/6;c.beginPath();c.moveTo(x-23,y+5);c.lineTo(x+23,y-5);c.strokeStyle='#1a1c20';c.lineWidth=13;c.stroke();c.strokeStyle=g;c.lineWidth=9;c.stroke()}hexNutFoot(c,x,y1)}
function hexNutFoot(c,x,y){c.fillStyle='#cfd4db';c.fillRect(x-24,y-18,48,13);c.fillStyle='#7c828d';c.fillRect(x-32,y-7,64,9);c.strokeStyle='#1a1c20';c.lineWidth=2;c.strokeRect(x-32,y-7,64,9)}
function mechWorld(c,t,o={}){const th=o.tilt||0,rev=o.rev||one,ca=Math.cos(th*1.05),sa=Math.sin(th*1.05),ex=[sa,.22*sa],spin=t*1.5+.5*Math.floor(t/BEAT)+.5*out((t%BEAT)/.25);
  const pl=(z,f)=>{c.save();c.transform(ca,-.27*sa,0,1,720-720*ca+z*ex[0],720*.27*sa+z*ex[1]);f();c.restore()};
  const D=Math.abs(th)>.02?1:0;let g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#5d626c');g.addColorStop(.5,'#494d57');g.addColorStop(1,'#2f3239');c.fillStyle=g;c.fillRect(-500,-500,W+1000,H+1000);
  pl(-260,()=>{c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=4;for(let i=-1;i<5;i++){c.strokeRect(i*380-60,-300,380,1300);for(let j=0;j<9;j++){circ(c,i*380-40,j*120+20,6);c.fillStyle='#7b808b';c.fill();c.stroke()}}});
  for(const[x,y,r,n,d,m,k,h,z]of[...BG_].sort((a,b)=>a[8]-b[8]))pl(-260+z,()=>gear(c,x,y,r,n,d*spin*34/n*.35,m,k,h,D*40,ex));
  g=c.createRadialGradient(720,470,250,720,470,900);g.addColorStop(0,'rgba(15,16,20,.05)');g.addColorStop(1,'rgba(10,11,14,.62)');c.fillStyle=g;c.fillRect(-500,-500,W+1000,H+1000);
  // floor rail and rack
  for(const[z,s]of D?[[-120,0],[-80,0],[-40,0],[0,0],[40,0],[90,1]]:[[90,1]])pl(z,()=>{const sh=(-t*70)%48;c.fillStyle='#191b20';c.beginPath();c.moveTo(-600,FLOOR+72);for(let x=-624;x<W+600;x+=48){c.lineTo(x+sh+6,FLOOR+72);c.lineTo(x+sh+16,FLOOR+116);c.lineTo(x+sh+32,FLOOR+116);c.lineTo(x+sh+42,FLOOR+72)}c.lineTo(W+600,FLOOR+72);c.fillStyle=s?'#5f646f':'#30333a';c.fill();c.strokeStyle='#17191d';c.lineWidth=3;c.stroke();
    const q=c.createLinearGradient(0,FLOOR,0,FLOOR+76);q.addColorStop(0,'#a9aeb8');q.addColorStop(.18,'#6d727d');q.addColorStop(.36,'#2b2e35');q.addColorStop(1,'#4c505a');c.fillStyle=q;c.fillRect(-600,FLOOR,W+1200,76);if(s)for(let x=-590;x<W+600;x+=74){hex(c,x+2,FLOOR+48,10,.4)}});
  pl(60,()=>{for(const[x,r,d]of[[170,120,1],[600,95,-1],[960,95,1],[1330,130,-1]])gear(c,x,FLOOR+110+r,r,r>100?20:16,d*spin*1.1,r>100?'mid':'dark','s',6,D*40,ex)});
  c.save();if(!o.still)bounce(c,t);
  const el=(x,f)=>{const r=rev(x);if(r<=0)return;const b=back(r);c.save();c.translate(x,470);c.scale(b,b);c.translate(-x,-470);f();c.restore()};
  for(const i of[1,3,8,10])pl(40,()=>{const x=BX+(i+.5)*U;const r=out(rev(x));if(r>0)spring(c,x,BY+BH,BY+BH+(FLOOR-BY-BH)*r)});
  if(D)for(let z=-50;z<0;z+=8)pl(z,()=>{c.fillStyle='#3b3f48';c.fillRect(BX-10,BY-10,BW+20,BH+20)});
  pl(0,()=>{el(BX-60,()=>wrench(c,-1,BX+8));el(BX+BW+60,()=>wrench(c,1,BX+BW-8))});
  pl(0,()=>{c.fillStyle='rgba(0,0,0,.35)';c.fillRect(BX+4,BY+8,BW+20,BH+16);g=c.createLinearGradient(BX,BY,BX+BW,BY+BH);g.addColorStop(0,'#fff');g.addColorStop(.5,'#9ea4ae');g.addColorStop(1,'#e8ebef');c.fillStyle=g;c.fillRect(BX-10,BY-10,BW+20,BH+20);c.fillStyle='#08090b';c.fillRect(BX-2,BY-2,BW+4,BH+4);
    for(let i=0;i<24;i++){const r=rev(BX+i*30+15);if(r>.25){c.globalAlpha=clamp(r*1.4-.4);c.drawImage(nutsImg,i*60,0,60,960,BX+i*30,BY,30,BH)}}c.globalAlpha=1});
  const E=D*Math.abs(th)*.8,items=BODYG.map(b=>[b[8],b]);items.push([190,0],[190,1]);items.sort((a,b)=>a[0]-b[0]);
  // sockets and axles, so exploded parts stay visibly attached
  if(D)for(const[z,b]of items){const[x,y,r]=typeof b=='number'?[...EYES[b],84]:[BX+b[0],BY+b[1],b[2]*.8];pl(0,()=>{circ(c,x,y,r);c.fillStyle='#1c1f25';c.fill();c.lineWidth=5;c.strokeStyle='#565b66';c.stroke();circ(c,x,y,r*.55);c.lineWidth=3;c.stroke();c.lineCap='butt';for(const[w,col]of[[26,'#15171b'],[20,'#7d838e'],[6,'#e8ebf0']]){c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);const X=z*E*ex[0]/ca;c.lineTo(x+X,y+z*E*ex[1]+.27*sa*X);c.stroke()}})}
  for(const[z,b]of items)pl(z*E,()=>{if(typeof b=='number'){const[x,y]=EYES[b];pop(x,y,()=>eyeDisc(c,x,y,o,D,ex))}else{const[x,y,r,n,d,m,k,h]=b;pop(BX+x,BY+y,()=>gear(c,BX+x,BY+y,r,n,d*spin*22/n+(d<0?.14:0),m,k,h,D*26,ex))}});
  function pop(x,y,f){const r=rev(x);if(r<=0)return;const s=back(r);c.save();c.translate(x+(1-s)*(hash(x)-.5)*300,y+(1-s)*(hash(y)-.3)*200);c.scale(s,s);c.rotate((1-s)*3);c.translate(-x,-y);f();c.restore()}
  c.restore()}
function eyeDisc(c,x,y,o,D,ex){if(D)for(let i=14;i>0;i--){circ(c,x-ex[0]*i*4,y-ex[1]*i*4,86);c.fillStyle=i%5==0?'#8f95a0':'#3a3e47';c.fill()}
  circ(c,x+5,y+7,94);c.fillStyle='rgba(0,0,0,.45)';c.fill();const g=c.createLinearGradient(x-90,y-90,x+90,y+90);g.addColorStop(0,'#fff');g.addColorStop(.5,'#7d838e');g.addColorStop(1,'#d5d9e0');circ(c,x,y,92);c.fillStyle=g;c.fill();c.lineWidth=2;c.strokeStyle='#1a1c20';c.stroke();
  for(let i=0;i<8;i++){circ(c,x+Math.cos(i*TAU/8+.4)*83,y+Math.sin(i*TAU/8+.4)*83,4);c.fillStyle='#3a3e47';c.fill()}
  circ(c,x,y,74);c.fillStyle='#17191d';c.fill();const q=c.createConicGradient(.6,x,y);for(let i=0;i<=8;i++)q.addColorStop(i/8,i%2?'#6f7580':'#eef1f5');circ(c,x,y,70);c.fillStyle=q;c.fill();
  c.save();c.translate(x+(o.gaze||0)*22,y);c.rotate(o.spinEye||0);c.fillStyle='#0a0b0d';c.fillRect(-28,-58,56,116);c.strokeStyle='#d5d9e0';c.lineWidth=2;c.strokeRect(-28,-58,56,116);c.restore()}
function mechBit(c,i){hash(i)<.6?hex(c,0,0,9+hash(i*3)*11,0,true):(c.fillStyle='#ffb35c',c.fillRect(-14,-2,28,4))}
