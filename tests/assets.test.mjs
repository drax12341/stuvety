import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';

test('all local assets referenced by the entry page exist', async () => {
 const html=await readFile(new URL('../src/main/resources/web/index.html',import.meta.url),'utf8');
 for(const [,asset] of html.matchAll(/(?:src|href)="(?:\/|\.\/)([^"#]+\.(?:js|css|svg))"/g)) {
  assert.ok((await readFile(new URL('../src/main/resources/web/'+asset,import.meta.url))).length,asset);
 }
});

test('browser entry module parses as standard JavaScript', async () => {
 const script=await readFile(new URL('../src/main/resources/web/app.js',import.meta.url),'utf8');
 execFileSync(process.execPath,['--input-type=module','--check'],{input:script});
});
