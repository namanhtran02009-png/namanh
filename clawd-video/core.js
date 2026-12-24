// Shared helpers. Everything is a pure function of time so frames can render in parallel.
const W=1440,H=1080,U=60,BX=360,BY=230,BW=720,BH=480,FLOOR=830,BEAT=0.63,DUR=48*BEAT;
const CORAL='#D97757',TAU=Math.PI*2;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,p)=>a+(b-a)*p;
const ease=p=>{p=clamp(p);return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2};
const out=p=>1-Math.pow(1-clamp(p),3);
const back=p=>{p=clamp(p);return 1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2)};
const ramp=(t,a,b)=>clamp((t-a)/(b-a));
const hump=(t,a,b,c,d)=>ease(ramp(t,a,b))*(1-ease(ramp(t,c,d)));
const hash=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const kf=(t,k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lerp(k[i-1][1],k[i][1],ease((t-k[i-1][0])/(k[i][0]-k[i-1][0])));return k[k.length-1][1]};
// Beat pulse with a short swell into the beat: an instant attack reads as a one-frame camera jerk.
const pulse=(t,d=.18)=>{const p=((t%BEAT)+BEAT)%BEAT;return Math.max(Math.exp(-p/d),ease((p-BEAT+.1)/.1))};
const mk=(w,h,s=1)=>{const e=document.createElement('canvas');e.width=w*s;e.height=h*s;const c=e.getContext('2d',{willReadFrequently:true});c.scale(s,s);return[e,c]};
const circ=(c,x,y,r)=>{c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU)};
const one=()=>1;
function cam(c,z,cx=720,cy=540){c.translate(W/2,H/2);c.scale(z,z);c.translate(-cx,-cy)}
// Beat bounce shared by every costume, anchored on the floor.
function bounce(c,t){const s=.028*pulse(t,.14);c.translate(720,FLOOR);c.scale(1+s*.6,1-s);c.translate(-720,-FLOOR)}
const EYES=[[BX+150,BY+192],[BX+570,BY+192]];

function clawdShape(c,x,y,u,col){c.fillStyle=col;c.fillRect(x,y,12*u,8*u);c.fillRect(x-2*u,y+4*u,16*u,2*u);for(const i of[1,3,8,10])c.fillRect(x+i*u,y+8*u-.5,u,2*u+.5)}
function plain(c,t,gaze=0,blink=1,jump=0){
  c.fillStyle='#000';c.fillRect(-300,-300,W+600,H+600);
  const g=c.createRadialGradient(720,0,10,720,0,560);g.addColorStop(0,'rgba(217,119,87,.30)');g.addColorStop(1,'rgba(217,119,87,0)');
  c.save();c.translate(0,FLOOR+10);c.scale(1,.12);c.fillStyle=g;c.fillRect(0,-600,W,1200);c.restore();
  {c.save();c.translate(0,2*FLOOR+jump);c.scale(1,-1);clawdShape(c,BX,BY,U,CORAL);c.restore();
    const f=c.createLinearGradient(0,FLOOR,0,FLOOR+190);f.addColorStop(0,'rgba(0,0,0,.80)');f.addColorStop(1,'#000');c.fillStyle=f;c.fillRect(-300,FLOOR,W+600,700)}
  body(c,t,gaze,blink,jump)}
function body(c,t,gaze,blink,jump){c.save();c.translate(0,-jump);bounce(c,t);clawdShape(c,BX,BY,U,CORAL);c.fillStyle='#0b0504';
  for(const[x,y]of EYES)c.fillRect(x-30+gaze*34,y-60*blink,60,120*blink);c.restore()}

// ---- wipe edge: the curtain trails the cursor, so it bends with speed
const LAG=.07;
const edgeX=(X,t,y,cy)=>X(t-LAG*Math.abs(y-cy)/H);
function edgePath(c,X,t,cy){for(let y=-20;y<=H+20;y+=25)c.lineTo(edgeX(X,t,y,cy),y)}
function clipSide(c,X,t,cy,side){c.beginPath();c.moveTo(side<0?-50:W+50,-20);edgePath(c,X,t,cy);c.lineTo(side<0?-50:W+50,H+20);c.closePath();c.clip()}
function edgeGlow(c,X,t,cy,col){c.save();c.globalCompositeOperation='lighter';c.strokeStyle=col;c.lineJoin='round';
  for(const[w,a]of[[90,.05],[56,.08],[30,.13],[14,.3]]){c.globalAlpha=a;c.lineWidth=w;c.beginPath();edgePath(c,X,t,cy);c.stroke()}
  c.globalCompositeOperation='source-over';c.globalAlpha=1;c.strokeStyle='#fff6ee';c.lineWidth=4;c.beginPath();edgePath(c,X,t,cy);c.stroke();c.restore()}
function arrow(c,x,y,s,fill='#111',line='#fff',rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);c.beginPath();
  for(const[a,b]of[[0,0],[0,30],[7,24],[12,35],[17,33],[12,22],[21,21]])c.lineTo(a,b);c.closePath();c.lineJoin='round';c.lineWidth=4;c.strokeStyle=line;c.stroke();c.fillStyle=fill;c.fill();c.restore()}
const BADGE={pi:[CORAL,'#fff','#111'],code:[CORAL,'#fff','#111'],gear:['#3b3f47','#e8ebf0','#ddd'],art:['#2447a8','#ffd84a','#ffd84a'],term:['#04130a','#4dff88','#4dff88']};
function badge(c,x,y,kind,press=0){const[bg,fg,ar]=BADGE[kind],r=42*(1-.12*press);c.save();c.translate(x,y);
  if(press>0&&press<1){c.globalAlpha=1-press;c.strokeStyle=fg;c.lineWidth=3;circ(c,0,0,42+90*press);c.stroke();c.globalAlpha=1}
  circ(c,0,0,r);c.fillStyle=bg;c.fill();c.lineWidth=5;c.strokeStyle=fg;c.stroke();c.fillStyle=c.strokeStyle=fg;c.lineCap=c.lineJoin='round';c.textAlign='center';c.textBaseline='middle';
  if(kind=='pi'){c.font='bold 52px DejaVu Serif';c.fillText('π',0,-3)}
  else if(kind=='code'){c.lineWidth=6;c.beginPath();c.moveTo(-8,-12);c.lineTo(-20,0);c.lineTo(-8,12);c.moveTo(8,-12);c.lineTo(20,0);c.lineTo(8,12);c.stroke()}
  else if(kind=='gear'){for(let i=0;i<8;i++){c.save();c.rotate(i*TAU/8);c.fillRect(-5,-25,10,12);c.restore()}circ(c,0,0,13);c.lineWidth=9;c.stroke()}
  else if(kind=='art'){c.lineWidth=5;c.beginPath();for(let a=0;a<14;a+=.2)c.lineTo(Math.cos(a)*a*1.8,Math.sin(a)*a*1.8);c.stroke()}
  else{c.lineWidth=6;c.beginPath();c.moveTo(-18,-12);c.lineTo(-6,0);c.lineTo(-18,12);c.moveTo(2,13);c.lineTo(18,13);c.stroke()}
  c.restore();arrow(c,x+16,y+20,1.25,ar=='#111'?'#111':ar,ar=='#111'?'#fff':'#111')}
// Debris thrown off a moving edge: spawned on a fixed clock, so any frame can rebuild it.
function debris(c,X,t,cy,draw,seed=0){for(let i=Math.floor((t-.9)*70);i<t*70;i++){const t0=i/70,a=t-t0;if(a<0||a>.9)continue;
  const v=(X(t0)-X(t0-.03))/.03;if(Math.abs(v)<250||hash(i+seed)>clamp(Math.abs(v)/1500))continue;
  const y=150+hash(i*3.1+seed)*720,x=edgeX(X,t0,y,cy)+v*.10*a*(hash(i*7+seed)*2)+(hash(i*5.3+seed)-.5)*260*a;
  c.save();c.globalAlpha=clamp((.9-a)*3);c.translate(x,y-120*a+620*a*a);c.rotate((hash(i*9.7)-.5)*9*a+hash(i)*6);draw(c,i);c.restore()}}
