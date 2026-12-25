// node render.js <folder> out.mp4            → full silent video, and <folder>/events.json for audio.py
// node render.js <folder> sheet.jpg 1,2.5,4  → contact sheet of stills
const {chromium}=require('playwright'),{spawn,execFileSync}=require('child_process'),fs=require('fs'),path=require('path');
const FPS=30,JOBS=4,[,,dir,out,stills]=process.argv;
const tl=JSON.parse(fs.readFileSync(path.join(dir,'timeline.json')));
(async()=>{const b=await chromium.launch();
 const open=async()=>{const p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.goto('file://'+__dirname+'/index.html');await p.evaluate(x=>{TL=x},tl);await p.addScriptTag({path:path.join(dir,'scenes.js')});await p.evaluate(()=>document.fonts.load('900 50px Inter'));return p};
 const p0=await open(),{DUR,ev}=await p0.evaluate(()=>({DUR,ev:EV}));await p0.close();fs.writeFileSync(path.join(dir,'events.json'),JSON.stringify(ev));
 const run=async(ts,args)=>{const p=await open(),f=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-',...args],{stdio:['pipe','inherit','inherit']});const done=new Promise((r,j)=>f.on('close',c=>c?j(Error('ffmpeg '+c)):r()));
  for(const t of ts){const d=Buffer.from(await p.evaluate(t=>frame(t),t),'base64');if(!f.stdin.write(d))await new Promise(r=>f.stdin.once('drain',r))}f.stdin.end();await done};
 if(stills){const ts=stills.split(',').map(Number);await run(ts,['-vf',`scale=640:-1,tile=3x${Math.ceil(ts.length/3)}`,'-frames:v','1',out])}
 else{const n=Math.round(FPS*DUR),k=Math.ceil(n/JOBS),parts=[];await Promise.all([...Array(JOBS)].map((_,j)=>{const f=`${out}.${j}.mp4`;parts.push(f);return run([...Array(Math.min(k,n-j*k))].map((_,i)=>(j*k+i)/FPS),['-c:v','libx264','-threads','1','-preset','fast','-crf','17','-pix_fmt','yuv420p',f])}));
  fs.writeFileSync(out+'.txt',parts.map(f=>`file '${path.resolve(f)}'`).join('\n'));execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',out+'.txt','-c','copy',out]);[...parts,out+'.txt'].forEach(f=>fs.unlinkSync(f))}
 await b.close()})().catch(e=>{console.error(e);process.exit(1)});
