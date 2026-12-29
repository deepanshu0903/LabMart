/**
 * Optional full browser regression. Install the Playwright test runner browser:
 * npm install --no-save --package-lock=false playwright
 * npx playwright install chromium
 * npm run test:mobile
 * Builds must already be generated. Uses a temporary independent SQLite database.
 */
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {performance} from 'node:perf_hooks';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
let chromium;
try{({chromium}=require('playwright'));}catch{console.error('Install the optional browser test dependency: npm install --no-save --package-lock=false playwright && npx playwright install chromium');process.exit(1);}

const directory=mkdtempSync(path.join(tmpdir(),'labmart-ui-'));
const port=34000+Math.floor(Math.random()*9000),base='http://127.0.0.1:'+port;
let server,browser;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const screenshots=process.env.LABMART_QA_SCREENSHOTS;
async function layout(page,name){
 const actual=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth}));
 assert.ok(actual.scrollWidth<=actual.width+1&&actual.bodyWidth<=actual.width+1,name+' page overflow '+JSON.stringify(actual));
 const small=await page.locator('.lm-bottom-nav .lm-tab').evaluateAll(els=>els.filter(el=>el.getBoundingClientRect().height>0).map(el=>({w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height})));
 assert.ok(small.every(({w,h})=>w>=44&&h>=44),name+' tap targets');
 const overflow=await page.locator('.lm-original-home,.lm-original-hero,.lm-original-category,.lm-original-package-card,.lm-page,.lm-card,.lm-result,.lm-center-hero,.lm-hero-v33,.lm-search-panel,.lm-bottom-nav').evaluateAll(els=>els.filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&(r.left<-1||r.right>innerWidth+1)}).map(el=>el.className));
 assert.deepEqual(overflow,[],name+' visible content overflow');
 if(screenshots)await page.screenshot({path:path.join(screenshots,name+'.png'),fullPage:true});
}
try{
 browser=await chromium.launch({headless:true,...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{})});
 server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',String(port)],{env:{...process.env,LABMART_SQLITE_PATH:path.join(directory,'test.sqlite'),CLOUDFLARE_ACCOUNT_ID:'',CLOUDFLARE_D1_DATABASE_ID:'',CLOUDFLARE_API_TOKEN:'',NEXT_TELEMETRY_DISABLED:'1'},stdio:'ignore'});
 for(let i=0;i<60;i++){try{if((await fetch(base+'/api/status')).ok)break}catch{} await wait(200);}
 for(const [width,height] of [[320,720],[375,812],[390,844],[430,932],[768,1024],[1440,900]]){
  const context=await browser.newContext({viewport:{width,height},isMobile:width<768,hasTouch:width<768,deviceScaleFactor:1,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  // No location permissions or external map tile requests required.
  let start=performance.now();await page.goto(base);await page.getByRole('heading',{name:/Find diagnostic tests/}).waitFor();
  console.log(width,'homepage heading available',Math.round(performance.now()-start),'ms');
  await layout(page,width+'-home');
  assert.equal(await page.locator('.lm-original-category').count(),16);
  assert.equal(await page.locator('.lm-original-center-card').count(),9);
  assert.equal(await page.locator('.lm-appbar .lm-logo').innerText(),'LabMart');
  const brandColors=await page.locator('.lm-appbar .lm-logo span').evaluateAll(els=>els.map(el=>getComputedStyle(el).color));
  assert.deepEqual(brandColors,['rgb(37, 99, 235)','rgb(217, 160, 0)']);
  // Original package filters and inclusion preview, with v3.3's searchable package list.
  await page.getByRole('button',{name:'Diabetes',exact:true}).click();
  await page.getByRole('heading',{name:'Diabetes Health Checkup',exact:true}).waitFor();
  await page.getByRole('button',{name:'View all tests in Diabetes Health Checkup'}).click();
  await page.getByRole('dialog',{name:'Diabetes Health Checkup',exact:true}).waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('dialog').waitFor({state:'hidden'});
  await page.getByRole('textbox',{name:'Search packages'}).fill('Thyroid');
  await page.getByRole('heading',{name:'Basic Thyroid Profile',exact:true}).waitFor();
  await page.getByRole('link',{name:'Blood Tests',exact:true}).click();
  await page.getByRole('heading',{name:'Blood Tests',exact:true}).waitFor();
  await page.getByRole('textbox',{name:'Search category'}).fill('CBC');
  await page.getByRole('heading',{name:'Complete Blood Count (CBC)',exact:true}).waitFor();
  await layout(page,width+'-category');
  await page.goto(base);
  await page.getByRole('heading',{name:/Find diagnostic tests/}).waitFor();
  await page.getByRole('button',{name:/Search tests/}).click();
  await page.getByRole('textbox',{name:'Search diagnostic tests'}).fill('CBC');
  await page.getByRole('link',{name:'Complete Blood Count (CBC)'}).first().click();
  await page.getByRole('heading',{name:'Complete Blood Count (CBC)',exact:true}).waitFor();
  await page.getByPlaceholder('e.g. Medchal or 501401').fill('501401');
  await page.getByRole('button',{name:'Find nearby centers'}).click();
  await page.getByText('₹250',{exact:true}).first().waitFor();
  await layout(page,width+'-test');
  await page.getByRole('link',{name:'View Center Details'}).first().click();
  await page.getByText('Your selected test',{exact:true}).waitFor();
  assert.ok(page.url().includes('branch=')&&page.url().includes('test='));
  await page.getByText('₹250',{exact:true}).first().waitFor();
  await page.getByRole('link',{name:/95812 09777/}).first().waitFor();
  await layout(page,width+'-center');
  await page.getByRole('button',{name:'Book Now',exact:true}).first().click();
  await page.getByRole('heading',{name:'Book your tests'}).waitFor();
  await page.getByRole('heading',{name:'Sign in to continue'}).waitFor();
  await layout(page,width+'-booking');
  await page.goto(base+'/search?q=CBC');await page.getByRole('heading',{name:'Explore diagnostics'}).waitFor();await page.getByRole('link',{name:'Compare nearby labs'}).first().waitFor();await layout(page,width+'-search');
  await page.goto(base+'/compare');await page.getByRole('heading',{name:'Compare tests',exact:true}).waitFor();await page.getByRole('textbox',{name:/Add tests to compare/}).fill('CBC');await page.getByRole('button',{name:/Complete Blood Count/}).click();await page.getByRole('heading',{name:'Matching branches'}).waitFor();await layout(page,width+'-compare');
  const expand=page.getByRole('button',{name:/Show other nearby branches/});
  if(await expand.isVisible())await expand.click();
  const picks=page.getByRole('button',{name:'Add to comparison',exact:true});
  await picks.first().waitFor();assert.ok(await picks.count()>=2,'need two diagnostic branches for the comparison test');
  await picks.first().click();await picks.first().click();
  await page.locator('.lm-compare-dock').getByRole('button',{name:'Compare',exact:true}).click();
  await page.getByRole('dialog',{name:'Side-by-side comparison'}).waitFor();
  if(width<768)assert.ok(await page.locator('.lm-mobile-matrix').isVisible());
  await layout(page,width+'-comparison');
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await page.goto(base+'/scan');await page.getByRole('heading',{name:'Scan your test list'}).waitFor();await layout(page,width+'-scan');
  await page.goto(base+'/bookings');await page.getByRole('heading',{name:'Sign in to view appointments'}).waitFor();await layout(page,width+'-appointments');
  await page.goto(base+'/profile');await page.getByRole('heading',{name:'Welcome to LabMart'}).waitFor();await layout(page,width+'-profile');
  await page.goto(base+'/login?next=/book');await page.getByRole('heading',{name:'Welcome Back'}).waitFor();await layout(page,width+'-login');
  await page.getByRole('link',{name:'Sign Up'}).click();await page.getByRole('heading',{name:'Create Account'}).waitFor();await layout(page,width+'-register');assert.ok(page.url().includes('next=%2Fbook'));
  assert.deepEqual(errors,[],width+' unexpected page errors');
  await context.close();console.log(width,'mobile/desktop flow passed');
 }
 console.log('Browser checks passed at six viewport sizes.');
}finally{await browser?.close();server?.kill();await wait(300);rmSync(directory,{recursive:true,force:true});}
