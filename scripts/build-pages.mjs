import {mkdir,readdir,copyFile,writeFile,readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const source=new URL('../src/main/resources/web/',import.meta.url);
const destination=new URL('../docs/',import.meta.url);
await mkdir(destination,{recursive:true});
for(const file of await readdir(source,{withFileTypes:true})){
 if(!file.isFile()||!/^[-a-z0-9]+\.(html|css|js|svg)$/.test(file.name))continue;
 await copyFile(new URL(file.name,source),new URL(file.name,destination));
}
await writeFile(new URL('hosting.js',destination),'export const STATIC_HOSTING=true;\n');
await writeFile(new URL('.nojekyll',destination),'');
const html=await readFile(new URL('index.html',destination),'utf8');
if(/(?:src|href)="\/(?!\/)/.test(html))throw Error('Pages assets must use relative paths.');
console.log('GitHub Pages site built: '+fileURLToPath(destination));
