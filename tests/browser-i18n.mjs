import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import {aiProgram,source,envelope} from './fixtures/ai-program.mjs';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{})});
const url=process.env.PAGES_URL||'http://127.0.0.1:8080',errors=[];
const page=await browser.newPage({viewport:{width:1440,height:1100}});
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
await page.route('**/api/status',route=>route.fulfill({json:{ai:false}}));
try{
 await page.goto(url);await page.locator('#language').selectOption('hu');
 assert.equal(await page.locator('html').getAttribute('lang'),'hu');assert.match(await page.title(),/Stuvety/);
 assert.equal(await page.locator('#education-system').inputValue(),'hu');
 for(const value of ['hu-primary-1','hu-primary-8','hu-gimnazium4-9','hu-gimnazium6-7','hu-gimnazium8-5','hu-technikum-13','hu-szakkepzo-11'])assert.equal(await page.locator(`#level option[value="${value}"]`).count(),1);
 assert.equal(await page.locator('#level option[value="havo-4"]').count(),0);
 await page.locator('#source').fill('Saját jegyzet: ezt a szöveget változatlanul szeretném megtartani. Minden adat az eszközömön marad.');
 await page.locator('.browse-subjects').click();await page.locator('#subject-search').fill('digitális');assert.match(await page.locator('#subject-results').innerText(),/Digitális kultúra/);await page.locator('[data-pick-subject="digital-culture"]').click();
 assert.equal(await page.locator('#subject').inputValue(),'Digitális kultúra');assert.match(await page.locator('#source').inputValue(),/Saját jegyzet/);
 await page.locator('#language').selectOption('nl');assert.equal(await page.locator('#education-system').inputValue(),'nl');assert.match(await page.locator('#source').inputValue(),/Saját jegyzet/);
 await page.locator('.browse-subjects').click();assert.equal(await page.locator('[data-pick-subject="ckv"]').count(),1);assert.equal(await page.locator('[data-pick-subject="civics"]').count(),1);await page.locator('[data-pick-subject="ckv"]').click();assert.match(await page.locator('#subject').inputValue(),/CKV/);
 await page.locator('#language').selectOption('en');assert.equal(await page.locator('#level option[value="havo-5"]').count(),1);assert.equal(await page.locator('#level option[value="hu-technikum-11"]').count(),1);
 await page.locator('#education-system').selectOption('hu');assert.match(await page.locator('#level option:checked').innerText(),/Gimnázium/);assert.match(await page.locator('#source').inputValue(),/Saját jegyzet/);
 await page.locator('#language').selectOption('hu');
 assert.match(await page.locator('#motion-toggle').getAttribute('aria-label'),/Háttéranimáció/);await page.locator('#motion-toggle').click();await page.waitForFunction(()=>document.querySelector('.knowledge-field').dataset.active==='false');assert.equal(await page.locator('html').getAttribute('data-motion'),'reduced');
 await page.locator('#motion-toggle').click();await page.waitForFunction(()=>document.querySelector('.knowledge-field').dataset.active==='true');
 await page.emulateMedia({reducedMotion:'reduce'});await page.waitForFunction(()=>document.querySelector('.knowledge-field').dataset.active==='false');assert.equal(await page.locator('.orbital-rings').evaluate(el=>getComputedStyle(el).animationName),'none');
 await page.emulateMedia({reducedMotion:'no-preference'});
 for(const width of [320,375,768,1024,1440]){await page.setViewportSize({width,height:1100});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Hungarian home overflow '+width);}
 await page.locator('[data-starter-source="python"]').click();const originalSource=await page.locator('#source').inputValue();assert.match(originalSource,/változó/);assert.equal(await page.locator('#subject').inputValue(),'Python');
 await page.locator('#generate').click();await page.locator('.program-welcome').waitFor();assert.match(await page.locator('.program-welcome').innerText(),/forrás/);
 await page.locator('[data-tab="notes"]').click();await page.locator('#study-notes').fill('Saját megoldásom: a ciklus ismétli a lépéseket.');
 const previous=await page.evaluate(()=>JSON.parse(localStorage.getItem('stuvety.sets'))[0]);
 await page.locator('#language').selectOption('en');assert.equal(await page.locator('#study-notes').inputValue(),'Saját megoldásom: a ciklus ismétli a lépéseket.');
 const after=await page.evaluate(()=>JSON.parse(localStorage.getItem('stuvety.sets'))[0]);assert.equal(after.source,originalSource);assert.deepEqual(after.learning.lessons[0].check.options,previous.learning.lessons[0].check.options);assert.deepEqual(after.learningProgress,previous.learningProgress);
 await page.locator('#language').selectOption('hu');await page.reload();assert.equal(await page.locator('#language').inputValue(),'hu');
 await page.locator('.row-open').click();await page.locator('[data-tab="notes"]').click();assert.match(await page.locator('#study-notes').inputValue(),/Saját megoldásom/);
 await page.locator('.top-actions [data-action="settings"]').click();const download=page.waitForEvent('download');await page.locator('[data-action="backup"]').click();await mkdir('dist',{recursive:true});await(await download).saveAs('dist/languages-backup.json');await page.locator('.modal-top [data-action="close"]').click();
 await page.locator('#language').selectOption('en');await page.locator('.top-actions [data-action="settings"]').click();page.once('dialog',dialog=>dialog.accept());await page.locator('#restore').setInputFiles('dist/languages-backup.json');await page.locator('.row-open').waitFor();assert.equal(await page.locator('#language').inputValue(),'hu');
 await page.locator('.workspace-customize').click();await page.locator('#pref-theme').selectOption('dark');await page.locator('.modal-top [data-action="close"]').click();
 await page.goto(url);await mkdir('dist/screenshots',{recursive:true});await page.screenshot({path:'dist/screenshots/hungarian-dark.png',fullPage:true});
 await page.setViewportSize({width:375,height:1000});await page.screenshot({path:'dist/screenshots/hungarian-mobile.png',fullPage:true,animations:'disabled'});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Hungarian dark mobile overflow');
 if(!process.env.PAGES_URL){
  const ai=await browser.newPage(),requests=[];let incomplete=true;ai.on('pageerror',e=>errors.push(e.message));
  await ai.route('**/api/status',route=>route.fulfill({json:{ai:true}}));
  await ai.route('**/api/generate',async route=>{const body=Object.fromEntries(new URLSearchParams(route.request().postData()));requests.push(body);const data=body.mode==='tutor'?{answer:'A klorofill elnyeli a napfényt.',steps:[],example:'',checkQuestion:'Mi a klorofill szerepe?',followUps:['Milyen anyagok szükségesek?'],sourceQuotes:['Chlorofyl is de groene kleurstof in planten en absorbeert zonlicht.'],limitation:''}:aiProgram;await route.fulfill({json:incomplete?{status:'incomplete',output:[]}:envelope(data)});});
  await ai.goto(url);await ai.locator('#engine-label').filter({hasText:'AI ingesteld'}).waitFor();await ai.locator('#language').selectOption('hu');await ai.locator('#source').fill(source);await ai.locator('#subject').fill('Informatika');await ai.locator('#level').selectOption('hu-technikum-11');await ai.locator('#generate').click();await ai.locator('#create-error:not(.hidden)').waitFor();assert.match(await ai.locator('#create-error').innerText(),/hiányos/);
  incomplete=false;await ai.locator('#generate').click();await ai.locator('.program-welcome').waitFor();const creation=JSON.parse(requests.at(-1).request);assert.equal(requests.at(-1).lang,'hu');assert.equal(creation.responseLanguage,'hu');assert.equal(creation.educationSystem,'hu');assert.equal(creation.levelId,'hu-technikum-11');assert.equal(creation.subject,'Informatika');
  await ai.locator('#language').selectOption('en');await ai.locator('[data-tab="tutor"]').click();await ai.locator('#tutor-question').fill('Explain chlorophyll.');await ai.locator('#chat-form button').click();await ai.locator('.tutor-answer').waitFor();const tutor=JSON.parse(requests.at(-1).request);assert.equal(requests.at(-1).lang,'en');assert.equal(tutor.preferences.educationSystem,'hu');assert.equal(tutor.preferences.levelId,'hu-technikum-11');assert.equal(tutor.preferences.responseLanguage,'en');await ai.close();
 }
 assert.deepEqual(errors,[]);console.log('Passed three-language modes: real school catalogs, translated subjects, source/notes/checkpoint preservation, language backup and persistence, computer science, Hungarian AI request/errors, retained school context, five widths, dark theme and reduced motion.');
}finally{await browser.close();}
