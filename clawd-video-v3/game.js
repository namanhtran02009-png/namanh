// World 2: 8-bit platformer, drawn on a low-res canvas and blown up without smoothing.
const PX=6,[lo,lc]=mk(520,390);
const GP={k:'#1a1c2c',p:'#5d275d',r:CORAL,o:'#ef7d57',y:'#ffcd75',l:'#a7f070',g:'#38b764',d:'#257179',n:'#29366f',b:'#3b5dc9',s:'#41a6f6',c:'#73eff7',w:'#f4f4f4',a:'#94b0c2',e:'#566c86'};
const F3={A:'25755',B:'65656',C:'34443',D:'65556',E:'74647',F:'74644',G:'34553',H:'55755',I:'72227',K:'55655',L:'44447',M:'57755',N:'65555',O:'25552',P:'65644',R:'65655',S:'34216',T:'72222',U:'55557',V:'55522',X:'55255',Y:'55222',W:'55775',0:'75557',1:'26227',2:'61247',3:'61216',4:'55711',5:'74616',6:'34652',7:'71222',8:'25252',9:'25316','!':'22202','-':'00700','/':'11244',':':'02020',' ':'00000','+':'02720'};
const ptext=(c,s,x,y,col,k=1)=>{c.fillStyle=col;[...s].forEach((ch,i)=>[...(F3[ch]||'00000')].forEach((v,j)=>{for(let b=0;b<3;b++)if(v>>(2-b)&1)c.fillRect(x+(i*4+b)*k,y+j*k,k,k)}))};
const spr=(c,rows,x,y,k=1)=>rows.forEach((r,j)=>[...r].forEach((ch,i)=>{if(GP[ch]){c.fillStyle=GP[ch];c.fillRect(x+i*k,y+j*k,k,k)}}));
const HEART=['.kkk..kkk.','krrrkkrrrk','kryrrrrrrk','krrrrrrrrk','krrrrrrrrk','.krrrrrrk.','..krrrrk..','...krrk...','....kk....'],COIN=['..kkkk..','.kyyyyk.','kywyyoyk','kywyyoyk','kywyyoyk','kywyyoyk','.kyyyyk.','..kkkk..'],BUG=['..k......k..','...k....k...','..kkkkkkkk..','.kllgkkgllk.','kgggggggggkk','kgwkgggwkgkk','kgwkgggwkgk.','kggggggggggk','.kggkkkkggk.','k.kggggggk.k','..k.k..k.k..'],BLOCK=['kkkkkkkkkk','kyyyyyyyok','kyoooooook','kyookkoook','kyoooookok','kyoookkook','kyoooooook','kyookkoook','kooooooook','kkkkkkkkkk'],STARS=['...k...','..kyk..','kkyyykk','kyyyyyk','.kyyyk.','kyykyyk','kkk.kkk'];
const flr=Math.floor;
// Clawd sprite: (x,y) = top-left of body, 120x80 px at one game pixel each.
function sprite(c,x,y,t,o){const rev=o.rev||one,run=o.run||0,g=o.gaze||0;x=Math.round(x);y=Math.round(y);const col=(i,f)=>{const r=rev(BX+i*10*PX+30);if(r<=0)return;const dy=-Math.round((1-bounceOut(clamp(r*1.3)))*150);c.save();c.beginPath();c.rect(x+i*10-(i==0?30:0),y-200,10+(i==0||i==11?30:0),420);c.clip();c.translate(0,dy);f();c.restore()};
  const all=()=>{const st=run?flr(t*12)%4:0;[1,3,8,10].forEach((k,i)=>{const lift=run&&(i+st)%2?-5:0,sh=run?[(i%2?3:-3),0,(i%2?-3:3),0][st]:0,X=x+k*10+sh;c.fillStyle=GP.k;c.fillRect(X-1,y+78,12,22+lift);c.fillStyle=GP.s;c.fillRect(X+1,y+80,8,12+lift);c.fillStyle=GP.k;c.fillRect(X-2,y+90+lift,16,11);c.fillStyle=GP.r;c.fillRect(X,y+92+lift,12,5);c.fillStyle=GP.w;c.fillRect(X,y+97+lift,12,2)});
    for(const d of[0,1]){const X=d?x+118:x-20,Y=y+38+(run?Math.round(Math.sin(t*20+d*3)*4):Math.round(Math.sin(t*5)*1.4));c.fillStyle=GP.k;c.fillRect(X,Y,22,24);c.fillStyle=GP.w;c.fillRect(X+2,Y+2,18,20);c.fillStyle=GP.a;c.fillRect(X+2,Y+18,18,4);c.fillStyle=GP.k;for(const q of[7,12])c.fillRect(d?X+20-9:X+2,Y+q,8,1)}
    c.fillStyle=GP.k;c.fillRect(x-2,y,124,80);c.fillRect(x,y-2,120,84);c.fillStyle=GP.b;c.fillRect(x,y,120,80);c.fillStyle=GP.s;c.fillRect(x,y,120,3);c.fillRect(x,y,3,80);c.fillStyle=GP.n;c.fillRect(x,y+76,120,4);c.fillRect(x+117,y,3,80);
    for(let j=0;j<7;j++)for(let i=0;i<11;i++){const h=hash(i*7+j*13);if(h<.34){c.fillStyle=h<.12?GP.s:GP.n;c.fillRect(x+5+i*10,y+6+j*10,8,8);c.fillStyle=GP.b;c.fillRect(x+7+i*10,y+8+j*10,4,4)}}
    // screen strip with a tiny equaliser
    c.fillStyle=GP.k;c.fillRect(x+9,y+54,102,19);for(let i=0;i<24;i++){const h=1+flr((.5+.5*Math.sin(t*9+i*1.7))*(.55+.45*pulse(t))*7);for(let j=0;j<h;j++){c.fillStyle=j>4?GP.r:j>2?GP.y:GP.l;c.fillRect(x+12+i*4,y+70-j*2,3,1)}}
    const hs=2+(pulse(t,.09)>.6?1:0)*0,X=x+60-HEART[0].length*1.5,Y=y+11;c.fillStyle=GP.n;c.fillRect(x+40,y+6,40,38);c.fillStyle=GP.k;c.fillRect(x+42,y+8,36,34);spr(c,HEART,X,Y+(pulse(t,.08)>.5?-1:0),3);
    for(const ex of[25,95]){c.fillStyle=GP.k;c.fillRect(x+ex-8,y+18,16,27);c.fillStyle=GP.w;c.fillRect(x+ex-6,y+20,12,23);c.fillStyle=GP.k;const gx=Math.round(g*3+(run?3:0));c.fillRect(x+ex-2+gx,y+27,5,10)}};
  if(o.rev)for(let i=0;i<12;i++)col(i,all);else all()}
const bounceOut=p=>{const n=7.5625,d=2.75;return p<1/d?n*p*p:p<2/d?n*(p-=1.5/d)*p+.75:p<2.5/d?n*(p-=2.25/d)*p+.9375:n*(p-=2.625/d)*p+.984375};
// Gameplay clock: run starts at 10.9s; everything below is keyed to song time.
const RUN0=10.79,RUN1=13.23,HOPS=[11.34,11.97,12.6],BOSS=12.5,KO=13.23;
const scrollAt=t=>{const a=clamp(t-RUN0,0,RUN1-RUN0);return a*150-18*(1-Math.exp(-a*3))};
function gameWorld(c,t,o={}){const play=o.play||0,z=lerp(1,.5,play),gw=Math.ceil(W/PX/z/2)*2,gh=Math.ceil(H/PX/z/2)*2,g=lc,sc=play||t<16?scrollAt(t):scrollAt(99);
  // game-pixel camera: hero floor stays on screen, view widens
  const fy=Math.round(lerp(FLOOR/PX,gh*.80,play)),hx=Math.round(lerp(BX/PX,46,play));
  const sky=['#1a1c2c','#2b2350','#5d275d','#a23e62','#d9674f','#ef9a57','#ffcd75'];const bh=Math.ceil(fy/sky.length);sky.forEach((k,i)=>{g.fillStyle=k;g.fillRect(0,i*bh,gw,bh+1);if(i){g.fillStyle=sky[i-1];for(let x=0;x<gw;x+=2)g.fillRect(x+(i%2),i*bh,1,1),g.fillRect(x+((i+1)%2),i*bh+1,1,1)}});
  for(let i=0;i<60;i++)if(hash(i+flr(t*3)*.01)>.15){g.fillStyle=i%5?GP.a:GP.w;g.fillRect(flr(hash(i*3)*gw),flr(hash(i*7)*bh*2.4),1,1)}
  g.fillStyle='#ffe9b0';const sy=fy-bh*2.1;for(let j=-26;j<=26;j++){const w=flr(Math.sqrt(26*26-j*j));if(j>4&&j%5<(j>14?3:2))continue;g.fillRect(flr(gw*.72)-w,flr(sy)+j,w*2,1)}
  for(const[k,cc,am,sp,w]of[[.12,'#6b3560',52,1,61],[.28,'#3f2a57',34,2,43],[.5,'#29244a',20,3,29]]){g.fillStyle=cc;for(let x=0;x<gw;x+=2){const X=x+sc*k+t*4*k,h=flr(am*(.6+.4*Math.sin(X/w)+.35*Math.sin(X/(w*.37)+sp)));g.fillRect(x,fy-h-6,2,h+6)}}
  // skyline windows on the middle layer
  g.fillStyle=GP.y;for(let i=0;i<40;i++){const X=((i*37-sc*.5-t*2)%560+560)%560;if(hash(i*3)>.4)g.fillRect(flr(X),fy-8-flr(hash(i)*12),1,1)}
  // ground
  g.fillStyle=GP.g;g.fillRect(0,fy,gw,5);g.fillStyle=GP.l;g.fillRect(0,fy,gw,2);g.fillStyle='#6b3f3a';g.fillRect(0,fy+5,gw,gh);
  for(let i=-1;i<gw/12+1;i++){const X=flr(i*12-(sc%12)),n=i+flr(sc/12);g.fillStyle=GP.l;g.fillRect(X+2,fy+2,3,2);g.fillStyle='#4a2c33';g.fillRect(X,fy+7,1,9);g.fillRect(X+6,fy+18,1,9);g.fillRect(X,fy+17,12,1);g.fillRect(X,fy+28,12,1);if(hash(n)>.6){g.fillStyle='#8f563b';g.fillRect(X+3,fy+10,5,3)}if(hash(n*3)>.8&&play<.02){g.fillStyle=GP.g;g.fillRect(X+4,fy-3,1,3);g.fillRect(X+6,fy-4,1,4);g.fillStyle=GP.y;g.fillRect(X+6,fy-5,1,1)}}
  let hop=0,run=0;if(play||t>RUN0&&t<14.2){for(const h of HOPS){const p=(t-h)/.5;if(p>0&&p<1)hop=Math.sin(p*Math.PI)*46}run=t>RUN0&&t<RUN1&&!hop?1:0;
    const at=wx=>flr(wx-sc+hx+60);
    HOPS.forEach((h,i)=>{const wx=scrollAt(h+.25),X=at(wx);const hit=t>h+.22;for(let k=-1;k<2;k++){const by=fy-168-(hit&&t<h+.36&&!k?7:0);if(X+k*20>-30&&X<gw+30){spr(g,BLOCK,X-10+k*20,by,2);if(!k&&hit){const p=(t-h-.22)/.7;if(p<1){const it=[COIN,STARS,HEART][i];spr(g,it,X-9,flr(fy-186-Math.sin(p*2.4)*34),2);ptext(g,['+100','+500','1UP!'][i],X+18,flr(fy-200-p*16),GP.w,2)}}}}
      if(i<2){const ex=at(scrollAt(h+.25)+0)+flr((h+.25-t)*30);if(t<h+.5){spr(g,BUG,ex-12,fy-21+(flr(t*8)%2),2)}}});
    for(let i=0;i<13;i++){const wx=30+i*30,X=at(wx),got=X<hx+110;if(!got&&X<gw&&i%5<3)spr(g,COIN,X,fy-34-(flr(t*6+i)%4==0?2:0),2)}
    for(let i=0;i<13;i++){const X=at(30+i*30),a=(hx+110-X)/150;if(a>0&&a<.3&&t<RUN1&&i%5<3){g.fillStyle=GP.y;for(let q=0;q<6;q++)g.fillRect(flr(hx+110+Math.cos(q)*a*50),flr(fy-20+Math.sin(q)*a*50),2,2)}}
    // boss
    if(t>BOSS-.2){const p=ease(ramp(t,BOSS-.1,BOSS+.45)),bx=flr(lerp(gw+20,gw-112,p)),by=flr(fy-96+Math.sin(t*7)*4),dead=t-KO;if(dead<0){const fl=t>KO-.32&&flr(t*24)%2;spr(g,BUG.map(r=>fl?r.replace(/[lg]/g,'w'):r),bx,by,8);ptext(g,'BUG 404',bx+12,by-18,GP.w,3);g.fillStyle=GP.k;g.fillRect(bx+6,by-28,84,6);g.fillStyle=GP.r;g.fillRect(bx+7,by-27,flr(82*clamp((KO-t)/.45)),4)}
      else if(dead<.9){for(let i=0;i<110;i++){const a=hash(i)*TAU,v=20+hash(i*3)*150,X=bx+48+Math.cos(a)*v*out(dead/.7),Y=by+44+Math.sin(a)*v*out(dead/.7)+90*dead*dead,s=flr(9*(1-dead/.9)*(.4+hash(i*5)));g.fillStyle=[GP.l,GP.g,GP.y,GP.r,GP.w][i%5];g.fillRect(flr(X),flr(Y),s,s)}}
      for(let i=0;i<5;i++){const s=KO-.55+i*.1,q=(t-s)/.26;if(q>0&&q<1){const X=flr(lerp(hx+130,bx+20,q)),Y=flr(fy-50-hop+Math.sin(q*3)*-14);for(let k=0;k<8;k++){g.fillStyle=k%2?GP.y:GP.r;const a=k*TAU/8+t*20;for(let r=0;r<9;r+=2)g.fillRect(flr(X+Math.cos(a)*r),flr(Y+Math.sin(a)*r),2,2)}}}}
  }
  const bob=!play&&!o.rev?Math.round(2*pulse(t,.12)):0;
  sprite(g,hx,fy-100-hop+bob,t,{...o,run});
  // HUD
  const hud=ease(ramp(play,.5,1)),hy=flr(lerp(-24,10,hud));if(hud){ptext(g,'CLAWD',14,hy,GP.w,2);const n=String(flr(clamp((t-RUN0)/2.4)*4200)*10+(t>KO?9990:0)).padStart(6,'0');ptext(g,n,14,hy+13,GP.y,2);for(let i=0;i<3;i++)spr(g,HEART,gw-50+i*13,hy);ptext(g,'WORLD 1-1',flr(gw/2)-34,hy,GP.w,2);
    const w=t-KO-.12;if(w>0&&play>.3){const s=6,tx='LEVEL UP!',X=flr(gw/2-tx.length*2*s),Y=flr(gh*.27+20*(1-back(w/.35)));ptext(g,tx,X+2,Y+3,GP.k,s);ptext(g,tx,X,Y,flr(t*14)%2?GP.y:GP.w,s)}}
  c.imageSmoothingEnabled=false;c.drawImage(lo,0,0,gw,gh,0,0,gw*PX*z,gh*PX*z);c.imageSmoothingEnabled=true;
  c.fillStyle='#1a1c2c';c.fillRect(-60,-60,W+120,61);
  c.fillStyle='rgba(0,0,0,.10)';for(let y=0;y<H;y+=6)c.fillRect(0,y+4,W,2);
  const v=c.createRadialGradient(720,540,500,720,540,980);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');c.fillStyle=v;c.fillRect(-20,-20,W+40,H+40)}
function gameBit(c,i){c.imageSmoothingEnabled=false;c.rotate(-Math.atan2(c.getTransform().b,c.getTransform().a));spr(c,[COIN,HEART,STARS][i%3],-14,-14,3.4)}
