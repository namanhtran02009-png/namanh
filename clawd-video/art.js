const PAL={deep:'#142a6e',blue:'#2352b4',mid:'#3f7fce',sky:'#79b9e0',cream:'#f1ecc0',yel:'#f8cf3c',gold:'#eda31c',ink:'#0c1330'};
const STARS=[[260,85,62],[450,60,46],[610,110,52],[790,60,56],[960,95,52],[1110,55,42],[205,330,62],[1400,400,46],[1290,190,150]];
const CURLS=[[1390,610,105,1],[1180,600,60,-1],[230,560,60,1]];
const spiral=(c,x,y,r,cols,n=3,w=.2,dir=1)=>{c.lineCap='round';for(let k=0;k<cols.length;k++){c.strokeStyle=cols[k];c.lineWidth=r*w;c.beginPath();for(let a=0;a<=1;a+=.02){const q=dir*(a*n*Math.PI+k*TAU/cols.length);c.lineTo(x+Math.cos(q)*a*r,y+Math.sin(q)*a*r)}c.stroke()}};
const starDisc=(c,x,y,r)=>{for(const[k,col]of[[1,'#7fc3d8'],[.86,'#d8e3a0'],[.72,PAL.yel],[.5,'#fbe27a'],[.3,PAL.gold]]){circ(c,x,y,r*k);c.fillStyle=col;c.fill()}};
const hill=x=>745+Math.sin(x/170+1)*28+Math.sin(x/75)*9;
function cypress(c){c.beginPath();c.moveTo(-60,H+60);c.lineTo(-40,700);c.quadraticCurveTo(40,520,62,330);c.quadraticCurveTo(72,170,96,60);c.quadraticCurveTo(118,240,132,420);c.quadraticCurveTo(180,640,196,H+60);c.closePath()}
// Base painting; brush strokes sample its colours.
const [artBase,ab]=mk(W,H);
{const c=ab,g=c.createLinearGradient(0,0,0,790);for(const[k,v]of[[0,'#1b3a92'],[.4,'#2c62bf'],[.68,'#5da3d6'],[.86,'#cfdcae'],[1,'#f0e9b4']])g.addColorStop(k,v);c.fillStyle=g;c.fillRect(0,0,W,H);
 for(let i=0;i<60;i++){c.strokeStyle=[PAL.deep,PAL.sky,'#a9d6e6',PAL.blue][i%4];c.globalAlpha=.5;c.lineWidth=7+hash(i)*10;c.beginPath();const y0=hash(i*3)*640,x0=hash(i*7)*W;for(let x=0;x<420;x+=20)c.lineTo(x0+x-100,y0+Math.sin((x0+x)/140+y0/90)*34);c.stroke()}c.globalAlpha=1;
 for(const[x,y,r,d]of CURLS)spiral(c,x,y,r,[PAL.cream,PAL.mid,'#bfe0e6'],3,.17,d);
 for(const[x,y,r]of STARS)starDisc(c,x,y,r);circ(c,1290,190,78);c.fillStyle='#e8641f';c.fill();circ(c,1262,172,66);c.fillStyle=PAL.yel;c.fill();
 for(const[o,col]of[[0,'#2f62a8'],[34,'#24508f'],[70,'#1c4076']]){c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=20)c.lineTo(x,hill(x+o*9)+o);c.lineTo(W,H);c.fillStyle=col;c.fill()}
 c.fillStyle='#2c6a4c';c.fillRect(0,858,W,H);c.fillStyle='#1d4d48';for(let i=0;i<60;i++){circ(c,hash(i)*W,880+hash(i*3)*200,16+hash(i*5)*22);c.fill()}
 cypress(c);c.fillStyle='#17331f';c.fill()}
const near=(x,y,L,k=1.35)=>{for(const s of L){const d=Math.hypot(x-s[0],y-s[1]);if(d<s[2]*k)return Math.atan2(y-s[1],x-s[0])+Math.PI/2+(s[3]?.35*s[3]:0)}};
const bgAng=(x,y)=>{if(x<200&&ab.isPointInPath)if(x<60+(y-60)*.13)return -Math.PI/2+.25*Math.sin(y/40+x/20);const n=near(x,y,STARS)??near(x,y,CURLS);if(n!==undefined)return n;if(y>858)return .15*Math.sin(x/40);if(y>hill(x)-10)return Math.atan(Math.cos(x/170+1)*.2)+.1*Math.sin(x/30);return .75*Math.sin(x/150+y/110)+.35*Math.sin(y/60)};
function strokes(base,w,h,n,ang,len,wid,seed,sc=1){const d=base.getContext('2d').getImageData(0,0,base.width,base.height).data,r=rng(seed),L=[];
  for(let i=0;i<n;i++){const x=r()*w,y=r()*h,k=((y*sc|0)*base.width+(x*sc|0))*4;if(d[k+3]<128)continue;const j=(r()-.5)*54,m=(r()-.5)*26;
    L.push({x,y,a:ang(x,y)+(r()-.5)*.3,l:len*(.6+r()*.9),w:wid*(.6+r()*.8),c:`rgb(${clamp(d[k]+j+m,0,255)|0},${clamp(d[k+1]+j,0,255)|0},${clamp(d[k+2]+j-m,0,255)|0})`,h:r()})}return L}
function line(c,x,y,a,l,w,col){const X=Math.cos(a)*l/2,Y=Math.sin(a)*l/2;c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x-X,y-Y);c.lineTo(x+X,y+Y);c.stroke()}
const bgS=strokes(artBase,W,H,24000,bgAng,30,6.5,11);
const HOUSES=[];{const r=rng(3);for(let row=0;row<3;row++)for(let i=0;i<13;i++){const x=205+i*98+row*37+(r()-.5)*24,s=.62+row*.24;if(Math.abs(x-720)<62&&row<2)continue;HOUSES.push([x,900+row*70+(r()-.5)*14,s,r()<.35])}}
function village(c){c.lineJoin='round';c.strokeStyle=PAL.ink;const ho=(x,y,s,red)=>{c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=5;c.fillStyle=red?'#4f94b0':'#3d79ad';c.fillRect(-42,-36,84,56);c.strokeRect(-42,-36,84,56);c.beginPath();c.moveTo(-54,-34);c.lineTo(-24,-70);c.lineTo(24,-70);c.lineTo(54,-34);c.closePath();c.fillStyle=red?'#d2502a':'#27559c';c.fill();c.stroke();c.fillStyle='#ffe14d';c.fillRect(-24,-20,14,22);c.fillRect(8,-20,14,22);c.lineWidth=3;c.strokeRect(-24,-20,14,22);c.strokeRect(8,-20,14,22);c.restore()};
  HOUSES.forEach(h=>ho(...h));c.lineWidth=5;c.fillStyle='#4d8fc4';c.fillRect(698,846,44,130);c.strokeRect(698,846,44,130);c.beginPath();c.moveTo(690,846);c.lineTo(720,742);c.lineTo(750,846);c.closePath();c.fillStyle='#1d3f86';c.fill();c.stroke();ho(720,985,1.15,false)}
function hillLines(c){c.strokeStyle=PAL.ink;c.lineWidth=7;for(const o of[0,34,70]){c.beginPath();for(let x=-10;x<=W+10;x+=20)c.lineTo(x,hill(x+o*9)+o);c.stroke()}}
const artBg=[0,1,2].map(v=>{const[e,c]=mk(W,H);c.drawImage(artBase,0,0);c.lineCap='round';bgS.forEach((s,i)=>line(c,s.x+(hash(i+v*77)-.5)*7,s.y+(hash(i*3+v*31)-.5)*7,s.a+(hash(i*2+v)-.5)*.22,s.l,s.w,s.c));hillLines(c);village(c);
  const r=rng(90+v);for(const[x,y,w,s]of HOUSES)for(let i=0;i<16;i++)line(c,x+(r()-.5)*80*w,y-20*w+(r()-.5)*80*w,(r()-.5)*.8,16*w,3,['rgba(140,200,230,.5)','rgba(10,25,70,.4)','rgba(240,240,190,.3)'][r()*3|0]);return e});
// Body painting
const BSW=[[360,158,104,1]],BC=[[175,385,62,1],[300,390,56,-1],[425,390,56,1],[550,385,62,-1],[262,62,44,-1],[462,62,44,1]];
const [bodyBase,bb]=mk(BW,BH);{const c=bb;c.fillStyle='#2450b0';c.fillRect(0,0,BW,BH);for(let i=0;i<40;i++){c.strokeStyle=[PAL.deep,'#3d74cc','#5c9ad8'][i%3];c.lineWidth=10;c.beginPath();for(let x=-20;x<BW+20;x+=20)c.lineTo(x,i*12.5+Math.sin(x/70+i)*8);c.stroke()}
  for(const[x,y,r,d]of BC)spiral(c,x,y,r,[PAL.cream,'#8fc0d8'],3.2,.2,d);circ(c,360,158,108);c.fillStyle='#8fc0d8';c.fill();circ(c,360,158,98);c.fillStyle='#dd5326';c.fill();spiral(c,360,158,94,['#f3dfb0','#f08a4a'],2.6,.13)}
const bodyAng=(x,y)=>near(x,y,BSW,1.05)??near(x,y,BC,1.1)??(.5*Math.sin(x/70+y/60));
const bodyS=strokes(bodyBase,BW,BH,8200,bodyAng,21,5,21);
// The S-swirl is an Euler spiral: curvature grows toward both ends.
const CL=(()=>{const N=600,P=[];let x=0,y=0;const hd=s=>-.72+5.6*Math.pow(Math.abs(s),2.6);for(let i=0;i<=N;i++){const s=i/N;P.push([x,y,hd(s)]);x+=Math.cos(hd(s))*830/N;y+=Math.sin(hd(s))*830/N}return P})();
const swirlAt=s=>{const p=CL[Math.min(600,Math.abs(s)*600|0)];return s<0?[-p[0],-p[1],p[2]]:p};
const hex2=(a,j)=>{const n=parseInt(a.slice(1),16);return`rgb(${clamp((n>>16)+j,0,255)|0},${clamp((n>>8&255)+j,0,255)|0},${clamp((n&255)+j,0,255)|0})`};
bodyS.forEach((b,i)=>{b.s=hash(i*1.7)*2-1;b.o=hash(i*2.9)*2-1;const o=Math.abs(b.o),j=(hash(i*5)-.5)*60;b.core=o<.42?hex2(hash(i*9)<.25?'#f3dfb0':'#dd5326',j):0;b.k=hex2(o<.55?(hash(i*4)<.5?'#f1e6a8':'#7fb9dc'):o<.8?'#4c8fd4':'#1f479f',j)});
const [eyeS]=(()=>{const[e,c]=mk(230,230);starDisc(c,115,115,104);const L=strokes(e,230,230,1500,(x,y)=>Math.atan2(y-115,x-115)+Math.PI/2,19,5,4);c.lineCap='round';L.forEach(s=>line(c,s.x,s.y,s.a,s.l,s.w,s.c));return[e]})();
const [moonS]=(()=>{const[e,c]=mk(180,200),m=()=>{c.beginPath();c.arc(90,100,72,-.95,.95,true);c.arc(121,100,59,1.45,-1.45,false);c.closePath()};m();c.fillStyle=PAL.gold;c.fill();const L=strokes(e,180,200,900,(x,y)=>Math.atan2(y-100,x-90)+Math.PI/2,20,5,8);c.lineCap='round';c.save();m();c.clip();L.forEach(s=>line(c,s.x,s.y,s.a,s.l,s.w,s.c));c.restore();m();c.lineWidth=8;c.strokeStyle=PAL.ink;c.lineJoin='round';c.stroke();return[e]})();
function brush(c,x,col,splay){const y=BY+BH;c.strokeStyle=PAL.ink;c.lineWidth=6;c.fillStyle='#b9632a';c.fillRect(x-30,y-4,60,28);c.strokeRect(x-30,y-4,60,28);const g=c.createLinearGradient(x-30,0,x+30,0);g.addColorStop(0,'#5b6577');g.addColorStop(.35,'#fff');g.addColorStop(1,'#4a5468');c.fillStyle=g;c.fillRect(x-30,y+22,60,32);c.lineWidth=3;for(const k of[30,38,46]){c.beginPath();c.moveTo(x-30,y+k);c.lineTo(x+30,y+k);c.stroke()}
  c.lineCap='round';for(let i=0;i<26;i++){const q=i/25*2-1,k=hash(i*3+x);line(c,x+q*27*(1+splay*.45),y+66+k*4,Math.PI/2-q*splay*.5,30,5,['#6b3a18','#a8652c','#8a4d20'][i%3]);line(c,x+q*28*(1+splay),y+92+k*9,Math.PI/2-q*(.1+splay*.7),34,6,hex2(col,(k-.5)*70))}}
function artWorld(c,t,o={}){const rev=o.rev||one,sw=o.swirl||0,v=Math.floor(t*8)%3;c.lineCap='round';
  if(o.rev){c.fillStyle='#ecd9ab';c.fillRect(-300,-300,W+600,H+600);
    for(let i=0;i<48;i++){const r=rev(i*30+15);if(r>.55){c.globalAlpha=clamp((r-.55)*2.6);c.drawImage(artBg[v],i*30,0,30,H,i*30,0,30.5,H)}}c.globalAlpha=1;
    for(let i=0;i<bgS.length;i+=3){const s=bgS[i],r=rev(s.x),p=clamp(r*1.7-s.h*.7);if(p<=0||r>=1)continue;const b=1-out(p);line(c,s.x+(hash(i)-.5)*420*b,s.y+(hash(i+3)-.7)*360*b,s.a+b*4,s.l*(1-b*.4),s.w*(1+b*1.6),s.c)}}
  else c.drawImage(artBg[v],0,0);
  // shooting star
  const sh=(t-16.55)/1.1;if(sh>0&&sh<1)for(let i=0;i<46;i++){const k=sh*1.5-i*.011,x=1180-k*1250,y=40+k*k*330;c.globalAlpha=1-i/46;line(c,x,y+(hash(i)-.5)*(6+i*.5),2.75,34,11*(1-i/60),i<4?'#fffbe0':[PAL.yel,'#fbe88a','#cfe9ee'][i%3])}c.globalAlpha=1;
  c.save();if(!o.still)bounce(c,t);const a=t*1.2;
  // halo dashes crawl around the body
  const PX=2*(BW+80)+2*330;if(sw<.25)for(let i=0;i<520;i++){let q=(i*8.13+t*38)%(BW+76+620),x,y,an;if(q<310){x=BX-38;y=BY+270-q;an=Math.PI/2}else if(q<310+BW+76){x=BX-38+q-310;y=BY-40;an=0}else{x=BX+BW+38;y=BY-40+q-310-BW-76;an=Math.PI/2}const r=rev(x);if(r<.8)continue;const j=(hash(i)-.5)*46;c.globalAlpha=1-sw*4;line(c,x+(an?j:0),y+(an?0:j),an+(hash(i*3)-.5)*.3,34,9,[PAL.yel,'#fbe88a',PAL.gold,'#cfe3c0'][i%4])}c.globalAlpha=1;
  if(sw<1)for(let i=0;i<2;i++){const x=i?BX+BW+55:BX-55,r=rev(x);if(r<.35)continue;const z=back((r-.35)/.65)*(1-sw);for(let k=0;k<22;k++){const q=(k/22*Math.PI*1.5+(i?-.75:.25)*Math.PI);if(!sw&&r>.9)line(c,x+Math.cos(q)*98,BY+300+Math.sin(q)*98,q+Math.PI/2,26,11,k%2?PAL.yel:'#a9d6e6')}
    c.save();c.translate(lerp(x,i?720+345:720-345,ease(sw)),lerp(BY+300,i?BY+150:BY+330,ease(sw)));c.scale(z*(i?1:-1)*-1,z);c.rotate(.06*Math.sin(t*4));c.drawImage(moonS,-90,-100);c.restore()}
  const cols=['#f5c832','#f4f1e4','#e2532a','#49b4e6'];[1,3,8,10].forEach((k,i)=>{const x=BX+(k+.5)*U;if(rev(x)>.6){c.save();c.translate(x,BY+BH);c.rotate(sw*.34*Math.sin(t*9+i*1.5));c.translate(-x,-BY-BH);brush(c,x,cols[i],o.splay||0);c.restore()}});
  if(!sw){for(let i=0;i<24;i++){const r=rev(BX+i*30+15);if(r>.5){c.globalAlpha=clamp((r-.5)*3);c.drawImage(bodyBase,i*30,0,30,BH,BX+i*30,BY,30.5,BH)}}c.globalAlpha=1}
  else if(sw<.5){c.globalAlpha=1-sw*2;c.drawImage(bodyBase,BX,BY);c.globalAlpha=1}
  const dr=t*.05;for(let i=0;i<bodyS.length;i++){const s=bodyS[i],r=rev(BX+s.x);let p=clamp(r*1.5-s.h*.5);if(p<=0)continue;const b=1-out(p),j=v*77;let x=BX+s.x+(hash(i+j)-.5)*4+(s.h-.5)*400*b,y=BY+s.y+(hash(i*3+j)-.5)*4+(hash(i)-.6)*340*b,an=s.a+4*b,l=s.l,w=s.w*(1+b),col=s.c;
    if(BSW&&!b){const dx=s.x-360,dy=s.y-158,d=Math.hypot(dx,dy);if(d<96){const q=-a;x=BX+360+dx*Math.cos(q)-dy*Math.sin(q);y=BY+158+dx*Math.sin(q)+dy*Math.cos(q);an+=q}}
    if(sw){const q=ease(clamp(sw*1.6-s.h*.6));if(q>0){const S=((s.s+1+dr*2)%2)-1,P=swirlAt(S),taper=lerp(88,46,Math.pow(Math.abs(S),1.5)),X=720+P[0]*1.05-Math.sin(P[2])*s.o*taper,Y=BY+240+P[1]*1.05+Math.cos(P[2])*s.o*taper,m=Math.sin(q*Math.PI);x=lerp(x,X,q)+Math.cos(s.h*TAU)*90*m;y=lerp(y,Y,q)+Math.sin(s.h*TAU)*70*m;const da=Math.atan2(Math.sin(P[2]-an),Math.cos(P[2]-an));an+=da*q;l*=1+q*.7;w*=1+q*.35;if(q>.5)col=Math.abs(S)<.42&&s.core||s.k}}
    line(c,x,y,an,l,w,col)}
  if(sw<.15){const f=(x,x2)=>{for(let k=0;k<36;k++){const a0=k/36,y0=BY+a0*BH;if(rev(x)>.9)line(c,x+(hash(k+v*9)-.5)*4,y0+8,Math.PI/2,26,10,PAL.ink)}};c.globalAlpha=1-sw/.15;f(BX-2);f(BX+BW+2);for(let k=0;k<44;k++){const x=BX+k*16.6;if(rev(x)>.9)for(const y of[BY-2,BY+BH+2])line(c,x+4,y+(hash(k+v*5)-.5)*4,0,28,10,PAL.ink)}c.globalAlpha=1}
  for(const[x,y]of EYES){const r=rev(x);if(r<.4)continue;const z=back((r-.4)/.6);c.save();c.translate(x,y);c.scale(z,z);c.save();c.rotate(t*.7);c.drawImage(eyeS,-115,-115);c.restore();c.fillStyle='#0f1747';c.fillRect(-29+(o.gaze||0)*18,-58,58,116);c.lineWidth=5;c.strokeStyle=PAL.ink;c.strokeRect(-29+(o.gaze||0)*18,-58,58,116);c.restore()}
  c.restore()}
function artBit(c,i){const s=hash(i);c.lineCap='round';line(c,0,0,0,14+s*18,10+s*9,[PAL.yel,'#e2532a','#2f66cc','#7fc3e6','#f4f1e4'][i%5])}
