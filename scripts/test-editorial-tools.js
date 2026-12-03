'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.CHECK_BASE_URL||'http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>new URL(r.request().url()).hostname===new URL(base).hostname?r.continue():r.abort());
 try{
   await page.goto(base+'/ai-tool-scorecard.html');
   await page.locator('#loadExample').click();
   assert.match(await page.locator('#scoreResults').innerText(),/81\.25/);
   assert.match(await page.locator('#scoreResults').innerText(),/88\.75/);
   assert.match(await page.locator('#scoreResults').innerText(),/only eligible candidate/);
   await page.locator('#gateB').selectOption('pass');
   assert.match(await page.locator('#scoreResults').innerText(),/Highest eligible score: Fictional candidate B/);
   const downloadPromise=page.waitForEvent('download');
   await page.locator('#exportScore').click();
   assert.equal((await downloadPromise).suggestedFilename(),'ai-tool-scorecard.csv');
   await page.locator('button[type="reset"]').click();
   await page.waitForFunction(()=>document.querySelector('#exportScore').disabled);
   await page.goto(base+'/ai-assistant-test-kit.html');
   assert.equal(await page.locator('[data-copy]').count(),3);
   await page.locator('details.test-answer summary').first().click();
   assert.equal(await page.locator('details.test-answer').first().getAttribute('open'),'');
   assert.match(await page.locator('details.test-answer').first().innerText(),/Mira/);
   assert.equal(await page.locator('main h1').count(),1);
   await page.goto(base+'/ai-cost-calculator.html');
   await page.waitForFunction(()=>document.querySelector('#results').innerText.includes('210.00'));
   await page.goto(base+'/');
   await page.waitForFunction(()=>document.querySelector('#resultInfo').innerText.includes('editorial profiles'));
   await page.locator('#searchInput').fill('Shortwave');
   await page.waitForFunction(()=>document.querySelector('#popularToolsGrid').innerText.includes('Shortwave'));
   assert.equal(errors.length,0,errors.join('; '));
   console.log('Editorial tool smoke test passed: scorecard, security gate, CSV, reset, prompts, calculator and full-catalog search.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
