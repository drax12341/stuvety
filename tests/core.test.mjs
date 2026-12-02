import {test} from 'node:test';
import assert from 'node:assert/strict';
import {offlineSet, validSet, scheduleReview} from '../src/main/resources/web/core.js';
test('empty source cannot invent study material',()=>assert.throws(()=>offlineSet('  ','nl')));
test('source yields answerable questions and faithful summaries',()=>{
 const text='Fotosynthese zet lichtenergie om in chemische energie. Chlorofyl is de groene kleurstof in planten. Planten gebruiken water en koolstofdioxide om glucose te maken. Zuurstof komt hierbij vrij.';
 const set=offlineSet(text,'nl'); assert.ok(validSet(set)); assert.ok(set.quiz.length>=3);
 for(const q of set.quiz) {assert.ok(text.includes(q.options[q.answer])); assert.equal(new Set(q.options).size,4);}
 assert.ok(set.summary.every(s=>text.includes(s)));
});
test('invalid AI output is rejected',()=>{assert.equal(validSet({title:'x',summary:[],cards:[],quiz:[],scenes:[]}),false);assert.equal(validSet(null),false);});
test('recall grows review interval; failure resets it',()=>{assert.equal(scheduleReview(0,true).days,1);assert.equal(scheduleReview(2,true).days,6);assert.equal(scheduleReview(8,false).days,0);});
