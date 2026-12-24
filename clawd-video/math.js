const SYM='∑∫πθλ∂√∞∇±φψΩ≈≠∈∀∃αβγδεζημξρστχω∏⊂∪∩∧0123456789+×÷='.split('');
const FORM=['a²+b²=c²','e^{iπ}+1=0','sin²x+cos²x=1','φ=(1+√5)/2','∑1/n²=π²/6','lim x→0','log₂n','O(n log n)','∇×F','V−E+F=2','f′(x)','dx/dt','ln e=1','n!','x²','∂u/∂t','P(A|B)','det(A)','∫f(x)dx','|ψ⟩','y=mx+b','σ(z)','μ,σ²'];
let symbolCount=0;
const [mathImg]=(()=>{const[e,c]=mk(BW,BH,2),r=rng(7);c.fillStyle='#141416';c.fillRect(0,0,BW,BH);
  const occ=new Uint8Array(360*240),test=(x,y,w,h,set)=>{x=Math.floor(x/2);y=Math.floor(y/2);w=Math.ceil(w/2);h=Math.ceil(h/2);if(x<3||y<3||x+w>357||y+h>237)return false;
    for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){if(set)occ[j*360+i]=1;else if(occ[j*360+i])return false}return true};
  c.textAlign='center';c.textBaseline='middle';
  const tile=(ch,x,y,s,inv,round)=>{test(x-3,y-3,s+6,s+6,1);c.fillStyle=inv?'#141416':'#fff';c.strokeStyle='#fff';c.lineWidth=4;
    if(round){circ(c,x+s/2,y+s/2,s/2)}else{c.beginPath();c.rect(x,y,s,s)}c.fill();c.stroke();c.fillStyle=inv?'#fff':'#141416';c.font=`bold ${s*.78}px DejaVu Serif`;c.fillText(ch,x+s/2,y+s*.5);symbolCount++};
  tile('Σ',14,14,100);tile('π',306,10,108,0,1);tile('∫',612,14,92,1);tile('√',14,376,88,1);tile('∞',614,372,92);tile('∂',14,230,76,1,1);tile('λ',630,230,76,1,1);tile('∇',246,150,66,1);tile('±',408,150,66,1);tile('θ',532,14,70,0,1);tile('∞',130,16,80,1);tile('Ω',330,226,58,1,1);
  test(114,126,72,132,1);test(534,126,72,132,1);test(138,292,450,118,1);
  for(const[size,n]of[[46,500],[34,2000],[25,5000],[18,12000],[13,30000],[9,50000]])for(let k=0;k<n;k++){
    const s=size<=22&&r()<.35?FORM[r()*FORM.length|0]:SYM[r()*SYM.length|0],rot=r()<.35;c.font=`${r()<.6?'bold':'italic'} ${size}px DejaVu Serif`;
    const q=c.measureText(s),L=q.actualBoundingBoxLeft,A=q.actualBoundingBoxAscent;let w=L+q.actualBoundingBoxRight+3,h=A+q.actualBoundingBoxDescent+3;const w0=w,h0=h;if(rot)[w,h]=[h,w];const x=r()*BW,y=r()*BH;if(!test(x,y,w,h))continue;test(x,y,w,h,1);
    c.save();c.translate(x+w/2,y+h/2);if(rot)c.rotate(-Math.PI/2);c.fillStyle=r()<.75?'#f4f4f4':'#8b8d94';c.fillText(s,L-w0/2+1.5,A-h0/2+1.5);c.restore();symbolCount++}
  return[e]})();
function plaque(c){c.fillStyle='#141416';c.fillRect(BX+142,BY+294,442,112);c.fillStyle=CORAL;c.fillRect(BX+148,BY+300,430,100);softmax(c,BX+363,BY+350,1)}
function softmax(c,x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=c.strokeStyle='#fff';c.textBaseline='middle';c.textAlign='left';
  c.font='46px Liberation Serif';c.fillText('softmax',-172,0);c.font='84px Liberation Serif';c.fillText('(',-24,-4);c.fillText(')',90,-4);
  c.font='italic 34px Liberation Serif';c.textAlign='center';c.fillText('QK',36,-23);c.font='italic 20px Liberation Serif';c.fillText('T',70,-33);
  c.lineWidth=2.5;c.beginPath();c.moveTo(4,-1);c.lineTo(88,-1);c.moveTo(18,26);c.lineTo(24,22);c.lineTo(31,41);c.lineTo(39,8);c.lineTo(78,8);c.stroke();
  c.font='italic 32px Liberation Serif';c.fillText('d',51,26);c.font='italic 18px Liberation Serif';c.fillText('k',67,35);c.font='italic 48px Liberation Serif';c.fillText('V',136,0);c.restore()}
function member(c,x,dir){c.save();c.translate(x,BY+300);c.scale(dir,1);c.lineCap='butt';const p=()=>{c.beginPath();c.moveTo(118,-62);c.lineTo(56,-62);c.arc(56,0,62,-Math.PI/2,Math.PI/2,true);c.lineTo(118,62);c.moveTo(0,0);c.lineTo(118,0);c.stroke()};
  for(const[w,col]of[[44,'#141416'],[34,'#fff'],[24,'#141416']]){c.lineWidth=w;c.strokeStyle=col;c.lineCap='square';p()}c.restore()}
function piLegs(c,x){c.save();c.translate(x,0);const p=new Path2D('M-112 -4 L112 -4 L112 34 L70 34 L70 84 Q72 96 84 92 L94 86 Q92 122 60 122 Q30 122 30 88 L30 34 L-22 34 Q-22 90 -34 122 L-76 122 Q-60 80 -60 34 Q-92 32 -100 58 L-114 58 Q-112 24 -112 -4 Z');
  c.translate(0,BY+BH);c.lineJoin='round';for(const[w,s]of[[16,'#141416'],[8,'#fff']]){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}c.fillStyle='#141416';c.fill(p);c.restore()}

function mathBg(c,t){
  c.fillStyle='#f3f4f7';c.fillRect(-300,-300,W+600,H+600);c.lineWidth=1.5;c.strokeStyle='#dcdfe8';c.beginPath();for(let x=-240;x<W+300;x+=48){c.moveTo(x,-300);c.lineTo(x,H+300)}for(let y=-240;y<H+300;y+=48){c.moveTo(-300,y);c.lineTo(W+300,y)}c.stroke();
  const ink='#1b1c20';c.strokeStyle=ink;c.fillStyle=ink;
  // unit circle driving a sine wave
  const a=t*2.6,cx=95,cy=95,R=78;let g=c.createLinearGradient(0,20,0,180);g.addColorStop(0,'rgba(30,30,36,.05)');g.addColorStop(1,'rgba(30,30,36,.95)');
  c.beginPath();c.moveTo(240,cy);for(let x=240;x<=W+40;x+=8)c.lineTo(x,cy+Math.sin(a+(x-240)/75)*R);c.lineTo(W+40,cy);c.closePath();c.fillStyle=g;c.fill();c.lineWidth=5;c.beginPath();for(let x=240;x<=W+40;x+=8)c.lineTo(x,cy+Math.sin(a+(x-240)/75)*R);c.stroke();
  c.lineWidth=3;c.beginPath();c.moveTo(0,cy);c.lineTo(W,cy);c.moveTo(cx,0);c.lineTo(cx,190);c.stroke();c.lineWidth=5;circ(c,cx,cy,R);c.stroke();
  const px=cx+Math.cos(a)*R,py=cy+Math.sin(a)*R;c.beginPath();c.moveTo(cx,cy);c.lineTo(px,py);c.stroke();c.setLineDash([8,8]);c.lineWidth=3;c.beginPath();c.moveTo(px,py);c.lineTo(240,py);c.stroke();c.setLineDash([]);
  for(const x of[px,240]){circ(c,x,py,9);c.fillStyle='#fff';c.fill();c.lineWidth=4;c.stroke()}
  // golden rectangles
  c.save();c.translate(18,262);let w=170,h=275,x=0,y=0;c.lineWidth=4;c.strokeRect(0,0,w,h);const sh=['#cfd1d8','#8d9099','#50535c','#2a2c32','#cfd1d8','#8d9099','#444'];
  for(let i=0;i<7;i++){const v=h>w,s=Math.min(w,h);c.fillStyle=sh[i];c.fillRect(x,y,s,s);c.strokeRect(x,y,s,s);c.beginPath();c.moveTo(x,y+s);c.quadraticCurveTo(x,y,x+s,y);c.stroke();if(v){y+=s;h-=s}else{x+=s;w-=s}}c.restore();
  c.fillStyle=ink;c.textBaseline='middle';c.textAlign='center';c.font='italic 34px Liberation Serif';c.fillText('φ = (1+√5)/2',112,585);c.fillText('eˣ = Σ xⁿ/n!',112,730);c.fillText('V − E + F = 2',1318,560);c.fillText('∫ e^(−x²) dx = √π',1300,735);
  // icosahedron
  {const q=1.618,V=[];for(const s of[-1,1])for(const p of[-q,q])V.push([0,s,p],[s,p,0],[p,0,s]);const A=t*.9,B=.5+t*.4,P=V.map(([x,y,z])=>{let X=x*Math.cos(A)+z*Math.sin(A),Z=-x*Math.sin(A)+z*Math.cos(A),Y=y*Math.cos(B)-Z*Math.sin(B);Z=y*Math.sin(B)+Z*Math.cos(B);return[1330+X*56,370+Y*56,Z]});
   const near=(i,j)=>Math.abs(Math.hypot(...V[i].map((v,k)=>v-V[j][k]))-2)<.01;c.lineWidth=3;c.lineJoin='round';
   for(let i=0;i<12;i++)for(let j=i+1;j<12;j++)if(near(i,j))for(let k=j+1;k<12;k++)if(near(i,k)&&near(j,k)){const[p,q2,r]=[P[i],P[j],P[k]],z=(p[2]+q2[2]+r[2])/3;if(z<.0)continue;const l=clamp(.5+((p[0]+q2[0]+r[0])/3-1330)/-150+((p[1]+q2[1]+r[1])/3-370)/-200);c.beginPath();c.moveTo(p[0],p[1]);c.lineTo(q2[0],q2[1]);c.lineTo(r[0],r[1]);c.closePath();const v=40+l*190|0;c.fillStyle=`rgb(${v},${v},${v+6})`;c.fill();c.stroke()}}
  // number line, Riemann bars
  c.lineWidth=5;c.beginPath();c.moveTo(-50,FLOOR+8);c.lineTo(W+50,FLOOR+8);c.moveTo(720,FLOOR+8);c.lineTo(720,H);c.stroke();c.fillStyle=ink;c.font='italic 22px Liberation Serif';for(let i=-9;i<=9;i++){const X=720+i*76;c.fillRect(X-1.5,FLOOR,3,18);if(i%2==0&&i)c.fillText(i,X,FLOOR+36)}
  const n=6+Math.floor(4+4*Math.sin(t*2)),f=x=>120+60*Math.sin(x/75+1)+x*-.08;for(let i=0;i<n;i++){const X=i*440/n+20,hh=f(X);g=c.createLinearGradient(0,H-hh,0,H);g.addColorStop(0,'#c8cad2');g.addColorStop(1,'#33353c');c.fillStyle=g;c.fillRect(X,H-hh,440/n,hh+9);c.lineWidth=3;c.strokeRect(X,H-hh,440/n,hh+9)}
  c.lineWidth=5;c.beginPath();for(let X=0;X<500;X+=10)c.lineTo(X+20,H-f(X));c.stroke();c.fillStyle=ink;c.font='italic 36px Liberation Serif';c.fillText('∫ f(x) dx = lim Σ f(xᵢ) Δx',735,1035);
  // Pythagoras
  c.save();c.translate(1290,960);c.rotate(.35*Math.sin(t*1.1));c.lineWidth=4;c.fillStyle='#8f929b';c.fillRect(-70,0,140,140);c.strokeRect(-70,0,140,140);
  const q=.65,k=140*Math.cos(q),m=140*Math.sin(q);c.save();c.translate(-70,0);c.rotate(-q);c.fillStyle='#2c2e35';c.fillRect(0,-k,k,k);c.strokeRect(0,-k,k,k);c.restore();c.save();c.translate(70,0);c.rotate(Math.PI/2-q);c.fillStyle='#d3d5dc';c.fillRect(-m,-m,m,m);c.strokeRect(-m,-m,m,m);c.restore();c.restore()}

// The body as a 3D surface plot: a grid of texture tiles on z = sin(r), drawn back to front.
function surface(c,t,m){const[e]=bodyBuf(),nx=38,ny=26,s=20,A=.85*m,B=m*.42*Math.sin((t-5.35)*2.3),cy=lerp(470,500,m);
  const P=(i,j)=>{const x=i*s-380,y=j*s-260,r=Math.hypot(x,y),z=m*60*Math.sin(r/62-(t-5.35)*7)*Math.exp(-r/330),y1=x*Math.sin(B)+y*Math.cos(B);return[720+x*Math.cos(B)-y*Math.sin(B),cy+y1*Math.cos(A)-z*Math.sin(A),y1,z]};
  const G=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)G.push(P(i,j));const q=[];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)q.push([G[j*(nx+1)+i][2],i,j]);q.sort((a,b)=>a[0]-b[0]);
  for(const[,i,j]of q){const k=j*(nx+1)+i,a=G[k],b=G[k+1],d=G[k+nx+1];c.save();c.transform((b[0]-a[0])/s,(b[1]-a[1])/s,(d[0]-a[0])/s,(d[1]-a[1])/s,a[0],a[1]);c.drawImage(e,i*s*2,j*s*2,s*2,s*2,-.5,-.5,s+1,s+1);
    const l=clamp((a[3]-d[3])/26+(a[3]-b[3])/40,-1,1);if(Math.abs(l)>.03){c.fillStyle=l>0?`rgba(0,0,0,${l*.55})`:`rgba(255,255,255,${-l*.42})`;c.fillRect(-.5,-.5,s+1,s+1)}c.restore()}}

function mathWorld(c,t,o={}){const rev=o.rev||one,m=o.surf||0;
  mathBg(c,t);if(m){c.fillStyle=`rgba(248,249,252,${.72*m})`;c.fillRect(-300,-300,W+600,H+600)}
  c.save();if(!o.still)bounce(c,t);c.shadowColor='rgba(20,20,30,.25)';
  c.globalAlpha=.16;c.fillStyle='#000';c.beginPath();c.ellipse(720,FLOOR+4,430,20,0,0,TAU);c.fill();c.globalAlpha=1;
  const g=o.gaze||0;member(c,BX+8,-1);member(c,BX+BW-8,1);piLegs(c,BX+150);piLegs(c,BX+570);
  const eye=k=>{for(const[x,y]of EYES){k.fillStyle='#141416';k.fillRect(x-34+g*10,y-64,68,128);k.fillStyle='#fff';k.fillRect(x-28+g*10,y-58,56,116)}};
  if(m)surface(c,t,m);
  else if(o.wave){const X0=o.waveT*1100-200,[e]=bodyBuf();
    for(let x=0;x<760;x+=4){const d=(x-X0)/110,h=Math.exp(-d*d)*Math.cos(d*2.2)*62*o.wave;c.drawImage(e,x*2,0,8,1040,BX-20+x,BY-20-h,4.6,520+h*.35)}}
  else if(!o.rev)c.drawImage(bodyBuf()[0],BX-20,BY-20,760,520);
  else{const tw=30; // tiles fly in
    for(let j=0;j<16;j++)for(let i=0;i<24;i++){const k=j*24+i,x=BX+(i+.5)*tw,y=BY+(j+.5)*tw,h=hash(k),r=clamp(rev(x)*1.6-h*.6);if(r<=0)continue;const b=1-out(r);
      c.save();c.translate(x+(hash(k+9)-.5)*520*b,y+(hash(k+5)-.5)*420*b);if(b)c.rotate((h-.5)*5*b);c.scale(1-.4*b,1-.4*b);c.drawImage(mathImg,i*60,j*60,60,60,-tw/2-.4,-tw/2-.4,tw+.8,tw+.8);c.restore()}
    for(const[d,col]of[[14,'#141416'],[9,'#fff'],[2,'#141416']]){c.fillStyle=col;for(let x=BX-d;x<BX+BW+d;x+=8)if(rev(x)>.8){const w=Math.min(8.5,BX+BW+d-x);if(x<BX||x+w>BX+BW)c.fillRect(x,BY-d,w,BH+2*d);else{c.fillRect(x,BY-d,w,d);c.fillRect(x,BY+BH,w,d)}}}
    if(rev(BX+363)>.5)plaque(c);c.save();for(let i=0;i<2;i++)if(rev(EYES[i][0])<=.4){c.beginPath();c.rect(i?0:720,0,720,H);c.clip()}eye(c);c.restore()}
  c.restore()}
// Flat body with frame, plaque and eyes, at 2x.
let bodyC;function bodyBuf(){if(bodyC)return bodyC;const[e,k]=bodyC=mk(760,520,2);k.translate(20-BX,20-BY);k.fillStyle='#141416';k.fillRect(BX-14,BY-14,BW+28,BH+28);k.fillStyle='#fff';k.fillRect(BX-9,BY-9,BW+18,BH+18);k.drawImage(mathImg,BX,BY,BW,BH);plaque(k);
  for(const[x,y]of EYES){k.fillStyle='#141416';k.fillRect(x-34,y-64,68,128);k.fillStyle='#fff';k.fillRect(x-28,y-58,56,116)}return bodyC}
function mathBit(c,i){c.font=`bold ${26+hash(i)*24}px DejaVu Serif`;c.textAlign='center';c.lineWidth=7;c.strokeStyle='#141416';c.lineJoin='round';const s=SYM[hash(i*2.3)*SYM.length|0];c.strokeText(s,0,0);c.fillStyle=hash(i*4)<.2?CORAL:'#fff';c.fillText(s,0,0)}
