// 2D hand-inked character rig, drawn with Canvas2D. Units: full figure ~815 tall, feet at y=0.
export const INK='#1a1230';
export const PAL={
 boy:{skin:'#ffdcc4',skinS:'#e39f97',hair:'#262244',hairS:'#151229',hairH:'#56549a',iris:['#2b1b3a','#8a5a4a']},
 girl:{skin:'#ffe6d8',skinS:'#eeaaa4',hair:'#5a2c34',hairS:'#35172a',hairH:'#b0656a',iris:['#3a1a2a','#b8604a']},
 man:{skin:'#f3cdb0',skinS:'#cf9282',hair:'#8a6a4c',hairS:'#5c4236',hairH:'#c9a67c',iris:['#222','#666']}};
const lerp=(a,b,t)=>a+(b-a)*t;
// closed (or open) Catmull-Rom blob; a third element 1 marks a sharp corner
export function blob(p,closed=true,k=.17){
 const n=p.length,P=new Path2D();
 const tan=i=>{const q=p[i];if(q[2])return[0,0];const a=p[closed?(i+n-1)%n:Math.max(0,i-1)],b=p[closed?(i+1)%n:Math.min(n-1,i+1)];return[(b[0]-a[0])*k,(b[1]-a[1])*k]};
 P.moveTo(p[0][0],p[0][1]);
 for(let i=0;i<(closed?n:n-1);i++){const j=(i+1)%n,a=tan(i),b=tan(j);P.bezierCurveTo(p[i][0]+a[0],p[i][1]+a[1],p[j][0]-b[0],p[j][1]-b[1],p[j][0],p[j][1]);}
 if(closed)P.closePath();return P;}
// inked group with a cel-shadow crescent on the lower right
export function cel(c,paths,fill,shade,{dx=9,dy=7,lw=4,ink=INK}={}){
 paths=[].concat(paths);c.lineJoin=c.lineCap='round';
 if(lw){c.strokeStyle=ink;c.lineWidth=lw*2;paths.forEach(p=>c.stroke(p));}
 for(const p of paths){c.fillStyle=fill;c.fill(p);}
 if(shade)for(const p of paths){c.save();c.clip(p);c.fillStyle=shade;c.fill(p);c.fillStyle=fill;
  for(const q of paths){c.save();c.translate(-dx,-dy);c.fill(q);c.restore();}c.restore();}}
export const line=(c,p,w=3,col=INK)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke(blob(p,false))};
function capsule(a,b,ra,rb){const t=Math.atan2(b[1]-a[1],b[0]-a[0]),P=new Path2D();
 P.arc(a[0],a[1],ra,t+Math.PI/2,t-Math.PI/2);P.arc(b[0],b[1],rb,t-Math.PI/2,t+Math.PI/2);P.closePath();return P;}
const polar=(o,ang,l)=>[o[0]+Math.sin(ang)*l,o[1]+Math.cos(ang)*l]; // 0 = straight down

function eye(c,x,y,e,ws,o,E,P,fem){
 const w=(fem?21:18.5)*ws,h=(fem?17:13)*Math.max(o,0);
 c.save();c.translate(x,y);
 if(o<.14){ // closed
  line(c,[[-w,0],[0,fem?8:6],[w,0]],fem?5:4.5);
  if(fem){line(c,[[e*w,0],[e*(w+6),4]],3.5);line(c,[[e*w*.6,5],[e*(w*.6+5),11]],3);}
  c.restore();return;}
 const wh=new Path2D();wh.moveTo(-e*w,1);wh.quadraticCurveTo(-e*3,-h*2.05,e*w,2);wh.quadraticCurveTo(e*3,h*1.55,-e*w,1);wh.closePath();
 c.fillStyle='#fdfbff';c.fill(wh);c.save();c.clip(wh);
 const ix=E.lookX*6*ws,iy=E.lookY*4,rx=(fem?13.5:11)*ws,ry=fem?17:13.5;
 const g=c.createLinearGradient(0,iy-ry,0,iy+ry);g.addColorStop(0,P.iris[0]);g.addColorStop(1,P.iris[1]);
 c.fillStyle=g;c.beginPath();c.ellipse(ix,iy,rx,ry,0,0,7);c.fill();
 c.strokeStyle=INK;c.lineWidth=2;c.stroke();
 c.fillStyle='#120b1e';c.beginPath();c.ellipse(ix,iy-1,rx*.45,ry*.48,0,0,7);c.fill();
 c.fillStyle='rgba(60,40,110,.38)';c.fillRect(-w,-h*2,2*w,h*1.25);
 c.fillStyle='#fff';c.beginPath();c.ellipse(ix-rx*.35,iy-ry*.38,rx*.36,ry*.28,0,0,7);c.fill();
 c.beginPath();c.arc(ix+rx*.4,iy+ry*.45,rx*.2,0,7);c.fill();
 if(E.tear>0){c.fillStyle='rgba(205,235,255,.9)';c.beginPath();c.ellipse(0,h*.86+3-E.tear*3,w*.95,4+3*E.tear,0,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(-w*.3+E.wob*3,h*.62,2.6,0,7);c.fill();}
 c.restore();
 c.strokeStyle=INK;c.lineCap='round';c.lineWidth=fem?6:5.2;c.beginPath();c.moveTo(-e*w,1);c.quadraticCurveTo(-e*3,-h*2.05,e*w,2);c.stroke();
 if(fem){line(c,[[e*w,2],[e*(w+7),-2]],4);line(c,[[e*w*.82,-4],[e*(w+4),-9]],3);}
 c.lineWidth=2;c.strokeStyle='#8a4a55';c.beginPath();c.moveTo(-w*.6,h*.62);c.quadraticCurveTo(e*3,h*.95,w*.6,h*.55);c.stroke();
 c.lineWidth=2;c.beginPath();c.moveTo(-w*.7,-h*.95-5);c.quadraticCurveTo(e*3,-h*1.35-7,w*.75,-h*.9-5);c.stroke();
 c.restore();}

const bangsBoy=s=>[[-80-s*2,18,1],[-92,-40],[-74,-100],[-24,-134],[-4,-128,1],[8,-142],[40,-131],[78,-98],[92,-40],[80-s*4,16,1],[72,-26],[64+s*6,0,1],[50+s*6,-44],[30+s*12,-14,1],[14+s*10,-52],[-4+s*14,-8,1],[-20+s*10,-50],[-42+s*12,-10,1],[-52+s*6,-40],[-66+s*4,4,1],[-72,-22]];
const bangsGirl=s=>[[-84,70,1],[-92,0],[-86,-70],[-46,-124],[4,-136],[52,-122],[88,-68],[92,0],[82,72,1],[74,14],[66+s*6,-22],[52+s*10,-46],[42+s*14,-22,1],[34+s*14,-50],[20+s*16,-18,1],[12+s*16,-54],[0+s*18,-20,1],[-8+s*16,-52],[-22+s*16,-18,1],[-30+s*12,-48],[-46+s*10,-24,1],[-58+s*8,-30],[-74,16]];
const bangsMan=s=>[[-78,8,1],[-88,-44],[-70,-104],[-14,-134],[44,-130],[80,-92],[86,-40],[78,8,1],[70,-40],[40+s*10,-60],[-10+s*10,-52],[-60,-34,1]];

export function head(c,who,E={}){
 E={T:0,open:1,lookX:0,lookY:0,brow:0,mouth:'flat',blush:0,tear:0,stream:0,wob:0,sway:0,...E};
 const P=PAL[who],s=E.T,fem=who==='girl',st={dx:7,dy:5,lw:3.4};
 const L=Math.max(0,s),R=Math.max(0,-s);
 // ears
 if(!fem)for(const e of[-1,1]){if(e*s>.35)continue;const x=e*72-s*-14;cel(c,blob([[x-9*e,-2],[x+7*e,-10],[x+9*e,8],[x+2*e,30],[x-9*e,28]]),P.skin,P.skinS,st);}
 const jaw=fem?.9:1.02;
 const face=blob((fem?[[-72+R*8,-40],[-72+R*10,14],[-62+s*7,50],[-34+s*14,80],[s*20,94],[34+s*14,80],[62+s*7,50],[72-L*10,14],[72-L*8,-40],[0,-110]]:[[-72+R*8,-40],[-71+R*10,8],[-56+s*8,56],[-20+s*18,93],[s*21,100],[20+s*18,93],[56+s*8,56],[71-L*10,8],[72-L*8,-40],[0,-110]]));
 cel(c,face,P.skin,P.skinS,{...st,dx:s<0?-7:7});
 const B=(who==='boy'?bangsBoy:fem?bangsGirl:bangsMan)(s).map(([x,y,k])=>[x+(k&&y>-60?E.sway*5:0),y,k]);
 c.save();c.clip(face);c.translate(3,13);c.fillStyle=P.skinS;c.fill(blob(B));c.restore();
 // features
 const fx=s*25;
 if(E.blush){for(const e of[-1,1]){const g=c.createRadialGradient(fx+e*42,34,0,fx+e*42,34,22);g.addColorStop(0,`rgba(255,95,110,${.55*E.blush})`);g.addColorStop(1,'rgba(255,95,110,0)');c.save();c.clip(face);c.fillStyle=g;c.fillRect(-100,0,200,80);c.restore();}}
 for(const e of[-1,1]){const far=Math.max(0,e*s),x=fx+e*35*(1-.2*far),ws=1-.3*far;
  eye(c,x,12,e,ws,E.open,E,P,fem);
  // brow: positive = sad (inner end raised)
  const by=fem?-20:-15,inn=[x-e*15*ws,by-E.brow*11+(E.anger||0)*7],out=[x+e*19*ws,by+2+E.brow*5];
  line(c,[inn,[x+e*2,by-4-E.brow*4],out],fem?3.6:6,fem?'#4a2430':P.hairS);
  if(E.stream>0){const q=E.stream*62,w=4.5,tx=x+e*5*ws;const T=blob([[tx-w,22,1],[tx+w,22,1],[tx+w+e*2,22+q*.6],[tx+e*5+w*.8,22+q],[tx+e*5-w*.8,22+q],[tx-w+e*2,22+q*.6]]);
   c.save();c.clip(face);c.fillStyle='rgba(190,228,255,.92)';c.fill(T);c.strokeStyle='#7aa7da';c.lineWidth=1.6;c.stroke(T);line(c,[[tx-1,28],[tx+e*2,22+q*.8]],2,'#fff');c.restore();}}
 line(c,[[fx+s*7+2,36],[fx+s*9+5,47],[fx+s*4-1,49]],2.6,'#a8595f');
 const mx=fx*.92,my=69,m=E.mouth;
 if(m==='flat')line(c,[[mx-11,my],[mx,my+1],[mx+11,my]],3.4);
 else if(m==='sad'){line(c,[[mx-13,my+4],[mx,my-2],[mx+13,my+4]],3.6);line(c,[[mx-5,my+10],[mx+5,my+10]],2,'#c07a78');}
 else if(m==='smile'){line(c,[[mx-15,my-3],[mx,my+5],[mx+15,my-3]],3.6);}
 else{const o=m==='laugh'?1:.55,M=m==='laugh'?blob([[mx-19,my-6,1],[mx,my-2],[mx+19,my-6,1],[mx+10,my+11],[mx-10,my+11]]):blob([[mx-9,my],[mx,my-5],[mx+9,my],[mx+6,my+9],[mx-6,my+9]]);
  cel(c,M,'#7a2236',null,{lw:1.8});c.save();c.clip(M);c.fillStyle='#ff8d8d';c.beginPath();c.ellipse(mx,my+13,12*o+3,7,0,0,7);c.fill();if(m==='laugh'){c.fillStyle='#fff';c.fillRect(mx-20,my-8,40,7);}c.restore();}
 // hair
 const H=blob(B);cel(c,H,P.hair,P.hairS,{...st,dx:10,dy:-4});
 c.save();c.clip(H);c.lineCap='round';
 for(const[a,b]of who==='boy'?[[-62,-74],[-34,-90],[24,-98],[52,-84]]:[[-66,-60],[-40,-84],[40,-92],[66,-66]])line(c,[[a+s*6,b],[a*1.1+s*6,b+20]],9,P.hairH);
 for(const a of[-44,-12,22,50])line(c,[[a*.5+s*5,-124],[a+s*10,-84],[a*1.15+s*12,-50]],2.2,P.hairS);
 c.restore();
 if(fem){cel(c,blob([[70,-52,1],[92,-70],[94,-44],[74,-46,1]]),'#e23c55','#a11f45',{lw:2.6});cel(c,blob([[70,-52,1],[86,-34],[70,-24],[66,-46,1]]),'#e23c55','#a11f45',{lw:2.6});}
}
export function girlBackHair(c,sway=0,len=230){const P=PAL.girl;
 cel(c,blob([[-60,-110],[60,-110],[96,-30],[100+sway*4,90],[92+sway*12,len-20],[60+sway*16,len+8,1],[40+sway*14,len-14],[10+sway*16,len+10,1],[-20+sway*14,len-12],[-56+sway*16,len+6,1],[-90+sway*10,len-26],[-100+sway*3,90],[-96,-30]]),P.hair,P.hairS,{lw:3.4,dx:14});}
export function headBack(c,who,sway=0){const P=PAL[who],st={lw:3.4,dx:9,dy:4};
 if(who==='girl'){girlBackHair(c,sway);for(const a of[-60,-28,6,40,70])line(c,[[a*.5,-100],[a,0],[a+sway*8,190]],2.4,P.hairS);line(c,[[-60,-50],[-20,-64],[30,-62]],9,P.hairH);return;}
 for(const e of[-1,1])cel(c,blob([[e*70,-2],[e*84,-8],[e*84,14],[e*72,30]]),P.skin,P.skinS,st);
 const H=blob([[-60,60,1],[-84,10],[-90,-44],[-70,-106],[-10,-138],[44,-132],[82,-94],[90,-40],[82,14],[62,58,1],[44,74],[28,62,1],[8,80],[-12,64,1],[-34,78]]);
 cel(c,H,P.hair,P.hairS,st);c.save();c.clip(H);
 for(const a of[-60,-30,2,34,62])line(c,[[a*.3,-120],[a,-40],[a*.9+sway*4,60]],2.4,P.hairS);
 for(const[a,b]of[[-56,-66],[-26,-82],[30,-84]])line(c,[[a,b],[a*1.12,b+20]],9,P.hairH);c.restore();}

export function umbrella(c,x,y,s=1,rot=0,col=['#ffc83d','#e08a2a','#fff0a8']){ // origin = top of the canopy
 c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
 line(c,[[0,20],[0,330]],9);line(c,[[0,22],[0,330]],4,'#d8d4e8');
 const D=blob([[-215,120,1],[-190,40],[-110,-30],[0,-52],[110,-30],[190,40],[215,120,1],[172,98],[130,122,1],[88,96],[44,120,1],[0,94],[-44,120,1],[-88,96],[-130,122,1],[-172,98]]);
 cel(c,D,col[0],col[1],{dx:26,dy:12,lw:4.5});c.save();c.clip(D);
 for(const a of[-130,-44,44,130])line(c,[[0,-52],[a*.72,20],[a,122]],3,col[1]);
 line(c,[[-165,46],[-104,-4],[-60,-20]],9,col[2]);c.restore();
 line(c,[[0,-52],[0,-70]],7);c.restore();}
export function bouquet(c,x,y,s=1,rot=0,drop=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
 cel(c,blob([[-62,-70,1],[0,-96],[62,-70,1],[14,60,1],[34,92,1],[0,78],[-34,92,1],[-14,60,1]]),'#fff3e6','#d9b6c6',{lw:3.6});
 line(c,[[-34,-60],[-8,54]],2.4,'#c795ab');line(c,[[30,-62],[8,54]],2.4,'#c795ab');
 cel(c,blob([[-20,48],[20,48],[18,66],[-18,66]]),'#e23c55','#a11f45',{lw:2.6});
 const F=[[-52,-84],[50,-86],[0,-78],[-28,-116],[26,-118],[0,-146]];
 for(const[a,b]of[[-70,-104],[70,-106],[-46,-138],[46,-140]])cel(c,blob([[a*.6,b+30,1],[a-8,b],[a,b-14,1],[a+10,b+6]]),'#4e9a6a','#2a6152',{lw:2.4});
 F.slice(0,F.length-drop).forEach(([a,b])=>rose(c,a,b,26));c.restore();}
function rose(c,x,y,r){c.save();c.translate(x,y);const pt=[];for(let i=0;i<10;i++){const a=i/10*6.283;pt.push([Math.cos(a)*r*(i%2?.92:1.1),Math.sin(a)*r*(i%2?.92:1.1)]);}
 cel(c,blob(pt),'#ef3b57','#ab1c46',{lw:2.8,dx:6,dy:6});line(c,[[-12,-2],[-4,-13],[10,-9],[12,4],[2,12],[-8,6],[-3,-3],[5,0]],2.6,'#7e1238');c.restore();}

const shoe=(c,p,d,col='#f4f2ff',sh='#aaa3cc')=>{const[x,y]=p;cel(c,blob([[x-14*d,y-20],[x+12*d,y-20],[x+44*d,y+2],[x+46*d,y+16],[x-18*d,y+16],[x-20*d,y]]),col,sh,{lw:3.6});line(c,[[x-17*d,y+10],[x+45*d,y+10]],2.6);};
const hand=(c,p,P,r=13)=>cel(c,blob([[p[0]-r,p[1]-r*.7],[p[0]+r*.4,p[1]-r],[p[0]+r,p[1]],[p[0]+r*.5,p[1]+r],[p[0]-r*.8,p[1]+r*.8]]),P.skin,P.skinS,{lw:3,dx:4,dy:4});
const HOOD=['#3d5fb4','#263a7d'],JEAN=['#353457','#201d3b'];
function headAt(c,x,y,rot,fn,k=.58){c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);c.translate(0,-85);fn();c.restore();}

// 3/4 side walk, facing +x
export function boyWalk(c,ph,{E={},holdUmb=true}={}){
 const P=PAL.boy,s=Math.sin(ph),bob=-Math.abs(Math.cos(ph))*9,hip=[0,-398+bob],sh=[6,-640+bob];
 const leg=(sg)=>{const a=sg*s*.48+.03,lift=Math.max(0,sg*Math.cos(ph)),kn=polar(hip,a+lift*.35,196),an=polar(kn,a-lift*.85-.05,186);an[1]=Math.min(an[1],-18);return[kn,an];};
 const drawLeg=(sg,dk)=>{const[k,a]=leg(sg);cel(c,[capsule(hip,k,42,31),capsule(k,[a[0],a[1]-16],31,24)],dk?JEAN[1]:JEAN[0],dk?'#171430':JEAN[1]);shoe(c,a,1.12);};
 // back arm (umbrella)
 const uh=[62,-566+bob];if(holdUmb){umbrella(c,46,-930+bob,1,.03);}
 drawLeg(-1,true);
 cel(c,[capsule([sh[0]+20,sh[1]+22],[70,-520+bob],27,23),capsule([70,-520+bob],uh,23,19)],HOOD[1],'#1a2860');hand(c,[uh[0]-6,uh[1]-14],P);
 drawLeg(1,false);
 const neck=[8,-664+bob];cel(c,capsule(neck,[4,-640+bob],20,22),P.skin,P.skinS);
 cel(c,blob([[-46,-630+bob],[-14,-652+bob],[34,-650+bob],[58,-622+bob],[60,-520+bob],[56,-400+bob],[52,-376+bob],[-52,-376+bob],[-58,-410+bob],[-60,-520+bob]]),HOOD[0],HOOD[1],{dx:14});
 cel(c,blob([[-50,-640+bob],[-20,-668+bob],[24,-662+bob],[48,-640+bob],[20,-622+bob],[-30,-618+bob]]),HOOD[0],HOOD[1],{lw:3.4});
 line(c,[[24,-630+bob],[26,-588+bob]],3,'#eef');line(c,[[-54,-396+bob],[54,-396+bob]],3);
 headAt(c,14,-668+bob,.03,()=>head(c,'boy',{T:.75,open:1,lookX:.6,mouth:'smile',blush:.5,sway:-Math.cos(ph*2),...E}));
 // front arm with the bouquet at the chest
 const el=[-18,-522+bob],wr=[60,-500+bob+s*3];bouquet(c,84,-528+bob+s*3,.92,.32);
 cel(c,[capsule([-24,-616+bob],el,29,24),capsule(el,wr,24,19)],HOOD[0],HOOD[1]);hand(c,[wr[0]+16,wr[1]],P);
}
// standing, front or back. armR/armL in radians from straight down
export function boyStand(c,{back=false,E={},umb=0,boq=0,br=0,slump=0,armL=.12,armR=.12,boqDrop=0}={}){
 const P=PAL.boy,y=-br*3+slump*8;
 if(umb)umbrella(c,-70,-945+y,1.02,-.05);
 for(const e of[-1,1]){const h=[e*26,-398],k=[e*32,-206],a=[e*34,-50];cel(c,[capsule(h,k,44,32),capsule(k,a,32,27)],JEAN[0],JEAN[1]);shoe(c,[e*34,-18],e*.85);}
 line(c,[[0,-380],[0,-300]],4);
 const arm=(e,ang,bent)=>{const sh=[e*58,-612+y],el=polar(sh,e*ang,112),wr=bent?bent:polar(el,e*ang*.4,104);cel(c,[capsule(sh,el,30,25),capsule(el,wr,25,20)],HOOD[0],HOOD[1]);hand(c,[wr[0],wr[1]+(bent?-14:16)],P);return wr;};
 if(boq&&!back)bouquet(c,98,-372+y,.95,2.6,boqDrop);
 if(!back)cel(c,capsule([0,-676+y],[0,-640+y],22,26),P.skin,P.skinS);
 const wr=arm(1,armR);if(!umb)arm(-1,armL);else if(back)arm(-1,.35,[-72,-566+y]);
 cel(c,blob([[-74,-612+y],[-40,-648+y],[40,-648+y],[74,-612+y],[72,-520+y],[70,-400],[66,-376],[-66,-376],[-70,-400],[-74,-520+y]]),HOOD[0],HOOD[1],{dx:16});
 line(c,[[-68,-396],[68,-396]],3);
 if(back){cel(c,blob([[-52,-650+y],[0,-664+y],[52,-650+y],[44,-590+y],[0,-556+y],[-44,-590+y]]),HOOD[0],HOOD[1],{lw:3.4});}
 else{cel(c,blob([[-50,-646+y],[0,-622+y],[50,-646+y],[56,-622+y],[0,-590+y],[-56,-622+y]]),HOOD[0],HOOD[1],{lw:3.4});line(c,[[-16,-604+y],[-18,-548+y]],3.4,'#eef');line(c,[[16,-604+y],[18,-556+y]],3.4,'#eef');line(c,[[-44,-410],[-36,-464],[36,-464],[44,-410]],3);}
 if(umb&&!back)arm(-1,.35,[-72,-566+y]);
 headAt(c,0,-668+y+slump*10,slump*.05,()=>back?headBack(c,'boy',E.sway||0):head(c,'boy',E));
}
// He has his back to us; her face rests on his shoulder. s: her expression
export function embrace(c,{E={},br=0,sway=0}={}){
 const G=PAL.girl,M=PAL.man,CO=['#c79a6b','#8d6250'],DR=['#fff1e4','#d3a9b8'],y=-br*3;
 // her legs + skirt peeking out on the right
 for(const x of[70,98]){cel(c,capsule([x,-200],[x+2,-36],17,12),G.skin,G.skinS);shoe(c,[x+2,-18],.62,'#e23c55','#a11f45');}
 cel(c,blob([[20,-400],[92,-410],[128,-280],[140+sway*5,-176,1],[100,-184],[60,-172,1],[30,-184]]),DR[0],DR[1],{dx:14});
 headAt(c,86,-634+y,.24,()=>girlBackHair(c,sway,250),.55);
 cel(c,blob([[40,-630+y],[96,-612+y],[108,-520+y],[96,-400],[30,-400]]),DR[0],DR[1]);
 headAt(c,80,-634+y,.2,()=>head(c,'girl',{T:-.35,open:0,mouth:'smile',blush:.9,brow:.2,...E}),.55);
 // his legs, coat
 for(const e of[-1,1]){cel(c,capsule([e*26-12,-300],[e*30-12,-50],38,27),'#4b4a63','#2f2c47');shoe(c,[e*30-12,-18],e*.85,'#5a3a48','#2b1a2b');}
 cel(c,[capsule([-74,-596+y],[-104,-492+y],34,29),capsule([-104,-492+y],[-60,-440+y],29,24)],CO[0],CO[1]);cel(c,capsule([58,-592+y],[96,-500+y],34,28),CO[0],CO[1]);
 cel(c,blob([[-96,-600+y],[-60,-650+y],[30,-642+y],[82,-592+y],[84,-480],[92,-250,1],[0,-236],[-116,-250,1],[-106,-480]]),CO[0],CO[1],{dx:18});
 line(c,[[-12,-420],[-12,-240]],3.4,CO[1]);line(c,[[-98,-440],[82,-440]],5,CO[1]);
 // his arms wrap forward around her
  line(c,[[-80,-590+y],[-88,-520+y],[-90,-460+y]],3.2,CO[1]);
 // collar, his head tilted toward her
 cel(c,blob([[-52,-650+y],[-12,-668+y],[30,-650+y],[26,-618+y],[-12,-608+y],[-50,-618+y]]),CO[0],CO[1],{lw:3.4});
 headAt(c,-34,-664+y,-.12,()=>headBack(c,'man'),.57);
 // her hands across his back
 cel(c,[capsule([88,-560+y],[34,-508+y],19,14)],DR[0],DR[1]);
 for(const i of[0,1,2,3])cel(c,capsule([32-i*1,-516+y+i*8],[2-i,-508+y+i*8],6,5),G.skin,null,{lw:2.4});
 cel(c,blob([[20,-520+y],[42,-522+y],[44,-496+y],[22,-488+y]]),G.skin,G.skinS,{lw:2.4});
}
// Head-and-shoulders bust for close-ups. origin: between the eyes
export function bust(c,who,E={}){const P=PAL[who];
 if(who==='girl')girlBackHair(c,E.sway||0,270);
 cel(c,capsule([(E.T||0)*8,70],[0,150],who==='girl'?32:40,who==='girl'?34:46),P.skin,P.skinS,{lw:3.4,dx:-10,dy:-26});
 const C=who==='boy'?HOOD:['#fff1e4','#d3a9b8'],w=who==='boy'?210:165;
 cel(c,blob([[-w,240],[-w*.72,178],[-58,146],[0,176],[58,146],[w*.72,178],[w,240],[w+22,430],[-w-22,430]]),C[0],C[1],{lw:3.6,dx:20});
 if(who==='boy'){cel(c,blob([[-92,128],[-52,122],[0,172],[52,122],[92,128],[104,180],[0,232],[-104,180]]),C[0],C[1],{lw:3.6,dx:12});line(c,[[-34,214],[-38,330]],7);line(c,[[-34,214],[-38,330]],4,'#eef');line(c,[[34,214],[38,320]],7);line(c,[[34,214],[38,320]],4,'#eef');}
 else{c.save();const N=blob([[-70,120],[0,196],[70,120],[0,90]]);cel(c,N,P.skin,null,{lw:3});cel(c,capsule([(E.T||0)*8,70],[0,140],30,32),P.skin,P.skinS,{lw:0,dx:-10,dy:-26});line(c,[[-46,164],[-20,170]],2.4,P.skinS);line(c,[[46,164],[20,170]],2.4,P.skinS);c.restore();
  for(const e of[-1,1])cel(c,blob([[e*66,-20],[e*92,0],[e*104,120],[e*98+(E.sway||0)*5,250],[e*78+(E.sway||0)*7,330,1],[e*66,230],[e*72,110]]),P.hair,P.hairS,{lw:3.4});}
 head(c,who,E);}
// the six memories, w x h
export function memory(c,i,w,h){
 const g=c.createLinearGradient(0,0,0,h),S=[['#ff9e6b','#ffd9a0'],['#6fc3ff','#d9f4ff'],['#ff86a8','#ffe0c0'],['#7f7bff','#ffb0c8'],['#ffd070','#ff8f7a'],['#58c7b0','#fff0b0']][i];
 g.addColorStop(0,S[0]);g.addColorStop(1,S[1]);c.fillStyle=g;c.fillRect(0,0,w,h);
 c.fillStyle='rgba(255,255,255,.35)';for(let k=0;k<9;k++){c.beginPath();c.arc((k*197+i*83)%w,(k*131+i*57)%(h*.7),10+(k*37)%26,0,7);c.fill();}
 const at=(x,y,s,r,f)=>{c.save();c.translate(x*w,y*h);c.rotate(r);c.scale(s,s);f();c.restore();};
 if(i===0){at(.34,.5,.95,.1,()=>bust(c,'boy',{T:.25,mouth:'laugh',open:.05,blush:.8}));at(.68,.56,.9,-.14,()=>bust(c,'girl',{T:-.25,mouth:'laugh',open:1,blush:1}));}
 if(i===1){c.fillStyle='#fff3b0';c.beginPath();c.arc(w*.5,h*.42,90,0,7);c.fill();c.fillStyle='#4a7bc8';c.fillRect(0,h*.62,w,h);at(.36,.62,.62,.08,()=>{cel(c,blob([[-190,240],[-60,110],[60,110],[190,240],[200,460],[-200,460]]),HOOD[0],HOOD[1]);headBack(c,'boy')});at(.62,.66,.58,-.16,()=>{cel(c,blob([[-160,240],[-50,110],[50,110],[160,240],[170,460],[-170,460]]),'#fff1e4','#d3a9b8');headBack(c,'girl',.3)});}
 if(i===2){at(.5,.44,1.25,.06,()=>bust(c,'girl',{T:.15,mouth:'laugh',open:.05,blush:1}));at(.26,.92,1,-.3,()=>bouquet(c,0,0,1.1));}
 if(i===3){at(.3,.56,.86,0,()=>bust(c,'boy',{T:.75,lookX:.7,mouth:'smile',blush:.7}));at(.72,.6,.82,0,()=>bust(c,'girl',{T:-.75,lookX:-.7,mouth:'smile',blush:1}));heart(c,w*.52,h*.2,34);}
 if(i===4){umbrella(c,w*.5,h*.16,1.05,0);at(.34,.6,.72,.08,()=>bust(c,'boy',{T:.3,mouth:'smile',open:1,blush:.6}));at(.66,.64,.68,-.12,()=>bust(c,'girl',{T:-.2,mouth:'smile',open:.05,blush:1}));}
 if(i===5){at(.5,.5,1.1,-.05,()=>bust(c,'boy',{T:-.2,mouth:'laugh',open:.05,blush:.8}));heart(c,w*.2,h*.22,26);heart(c,w*.82,h*.3,36);}
}
export function heart(c,x,y,r){c.save();c.translate(x,y);cel(c,blob([[0,r*.95,1],[-r*.95,-.05*r],[-r*.55,-.8*r],[0,-.35*r,1],[r*.55,-.8*r],[r*.95,-.05*r]]),'#ff4d6d','#b81f4c',{lw:3});c.restore();}
