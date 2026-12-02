import {test} from 'node:test';
import assert from 'node:assert/strict';
import {schoolLevels,normalisePreferences,learningRequest,DEFAULTS} from '../src/main/resources/web/preferences.js';
import {sourceMatches,validTutorResponse} from '../src/main/resources/web/tutor.js';
test('all school years are selectable, including previously missing years',()=>{
 const ids=new Set(schoolLevels('nl').flatMap(g=>g.options.map(x=>x.value)));
 for(const [track,count] of [['havo',5],['vwo',6],['gymnasium',6],['vmbo-bb',4],['vmbo-kb',4],['vmbo-gl',4],['vmbo-tl',4]])for(let year=1;year<=count;year++)assert.ok(ids.has(`${track}-${year}`));
 assert.ok(ids.has('custom'));
});
test('preferences reject arbitrary theme values and bound numeric controls',()=>{
 const p=normalisePreferences({theme:'<style>',accent:'url(evil)',session:999,fontScale:-50,focus:0,instructions:'x'.repeat(1000),level:'havo-exam'});
 assert.equal(p.theme,DEFAULTS.theme);assert.equal(p.accent,'blue');assert.equal(p.session,120);assert.equal(p.fontScale,90);assert.equal(p.focus,5);assert.equal(p.instructions.length,600);assert.equal(p.level,'havo-5');assert.equal(normalisePreferences(null).session,30);
});
test('generation receives the chosen class, duration, goal and learning preferences',()=>{
 const request=learningRequest({level:'vwo-1',subject:'Informatica',session:55,difficulty:'challenge',explanation:'examples',coach:'socratic',goal:'Reason about algorithms',instructions:'Use small examples'} ,'en');
 assert.match(request.level,/VWO.*1/);assert.equal(request.sessionMinutes,55);assert.equal(request.difficulty,'challenge');assert.equal(request.instructions,'Use small examples');
 assert.equal(learningRequest({level:'custom',customLevel:'International year 9'}).level,'International year 9');
 assert.equal(learningRequest({session:17}).sessionMinutes,17);
 assert.equal(normalisePreferences({examDate:'2026-02-31'}).examDate,'');
});
test('source search returns exact relevant passages without inventing an answer',()=>{
 const source='Chlorofyl neemt zonlicht op. Planten maken glucose uit water en koolstofdioxide. Zuurstof komt hierbij vrij.';
 const found=sourceMatches(source,'water glucose');assert.equal(found[0],'Planten maken glucose uit water en koolstofdioxide.');assert.deepEqual(sourceMatches(source,'volcano'),[]);assert.deepEqual(sourceMatches(source,''),[]);
});
test('structured tutor answers verify quotations and keep old messages compatible',()=>{
 assert.ok(validTutorResponse({answer:'A clear explanation.'},'Some source text.'));
 const response={answer:'Explanation',steps:[{title:'First',text:'Think about this.'}],example:'Example',checkQuestion:'What happens?',followUps:['Why?'],sourceQuotes:['Some source text.'],limitation:''};
 assert.ok(validTutorResponse(response,'Some source text.'));assert.equal(validTutorResponse({...response,sourceQuotes:['Invented text.']},'Some source text.'),false);assert.equal(validTutorResponse({...response,steps:[null]},'Some source text.'),false);
});
