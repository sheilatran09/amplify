// Run with Node 20+, Playwright and Chromium. No server or network needed.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch();
import {spawnSync} from 'node:child_process';
try{
for(const key of (process.argv.length>2?process.argv.slice(2):['primary','calculus'])){
 const page=await browser.newPage();console.log(key);
 page.on('console',m=>console.log(m.text()));page.on('pageerror',e=>console.error(e));
 await page.route('https://lesson.test/**',route=>route.request().url().endsWith('.js')?route.fulfill({contentType:'text/javascript',body:fs.readFileSync('src/'+key+'.js','utf8')}):route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en"><body></body></html>'}));
 await page.goto('https://lesson.test/');
 const result=await page.evaluate(async key=>{
 const {lesson:l}=await import('/lesson.js');
 const fps=12,w=1280,h=720,frames=[];
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('width','1200');svg.setAttribute('height','700');svg.setAttribute('viewBox','0 0 600 350');
 let n=0;const starts=[];
 const accent=key==='primary'?'#ffd338':'#5fe0b5';
 let poster;
 for(let s=0;s<4;s++){
  console.log('Rendering',key,s);const scene=l.scenes[s],count=fps*Math.max(6,Math.ceil(scene.spoken.split(/\s+/).length/2.3)+1);
  starts.push(n/fps);
  let cached='',image;
  for(let i=0;i<count;i++,n++){
   const p=i/count, progress=Math.min(1,Math.max(0,(p-.06)*1.65));
   l.draw(svg,s,progress);
   const src=new XMLSerializer().serializeToString(svg);
   if(cached!==src){image=new Image();image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(src);await image.decode();cached=src}
   ctx.fillStyle='#0c0d22';ctx.fillRect(0,0,w,h);
   ctx.textAlign='left';ctx.font='bold 23px Arial';ctx.fillStyle=accent;
   ctx.fillText(key==='primary'?'MORE WAYS IN     /     MAKE TEN':'MORE WAYS IN     /     CALCULUS',48,46);
   ctx.textAlign='right';ctx.fillStyle='#dce4ff';ctx.fillText('0'+(s+1)+'    /    04',1228,46);
   ctx.fillStyle='#111532';ctx.beginPath();ctx.roundRect(44,68,1192,472,26);ctx.fill();
   const size=800+12*Math.min(1,p*3);
   ctx.drawImage(image,640-size/2,304-size*7/24,size,size*7/12);
   ctx.textAlign='center';ctx.fillStyle=accent;ctx.font='bold 36px Arial';ctx.fillText(scene.formula,640,590,1190);
   ctx.fillStyle='#fff';ctx.font='30px Arial';
   const lines=[''];for(const word of scene.caption.split(' ')){
    if(ctx.measureText(lines.at(-1)+' '+word).width>1150)lines.push('');
    lines[lines.length-1]+=' '+word;
   }
   lines.forEach((line,k)=>ctx.fillText(line.trim(),640,(lines.length>1?632:649)+k*34));
   for(let j=0;j<4;j++){ctx.fillStyle='#313959';ctx.fillRect(48+j*298,695,288,6);ctx.fillStyle=accent;ctx.fillRect(48+j*298,695,288*(j<s?1:j>s?0:p),6)}
   if(s===0&&i===count-1)poster=canvas.toDataURL('image/jpeg',.93).split(',')[1];
   frames.push(canvas.toDataURL('image/jpeg',.95).split(',')[1]);
  }
 }
 starts.push(n/fps);return {frames,starts,poster,fps,w,h,lines:l.scenes.map(s=>s.spoken)};
 },key);
 const {frames,starts,poster,fps,w,h,lines}=result;
 fs.mkdirSync('cut/proofs',{recursive:true});
 const base='cut/proofs/'+key;
 const r=spawnSync(process.env.FFMPEG||'ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libvpx','-pix_fmt','yuv420p','-b:v','1050k','-crf','12','-deadline','realtime','-cpu-used','5','-threads','3',base+'.webm'],{input:Buffer.concat(frames.map(f=>Buffer.from(f,'base64')))});
 if(r.status!==0) throw Error(r.error||String(r.stderr));fs.writeFileSync(base+'.jpg',Buffer.from(poster,'base64'));
 const stamp=t=>new Date(t*1000).toISOString().slice(11,23);
 fs.writeFileSync(base+'.vtt','WEBVTT\n\n'+lines.map((line,i)=>stamp(starts[i])+' --> '+stamp(starts[i+1])+'\n'+line+'\n').join('\n'));
 fs.writeFileSync(base+'.json',JSON.stringify(starts));
 console.log(key,starts,frames.length);await page.close();
}
}finally{await browser.close()}
