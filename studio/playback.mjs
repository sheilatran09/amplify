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
 await page.goto(host+'/#try');
 await page.fill('#ans','60');await page.click('#check');
 await page.click('[data-path="visits"]');await page.waitForSelector('.mw-rebuild');
 await page.click('[data-path="rates"]');await page.click('[data-rate="15"]');
 assert.match(await page.textContent('.path-detail'),/four groups/);
 await page.click('[data-path="other"]');assert.match(await page.textContent('.path-detail'),/sketch/);
 assert.equal(await page.locator('#log li').count(),4);
 await page.waitForTimeout(470);
 await page.click('#check');await page.click('#bigplay');
 await page.waitForFunction(()=>!document.getElementById('player').paused);
 await page.click('#tryit');
 await page.fill('#ans','90');await page.waitForTimeout(470);await page.click('#check');
 assert.match(await page.textContent('#k4'),/1\/1/);
 await page.reload();await page.goto(host+'/#cinema');
 await play('#membership','[data-scene="0"]',24);
 await page.click('[data-extra="15"]');
 assert.match(await page.textContent('#extraFeedback'),/95/);
 await page.click('#help');
 await page.click('#bets button:nth-child(2)');
 assert.match(await page.textContent('#betResult'),/called it/);
 await page.setViewportSize({width:390,height:844});
 await page.goto(host+(process.env.SITE?'/story':'/story.html'));
 assert.equal(await page.textContent('#sampleCount'),'41');
 await page.click('#work button:last-child');
 assert.match(await page.textContent('#equation'),/multiple-paths/);
 assert.match(await page.textContent('#finding'),/Recurring charges/);
 await page.click('#change');
 assert.match(await page.textContent('#finding'),/more detail/);
 assert.match(await page.textContent('#proof'),/Visit 8/);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 console.log('Verified three learner paths and interactive case study');
 await page.goto(host+(process.env.SITE?'/classroom':'/classroom.html'));
 await page.click('[data-n="0"]');
 await page.check('#truth');
 assert.match(await page.textContent('#values'),/Gym A \$20/);
 await page.focus('#visits');await page.keyboard.press('ArrowRight');
 assert.match(await page.textContent('#values'),/Leo \$15/);
 await page.click('[data-case="2"]');
 assert.match(await page.textContent('#label'),/more detail/);
 await page.click('[data-probe="2"]');
 assert.match(await page.textContent('#reply'),/80/);
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 const [seat]=await Promise.all([page.context().waitForEvent('page'),page.click('#open')]);
 seat.on('pageerror',e=>errors.push(e.message));
 await seat.fill('[name=total]','53');await seat.check('[value="1"]');await seat.click('form button');
 await page.waitForFunction(()=>document.querySelector('#board').textContent.includes('1 / 1'));
 await seat.close();
 await page.selectOption('#seat','1');
 await page.fill('[name=total]','54');await page.check('[name=model][value="0"]');await page.click('form button');
 assert.match(await page.textContent('#board'),/1 \/ 2/);
 assert.match(await page.textContent('#decision'),/Collect missing/);
 await page.focus('#wins');await page.keyboard.press('End');
 assert.match(await page.textContent('#decision'),/larger pilot/);
 await page.emulateMedia({media:'print'});
 assert.ok(await page.isVisible('#slip')&&!await page.isVisible('#board'));
 console.log('Classroom graph, teacher override, cross-tab responses, pilot gates and print verified');
 assert.deepEqual(errors,[]);
} finally {await browser.close()}
