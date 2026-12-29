import {chromium} from 'playwright-core';
import {mkdirSync} from 'node:fs';
mkdirSync('proof',{recursive:true});
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const pg=await browser.newPage({viewport:{width:1320,height:850}});
 pg.on('pageerror',e=>console.log(e.message));
 await pg.goto('http://127.0.0.1:4173/');
 await pg.evaluate(()=>document.fonts.ready);
 await pg.waitForSelector('#exhibit.rendered',{timeout:18000}).catch(()=>console.log('2D fallback'));
 await pg.waitForTimeout(2300);
 await pg.screenshot({path:'proof/desktop.jpg',quality:84});
 await pg.setViewportSize({width:390,height:1140});await pg.waitForTimeout(900);
 await pg.screenshot({path:'proof/mobile.jpg',quality:80});
}finally{await browser.close()}