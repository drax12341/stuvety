import {test} from 'node:test';
import assert from 'node:assert/strict';
import {aiProgram} from './fixtures/ai-program.mjs';
import {offlineSet} from '../src/main/resources/web/core.js';
import {localProgram,validProgram,programStats,recordAnswer,recommendLesson,parseAIResponse,validateEvidence,cleanProgress,scheduleProgram} from '../src/main/resources/web/program.js';
const source='Fotosynthese zet lichtenergie om in chemische energie. Chlorofyl is de groene kleurstof in planten en absorbeert zonlicht. Planten gebruiken water en koolstofdioxide om glucose te maken. Zuurstof komt hierbij vrij als bijproduct.';
const set=()=>({...offlineSet(source),source});

test('local routes stay source-based and work for existing study sets',()=>{
 const program=localProgram(set(),'nl');
 assert.ok(validProgram(program));
 assert.equal(program.kind,'extractive');
 assert.equal(program.lessons.length,4);
 assert.ok(program.lessons.every(l=>source.includes(l.sourceQuote)));
 assert.equal(program.concepts.length,0);
});
test('invalid programs and broken concept references are rejected',()=>{
 const p=localProgram(set());p.lessons[0].conceptIds=['missing'];assert.equal(validProgram(p),false);
 const q=localProgram(set());q.lessons[0].check.answer=7;assert.equal(validProgram(q),false);
 const r=localProgram(set());r.lessons[1].id=r.lessons[0].id;assert.equal(validProgram(r),false);
 const cycle=structuredClone(aiProgram.learning);cycle.concepts[0].prerequisites=['c3'];assert.equal(validProgram(cycle),false);
});
test('AI source quotations must exist in the source',()=>{
 const p=localProgram(set());assert.ok(validateEvidence(p,source));p.lessons[0].sourceQuote='An invented fact.';assert.equal(validateEvidence(p,source),false);
});
test('progress records answers without fabricating mastery or duplicate completion',()=>{
 const p=localProgram(set()),id=p.lessons[0].id;
 let progress=recordAnswer({},id,'checkpoint',{correct:false});
 assert.equal(programStats(p,progress).completed,0);
 progress=recordAnswer(progress,id,'checkpoint',{correct:true});
 assert.equal(programStats(p,progress).completed,0);
 progress=recordAnswer(progress,id,'reflection',{correct:true,selfAssessed:true});
 assert.equal(programStats(p,progress).completed,1);
 progress=recordAnswer(progress,id,'reflection',{correct:true,selfAssessed:true});
 assert.equal(programStats(p,progress).completed,1);
 assert.equal(progress[id].checkpoint.attempts,2);
 assert.equal(recommendLesson(p,progress).id,p.lessons[1].id);
});
test('recommendation prioritises a failed checkpoint over unattempted lessons',()=>{
 const p=localProgram(set());const progress=recordAnswer({},p.lessons[2].id,'checkpoint',{correct:false});
 assert.equal(recommendLesson(p,progress).id,p.lessons[2].id);
});
test('provider failures and refusal never become study material',()=>{
 assert.throws(()=>parseAIResponse({status:'incomplete',output:[]}),/incomplete/i);
 assert.throws(()=>parseAIResponse({status:'completed',output:[{content:[{type:'refusal',refusal:'Cannot help'}]}]}),/refus/i);
 assert.throws(()=>parseAIResponse({status:'completed',output:[]}),/empty/i);
 assert.throws(()=>parseAIResponse({status:'completed',output:[{content:[{type:'output_text',text:'not JSON'}]}]}),/JSON/i);
 assert.deepEqual(parseAIResponse({status:'completed',output:[{content:[{type:'output_text',text:'{"answer":"ok"}'}]}]}),{answer:'ok'});
});
test('bad imported progress cannot claim completion or crash the route',()=>{
 const p=localProgram(set());assert.equal(programStats(p,null).completed,0);
 const progress=cleanProgress(p,{[p.lessons[0].id]:{checkpoint:{correct:'yes'},reflection:{correct:true,assessment:{missing:null}}},unknown:{checkpoint:{correct:true}}});
 assert.equal(programStats(p,progress).completed,0);assert.equal(progress[p.lessons[0].id].reflection.assessment,undefined);assert.equal(progress.unknown,undefined);
});
test('lesson planning respects day boundaries, updates existing tasks and preserves completion',()=>{
 const p=localProgram(set());let serial=0;
 let tasks=scheduleProgram(p,'set-1','Biologie','2026-03-28',2,[],()=>String(++serial));
 assert.deepEqual(tasks.map(t=>t.date),['2026-03-28','2026-03-28','2026-03-29','2026-03-29']);
 tasks[0].done=true;
 tasks=scheduleProgram(p,'set-1','Biologie','2026-03-30',1,tasks);
 assert.equal(tasks.length,4);assert.equal(tasks[0].done,true);assert.equal(tasks[0].id,'1');assert.equal(tasks[3].date,'2026-04-02');
 assert.throws(()=>scheduleProgram(p,'x','x','2026-02-31',1));
 assert.throws(()=>scheduleProgram(p,'x','x','2026-03-30',0));
});
test('short local sessions produce a shorter route',()=>assert.equal(localProgram({...set(),session:'8'}).lessons.length,2));
