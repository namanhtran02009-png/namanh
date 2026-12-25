const DUR=60.3,FADE=59.55;
const EV={dur:DUR,"boom":[0.35,0.61,0.95,4.22,15.48,19.45,20.43,48.73,52.49,53.6,54.53,58.09],"pop":[5.88,6.86,7.62,8.32,24.0,30.6,30.9,31.2,31.4,31.6,31.8,32.0,34.62,36.37,37.6,45.95],"tick":[9.82,11.17,12.52,39.03,39.5,40.03,41.96,42.64,43.18,43.8,27.0,27.8,28.4,55.7,55.85,56.0,56.15,56.3],"whoosh":[1.95,5.5,9.5,16.7,18.55,21.8,26.0,29.8,32.9,38.75,41.1,47.4,49.45,51.3,55.4,57.0],"riser":[17.2,56.6]};
const S=[ // [start, end, draw]
[0,1.98,t=>{rings(t,.35);rings(t,.61);rings(t,.95);house(CX,800,2.6,{a:.42*p(t,.95,.2),lw:3});
 slam('STOP.',540,230,t,.35,.61);slam('SELLING.',540,230,t,.61,.95);slam('HOUSES.',540,230,t,.95)}],
[1.98,5.5,t=>{const q=p(t,4.22,.5),n=Math.floor(100*cl((t-2.4)/1.5));title('100 CALLS A DAY',t,2.13,4.15);title('…AND THEY STILL GO QUIET',t,4.25);
 const sh=t<4.1&&t>2.3?Math.sin(t*70)*.035*(Math.sin(t*9)>-.2):0;
 at(CX,610,mix(1,.82,q),p(t,2,.25),()=>{glow(24);g.lineWidth=8;g.strokeStyle='#fff';rr(-150,-300,300,600,44);g.stroke();g.fillStyle='#fff';rr(-44,-272,88,14,7);g.fill();
  T(n,0,-30,120,{a:1-q,ls:.02});T('CALLS',0,60,34,{a:1-q,ls:.16});T('NO REPLY',0,20,36,{a:p(t,4.6)*(.55+.45*Math.cos((t-4.6)*7)),ls:.1});},sh);
 for(let i=0;i<3;i++)for(const d of[-1,1]){g.save();g.globalAlpha=(1-q)*p(t,2.3)*cl(Math.sin(t*9-i*.9));g.lineWidth=7;g.strokeStyle='#fff';glow(14);g.beginPath();g.arc(CX+d*150,610,70+i*50,d>0?-.6:Math.PI-.6,d>0?.6:Math.PI+.6);g.stroke();g.restore()}}],
[5.5,9.55,t=>{const cards=[['PRICE LIST',5.7,5.98],['SCRIPT',6.72,6.95],['BUYER',7.52,7.72]];cards.forEach(([n,t0,ts],i)=>{const x=400+i*560;at(x,600,mix(.85,1,p(t,t0)),p(t,t0,.25),()=>{g.strokeStyle='#fff';g.lineWidth=5;glow(10,.4);rr(-220,-230,440,460,30);g.stroke();
  if(i==0){g.fillStyle='#fff';glow(18);rr(-65,-165,130,170,10);g.fill();g.shadowBlur=0;g.fillStyle='#000';for(let k=0;k<4;k++){rr(-42,-138+k*36,50,9,4);g.fill();rr(22,-138+k*36,20,9,4);g.fill()}}
  if(i==1){g.fillStyle='#fff';glow(18);rr(-100,-160,200,130,30);g.fill();g.beginPath();g.moveTo(-60,-40);g.lineTo(-74,10);g.lineTo(-10,-40);g.fill();g.shadowBlur=0;g.fillStyle='#000';for(let k=0;k<3;k++){g.beginPath();g.arc(-45+k*45,-95,12,0,7);g.fill()}}
  if(i==2)man(0,8,1.3);
  T(n,0,68,38,{ls:.12});at(0,152,mix(1.9,1,p(t,ts,.2)),p(t,ts,.12),()=>{g.fillStyle='#fff';glow(12);rr(-88,-31,176,62,6);g.fill();T('SAME',0,2,38,{gl:0,col:'#000'})},-.07)})});
 bubble(1430,270,'“I’LL THINK ABOUT IT”',t,8.32,{z:32,dir:1})}],
[9.55,16.75,t=>{title('THEY’RE SCARED OF…',t,9.7,14.25);const hit=t>15.3?Math.exp(-(t-15.3)*5)*Math.sin(t*75)*20:0;
 [['OVERPAYING',9.9],['THE PAPERWORK',11.17],['THE MONTHLY PAYMENT',12.52]].forEach(([n,t0],i)=>{const y=290+i*190,v=99*p(t,t0+.1,1),a=p(t,t0,.25);at(hit,0,1,a,()=>{T(n,300,y,34,{al:'left',ls:.1,gl:.2});T(Math.round(v)+'%',1560,y,34,{al:'right',gl:.2});g.strokeStyle=g.fillStyle='#fff';g.lineWidth=5;rr(300,y+34,1260,72,36);g.stroke();glow(18);rr(309,y+43,Math.max(54,1242*v/100),54,27);g.fill();g.shadowBlur=0;T('FEAR',1690,y+72,34,{a:p(t,t0+1)*(.6+.4*Math.cos(t*8)),ls:.12})})});
 slam('BRO.',930,92,t,14.3,14.78);
 if(t>14.72){const x=t<15.3?mix(2100,CX,out((t-14.72)/.5)):CX,y=930;at(x,y,1,p(t,14.72,.1)*(1-p(t,15.42,.15)),()=>{g.fillStyle='#fff';glow(26);rr(-250,-56,500,112,14);g.fill();T('−5% DISCOUNT',0,3,48,{gl:0,col:'#000',ls:.05})},-.04)}
 slam('A DISCOUNT WON’T FIX THAT',930,70,t,15.5)}],
[16.75,18.6,t=>{title('HERE’S THE PART',t,16.9);const q=p(t,17.45,.7);sub('NOBODY TELLS YOU',t,17.51,99,972,58);
 g.save();const gr=g.createLinearGradient(CX,860,CX+520*q,860);gr.addColorStop(0,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.globalAlpha=q;g.fillStyle='#fff';glow(80);g.fillRect(CX-140,260,280,600);g.restore();
 g.save();g.globalAlpha=q*.5;const f=g.createLinearGradient(0,860,0,925);f.addColorStop(0,'#fff');f.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=f;g.beginPath();g.moveTo(CX-140,862);g.lineTo(CX+140,862);g.lineTo(CX+420,925);g.lineTo(CX-420,925);g.fill();g.restore();
 at(CX-140,0,1,p(t,16.8,.2),()=>{const w=mix(280,60,q),k=mix(0,44,q);g.fillStyle='#000';g.strokeStyle='#fff';g.lineWidth=7;glow(18);g.beginPath();g.moveTo(0,260);g.lineTo(w,260-k);g.lineTo(w,860+k*.5);g.lineTo(0,860);g.closePath();g.fill();g.stroke();g.fillStyle='#fff';g.beginPath();g.ellipse(w*.84,570,mix(14,6,q),14,0,0,7);g.fill()});
 at(CX,0,1,p(t,16.8,.2),()=>{glow(14);line([[-140,860],[-140,260],[140,260],[140,860]],1,7);line([[-420,863],[420,863]],1,4)})}],
[18.6,20.05,t=>{title('NOBODY BUYS',t,18.77,99,270,72);slam('A HOUSE',560,230,t,19.1);cross(CX,560,1240,420,t,19.45)}],
[20.05,21.8,t=>{title('THEY BUY',t,20.19,99,470,62);rings(t,20.43,250);at(CX,250,back(t,20.27),1,()=>{glow(30);g.fillStyle='#fff';g.beginPath();g.moveTo(0,-125);g.bezierCurveTo(40,-95,80,-85,110,-85);g.bezierCurveTo(112,30,70,90,0,125);g.bezierCurveTo(-70,90,-112,30,-110,-85);g.bezierCurveTo(-80,-85,-40,-95,0,-125);g.fill();g.shadowBlur=0;g.strokeStyle='#000';const q=p(t,20.5,.35);g.lineWidth=20;g.lineCap=g.lineJoin='round';g.setLineDash([160*q,400]);g.beginPath();g.moveTo(-46,2);g.lineTo(-12,38);g.lineTo(50,-34);if(q)g.stroke()});
 slam('PEACE OF MIND',660,176,t,20.43)}],
[21.8,26.05,t=>{const y=2026+Math.round(3*cl((t-21.95)/.8));T(y,CX,150,150,{a:p(t,21.85,.2),ls:.06,sc:1+.08*Math.max(0,1-Math.abs(((t-21.95)/.267)%1-.0)*3)*(t<22.8)});sub('+3 YEARS',t,22.2,99,262);
 g.globalAlpha=p(t,21.9);line([[140,800],[1780,800]],1,4);for(let i=0;i<10;i++){const x=1780-((t*620+i*170)%1640);g.globalAlpha=.45*p(t,21.9)*cl((x-140)/150)*cl((1780-x)/150);line([[x,824],[x-70,824]],1,4)}g.globalAlpha=1;
 runner(640,796,1.35,t,p(t,21.95));bubble(560,500,'BUY NOW!',t,23.95,{z:34,dir:1});
 for(let i=0;i<3;i++){const x=1080+i*190+p(t,24.5,1.6)*(150+i*25)+Math.sin(t*3+i)*6;man(x,796+Math.abs(Math.sin(t*8+i))*-10,1.15,{o:1,a:p(t,22.6+i*.12)*cl((1800-x)/120)})}
 sub('STILL CHASING STRANGERS',t,24.57,99,930,50)}],
[26.05,29.8,t=>{title('THE AGENT PEOPLE TRUST',t,26.3,28.2);title('EVERY BUYER BRINGS THE NEXT',t,28.32);const N=[[CX,600,0,26.2]];
 for(let i=0;i<4;i++){const a=i*Math.PI/2+.62;N.push([CX+Math.cos(a)*330,600+Math.sin(a)*190,0,27+i*.1])}
 for(let i=0;i<12;i++){const P=N[1+(i>>2)*1+(0)]||N[1],k=1+Math.floor(i/3),b=(k-1)*Math.PI/2+.62+((i%3)-1)*.42;N.push([CX+Math.cos(b)*700,600+Math.sin(b)*(320),k,28.1+i*.055])}
 N.forEach(([x,y,k,t0],i)=>{if(i){const q=p(t,t0-.12,.35),o=N[k];g.save();g.globalAlpha=.55*q;glow(8);line([[o[0],o[1]],[mix(o[0],x,q),mix(o[1],y,q)]],1,3);g.restore()}});
 N.forEach(([x,y,k,t0],i)=>{const s=back(t,t0,.35)*(i?i<5?.62:.42:1);g.fillStyle='#000';if(s>0){g.beginPath();g.arc(x,y,(i?105:112)*s,0,7);g.fill();g.save();g.lineWidth=i?3:6;g.strokeStyle='#fff';glow(i?6:30);g.stroke();g.restore()}man(x,y+64*s,s*.98)})}],
[29.8,32.95,t=>{title('EVERY TOP AGENT YOU LOOK UP TO',t,29.95);const n=Math.round(1000*cl((t-31.2)/1.1)**2);
 at(CX,760,1.7,p(t,30,.3),()=>{man(0,0);g.fillStyle='#fff';glow(24);rr(-90,8,180,46,6);g.fill()});
 [[520,420],[1400,400],[380,600],[1540,590],[620,270],[1300,250],[480,770],[1440,770],[230,440],[1690,430],[210,750],[1710,740],[330,290],[1590,280]].forEach(([x,y],i)=>bubble(x,y,'NO',t,30.6+i*.11,{z:i%3?38:52,dir:x<CX?1:-1,fill:i%4==0}));
 T(`HEARD “NO” ${n.toLocaleString('en-US')} TIMES`,CX,968,58,{a:p(t,31.2)})}],
[32.95,38.85,t=>{title('THEY ASKED BETTER QUESTIONS',t,33.05);man(270,900,1.9,{a:p(t,33.1)});man(1650,900,1.9,{a:p(t,33.3),o:t<38.2,gl:34});g.globalAlpha=p(t,33);line([[120,904],[1800,904]],1,4);g.globalAlpha=1;
 [['HOME OR INVESTMENT?',34.62],['WHAT SCARES YOU MOST?',36.37],['WHO’S DECIDING WITH YOU?',37.6]].forEach(([s,t0],i)=>{const y=330+i*170,q=p(t,t0,.3);bubble(1000,y,s,t,t0,{z:46,fill:t<([36.37,37.6,99][i])});T(i+1,470,y,84,{a:q,ls:0})})}],
[38.85,41.15,t=>{title('THEY TOLD THE TRUTH',t,38.98);sub('EVEN THE UGLY PARTS',t,39.8,99,985,52);at(CX,560,1.45,1,()=>sheet(0,0,mix(.8,1,p(t,38.9)),p(t,38.9,.2),-.03,'THE HOUSE',()=>{[['CLEAN PAPERWORK',39.05,1],['GOOD SCHOOLS',39.45,1],['BAD TRAFFIC',40.03,0]].forEach(([s,t0,ok],i)=>{const y=-70+i*88,a=p(t,t0,.2);g.globalAlpha=a;if(!ok){g.fillStyle='#000';rr(-170,y-32,340,64,8);g.fill()}T(s,-108,y,24,{al:'left',gl:0,col:ok?'#000':'#fff',ls:.05});g.strokeStyle=ok?'#000':'#fff';g.lineWidth=8;g.lineCap='round';g.beginPath();ok?(g.moveTo(-152,y),g.lineTo(-142,y+11),g.lineTo(-124,y-11)):(g.moveTo(-150,y-10),g.lineTo(-130,y+10),g.moveTo(-130,y-10),g.lineTo(-150,y+10));g.stroke();g.globalAlpha=1})}))}],
[41.15,47.45,t=>{title('THEY FOLLOWED UP',t,41.3,44.55);title('UNTIL BUYERS SENT THEIR FRIENDS',t,44.7);const st=[['DAY 1',41.96],['DAY 3',42.64],['DAY 7',43.18],['DAY 30',43.8]],X=i=>260+i*300,Y=i=>900-i*130;
 const pts=[[110,900]];for(let i=0;i<4;i++){pts.push([X(i)-(i?150:0)+(i?0:-0),Y(i)]);if(i<3)pts.push([X(i)+150,Y(i)],[X(i)+150,Y(i+1)])}pts.push([1810,Y(3)]);g.save();glow(12);line(pts,p(t,41.2,.9),6);g.restore();
 st.forEach(([s,t0],i)=>T(s,X(i),Y(i)+52,38,{a:p(t,t0,.2),ls:.1}));
 let i=st.findLastIndex(v=>t>=v[1]),x=170,y=900;if(i<0)man(130,900,1.1,{a:p(t,41.3)});else{const q=cl((t-st[i][1])/.26),px=i?X(i-1):130,py=i?Y(i-1):900;x=mix(px,X(i),q);y=mix(py,Y(i),q)-Math.sin(q*Math.PI)*90;man(x,y,1.1)}
 for(let k=0;k<4;k++){const q=p(t,45.3+k*.22,.7);man(mix(1960,1360+k*120,q),Y(3)-Math.abs(Math.sin(q*9))*14*(1-q),1.1,{o:k>0,a:q})}
 bubble(1330,282,'MY FRIEND NEEDS A HOME TOO',t,45.95,{z:32,dir:1})}],
[47.45,49.5,t=>{title('STOP SENDING THE PRICE LIST FIRST',t,47.6);at(CX+(t>48.73?Math.exp(-(t-48.73)*7)*Math.sin(t*80)*16:0),600,1.45,1,()=>sheet(0,0,mix(.8,1,p(t,47.55)),p(t,47.55,.2),.03,'PRICE LIST',()=>{g.fillStyle='#000';for(let i=0;i<6;i++){g.globalAlpha=.75;rr(-150,-96+i*50,120+((i*37)%60),13,6);g.fill();rr(70,-96+i*50,80,13,6);g.fill()}g.globalAlpha=1}));
 if(t>48.73){g.save();g.globalCompositeOperation='difference';g.shadowBlur=0;line([[CX-370,280],[CX+370,920]],p(t,48.73,.16),20);g.restore();g.save();g.globalCompositeOperation='difference';line([[CX+370,280],[CX-370,920]],p(t,48.85,.16),20);g.restore()}}],
[49.5,53.5,t=>{const u=1-p(t,51.2,.25),v=p(t,51.3,.3);title('NOBODY NEEDS ANOTHER SALESMAN',t,49.65,51.15);
 for(let i=0;i<9;i++)man(320+i*160,720,1.15,{a:p(t,49.7+i*.05,.2)*u*(i==4?1:.38),gl:i==4?30:0});sub('SAME PITCH. SAME PROMISE.',t,50.38,51.1,860,44);
 title('THEY NEED A GUIDE',t,51.35,52.4);slam('BE THE GUIDE.',230,190,t,52.49);if(v){const P=[];for(let i=0;i<=80;i++){const q=i/80;P.push([mix(330,1500,q),830-q*70+Math.sin(q*Math.PI*2)*95])}const q=out((t-51.5)/1.3)*.999;
 g.globalAlpha=v;for(let i=0;i<80;i+=4){g.globalAlpha=v*(i/80<q?1:.22);g.fillStyle='#fff';g.save();if(i/80<q)glow(20);g.beginPath();g.arc(...P[i],9,0,7);g.fill();g.restore()}g.globalAlpha=1;
 house(1650,810,1.15,{a:v*mix(.4,1,cl((t-52.3)/.3)),fill:t>52.49,gl:t>52.49?70:12});const at2=(i,o)=>{const j=cl(i,0,79),f=Math.floor(j),A=P[f],B=P[f+1];man(mix(A[0],B[0],j-f),mix(A[1],B[1],j-f)-22,1.15,{o,a:v})};at2(q*63,1);at2(q*63+8,0)}}],
[53.5,54.45,t=>{rings(t,53.6);T('?',CX,500,900,{a:.13*p(t,53.6),gl:0});slam('ASK MORE.',540,230,t,53.6)}],
[54.45,55.42,t=>{rings(t,54.53);slam('TALK LESS.',540,230*mix(1,.72,p(t,54.75,.5)),t,54.53)}],
[55.42,57.05,t=>{title('ANYBODY CAN SELL A HOUSE',t,55.56,99,200,76);for(let i=0;i<14;i++)house(300+(i%7)*220,610+(i>6)*260,.72,{a:p(t,55.6+i*.05,.2)*.85,lw:8,gl:8})}],
[57.05,61,t=>{title('ALMOST NOBODY SELLS',t,57.17,99,330,76);rings(t,58.09,620);rings(t,58.4,620);slam('TRUST.',620,360,t,58.09,99,{gl:.22})}]];
