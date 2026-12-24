// node render.js out.mp4 [fps]   |   node render.js --shots dir t1 t2 ...
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{spawn,execFileSync}=require('child_process');
const src=['core','math','mech','art','code','main'].map(f=>fs.readFileSync(path.join(__dirname,f+'.js'),'utf8'));
const LINES=src.join('\n').split('\n').length,N=4,DUR=48*.63;
async function open(b){const p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});await p.addInitScript(n=>{window.LINES=n},LINES);await p.goto('file://'+path.join(path.resolve(process.env.PAGE||__dirname),'index.html')+'#render');return p}
const grab=(p,t)=>p.evaluate(t=>{frame(t);return document.getElementById('c').toDataURL('image/jpeg',.95).slice(23)},t).then(s=>Buffer.from(s,'base64'));
(async()=>{const b=await chromium.launch(),a=process.argv.slice(2);
  if(a[0]=='--shots'){const p=await open(b);for(const t of a.slice(2)){const s=Date.now();fs.writeFileSync(path.join(a[1],'t'+(+t).toFixed(2).padStart(5,'0')+'.jpg'),await grab(p,+t));console.log(t,Date.now()-s+'ms')}}
  else{const fps=+(a[1]||60),total=Math.floor(DUR*fps),tmp=fs.mkdtempSync(path.join(path.dirname(path.resolve(a[0])),'seg-')),segs=[];const step=Math.ceil(total/24);let next=0;
    await Promise.all(Array.from({length:N},async()=>{const p=await open(b);while(next<24){const k=next++,f=path.join(tmp,k+'.mp4');segs[k]=f;const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',fps,'-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','medium','-crf','22','-maxrate','14M','-bufsize','28M',f],{stdio:['pipe','inherit','inherit']});
      for(let i=k*step;i<Math.min(total,(k+1)*step);i++)if(!ff.stdin.write(await grab(p,i/fps)))await new Promise(r=>ff.stdin.once('drain',r));ff.stdin.end();await new Promise((r,j)=>ff.on('close',c=>c?j(Error('ffmpeg '+c)):r()));console.log('segment',k)}}));
    fs.writeFileSync(path.join(tmp,'l.txt'),segs.map(s=>`file '${s}'`).join('\n'));
    execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',path.join(tmp,'l.txt'),'-i',path.join(path.dirname(path.resolve(a[0])),'music.wav'),'-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',a[0]]);fs.rmSync(tmp,{recursive:true})}
  await b.close()})();
