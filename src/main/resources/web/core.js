import {translate} from './i18n.js';
const str = x => typeof x === 'string' && x.length > 0 && x.length <= 20000;
export function validSet(s) {
 return !!s && str(s.title) && Array.isArray(s.summary) && s.summary.length>0 && s.summary.length<=30 && s.summary.every(str)
 && Array.isArray(s.cards) && s.cards.length>0 && s.cards.length<=50 && s.cards.every(c=>c && str(c.front)&&str(c.back))
 && Array.isArray(s.quiz) && s.quiz.length>0 && s.quiz.length<=50 && s.quiz.every(q=>q && str(q.question)&&Array.isArray(q.options)&&q.options.length===4&&q.options.every(str)&&new Set(q.options).size===4&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<4&&str(q.explanation))
 && Array.isArray(s.scenes) && s.scenes.length>0 && s.scenes.length<=30 && s.scenes.every(c=>c&&str(c.title)&&str(c.text));
}
export function offlineSet(text,lang='nl') {
 const sentences=text.trim().match(/[^.!?\n]+[.!?]?/g)?.map(s=>s.trim()).filter(s=>s.length>15) || [];
 if(sentences.length<2) throw Error(translate(lang,'Plak minstens twee volledige zinnen om te oefenen.','Paste at least two full sentences to practise.'));
 const summary=sentences.slice(0,8);
 const words=[...new Set(text.match(/[\p{L}]{5,}/gu)||[])];
 const cards=[],quiz=[];
 for(const sentence of sentences.slice(0,12)) {
  const word=(sentence.match(/[\p{L}]{5,}/gu)||[]).sort((a,b)=>b.length-a.length)[0];
  if(!word) continue;
  const front=sentence.replace(word,'_____');
  cards.push({front,back:word});
  let others=words.filter(w=>w.toLowerCase()!==word.toLowerCase()).sort(()=>Math.random()-.5).slice(0,3);
  for(const fallback of (lang==='nl'?['onbekend','geen van deze','niet vermeld']:lang==='hu'?['ismeretlen','egyik sem','nincs megadva']:['unknown','none of these','not stated'])) if(others.length<3&&!others.includes(fallback)) others.push(fallback);
  const options=[word,...others].sort(()=>Math.random()-.5);
  quiz.push({question:front,options,answer:options.indexOf(word),explanation:sentence});
 }
 const set={title:sentences[0].split(/\s+/).slice(0,6).join(' ').replace(/[.!?]$/,''),summary,cards,quiz,scenes:summary.map((s,i)=>({title:translate(lang,'Kernpunt ','Key point ')+(i+1),text:s}))};
 if(!validSet(set)) throw Error(translate(lang,'Voeg meer beschrijvende tekst toe.','Add more descriptive text.'));
 return set;
}
export function scheduleReview(previous,known,now=Date.now()) {const days=known?Math.min(60,previous?previous*3:1):0;return {days,due:now+days*86400000};}
