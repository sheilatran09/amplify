// Exercise the built product with native Chrome H.264/AAC playback.
import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome',headless:true});
try {
 const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(12000);
 const host=process.env.SITE||'http://127.0.0.1:4173';
 async function play(selector,chapter,seconds){
   await page.click(chapter);
   await page.waitForFunction(sel=>{
    const v=document.querySelector(sel);
    return !v.muted && !v.paused && v.currentTime>.2 && v.webkitAudioDecodedByteCount>0 && v.webkitDecodedFrameCount>0;
   },selector);
   const duration=await page.$eval(selector,v=>{
     v.textTracks[0].mode='hidden';
     return v.duration;
   });
   assert.ok(Math.abs(seconds-duration)<2);
   await page.waitForFunction(sel=>document.querySelector(sel).textTracks[0].cues?.length>0,selector);
   console.log(selector,'playing with decoded audio, video and English cues',duration);
   await page.$eval(selector,v=>{v.currentTime=v.duration-.5});
   await page.waitForFunction(sel=>document.querySelector(sel).ended,selector);
 }
 for(const [lesson,duration,answer] of [['primary',40,14],['calculus',75,16]]){
   await page.goto(host+(process.env.SITE?'/course':'/course.html')+'?topic='+lesson+'#watch');
   await play('#filmPlayer','#jump button:first-child',duration);
   await page.click('#jump + div button:first-child');
   await page.click('#fresh');
   if(lesson==='primary') await page.getByRole('button',{name:'14',exact:true}).click();
   else {
     await page.fill('#answer',String(answer));
     await page.click('#response button');
   }
   assert.match(await page.textContent('#feedback'),/Yes!/);
 }
 await page.setViewportSize({width:1366,height:920});
 await page.goto(host+'/#cinema');
 await play('#membership','[data-scene="0"]',24);
 await page.click('[data-extra="15"]');
 assert.match(await page.textContent('#extraFeedback'),/95/);
 await page.click('#help');
 await page.click('#bets button:nth-child(2)');
 assert.match(await page.textContent('#betResult'),/called it/);
 assert.deepEqual(errors,[]);
} finally {await browser.close()}
