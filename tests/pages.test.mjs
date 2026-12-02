import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile,readdir,stat} from 'node:fs/promises';

test('Pages build is self-contained, uses project-relative assets and contains no server data',async()=>{
 execFileSync(process.execPath,['scripts/build-pages.mjs']);
 const root=new URL('../docs/',import.meta.url);
 const html=await readFile(new URL('index.html',root),'utf8');
 assert.doesNotMatch(html,/(?:src|href)="\/(?!\/)/);
 assert.match(await readFile(new URL('hosting.js',root),'utf8'),/STATIC_HOSTING=true/);
 assert.match(await readFile(new URL('../src/main/resources/web/hosting.js',import.meta.url),'utf8'),/STATIC_HOSTING=false/);
 await stat(new URL('.nojekyll',root));
 for(const [,asset] of html.matchAll(/(?:src|href)="\.\/([^"#]+\.(?:js|css|svg))"/g))assert.ok((await stat(new URL(asset,root))).size,asset);
 for(const file of await readdir(root)){assert.ok(file==='.nojekyll'||/^[-a-z0-9]+\.(js|css|html|svg)$/.test(file),'Unexpected file in public Pages output: '+file);if(!file.endsWith('.js'))continue;const code=await readFile(new URL(file,root),'utf8');for(const [,module] of code.matchAll(/from ['"]\.\/([^'"]+)['"]/g))await stat(new URL(module,root));}
});
