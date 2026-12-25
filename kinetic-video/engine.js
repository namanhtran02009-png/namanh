const c=document.getElementById('c'),g=c.getContext('2d'),W=1920,H=1080,CX=960;
// w(line id, word index) → the second that word is spoken; end(line id) → when the line finishes
let TL;const ln=i=>{const l=TL.lines.find(l=>l.id==i);if(!l)throw Error('no line '+i);return l},w=(i,k=0)=>{const x=ln(i).words[k];if(!x)throw Error(`no word ${k} in ${i}`);return x[1]},end=i=>ln(i).t+ln(i).d;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),out=x=>1-(1-cl(x))**4,mix=(a,b,p)=>a+(b-a)*p;
const p=(t,s,d=.35)=>out((t-s)/d);                                  // eased 0→1 from time s
const back=(t,s,d=.4)=>{const x=cl((t-s)/d)-1;return t<s?0:1+2.6*x**3+1.6*x**2};
function at(x,y,s,a,f,r=0){if(a<=.003||s<=0)return;g.save();g.globalAlpha*=cl(a);g.translate(x,y);g.rotate(r);g.scale(s,s);f();g.restore()}
const glow=(n,a=.75)=>{g.shadowBlur=n;g.shadowColor=`rgba(255,255,255,${a})`};
function T(s,x,y,z,{a=1,sc=1,gl=.3,ls=.08,w=900,al='center',col='#fff'}={}){at(x,y,sc,a,()=>{g.font=`${w} ${z}px Inter`;g.letterSpacing=z*ls+'px';g.textAlign=al;g.textBaseline='middle';g.fillStyle=col;if(gl)glow(z*gl);g.fillText(s,al=='center'?z*ls/2:0,0)})}
const slam=(s,y,z,t,t0,t1=99,o={})=>T(s,o.x??CX,y,z,{...o,a:p(t,t0,.16)*(1-p(t,t1,.2)),sc:mix(1.35,1,p(t,t0,.28))*(1+(t-t0)*.008)});
const title=(s,t,t0,t1=99,y=122,z=64)=>T(s,CX,y+mix(-22,0,p(t,t0)),z,{a:p(t,t0,.3)*(1-p(t,t1,.2))});
const sub=(s,t,t0,t1=99,y=200,z=34)=>T(s,CX,y+mix(14,0,p(t,t0)),z,{a:p(t,t0,.3)*(1-p(t,t1,.2)),ls:.14,gl:.35});
const line=(pts,q=1,lw=5)=>{g.lineWidth=lw;g.lineJoin=g.lineCap='round';g.strokeStyle='#fff';let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);g.save();if(q<1){if(q<=0){g.restore();return}g.setLineDash([L*q,L*2])}g.beginPath();pts.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.stroke();g.restore()};
const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
const cross=(x,y,w,h,t,t0)=>{g.save();glow(22);line([[x-w/2,y-h/2],[x+w/2,y+h/2]],p(t,t0,.18),12);line([[x+w/2,y-h/2],[x-w/2,y+h/2]],p(t,t0+.12,.18),12);g.restore()};
// person: head + rounded torso, origin at the feet
function man(x,y,s=1,{a=1,o=0,r=0,gl=24}={}){at(x,y,s,a,()=>{g.lineWidth=4;g.strokeStyle=g.fillStyle='#fff';if(!o)glow(gl);const d=()=>o?g.stroke():g.fill();g.beginPath();g.arc(0,-104,25,0,7);d();rr(-32,-72,64,72,[26,26,8,8]);d()},r)}
function runner(x,y,s,t,a=1){at(x,y,s,a,()=>{glow(24);g.strokeStyle=g.fillStyle='#fff';g.lineCap=g.lineJoin='round';g.beginPath();g.arc(18,-150,25,0,7);g.fill();g.lineWidth=36;g.beginPath();g.moveTo(8,-104);g.lineTo(-6,-66);g.stroke();const k=Math.sin(t*15);g.lineWidth=15;for(const m of[k,-k]){g.beginPath();g.moveTo(-6,-58);g.lineTo(-2+m*30,-30);g.lineTo(m*42-14*(m<0?1.6:.4),-4);g.stroke();g.beginPath();g.moveTo(8,-108);g.lineTo(4-m*30,-84);g.lineTo(26-m*32,-72);g.stroke()}})}
function house(x,y,s,{a=1,fill=0,q=1,lw=6,gl=20}={}){at(x,y,s,a,()=>{if(gl)glow(gl);const P=[[-90,0],[-90,-95],[-120,-95],[0,-200],[120,-95],[90,-95],[90,0],[-90,0]];if(fill){g.fillStyle='#fff';g.beginPath();P.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.fill();g.shadowBlur=0;g.fillStyle='#000';rr(-20,-62,40,62,[6,6,0,0]);g.fill()}else{line(P,q,lw);if(q>=1)line([[-20,0],[-20,-62],[20,-62],[20,0]],1,lw)}})}
function bubble(x,y,s,t,t0,{t1=99,z=30,dir=-1,fill=0,sc=1}={}){at(x,y,back(t,t0)*sc,1-p(t,t1,.2),()=>{g.font=`900 ${z}px Inter`;g.letterSpacing=z*.08+'px';const w=g.measureText(s).width+z*2,h=z*2.1;g.lineWidth=4;g.strokeStyle=g.fillStyle='#fff';glow(12,.5);
 g.beginPath();const r=h/2,b=h/2,l=-w/2,m=dir*(w/2-r-34);g.moveTo(l+r,-b);g.lineTo(-l-r,-b);g.arc(-l-r,0,r,-Math.PI/2,Math.PI/2);if(dir>0){g.lineTo(m+16,b);g.lineTo(m+26,b+30);g.lineTo(m-16,b)}else{g.lineTo(m+16,b);g.lineTo(m-26,b+30);g.lineTo(m-16,b)}g.lineTo(l+r,b);g.arc(l+r,0,r,Math.PI/2,Math.PI*1.5);g.closePath();
 fill?g.fill():(g.fillStyle='#000',g.fill(),g.stroke());g.shadowBlur=0;g.fillStyle=fill?'#000':'#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(s,z*.04,2)})}
function rings(t,t0,y=540){for(let i=0;i<3;i++){const q=(t-t0-i*.09)/1.1;if(q>0&&q<1){g.globalAlpha=(1-q)*.6;g.lineWidth=3;g.strokeStyle='#fff';g.beginPath();g.arc(CX,y,60+out(q)*430,0,7);g.stroke();g.globalAlpha=1}}}
function sheet(x,y,s,a,r,head,rows){at(x,y,s,a,()=>{g.fillStyle='#fff';glow(34,.5);rr(-190,-230,380,460,10);g.fill();g.shadowBlur=0;T(head,0,-172,36,{gl:0,col:'#000'});g.strokeStyle='#000';g.lineWidth=5;g.beginPath();g.moveTo(-150,-134);g.lineTo(150,-134);g.stroke();rows()},r)}
const tick=(x,y,s,q=1,lw=9,col='#fff')=>at(x,y,s,q>0?1:0,()=>{g.strokeStyle=col;g.lineWidth=lw;g.lineCap=g.lineJoin='round';g.setLineDash([70*q,200]);g.beginPath();g.moveTo(-20,0);g.lineTo(-5,15);g.lineTo(22,-16);g.stroke()});
const phone=(x,y,s,a,f)=>at(x,y,s,a,()=>{glow(24);g.lineWidth=8;g.strokeStyle='#fff';g.fillStyle='#000';rr(-150,-300,300,600,44);g.fill();g.stroke();g.shadowBlur=0;g.fillStyle='#fff';rr(-44,-274,88,14,7);g.fill();f&&f()});
function draw(t){const base=()=>{g.setTransform(1,0,0,1,0,0);g.globalAlpha=1};
 base();g.fillStyle='#000';g.fillRect(0,0,W,H);
 let f=0;for(const k of EV.boom)if(t>=k)f=Math.max(f,Math.exp(-(t-k)*7.5));
 const shake=()=>{const z=1+.012*f;g.translate(CX+Math.sin(t*83)*9*f,540+Math.cos(t*71)*9*f);g.scale(z,z);g.translate(-CX,-540)};
 const show=d=>{shake();g.save();d(t);g.restore();base()};
 // the outgoing scene is drawn whole, then veiled, so everything in it fades together
 for(const[a,e,d]of S)if(t>=e&&t<e+.14){show(d);g.fillStyle=`rgba(0,0,0,${(t-e)/.14})`;g.fillRect(0,0,W,H)}
 const b=g.createRadialGradient(CX,540,0,CX,540,700);b.addColorStop(0,`rgba(255,255,255,${.045+.015*Math.sin(t*1.3)})`);b.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=b;g.fillRect(0,0,W,H);
 if(f>.01){g.fillStyle=`rgba(255,255,255,${.24*f})`;g.fillRect(0,0,W,H)}
 for(const[a,e,d]of S)if(t>=a&&t<e)show(d);
 const k=cl((t-FADE)/.6);if(k){g.fillStyle=`rgba(0,0,0,${k})`;g.fillRect(0,0,W,H)}}
function frame(t){draw(t);return c.toDataURL('image/jpeg',.95).slice(23)}
