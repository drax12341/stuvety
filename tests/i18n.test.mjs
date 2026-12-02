import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import vm from 'node:vm';
import {translate,localeFor,languageName} from '../src/main/resources/web/i18n.js';
import {HU} from '../src/main/resources/web/hu.js';
import {curriculumLevels,subjectGroups,localiseSubject} from '../src/main/resources/web/school-catalog.js';
import {learningRequest,normalisePreferences,requestForSet} from '../src/main/resources/web/preferences.js';
import {localProgram,parseAIResponse} from '../src/main/resources/web/program.js';
import {offlineSet} from '../src/main/resources/web/core.js';
import {COMPUTING_STARTERS} from '../src/main/resources/web/learning-sources.js';
test('Hungarian has a translation for every literal UI phrase',async()=>{
 const literal=String.raw`(?:'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")`;
 const regex=new RegExp(String.raw`\bt\(\s*(${literal})\s*,\s*(${literal})\s*\)`,'g');
 const missing=new Set();
 for(const name of (await readdir(new URL('../src/main/resources/web/',import.meta.url))).filter(x=>x.endsWith('.js')&&x!=='hu.js')){
  const code=await readFile(new URL('../src/main/resources/web/'+name,import.meta.url),'utf8');
  for(const match of code.matchAll(regex)){const en=vm.runInNewContext(match[2]);if(!Object.hasOwn(HU,en))missing.add(en);}
  if(['customize-ui.js','tutor-ui.js'].includes(name))for(const match of code.matchAll(new RegExp(String.raw`\[\s*${literal}\s*,\s*${literal}\s*,\s*(${literal})\s*\]`,'g'))){const en=vm.runInNewContext(match[1]);if(!Object.hasOwn(HU,en))missing.add(en);}
  if(name==='app.js')for(const [,en] of Object.values(vm.runInNewContext('('+code.match(/const translations=([^;]+);/)[1]+')')))if(!Object.hasOwn(HU,en))missing.add(en);
 }
 assert.deepEqual([...missing],[]);
 assert.equal(translate('hu','Mijn bibliotheek','My library'),'Saját könyvtáram');assert.equal(localeFor('hu'),'hu-HU');assert.equal(languageName.hu,'Magyar');
});
test('Dutch subjects include arts, civics, maths variants and computing',()=>{
 const subjects=subjectGroups('nl','nl').flatMap(g=>g.items);
 for(const id of ['ckv','civics','social-science','cs','math-a','math-b','math-c','math-d','pie','bwi'])assert.ok(subjects.some(s=>s.id===id),id);
 assert.equal(localiseSubject('Informatica','en'),'Computer science');assert.equal(localiseSubject('Computer science','hu'),'Informatika');
});
test('Hungarian routes use Hungarian grades rather than Dutch equivalences',()=>{
 const levels=curriculumLevels('hu','hu').flatMap(g=>g.options);
 for(const id of ['hu-primary-1','hu-primary-8','hu-gimnazium4-9','hu-gimnazium4-12','hu-gimnazium6-7','hu-gimnazium8-5','hu-technikum-13','hu-szakkepzo-11'])assert.ok(levels.some(l=>l.value===id),id);
 assert.ok(!levels.some(l=>l.value==='havo-4'));
 const subjects=subjectGroups('hu','hu').flatMap(g=>g.items);
 for(const name of ['Magyar nyelv és irodalom','Digitális kultúra','Állampolgári ismeretek','Informatika'])assert.ok(subjects.some(s=>s.label===name),name);
});
test('Hungarian school settings reach generation unchanged and survive normalization',()=>{
 const p=normalisePreferences({educationSystem:'hu',level:'hu-technikum-11',subject:'Informatika'});
 assert.equal(p.level,'hu-technikum-11');assert.equal(p.educationSystem,'hu');
 assert.equal(normalisePreferences({educationSystem:'hu',level:'havo-4'}).level,'hu-gimnazium4-9');
 const request=learningRequest(p,'hu');assert.equal(request.responseLanguage,'hu');assert.equal(request.educationSystem,'hu');assert.match(request.level,/11\. évfolyam/);assert.equal(request.subject,'Informatika');
});
test('switching response language retains the study set school system and checkpoint answers',()=>{
 const configuration=learningRequest({educationSystem:'hu',level:'hu-technikum-11',subject:'Informatika'},'hu');
 const request=requestForSet({configuration,level:configuration.level,subject:'Informatika'},normalisePreferences({educationSystem:'nl'}),'en');
 assert.equal(request.responseLanguage,'en');assert.equal(request.educationSystem,'hu');assert.equal(request.levelId,'hu-technikum-11');assert.equal(request.subject,'Computer science');
 const source=COMPUTING_STARTERS[0].sources.hu,set={...offlineSet(source,'hu'),source};
 const previous=localProgram(set,'hu'),translated=localProgram(set,'en',previous);
 assert.equal(translated.lessons[0].title,'Explore your source 1');
 assert.deepEqual(translated.lessons[0].check.options,previous.lessons[0].check.options);
 assert.equal(translated.lessons[0].check.answer,previous.lessons[0].check.answer);
 assert.equal(translated.lessons[0].sourceQuote,previous.lessons[0].sourceQuote);
 assert.throws(()=>parseAIResponse({status:'incomplete'},'hu'),/hiányos/);
});
test('all computing starters produce valid source routes in each language',()=>{
 for(const starter of COMPUTING_STARTERS)for(const lang of ['nl','en','hu']){
  const source=starter.sources[lang],set=offlineSet(source,lang),program=localProgram({...set,source},lang);
  assert.ok(program.lessons.length>=2,starter.id+' '+lang);
  assert.ok(program.lessons.every(l=>source.includes(l.sourceQuote)));
 }
});
