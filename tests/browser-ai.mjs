import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import {aiProgram,source,feedback,envelope} from './fixtures/ai-program.mjs';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{})});
const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[],requests=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('429'))errors.push(m.text());});
let responseMode='success',gradeMode='success';
await page.route('**/api/status',route=>route.fulfill({json:{ai:true}}));
await page.route('**/api/generate',async route=>{
 const body=new URLSearchParams(route.request().postData());requests.push(Object.fromEntries(body));
 if(body.get('mode')==='grade'){await route.fulfill({json:envelope(gradeMode==='success'?feedback:{...feedback,sourceQuote:'An invented feedback quotation.'})});return;}
 if(body.get('mode')==='tutor'){await route.fulfill({json:envelope({answer:'Chlorofyl absorbeert zonlicht. Dat ondersteunt de omzetting van lichtenergie.'})});return;}
 if(responseMode==='incomplete'){await route.fulfill({json:{status:'incomplete',output:[]}});return;}
 if(responseMode==='refusal'){await route.fulfill({json:{status:'completed',output:[{content:[{type:'refusal'}]}]}});return;}
 if(responseMode==='bad-evidence'){const invalid=structuredClone(aiProgram);invalid.learning.lessons[0].sourceQuote='An invented quotation.';await route.fulfill({json:envelope(invalid)});return;}
 if(responseMode==='rate-limit'){await route.fulfill({status:429,json:{error:'Too many requests. Please retry.'}});return;}
 await route.fulfill({json:envelope(aiProgram)});
});
try{
 await page.goto('http://127.0.0.1:8080');await page.locator('#engine-label').filter({hasText:'AI ingesteld'}).waitFor();
 await page.locator('#source').fill(source);await page.locator('#learning-goal').fill('Verbanden begrijpen voor mijn biologietoets');await page.locator('#session-number').fill('15');
 for(const [mode,pattern] of [['incomplete',/onvolledig/i],['refusal',/niet uitvoeren/i],['bad-evidence',/bronverwijzingen/i],['rate-limit',/Too many requests/i]]){
  responseMode=mode;await page.locator('#generate').click();await page.locator('#create-error:not(.hidden)').waitFor();assert.match(await page.locator('#create-error').innerText(),pattern);assert.equal(await page.locator('.library-row').count(),0);
 }
 responseMode='success';await page.locator('#generate').click();await page.locator('.program-welcome').waitFor();
 assert.equal(JSON.parse(requests.at(-1).request).sessionMinutes,15);
 await page.locator('[data-concept="c2"]').click();assert.match(await page.locator('.concept-detail h4').innerText(),/Fotosynthese/);
 await mkdir('dist/screenshots',{recursive:true});await page.keyboard.press('Control+Home');await page.waitForTimeout(600);await page.screenshot({path:'dist/screenshots/ai-program.png',fullPage:true});
 for(const width of [320,375,768,1024,1440]){await page.setViewportSize({width,height:1100});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'program overflow at '+width);}
 await page.locator('[data-lp-action="resume"]').click();
 await page.locator('.lesson-stages [data-stage="build"]').click();
 for(const title of ['Zuurstof afgeven','Glucose maken','Licht opnemen'])await page.locator('.sequence-option').filter({hasText:title}).click();
 await page.locator('[data-lp-action="sequence-check"]').click();assert.match(await page.locator('#sequence-feedback').innerText(),/Nog niet/);
 for(let i=0;i<3;i++)await page.locator('[data-lp-action="sequence-undo"]').click();
 for(const title of ['Licht opnemen','Glucose maken','Zuurstof afgeven'])await page.locator('.sequence-option').filter({hasText:title}).click();
 await page.locator('[data-lp-action="sequence-check"]').click();assert.match(await page.locator('#sequence-feedback').innerText(),/klopt/);
 await page.locator('.lesson-stages [data-stage="worked"]').click();
 for(let i=0;i<2;i++)await page.locator('[data-lp-action="reveal"]').click();await page.locator('.worked-answer').waitFor();
 await page.locator('.lesson-stages [data-stage="checkpoint"]').click();await page.locator('[data-lp-action="checkpoint"][data-answer="3"]').click();await page.locator('[data-lp-action="retry-checkpoint"]').click();await page.locator('[data-lp-action="checkpoint"][data-answer="0"]').click();
 await page.locator('.lesson-stages [data-stage="reflect"]').click();await page.locator('#reflection-answer').fill('Chlorofyl absorbeert zonlicht. Fotosynthese zet lichtenergie om in chemische energie.');gradeMode='invalid';await page.locator('#reflection-form button').click();await page.locator('.lesson-activity .error').waitFor();assert.equal(await page.locator('.ai-assessment').count(),0);gradeMode='success';await page.locator('#reflection-form button').click();await page.locator('.ai-assessment').waitFor();
 assert.match(await page.locator('.ai-assessment').innerText(),/voorlopige beoordeling/);assert.equal(requests.at(-1).mode,'grade');
 await page.screenshot({path:'dist/screenshots/ai-feedback.png',fullPage:true});
 for(const width of [320,375,768,1024,1440]){await page.setViewportSize({width,height:1100});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'lesson overflow at '+width);}
 await page.locator('[data-lp-action="overview"]').click();assert.match(await page.locator('.completion-ring').innerText(),/1\s*\/\s*3/);
 await page.locator('[data-lp-action="plan"]').click();await page.locator('#program-plan-form button').click();await page.locator('.task').first().waitFor();assert.equal(await page.locator('.task').count(),3);assert.equal(await page.locator('.task.done').count(),1);
 await page.locator('.task [data-open]').first().click();await page.locator('.lesson-title').waitFor();
 await page.reload();await page.locator('.library-row [data-open]').click();await page.locator('.program-welcome').waitFor();assert.match(await page.locator('.completion-ring').innerText(),/1\s*\/\s*3/);
 await page.locator('[data-tab="tutor"]').click();await page.locator('#chat-form textarea').fill('Wat doet chlorofyl?');await page.locator('#chat-form button').click();await page.locator('.chat-message:not(.user)').waitFor();assert.equal(requests.at(-1).mode,'tutor');
 await page.locator('#chat-form textarea').fill('Kun je het eenvoudiger uitleggen?');await page.locator('#chat-form button').click();await page.waitForFunction(()=>document.querySelectorAll('.chat-message:not(.user)').length===2);assert.equal(JSON.parse(requests.at(-1).request).context.length,2);
 await page.locator('[data-tab="program"]').click();await page.setViewportSize({width:375,height:1000});await page.waitForTimeout(300);await page.screenshot({path:'dist/screenshots/ai-program-mobile.png',fullPage:true});
 assert.deepEqual(errors,[]);console.log('Passed mocked AI: request settings, incomplete/refusal/rate-limit/evidence failures, concept navigation, ordered exercise, worked example, checkpoint retry, grounded feedback, persistence, tutor, five responsive widths.');
}finally{await browser.close();}
