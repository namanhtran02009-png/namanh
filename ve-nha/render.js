// node render.js out.mp4            full film (music.wav beside the output)
// node render.js --shots DIR t1 t2  stills
// BRAND="Name|tagline" sets the end card.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http'),{spawn,execFileSync}=require('child_process');
const FPS=30,DUR=33,N=4,ROOT=__dirname,MIME={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(ROOT,path.normalize(decodeURIComponent(q.url.split('?')[0])));if(!f.startsWith(ROOT+path.sep)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const grab=(p,t)=>p.evaluate(t=>{frame(t);return document.getElementById('out').toDataURL('image/jpeg',.95).slice(23)},t).then(s=>Buffer.from(s,'base64'));
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const a=process.argv.slice(2);
  const open=async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage();p.on('pageerror',e=>{console.error(e);process.exit(1)});p.on('console',m=>m.type()=='error'&&console.error(m.text()));
    await p.goto(`http://127.0.0.1:${srv.address().port}/index.html?render&brand=${encodeURIComponent(process.env.BRAND||'')}`);await p.waitForFunction('window.ready',null,{timeout:60000});return[b,p]};
  if(a[0]=='--shots'){fs.mkdirSync(a[1],{recursive:true});const[b,p]=await open();for(const t of a.slice(2)){const s=Date.now();fs.writeFileSync(path.join(a[1],'t'+(+t).toFixed(2).padStart(5,'0')+'.jpg'),await grab(p,+t));console.log(t,Date.now()-s+'ms')}await b.close()}
  else{const out=path.resolve(a[0]),tmp=fs.mkdtempSync(path.join(path.dirname(out),'seg-')),total=FPS*DUR,S=22,step=total/S,segs=[];let next=0;
    await Promise.all(Array.from({length:N},async()=>{const[b,p]=await open();while(next<S){const k=next++,f=segs[k]=path.join(tmp,k+'.mp4');const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset','medium','-crf','18',f],{stdio:['pipe','inherit','inherit']});
      for(let i=Math.round(k*step);i<Math.round((k+1)*step);i++)ff.stdin.write(await grab(p,i/FPS));ff.stdin.end();await new Promise((r,j)=>ff.on('close',c=>c?j(Error('ffmpeg '+c)):r()));console.log('segment',k)}await b.close()}));
    fs.writeFileSync(path.join(tmp,'l.txt'),segs.map(s=>`file '${s}'`).join('\n'));
    execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',path.join(tmp,'l.txt'),'-i',path.join(path.dirname(out),'music.wav'),'-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',out]);fs.rmSync(tmp,{recursive:true})}
  srv.close();process.exit(0)})();
