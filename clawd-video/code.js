const G='#4dff88',SRC=['export const camAt = (t: number) => { while (i <','  CAM.length - 2 && t > CAM[i + 1][0]) i++; const','  [at, z0, z1] = CAM[i], k = ease((t - at) / (CA','  M[i + 1][0] - at)); return lerp(z0, z1, k) * (1','  + 0.13 * Math.exp(-since(t) / 0.07)); }; if (t','  >= RUN) { grid(3); spin(GRID, DOTS[0]) } else','  { bounce(beatAt(t)); if (bk >= 7) z *= 1 + (bk','export function clawd(theme, depth = 3) {','  const core = "#D97757";   // never changes','  wear(theme);   // math | mech | art | code','  return depth > 0','    ? clawd(theme, depth - 1)','    : core;      // still the same me','}'];
const wallTex=(()=>{const[e,c]=mk(1024,1024);c.font='26px JetBrains Mono';c.textBaseline='top';const r=rng(12);for(let i=0;i<34;i++){let x=r()*200;while(x<1000){const s=SRC[r()*SRC.length|0].trim().slice(r()*10|0,14+r()*22|0);c.fillStyle=`rgba(${r()<.15?'200,255,220':'60,230,120'},${.25+r()*.6})`;c.fillText(s,x,i*30);x+=c.measureText(s).width+40+r()*160}}return e})();
const VX=720,VY=500,DEPTH=[1,.42];
function tunnel(c,t){c.fillStyle='#010a05';c.fillRect(-400,-400,W+800,H+800);const N=70,sc=t*130;
  // walls: slices of one text texture, scaled by 1/z
  for(let i=0;i<N;i++){const f=k=>Math.pow(k/N,.8),a=lerp(1.25,.40,f(i)),b=lerp(1.25,.40,f(i+1)),za=1/a,sx=((za*900+sc)%1000+1000)%1000,sw=Math.max(1,Math.min(23,(1/b-za)*900)),sr=((-sx-300)%1000+1000)%1000;c.globalAlpha=clamp((a-.34)*2.2);
    const w=(a-b)*720+1,h=2*560*a;c.drawImage(wallTex,sx,0,sw,1024,VX-720*a,VY-h/2,w,h);c.drawImage(wallTex,sr,0,sw,1024,VX+720*b,VY-h/2,w,h);
    const hh=(a-b)*560+1,ww=1440*a;c.globalAlpha*=.5;c.drawImage(wallTex,0,sx,1024,sw,VX-ww/2,VY-560*a,ww,hh);c.drawImage(wallTex,0,(sx+500)%1000,1024,sw,VX-ww/2,VY+560*b,ww,hh)}
  c.globalAlpha=1;c.strokeStyle='#1f9a50';for(let i=0;i<5;i++){const z=((i-t*.7)%5+5)%5,a=1.2/(1+z*.42);c.globalAlpha=clamp(1.1-z*.16)*.6;c.lineWidth=2;c.strokeRect(VX-720*a,VY-560*a,1440*a,1120*a)}c.globalAlpha=1;
  let g=c.createRadialGradient(VX,470,60,VX,470,760);g.addColorStop(0,'rgba(40,200,100,.42)');g.addColorStop(.6,'rgba(10,80,40,.18)');g.addColorStop(1,'rgba(0,0,0,.5)');c.fillStyle=g;c.fillRect(-400,-400,W+800,H+800)}
const neon=(c,f,w=5)=>{c.strokeStyle=G;for(let k=12;k>1;k--){c.globalAlpha=.045;c.lineWidth=w*k;f()}c.globalAlpha=1;c.lineWidth=w;f()};
const BR=new Path2D('M0 -20 Q34 -20 34 -52 L34 -84 Q34 -110 62 -110 L112 -110 L112 -72 L82 -72 L82 -44 Q82 -8 52 0 Q82 8 82 44 L82 72 L112 72 L112 110 L62 110 Q34 110 34 84 L34 52 Q34 20 0 20 Z');
const GL='{}[]()<>/*#&$?!;:+=01xyz%|~^'.split('');
const scram=(s,p,t,k)=>p>=1?s:[...s].map((ch,i)=>ch==' '||hash(i*3.3+k*17)<p?ch:GL[hash(i+k*31+Math.floor(t*24)*7)*GL.length|0]).join('');
function star(c,x,y,r,t){c.strokeStyle=CORAL;c.lineCap='round';const n=10;for(let i=0;i<n;i++){const a=i*TAU/n+.15,l=r*(.8+.2*Math.sin(t*5+i*2.4))*(1+.12*pulse(t)),X=Math.cos(a),Y=Math.sin(a);c.lineWidth=r*.17;c.beginPath();c.moveTo(x,y);c.lineTo(x+X*l*.93,y+Y*l*.93);c.stroke()}}
function codeClawd(c,t,o={}){const rev=o.rev||one,p=clamp(rev(720)),g=o.gaze||0;
  for(const[x,d]of[[BX,-1],[BX+BW,1]]){const r=rev(x+d*60);if(r<=0)continue;c.save();c.translate(x,BY+300);c.scale(d*back(r),back(r));for(const[w,a]of[[26,.10],[14,.2]]){c.globalAlpha=a;c.lineWidth=w;c.strokeStyle=G;c.stroke(BR)}c.globalAlpha=1;c.fillStyle='#1fd463';c.fill(BR);c.lineWidth=4;c.strokeStyle='#c8ffdc';c.stroke(BR);c.restore()}
  [1,3,8,10].forEach((k,i)=>{const x=BX+k*U,r=out(rev(x)),s=i<2?-34:34,h=120*r;if(!r)return;c.beginPath();c.moveTo(x,BY+BH);c.lineTo(x+58,BY+BH);c.lineTo(x+58+s*r,BY+BH+h);c.lineTo(x+s*r,BY+BH+h);c.closePath();c.fillStyle='#35ea77';c.fill();neon(c,()=>c.stroke(),2)});
  c.fillStyle='rgba(2,14,8,.95)';c.fillRect(BX,BY,BW,BH);c.beginPath();c.rect(BX,BY,BW,BH);neon(c,()=>c.stroke());
  c.save();c.beginPath();c.rect(BX+4,BY+4,BW-8,BH-8);c.clip();c.textAlign='left';c.textBaseline='middle';c.font='bold 23.5px JetBrains Mono';
  const typed=o.type===undefined?1:o.type;
  for(let i=0;i<14;i++){const y=BY+(i<7?26:42)+i*31.6,s=scram(SRC[i],clamp(p*1.3-.15*hash(i)),t,i);
    c.fillStyle='rgba(60,220,110,.20)';if(i>6)c.fillText(Array.from({length:50-SRC[i].length},(_,k)=>hash(k+i*50+Math.floor(t*3+hash(k)*3))<.5?'0':'1').join(''),BX+16+(SRC[i].length+1)*14.1,y);
    if(i==8){c.fillStyle='rgba(217,119,87,.32)';c.fillRect(BX+4,y-16,BW-8,32);c.fillStyle=CORAL;c.fillRect(BX+4,y-16,8,32)}
    const cm=s.indexOf('//'),q=s.indexOf('"#'),kw=/^(\s*)(export const|export function|const|return)/.exec(s);c.fillStyle='#5dff95';c.fillText(cm>0?s.slice(0,cm):s,BX+16,y);if(kw){c.fillStyle='#f0fff5';c.fillText(kw[2],BX+16+kw[1].length*14.1,y)}
    if(cm>0){c.fillStyle='#22b45c';c.fillText(s.slice(cm),BX+16+cm*14.1,y)}if(q>0){c.fillStyle='rgba(40,20,14,1)';c.fillRect(BX+16+q*14.1,y-15,130,30);c.fillStyle='#ff9a76';c.fillText('"#D97757";',BX+16+q*14.1,y)}}
  c.restore();
  circ(c,720,BY+120,104);c.fillStyle='#020e08';c.fill();star(c,720,BY+120,100*back(clamp(p*1.5)),t);
  for(const[x,y]of EYES)if(rev(x)>.3){c.fillStyle='#020e08';c.fillRect(x-42,y-92,84,151);c.fillStyle='#f5fff8';c.fillRect(x-29+g*20,y-58,58,116)}}
const Q=.0782;// one grid cell holds a whole clawd at this scale
function terminal(c0,t,o){const[tb,c]=termBuf,y0=892;c.clearRect(-300,0,W+600,H+300);c.fillStyle='rgba(1,10,5,.93)';c.fillRect(-300,y0-34,W+600,500);c.beginPath();c.moveTo(-300,y0-42);c.lineTo(W+300,y0-42);neon(c,()=>c.stroke(),3);c.strokeStyle='#17733c';c.lineWidth=2;c.strokeRect(48,y0-18,W-96,185);
  c.font='bold 25px JetBrains Mono';c.textAlign='left';c.textBaseline='middle';const row=(i,a,b,w)=>{const y=y0+8+i*34;c.fillStyle=a=='>'?CORAL:G;c.fillText(a=='>'?'❯':'✓',72,y);c.fillStyle='#e9fff1';c.fillText(b,104,y);if(w){c.fillStyle='#46e07c';c.fillText(w,196,y)}};
  row(0,'>','clawd --wear code');row(1,'v','math',symbolCount+' symbols packed');row(2,'v','mech',BODYG.length+' gears in mesh');row(3,'v','art',(bgS.length+bodyS.length).toLocaleString('en')+' brush strokes');row(4,'v','code',window.LINES+' lines of its own source');
  const n=Math.floor(t*60);c.fillStyle='#46e07c';c.fillText('frame '+String(n).padStart(4,'0')+'/1814',840,y0+8);c.fillText('depth '+(o.depth||0),1240,y0+8);for(let i=0;i<40;i++){c.fillStyle=i<n/1814*40?G:'#114a28';c.fillRect(840+i*12.7,y0+30,8,20)}
  const cmd='clawd --all',k=o.cmd||0;c.fillStyle=CORAL;c.fillText('❯',840,y0+144);c.fillStyle='#e9fff1';c.fillText(cmd.slice(0,k),872,y0+144);if(t*3%1<.6){c.fillRect(874+k*15,y0+130,13,28)}
  const pr=o.press||0;c.fillStyle=pr?'#ffb79c':CORAL;c.fillRect(1206+pr*4,y0+118+pr*3,170-pr*8,50-pr*6);c.fillStyle='#2a0f07';c.textAlign='center';c.fillText('▶ Run',1291,y0+144);c0.drawImage(tb,-300,0,W+600,H+300)}
// Drawn off-screen so the whole panel can fade as one.
const termBuf=mk(W+600,H+300,1.1);termBuf[1].translate(300,0);
function codeWorld(c,t,o={}){tunnel(c,t);const z=o.zoom||0,ta=z?Math.max(1-z/.08,(z-.9)/.1):1;
  if(z>0&&z<1){const v=Math.pow(Q,z),P=v/Q,cx=720,cy=BY+BH/2; // parent is 1/Q times larger
    c.save();c.translate(cx,cy);c.scale(P,P);c.translate(-cx,-cy);const pa=clamp(z/.08);c.globalAlpha=pa;c.fillStyle='#010b05';c.fillRect(BX,BY,BW,BH);c.lineWidth=6;c.strokeStyle=G;c.strokeRect(BX,BY,BW,BH);for(const[k,s]of[[1,-34],[3,-34],[8,34],[10,34]]){const x=BX+k*U;c.fillStyle='#35ea77';c.beginPath();c.moveTo(x,BY+BH);c.lineTo(x+58,BY+BH);c.lineTo(x+58+s,BY+BH+120);c.lineTo(x+s,BY+BH+120);c.fill()}
    for(const[x,d]of[[BX,-1],[BX+BW,1]]){c.save();c.translate(x,BY+300);c.scale(d,1);c.fillStyle='#1fd463';c.fill(BR);c.restore()}
    const px=BW/9,py=BH/7,u=U*Q;for(let j=0;j<7;j++)for(let i=0;i<9;i++){if(i==4&&j==3)continue;const X=BX+(i+.5)*px-6*u,Y=cy+(j-3)*py-4*u,h=hash(i*7+j*13+Math.floor(t*6+hash(i+j*9)*4));clawdShape(c,X,Y,u,h<.12?'#b8ffd0':h<.4?'#2fc466':'#3fe577');c.fillStyle='#010b05';for(const e of[2.05,8.95])c.fillRect(X+e*u,Y+2.2*u,u,2*u)}c.restore();
    c.save();c.translate(cx,cy);c.scale(v,v);c.translate(-cx,-cy);codeClawd(c,t,o);c.restore();
    // parent resolves into the readable face as it lands
    const f=ramp(z,.8,.95);if(f){c.save();c.translate(cx,cy);c.scale(P,P);c.translate(-cx,-cy);c.fillStyle=`rgba(2,14,8,${clamp(f*2)})`;c.fillRect(BX,BY,BW,BH);c.globalAlpha=clamp(f*2-1);const[e,k]=faceBuf;k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,W,H);codeClawd(k,t,o);c.drawImage(e,0,0);c.restore()}
    if(ta>0){c.globalAlpha=ta;terminal(c,t,o);c.globalAlpha=1}}
  else{terminal(c,t,o);c.save();if(!o.still)bounce(c,t);codeClawd(c,t,o);c.restore()}}
const faceBuf=mk(W,H);
function codeBit(c,i){c.font=`bold ${24+hash(i)*18}px JetBrains Mono`;c.textAlign='center';c.lineWidth=6;c.strokeStyle='#010a05';const s=GL[hash(i*2.1)*GL.length|0];c.strokeText(s,0,0);c.fillStyle=hash(i*6)<.2?'#fff':G;c.fillText(s,0,0)}
