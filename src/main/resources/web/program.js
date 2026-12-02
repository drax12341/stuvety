import {translate,translateMessage} from './i18n.js';
import {offlineSet} from './core.js';

const text = (value,max=20000) => typeof value==='string' && value.trim().length>0 && value.length<=max;
const list = (value,min,max,check) => Array.isArray(value) && value.length>=min && value.length<=max && value.every(x=>check(x));
const id = value => typeof value==='string' && /^[a-z][a-z0-9-]{0,40}$/.test(value);
const checkQuestion = q => q && text(q.question) && list(q.options,4,4,x=>text(x,2000)) && new Set(q.options).size===4 && Number.isInteger(q.answer) && q.answer>=0 && q.answer<4 && text(q.explanation) && text(q.hint);

export function validProgram(p) {
 if(!p || !['ai','extractive'].includes(p.kind) || !text(p.overview) || !list(p.objectives,1,12,text) || !list(p.gaps,0,10,text))return false;
 if(!list(p.concepts,p.kind==='ai'?1:0,16,c=>c && id(c.id) && text(c.title,200) && text(c.definition) && text(c.evidence) && list(c.prerequisites,0,8,id)))return false;
 const ids=new Set(p.concepts.map(c=>c.id));
 if(ids.size!==p.concepts.length || p.concepts.some(c=>c.prerequisites.some(key=>!ids.has(key)||key===c.id)))return false;
 const visited=new Set(),active=new Set();
 function visit(key){if(active.has(key))return false;if(visited.has(key))return true;active.add(key);for(const before of p.concepts.find(c=>c.id===key).prerequisites)if(!visit(before))return false;active.delete(key);visited.add(key);return true;}
 if(![...ids].every(visit))return false;
 if(!list(p.lessons,1,12,l=>l && id(l.id) && text(l.title,200) && text(l.objective) && list(l.conceptIds,0,8,key=>ids.has(key)) && Number.isInteger(l.minutes) && l.minutes>=1 && l.minutes<=60 && text(l.explanation) && typeof l.analogy==='string' && l.analogy.length<=4000 && list(l.steps,1,8,s=>s && text(s.title,200) && text(s.text)) && l.workedExample && text(l.workedExample.question) && list(l.workedExample.steps,1,8,text) && text(l.workedExample.answer) && checkQuestion(l.check) && l.challenge && text(l.challenge.question) && text(l.challenge.modelAnswer) && list(l.challenge.rubric,1,6,text) && text(l.sourceQuote)))return false;
 return new Set(p.lessons.map(l=>l.id)).size===p.lessons.length;
}

const normalise=value=>String(value).normalize('NFKC').replace(/\s+/g,' ').trim().toLocaleLowerCase();
export function validateEvidence(program,source) {
 const original=normalise(source);
 return !!original && [...program.concepts.map(c=>c.evidence),...program.lessons.map(l=>l.sourceQuote)].every(quote=>normalise(quote).length>=8 && original.includes(normalise(quote)));
}

export function localProgram(set,lang='nl',previous=null) {
 const t=(nl,en)=>translate(lang,nl,en);
 let material=set;
 if(!previous&&typeof set.source==='string'&&set.source.trim()){
  try{material=offlineSet(set.source,lang);}catch{material=set;}
 }
 const count=Math.max(1,Math.min(8,Math.floor((Number(set.session)||32)/4)));
 const lessons=material.summary.slice(0,count).map((sentence,i)=>{
  const q=previous?.lessons?.find(l=>l.id==='lesson-'+(i+1))?.check||material.quiz[i%material.quiz.length],c=material.cards[i%material.cards.length];
  return {
   id:'lesson-'+(i+1),title:t('Bron verkennen','Explore your source')+' '+(i+1),
   objective:t('Lees, haal terug en controleer dit kernpunt in je bron.','Read, recall and verify this key point in your source.'),
   conceptIds:[],minutes:4,explanation:sentence,analogy:'',
   steps:[{title:t('Lees de bronzin','Read the source sentence'),text:sentence}],
   workedExample:{question:c.front,steps:[sentence],answer:c.back},
   check:{...q,hint:t('Zoek het ontbrekende woord in de oorspronkelijke zin.','Find the missing word in the original sentence.')},
   challenge:{question:t('Leg dit kernpunt in je eigen woorden uit. Wat vertelt je bron precies?','Explain this key point in your own words. What exactly does your source say?'),modelAnswer:sentence,rubric:[t('Dezelfde betekenis als de bronzin.','The same meaning as the source sentence.'),t('Geen feiten toevoegen die je bron niet ondersteunt.','No additional facts unsupported by your source.')]},
   sourceQuote:sentence,
  };
 });
 return {kind:'extractive',overview:t('Een actieve oefenroute met originele zinnen uit jouw bron. Er is geen AI-analyse uitgevoerd.','An active practice route using original sentences from your source. No AI analysis was performed.'),objectives:[t('Kernpunten terughalen zonder je aantekeningen.','Recall key points without your notes.'),t('Je antwoorden vergelijken met de bron.','Compare your answers against the source.')],gaps:[t('Verbanden, juistheid en volledigheid zijn niet door AI beoordeeld.','Relationships, accuracy and completeness have not been assessed by AI.')],concepts:[],lessons};
}

export function recordAnswer(progress,lessonId,stage,result,now=Date.now()) {
 if(!id(lessonId)||!['checkpoint','reflection','sequence'].includes(stage)||typeof result?.correct!=='boolean')throw Error('Invalid learning result');
 const previous=Object.hasOwn(progress,lessonId)?progress[lessonId]:{};
 const entry={correct:result.correct,attempts:Math.min(10000,(previous[stage]?.attempts||0)+1),at:now};
 if(typeof result.answer==='string')entry.answer=result.answer.slice(0,4000);
 if(result.selfAssessed===true)entry.selfAssessed=true;
 if(Number.isFinite(result.score))entry.score=result.score;
 if(validFeedback(result.assessment))entry.assessment=result.assessment;
 return {...progress,[lessonId]:{...previous,[stage]:entry}};
}

export function lessonComplete(result){return result?.checkpoint?.correct===true && result?.reflection?.correct===true;}
export function cleanProgress(program,progress) {
 const cleaned={};
 for(const lesson of program.lessons){
  const source=progress?.[lesson.id];if(!source||typeof source!=='object')continue;
  const result={};
  for(const key of ['checkpoint','reflection','sequence']){
   const entry=source[key];if(!entry||typeof entry.correct!=='boolean')continue;
   result[key]={correct:entry.correct,attempts:Number.isInteger(entry.attempts)?Math.max(1,Math.min(10000,entry.attempts)):1,at:Number.isFinite(entry.at)?entry.at:0};
   if(typeof entry.answer==='string')result[key].answer=entry.answer.slice(0,4000);
   if(entry.selfAssessed===true)result[key].selfAssessed=true;
   if(Number.isInteger(entry.score)&&entry.score>=0&&entry.score<=2)result[key].score=entry.score;
   if(validFeedback(entry.assessment))result[key].assessment=entry.assessment;
  }
  cleaned[lesson.id]=result;
 }
 return cleaned;
}
export function programStats(program,progress={}) {
 const results=program.lessons.map(l=>progress?.[l.id]&&typeof progress[l.id]==='object'?progress[l.id]:{});
 const checked=results.filter(r=>r.checkpoint);
 const completed=results.filter(lessonComplete).length;
 return {completed,total:program.lessons.length,percent:Math.round(completed/program.lessons.length*100),answered:checked.length,correct:checked.filter(r=>r.checkpoint.correct).length,minutes:program.lessons.reduce((n,l)=>n+l.minutes,0)};
}

export function recommendLesson(program,progress={}) {
 return program.lessons.find(l=>progress?.[l.id]?.checkpoint?.correct===false) || program.lessons.find(l=>!lessonComplete(progress?.[l.id])) || null;
}

export function parseAIResponse(data,lang='en') {
 const failure=message=>Error(translateMessage(lang,message));
 if(data?.status==='incomplete')throw failure('AI response incomplete. Try a smaller source or a shorter program.');
 if(data?.error||data?.status==='failed')throw failure('AI request failed. Please retry.');
 const content=data?.output?.flatMap(x=>x.content||[])||[];
 if(content.some(x=>x.type==='refusal'))throw failure('AI refused this request. Try different study material.');
 const output=content.filter(x=>x.type==='output_text').map(x=>x.text).join('');
 if(!output)throw failure('AI response is empty. Please retry.');
 try{return JSON.parse(output);}catch{throw failure('AI returned invalid JSON. Please retry.');}
}

export function validFeedback(data) {
 return !!data && Number.isInteger(data.score) && data.score>=0 && data.score<=2 && text(data.feedback,6000) && list(data.missing,0,6,x=>text(x,2000)) && text(data.nextQuestion,2000) && text(data.sourceQuote,4000) && data.sourceQuote.trim().length>=8;
}

export function scheduleProgram(program,setId,title,start,perDay,existing=[],makeId=()=>crypto.randomUUID()) {
 if(!/^\d{4}-\d{2}-\d{2}$/.test(start)||![1,2,3].includes(perDay))throw Error('Invalid schedule');
 const date=new Date(start+'T12:00:00');
 const stamp=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
 if(!Number.isFinite(date.getTime())||stamp(date)!==start)throw Error('Invalid date');
 const tasks=existing.slice();
 program.lessons.forEach((lesson,index)=>{
  const day=new Date(date);day.setDate(day.getDate()+Math.floor(index/perDay));
  const match=tasks.findIndex(task=>task.setId===setId&&task.lessonId===lesson.id);
  const task={id:match>=0?tasks[match].id:makeId(),title:(title+' · '+lesson.title).slice(0,200),date:stamp(day),done:match>=0?tasks[match].done:false,setId,lessonId:lesson.id};
  if(match>=0)tasks[match]=task;else tasks.push(task);
 });
 return tasks;
}
