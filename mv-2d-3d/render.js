// Setup: npm i && python3 -m http.server 8123 ; needs Playwright. Then mux out/f%04d.jpg (24 fps) with audio via ffmpeg.
// Lyrics: put lyrics.json next to index.html ([{rows:[[word,seconds,emphasis]],t0,t1,fx}]); renders without them if absent.
// node render.js <width> <outdir> <t1,t2,... | all> [worker/of]
const {chromium}=require('playwright'),fs=require('fs');const[,,w,out,ts,wk='0/1']=process.argv;const[i0,n]=wk.split('/').map(Number);
(async()=>{fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('console',m=>{const s=m.text();if(!/GPU stall|swiftshader/i.test(s))console.log(s.slice(0,600))});p.on('pageerror',e=>console.log('ERR',e.stack));
await p.goto(`http://localhost:8123/index.html?w=${w}`);await p.waitForFunction('window.ready',null,{timeout:120000});
const L=ts==='all'?[...Array(780).keys()].map(f=>[f/24,`f${String(f).padStart(4,'0')}`]):ts.split(',').map(t=>[+t,`t${(+t).toFixed(2)}`]);
for(let i=i0;i<L.length;i+=n){const f=`${out}/${L[i][1]}.jpg`;if(fs.existsSync(f)&&ts==='all')continue;const s=Date.now();const d=await p.evaluate(t=>grab(t),L[i][0]);fs.writeFileSync(f+'.tmp',Buffer.from(d,'base64'));fs.renameSync(f+'.tmp',f);if(ts!=='all'||i%48<n)console.log(L[i][1],Date.now()-s,'ms');}
await b.close()})()
