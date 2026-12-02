import assert from 'node:assert/strict';
import http from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';

execFileSync(process.execPath,['scripts/build-pages.mjs']);
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const remote=process.env.PAGES_URL;
const server=remote?null:http.createServer(async(req,res)=>{
 const pathname=new URL(req.url,'http://127.0.0.1').pathname;
 const name=pathname==='/stuvety/'?'index.html':pathname.startsWith('/stuvety/')?pathname.slice('/stuvety/'.length):'';
 if(!/^[-a-z0-9]+\.(js|css|html|svg)$/.test(name)){res.writeHead(404);res.end();return;}
 try{const content=await readFile(new URL('../docs/'+name,import.meta.url));res.setHeader('Content-Type',name.endsWith('.js')?'text/javascript':name.endsWith('.css')?'text/css':name.endsWith('.svg')?'image/svg+xml':'text/html');res.end(content);}catch{res.writeHead(404);res.end();}
});
if(server)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url=remote||`http://127.0.0.1:${server.address().port}/stuvety/`;
const browser=await chromium.launch({headless:true,...(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{})});
const page=await browser.newPage({viewport:{width:1440,height:1100}}),errors=[],apiRequests=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('request',req=>{if(new URL(req.url()).pathname.includes('/api/'))apiRequests.push(req.url());});
try{
 await page.goto(url);await page.locator('#create-form').waitFor();
 await page.locator('#create-form [data-action="example"]').click();await page.locator('#generate').click();await page.locator('.program-welcome').waitFor();
 await page.locator('[data-tab="cards"]').click();await page.locator('.flashcard').click();await page.locator('[data-action="known"]').click();
 await page.locator('[data-tab="tutor"]').click();await page.locator('#tutor-question').fill('chlorofyl');await page.locator('#chat-form button').click();await page.locator('.local-answer').waitFor();await page.locator('.tutor-evidence summary').click();assert.match(await page.locator('.tutor-evidence blockquote').innerText(),/Chlorofyl/);
 await page.locator('.top-actions [data-action="settings"]').click();assert.match(await page.locator('#modal-body').innerText(),/GitHub Pages/);await page.locator('.modal-top [data-action="close"]').click();
 await page.locator('.workspace-customize').click();await page.locator('#pref-theme').selectOption('dark');await page.locator('.modal-top [data-action="close"]').click();await page.reload();assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');await page.locator('.row-open').click();await page.locator('.program-welcome').waitFor();
 for(const width of [320,375,768,1024,1440]){await page.setViewportSize({width,height:1100});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Pages overflow '+width);}
 await mkdir('dist/screenshots',{recursive:true});await page.locator('h1').scrollIntoViewIfNeeded();await page.screenshot({path:'dist/screenshots/github-pages.png',fullPage:true});
 assert.deepEqual(errors,[]);assert.deepEqual(apiRequests,[]);console.log('Passed GitHub Pages: relative project URL, static creation, flashcards, source search, honest hosting status, preference/data persistence, five widths, zero backend requests or browser errors.');
}finally{await browser.close();if(server)await new Promise(resolve=>server.close(resolve));}
