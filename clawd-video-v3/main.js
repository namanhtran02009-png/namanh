const canvas=document.getElementById('c'),X=canvas.getContext('2d');
// Same choreography as v2 with four new worlds. Curtains, left to right: game | drum | plain | paper | space
const e1=t=>kf(t,[[1.95,-90],[2.25,385],[2.55,400],[2.84,1330],[3.15,215],[3.47,220],[3.8,40],[4.1,690],[4.4,690]]);
const e2=t=>kf(t,[[.85,-60],[1.2,560],[1.5,545],[1.9,520],[2.25,600],[2.55,590],[2.84,1390],[3.15,395],[3.47,335],[3.8,190],[4.1,730],[4.4,735]]);
const e3=t=>kf(t,[[1.45,1540],[1.75,870],[2.25,830],[2.55,855],[2.84,1450],[3.15,480],[3.47,410],[3.8,1090],[4.1,905],[4.4,930]]);
const e4=t=>kf(t,[[1.95,1540],[2.25,1060],[2.55,1040],[2.84,1500],[3.15,560],[3.47,1040],[3.8,1190],[4.1,1090],[4.4,1125]]);
const w1=t=>kf(t,[[8.5,1530],[8.8,740],[9.13,720],[9.45,1040],[9.75,1000],[10.08,-460]]);
const w2=t=>kf(t,[[14.15,-90],[14.5,640],[14.8,500],[15.1,940],[15.45,900],[15.7,1080],[16.05,1900]]);
const w3=t=>kf(t,[[18.7,1530],[19.05,760],[19.4,1020],[19.7,980],[20.02,440],[20.36,-460]]);
// Costume pieces scatter only while the curtain moves; at rest they are fully assembled.
const rv=(E,t,cy,side,w=330)=>{const m=clamp(Math.abs(E(t)-E(t-.12))*1.2,4,w);return x=>clamp(side*(x-E(t-.03))/m+.12)*(side*(x-E(t))>0)};
const gz=(x,p=1)=>clamp((x-720)/520,-1,1)*p;
const zoom=(t,z=1.03)=>z+.045*pulse(t,.12);
const V=(c,z,cx,cy,f)=>{c.save();cam(c,z,cx,cy);f();c.restore()};

const optDrum=t=>({disc:hump(t,5.35,5.95,7.1,7.7)});
const optGame=t=>({play:hump(t,10.35,10.85,13.8,14.15)});
const optPaper=t=>({fold:hump(t,16.4,17.0,17.6,18.2)});
const optSpace=t=>({hole:hump(t,20.8,21.45,22.25,22.85),nova:ramp(t,23.4,25.2)});
const camK=t=>kf(t,[[10.15,1.03],[10.4,1.0],[14.2,1.0]]);

const DRAG=1000; // shared by the intro curtains: mixed heights made them cross
const pan=mk(W,H);
const CORE=[[720,BY+150],[720,BY+150],[720,BY+150],[720,BY+150]];
const WORLDS=[(c,t)=>drumWorld(c,t),(c,t)=>gameWorld(c,t),(c,t)=>paperWorld(c,t),(c,t)=>spaceWorld(c,t)];
const HOME=[[0,0],[1,0],[0,1],[1,1]];
// Rows then columns slide in opposite directions and wrap around, so the frame is always full.
function quadPos(w,k){let[x,y]=HOME[w];for(let i=0;i<4;i++){const p=ease((k-i)*1.5);if(i%2)y+=(Math.round(x)%2?1:-1)*p;else x+=(Math.round(y)%2?1:-1)*p;if(p<1)break;x=(x+2)%2;y=(y+2)%2}return[x,y]}
const BADGES={drum:['#3a2a10','#f7cf7a'],game:['#29366f','#73eff7'],paper:['#fbeed3','#c4452f'],space:['#120a30','#b9a4ff'],code:[CORAL,'#fff']};
function badge(c,x,y,kind,press=0){const[bg,fg]=BADGES[kind];c.save();c.translate(x,y);if(press>0&&press<1){c.globalAlpha=1-press;c.strokeStyle=fg;c.lineWidth=3;circ(c,0,0,42+90*press);c.stroke();c.globalAlpha=1}
  circ(c,0,0,42*(1-.12*press));c.fillStyle=bg;c.fill();c.lineWidth=5;c.strokeStyle=fg;c.stroke();c.fillStyle=fg;
  if(kind=='drum')sun(c,29,12);else if(kind=='game')spr(c,HEART,-20,-18,4);else if(kind=='paper'){for(let i=0;i<6;i++){c.save();c.rotate(i*TAU/6);c.beginPath();petal(c,29,9);c.fill();c.restore()}}else if(kind=='space'){circ(c,0,0,15);c.fill();c.lineWidth=5;c.beginPath();c.ellipse(0,0,29,9,-.4,0,TAU);c.stroke()}
  else{c.lineCap=c.lineJoin='round';c.lineWidth=6;c.beginPath();c.moveTo(-8,-12);c.lineTo(-20,0);c.lineTo(-8,12);c.moveTo(8,-12);c.lineTo(20,0);c.lineTo(8,12);c.stroke()}c.restore();arrow(c,x+16,y+20,1.25,'#111','#fff')}
function quad(c,t){const k=(t-25.23)/(BEAT/2),f=ease(ramp(t,26.62,27.15)),sh=ease(ramp(t,27.3,27.75));
  c.fillStyle='#000';c.fillRect(0,0,W,H);c.save();c.translate(720,540);c.scale(lerp(1,58/W,sh),lerp(1,58/H,sh));c.translate(-720,-540);c.save();c.beginPath();c.rect(0,0,W,H);c.clip();
  for(let w=0;w<4;w++){const[px,py]=quadPos(w,k),[e,g]=pan;
    g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);const z=lerp(zoom(t,1.0),1.95,f);cam(g,z,lerp(720,CORE[w][0],f),lerp(540,CORE[w][1],f));WORLDS[w](g,t);
    if(f){g.fillStyle=`rgba(0,0,0,${.84*f})`;g.beginPath();g.rect(-500,-500,2500,2200);g.arc(CORE[w][0],CORE[w][1],[108,112,118,124][w],0,TAU,true);g.fill('evenodd')}
    g.setTransform(1,0,0,1,0,0);g.lineWidth=6;g.strokeStyle=`rgba(0,0,0,${1-f})`;g.strokeRect(0,0,W,H);
    for(const ox of[-2,0,2])for(const oy of[-2,0,2]){const x=px+ox,y=py+oy;if(x>-1&&x<2&&y>-1&&y<2)c.drawImage(e,x*720,y*540,720,540)}}
  c.restore();if(sh){c.globalAlpha=sh;c.fillStyle=CORAL;c.fillRect(0,0,W,H)}c.restore()}
const CELLS=(()=>{const L=[];for(const[y,a,b]of[[0,0,12],[2,0,12],[4,-2,14],[6,0,12]])for(let x=a;x<b;x++)L.push([x,y]);for(const x of[1,3,8,10])L.push([x,8]);return L})();
function finale(c,t){c.fillStyle='#000';c.fillRect(0,0,W,H);const a=t-27.75;
  if(t<29.15){const g=c.createRadialGradient(720,540,0,720,540,500);g.addColorStop(0,`rgba(217,119,87,${.3*clamp(1-a/.8)})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
    for(let i=0;i<3;i++){const p=out((a-i*.07)/.6);if(p<=0||p>=1)continue;const s=60+p*(1500-i*200);c.globalAlpha=1-p;c.strokeStyle=i%2?'#fff0e6':CORAL;c.lineWidth=14*(1-p)+3;c.strokeRect(720-s/2,540-s/2,s,s)}c.globalAlpha=1;
    for(let i=0;i<70;i++){const an=hash(i)*TAU,d=out(a/.9)*(90+hash(i*3)*430),s=(5+hash(i*7)*13)*clamp(1-a/1.1);c.fillStyle=i%3?CORAL:'#fff0e6';c.fillRect(720+Math.cos(an)*d-s/2,540+Math.sin(an)*d+a*a*160-s/2,s,s)}
    const h=ease(ramp(t,27.75,28.12));if(h<1){const s=lerp(58,U*2,h);c.fillStyle=CORAL;c.fillRect(lerp(720-29,BX,h),lerp(540-29,BY,h),lerp(s,U,h),s);}
    const n=ramp(t,28.1,29.05)*(CELLS.length+7);for(let i=0;i<CELLS.length&&i<n;i++){const[x,y]=CELLS[i],q=clamp((n-i)/7);c.fillStyle=`rgb(${lerp(250,217,q)|0},${lerp(236,119,q)|0},${lerp(226,87,q)|0})`;c.fillRect(BX+x*U,BY+y*U,U+.6,2*U+.6)}
    c.fillStyle='#0b0504';for(const[x,y]of EYES)if(n>(x<720?27:34)-20)c.fillRect(x-30,y-60,60,n>24?120:Math.min(120,BY+120-(y-60)))}
  else{const bl=1-hump(t,29.35,29.42,29.46,29.54)*.88;const j=clamp((t-29.15)/.42),jump=j<1?Math.sin(j*Math.PI)*95:0;gaze=.8*hump(t,29.55,29.68,29.95,30.15);V(c,1,720,540,()=>plain(c,t,gaze,bl,jump));c.fillStyle=`rgba(0,0,0,${1-ramp(t,29.15,29.5)})`;c.fillRect(0,FLOOR-jump,W,H);
    const b=t-29.2;if(b>0)for(let i=0;i<88;i++){const an=hash(i)*TAU,d=out(b/.8)*(330+hash(i*3)*430);c.save();c.globalAlpha=clamp(3.2-b*3.4)*clamp(b*12);c.translate(720+Math.cos(an)*d,500+Math.sin(an)*d*.75+260*b*b);c.rotate(b*5*(hash(i*5)-.5)*2);[drumBit,gameBit,paperBit,spaceBit][i%4](c,i);c.restore()}
    body(c,t,gaze,bl,jump)}}

function frame(t){const c=X;c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
  const Z=zoom(t);
  if(t<4.72){V(c,1,720,540,()=>plain(c,t,kf(t,[[0,0],[.35,-.9],[1.3,-.6],[1.5,.9],[2.2,.3],[3.6,0]])));
    const sect=(E,cy,side,w)=>{c.save();clipSide(c,E,t,cy,side);V(c,zoom(t,1.02),720,540,w);c.restore()};
    if(e2(t)>-40)sect(e2,DRAG,-1,()=>drumWorld(c,t,{rev:rv(e2,t,DRAG,-1,200),gaze:.6}));if(e1(t)>-60)sect(e1,DRAG,-1,()=>gameWorld(c,t,{rev:rv(e1,t,DRAG,-1,110),gaze:.6}));
    if(e3(t)<1500)sect(e3,DRAG,1,()=>paperWorld(c,t,{rev:rv(e3,t,DRAG,1,170),gaze:-.6}));if(e4(t)<1500)sect(e4,DRAG,1,()=>spaceWorld(c,t,{rev:rv(e4,t,DRAG,1,200),gaze:-.6}));
    const dk=ease(ramp(t,4.25,4.6));if(dk){c.fillStyle=`rgba(0,0,0,${dk*.72})`;c.fillRect(0,0,W,H)}
    const pr=ramp(t,.32,.8);
    for(const[E,cy,k,col,bit]of[[e1,110,'game','#73eff7',gameBit],[e3,120,'paper','#ffb45e',paperBit],[e4,980,'space','#9f8bff',spaceBit],[e2,960,'drum','#ffcf7a',drumBit]]){const x=E(t);if((k=='drum'||k=='game')?x<-85:x>1525)continue;edgeGlow(c,E,t,DRAG,col);debris(c,E,t,DRAG,bit,cy);const sk=dk*6;badge(c,edgeX(E,t,cy,DRAG)+Math.sin(t*90+cy)*sk+(k=='drum'&&t<.85?54:0),cy,k,k=='drum'?pr:0)}}
  else if(t<8.5||t<10.15){const o=optDrum(t),z=kf(t,[[4.72,1.16],[5.25,1.02],[7.6,1.0],[7.85,1.08],[8.5,1.03]])+.045*pulse(t,.12);
    if(t<4.72+.5)o.rev=()=>.25+.75*out((t-4.72)/.5);V(c,z,720,530,()=>drumWorld(c,t,o));
    if(t<5.6){const a=t-4.72;for(const[x,y,vx,vy,f,l]of[[420,140,-900,-320,'#e8ebf0','#111'],[1130,170,900,-280,'#ffd84a','#1a2c70'],[1200,700,950,200,'#4dff88','#04130a'],[300,760,-900,260,CORAL,'#fff']])arrow(c,x+vx*a,y+vy*a+500*a*a,3,f,l,a*5);
      for(let i=0;i<46;i++){c.save();const an=hash(i)*TAU,d=260+hash(i*3)*900*out(a);c.translate(720+Math.cos(an)*d,470+Math.sin(an)*d*.7+700*a*a);c.rotate(a*6*(hash(i*5)-.5));c.globalAlpha=clamp(3-a*3.6);drumBit(c,i);c.restore()}
      c.fillStyle=`rgba(255,255,255,${.85*clamp(1-a/.22)})`;c.fillRect(0,0,W,H)}
    if(t>8.5)wipe(c,t,w1,1010,1,k=>gameWorld(c,t,k),gameBit)}
  else if(t<16.15){V(c,camK(t)+.045*pulse(t,.12),720,530,()=>gameWorld(c,t,optGame(t)));if(t>14.15)wipe(c,t,w2,960,-1,k=>paperWorld(c,t,k),paperBit)}
  else if(t<20.45){V(c,kf(t,[[16.15,1.03],[16.5,1.0],[17.9,1.0],[18.25,1.2],[18.6,1.05]])+.045*pulse(t,.12),720,kf(t,[[16.15,530],[16.5,540],[17.9,540],[18.2,520],[18.6,540]]),()=>paperWorld(c,t,optPaper(t)));
    if(t>18.2&&t<18.95){const a=t-18.24;if(a>0)for(let i=0;i<110;i++){const leg=i%4,x=720,an=TAU*hash(i),v=250+hash(i*3)*640;c.save();c.globalAlpha=clamp(2.2-a*3.3);c.translate(x+Math.cos(an)*v*a,380+Math.sin(an)*v*a+500*a*a);c.rotate(an+a*4);c.fillStyle=['#b8462c',CORAL,'#f09a78',PC.gold][leg];c.beginPath();petal(c,34,11);c.fill();c.restore()}}
    if(t>18.7)wipe(c,t,w3,970,1,k=>spaceWorld(c,t,k),spaceBit)}
  else if(t<25.23){V(c,kf(t,[[20.45,1.03],[20.75,1.0],[22.6,1.0],[22.95,1.05],[23.3,1.0]])+(1-hump(t,20.6,20.75,22.64,22.8))*.045*pulse(t,.12),720,kf(t,[[20.45,530],[20.75,540]]),()=>spaceWorld(c,t,optSpace(t)));
    const n=ramp(t,24.6,25.23);if(n){c.fillStyle=`rgba(255,226,200,${Math.pow(n,2.6)})`;c.fillRect(0,0,W,H)}}
  else if(t<27.75)quad(c,t);
  else finale(c,t)}
function wipe(c,t,E,cy,side,draw,bit){c.save();clipSide(c,E,t,cy,side);V(c,zoom(t),720,530,()=>draw({rev:rv(E,t,cy,side)}));c.restore();edgeGlow(c,E,t,cy,'#ff8a5c');debris(c,E,t,cy,bit,cy);badge(c,E(t),cy,'code')}
if(!location.hash){const s=performance.now();(function go(){frame((performance.now()-s)/1000%DUR);requestAnimationFrame(go)})()}
