// World 1: Dong Son bronze drum. Bands of engraved ornament turn against each other.
const BRZ=['#f7dc9a','#b98a42','#6d4a20','#0b1712'];
function emboss(c,f){for(const[d,col]of[[2,BRZ[3]],[-1.4,BRZ[0]],[0,BRZ[1]]]){c.save();c.translate(d,d);c.strokeStyle=c.fillStyle=col;f(c);c.restore()}}
function lac(c,flap=1,deco=true){ // Lac bird, facing +x, about 190 wide
  c.beginPath();c.moveTo(118,-4);c.lineTo(62,-16);c.quadraticCurveTo(44,-30,8,-34);c.lineTo(34,-16);c.quadraticCurveTo(20,-8,-6,-8);c.lineTo(-92,-20);c.lineTo(-78,0);c.lineTo(-92,20);c.lineTo(-8,14);c.quadraticCurveTo(36,14,60,0);c.closePath();c.fill();
  c.beginPath();c.moveTo(20,-6);c.lineTo(-34,-78*flap);c.lineTo(-62,-72*flap);c.lineTo(-22,-4);c.closePath();c.fill();c.beginPath();c.moveTo(10,8);c.lineTo(-26,62*flap);c.lineTo(-48,56*flap);c.lineTo(-20,8);c.closePath();c.fill();
  if(deco){const o=c.fillStyle;c.fillStyle=BRZ[3];circ(c,56,-8,4.5);c.fill();for(let i=0;i<4;i++)c.fillRect(-82+i*13,-10,4,20);c.strokeStyle=BRZ[3];c.lineWidth=3;for(const k of[.35,.65]){c.beginPath();c.moveTo(lerp(16,-36,k),-72*flap*k);c.lineTo(lerp(-20,-58,k),-68*flap*k);c.stroke()}c.fillStyle=o}}
function feather(c,s=1){c.save();c.scale(s,s);c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(0,-34);c.moveTo(0,0);c.lineTo(-9,20);c.moveTo(0,0);c.lineTo(9,20);c.moveTo(0,-26);c.lineTo(18,-14);c.moveTo(18,-34);c.lineTo(18,10);c.stroke();circ(c,0,-42,7);c.fill();c.lineWidth=3.5;for(const a of[-.6,-.2,.2,.6]){c.beginPath();c.moveTo(0,-46);c.lineTo(Math.sin(a)*30-6,-50-Math.cos(a)*24);c.stroke()}c.restore()}
function deer(c){c.lineWidth=6;c.lineCap='round';c.beginPath();c.ellipse(0,0,34,13,0,0,TAU);c.fill();c.beginPath();c.moveTo(26,-4);c.lineTo(42,-28);c.lineTo(58,-24);for(const x of[-24,-14,14,24]){c.moveTo(x,6);c.lineTo(x-3,32)}c.stroke();c.lineWidth=3.5;c.beginPath();c.moveTo(42,-28);c.lineTo(24,-54);c.moveTo(35,-39);c.lineTo(44,-54);c.moveTo(29,-47);c.lineTo(12,-48);c.moveTo(-34,-2);c.lineTo(-44,-10);c.stroke()}
const around=(c,n,r,f)=>{for(let i=0;i<n;i++){c.save();c.rotate(i/n*TAU);c.translate(0,-r);f(i);c.restore()}};
const comb=(c,r,h,n)=>{c.lineWidth=3;for(const q of[r,r+h]){circ(c,0,0,q);c.stroke()}around(c,n,r,()=>c.fillRect(-1.6,-h,3.2,h))};
const knots=(c,r,s,n)=>{c.lineWidth=3;around(c,n,r,()=>{circ(c,0,0,s);c.stroke();circ(c,0,0,s*.35);c.fill();c.beginPath();c.moveTo(s*.6,-s*.8);c.lineTo(TAU*r/n-s*.6,s*.8);c.stroke()})};
const essy=(c,r,s,n)=>{c.lineWidth=4;around(c,n,r,()=>{c.beginPath();c.arc(-s*.5,0,s*.5,0,-Math.PI*1.4,true);c.stroke();c.beginPath();c.arc(s*.5,0,s*.5,Math.PI,Math.PI*-.4,false);c.stroke()})};
const sun=(c,r,n=14)=>{c.beginPath();for(let i=0;i<n*2;i++){const a=i/n*Math.PI-Math.PI/2,q=i%2?r*.42:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.fill()};
const ringImg=(R,f)=>{const[e,c]=mk(R*2+8,R*2+8);c.translate(R+4,R+4);emboss(c,f);return e};
const RINGS=[[ringImg(545,c=>{comb(c,432,24,150);knots(c,486,17,54);comb(c,512,20,170)}),.10],[ringImg(690,c=>{around(c,14,612,()=>{c.scale(.86,.86);lac(c)});comb(c,664,20,220)}),-.07],[ringImg(790,c=>{essy(c,722,36,58);comb(c,756,20,240)}),.06],[ringImg(1010,c=>{around(c,30,848,i=>i%5==4?(c.scale(1.1,1.1),deer(c)):feather(c,1));comb(c,896,22,280);around(c,20,962,()=>{c.scale(.8,.8);lac(c)});}),-.045]];
const faceImg=ringImg(292,c=>{c.lineWidth=5;circ(c,0,0,288);c.stroke();comb(c,262,20,96);around(c,10,222,()=>{c.scale(.52,.52);lac(c)});knots(c,166,13,24);comb(c,130,16,60);circ(c,0,0,122);c.stroke()});
const bronze=(c,x,y,w,h)=>{const g=c.createLinearGradient(x,y,x+w,y+h);for(const[k,v]of[[0,'#b8893f'],[.3,'#7a5a2a'],[.5,'#cf9d4c'],[.7,'#6f5a30'],[1,'#a87a38']])g.addColorStop(k,v);return g};
const [drumBody]=(()=>{const[e,c]=mk(BW,BH,2);c.fillStyle=bronze(c,0,0,BW,BH);c.fillRect(0,0,BW,BH);
  for(let i=0;i<900;i++){c.fillStyle=hash(i)<.5?'rgba(60,150,120,.10)':'rgba(20,12,4,.12)';circ(c,hash(i*3)*BW,hash(i*7)*BH,3+hash(i*5)*16);c.fill()}
  emboss(c,c=>{c.lineWidth=5;c.strokeRect(8,8,BW-16,BH-16);c.lineWidth=3;c.strokeRect(36,36,BW-72,BH-72);
    for(let x=16;x<BW-14;x+=9){c.fillRect(x,14,3,17);c.fillRect(x,BH-31,3,17)}for(let y=40;y<BH-38;y+=9){c.fillRect(14,y,17,3);c.fillRect(BW-31,y,17,3)}
    for(const[x,y,r]of[[150,192,88],[570,192,88],[360,150,112]]){c.lineWidth=4;circ(c,x,y,r);c.stroke();circ(c,x,y,r-20);c.stroke();for(let i=0;i<44;i++){c.save();c.translate(x,y);c.rotate(i/44*TAU);c.fillRect(-1.5,-r+3,3,14);c.restore()}}
    for(const[x,y,f]of[[258,80,1],[462,80,-1]]){c.save();c.translate(x,y);c.scale(f*.42,.42);lac(c);c.restore()}
    c.lineWidth=3;c.beginPath();c.moveTo(44,300);c.lineTo(BW-44,300);c.stroke();for(let x=62;x<BW-50;x+=26){circ(c,x,314,8);c.stroke();circ(c,x,314,2.6);c.fill()}
    // boat procession
    for(const x of[205,515]){c.save();c.translate(x,404);c.beginPath();c.moveTo(-138,-34);c.quadraticCurveTo(-112,14,-70,16);c.lineTo(76,16);c.quadraticCurveTo(112,12,136,-40);c.lineTo(122,-34);c.quadraticCurveTo(98,-4,70,-3);c.lineTo(-66,-3);c.quadraticCurveTo(-100,-4,-124,-32);c.closePath();c.fill();for(let i=0;i<5;i++){c.save();c.translate(-72+i*35,-14);feather(c,.66);c.restore()}c.restore()}
    c.lineWidth=3;for(let k=0;k<2;k++){c.beginPath();for(let x=44;x<=BW-44;x+=4)c.lineTo(x,430+k*8+Math.sin(x/11+k*2)*3.5);c.stroke()}});
  return[e]})();
const drumBg=(()=>{const[e,c]=mk(W+300,H+300),g=c.createRadialGradient(870,620,60,870,620,1100);g.addColorStop(0,'#3f7a66');g.addColorStop(.45,'#1f4a40');g.addColorStop(1,'#0a1c19');c.fillStyle=g;c.fillRect(0,0,W+300,H+300);for(let i=0;i<2600;i++){c.fillStyle=['rgba(110,200,165,.05)','rgba(8,18,14,.10)','rgba(190,140,60,.05)'][i%3];circ(c,hash(i)*(W+300),hash(i*3)*(H+300),6+hash(i*5)*38);c.fill()}return e})();
function drumStar(c,x,y,r,t){c.save();c.translate(x,y);circ(c,0,0,r*.84);c.fillStyle='#1a1208';c.fill();c.rotate(t*.35);for(const[d,col]of[[3,'#3c1408'],[-2,'#ffc7a4'],[0,CORAL]]){c.save();c.translate(d,d);c.fillStyle=col;sun(c,r*.82);c.restore()}circ(c,0,0,r*.2);c.fillStyle='#ffe0c8';c.fill();c.restore()}
function lacArm(c,x,dir,t){c.save();c.translate(x,BY+300);c.scale(dir*1.12,1.12);c.translate(34,0);c.rotate(.06*Math.sin(t*5));const f=.75+.35*Math.sin(t*5);for(const[d,col]of[[4,'#0a120d'],[-2,BRZ[0]],[0,'#b98a42']]){c.save();c.translate(d,d);c.fillStyle=col;lac(c,f,!d);c.restore()}c.restore()}
const ovalPath=(c,m)=>{c.beginPath();for(let i=0;i<=120;i++){const a=i/120*TAU,C=Math.cos(a),S=Math.sin(a),q=1/Math.max(Math.abs(C)/360,Math.abs(S)/240),r=lerp(q,285,m);c.lineTo(720+C*r,470+S*r)}c.closePath()};
function drumWorld(c,t,o={}){const rev=o.rev||one,m=o.disc||0,g=o.gaze||0,bt=(t%BEAT)/BEAT;c.drawImage(drumBg,-150,-150);
  RINGS.forEach(([e,w],i)=>{const k=1+.012*pulse(t-i*.05,.16);c.save();c.translate(720,470);c.scale(k,k);c.rotate(w*t*2.2+(i%2?-1:1)*m*.9);c.drawImage(e,-e.width/2,-e.height/2);c.restore()});
  // sound waves from every beat
  c.save();c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const p=(bt+i)/3;c.globalAlpha=.34*(1-p);c.strokeStyle='#ffcf7a';c.lineWidth=26*(1-p)+2;circ(c,720,470,340+p*760);c.stroke()}
  // moving sheen
  c.globalAlpha=.20;const q=c.createConicGradient(t*.7,720,470);for(let i=0;i<=8;i++)q.addColorStop(i/8,i%2?'rgba(255,214,130,0)':'rgba(255,214,130,1)');c.fillStyle=q;c.fillRect(-200,-200,W+400,H+400);c.restore();
  c.save();bounce(c,t);
  for(let i=0;i<4;i++){const x=720+(BX+([1,3,8,10][i]+.5)*U-720)*(1-.42*m),r=out(rev(x));if(!r)continue;const y=BY+BH-6,h=126*r;c.fillStyle=bronze(c,x-36,y,72,h);c.beginPath();c.moveTo(x-24,y);c.lineTo(x+24,y);c.quadraticCurveTo(x+16,y+h*.5,x+36,y+h);c.lineTo(x-36,y+h);c.quadraticCurveTo(x-16,y+h*.5,x-24,y);c.fill();c.lineWidth=4;c.strokeStyle=BRZ[0];c.stroke();c.lineWidth=3;c.strokeStyle=BRZ[3];for(const k of[.25,.4,.75,.88]){c.beginPath();c.moveTo(x-26,y+h*k);c.lineTo(x+26,y+h*k);c.stroke()}}
  if(rev(BX-60)>.4)lacArm(c,BX-20,-1,t);if(rev(BX+BW+60)>.4)lacArm(c,BX+BW+20,1,t);
  if(o.rev){for(let j=0;j<8;j++)for(let i=0;i<12;i++){const x=BX+i*60+30,y=BY+j*60+30,h=hash(i*9+j*31),r=clamp(rev(x)*1.7-h*.7);if(!r)continue;const s=Math.cos((1-out(r))*Math.PI*1.5);c.save();c.translate(x,y);c.scale(Math.abs(s)+.02,1);c.drawImage(drumBody,i*120,j*120,120,120,-30.4,-30.4,60.8,60.8);if(s<0){c.fillStyle='rgba(20,10,0,.6)';c.fillRect(-30,-30,60,60)}c.restore()}}
  else{c.save();c.save();c.translate(8,14);ovalPath(c,m);c.fillStyle='rgba(0,0,0,.4)';c.fill();c.restore();ovalPath(c,m);c.save();c.clip();c.drawImage(drumBody,BX,BY,BW,BH);if(m){c.globalAlpha=ease(m*1.4);c.fillStyle=bronze(c,430,180,580,580);c.fillRect(BX,BY-60,BW,BH+120);c.translate(720,470);c.rotate((t-5.35)*1.5);c.drawImage(faceImg,-296,-296)}c.restore();ovalPath(c,m);c.lineWidth=12;c.strokeStyle='#241808';c.stroke();c.lineWidth=5;c.strokeStyle=BRZ[0];c.stroke();c.restore()}
  if(rev(720)>.5)drumStar(c,720,lerp(BY+150,470,m),lerp(112,140,m),t);
  EYES.forEach(([x,y],i)=>{const r=rev(x);if(r<.3)return;x=lerp(x,720+(i?1:-1)*196,m);c.save();c.translate(x,y+m*20);c.scale(back(r),back(r));circ(c,0,0,66);c.fillStyle='#120d06';c.fill();c.fillStyle='#fff3d2';c.fillRect(-28+g*16,-54,56,108);c.restore()});c.restore();
  // birds leave the drum and circle Clawd
  if(m)for(const front of[0,1])if(front)for(let i=0;i<9;i++){const a=i/9*TAU+t*2.1,z=Math.sin(a),k=ease(m),x=720+Math.cos(a)*lerp(300,600,k),y=470+z*170*k-Math.sin(a*2+i)*30,s=(.75+.35*z)*k;if(z<-.15&&Math.abs(x-720)<330)continue;c.save();c.translate(x,y);c.scale(-Math.sign(z||1)*s,s);const f=Math.sin(t*13+i*2);for(const[d,col]of[[4,'rgba(0,0,0,.5)'],[-2,'#fff0c0'],[0,i%3?'#e2ab55':CORAL]]){c.save();c.translate(d,d);c.fillStyle=col;lac(c,f,!d);c.restore()}c.restore()}}
function drumBit(c,i){c.fillStyle=i%4?'#e2ab55':CORAL;if(i%2){c.scale(.32,.32);lac(c,1,false)}else sun(c,18,8)}
