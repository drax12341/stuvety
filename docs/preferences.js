import {curriculumLevels,defaultSystem,localiseSubject,subjectId} from './school-catalog.js';
import {translate} from './i18n.js';
export const DEFAULTS=Object.freeze({theme:'light',accent:'blue',density:'comfortable',fontScale:100,motion:'system',readable:false,educationSystem:'nl',level:'havo-3',customLevel:'',subject:'Biologie',session:30,goal:'',difficulty:'standard',explanation:'steps',coach:'guided',examDate:'',focus:25,break:5,instructions:''});
const pick=(value,options,fallback)=>options.includes(value)?value:fallback;
const bound=(value,min,max,fallback,step=1)=>Number.isFinite(Number(value))&&value!==''?Math.max(min,Math.min(max,Math.round(Number(value)/step)*step)):fallback;
const string=(value,max,fallback='')=>typeof value==='string'?value.trim().slice(0,max):fallback;
export function schoolLevels(lang='nl',system){return curriculumLevels(lang,system);}
const aliases={'havo-exam':'havo-5','vwo-exam':'vwo-6','vmbo-bk':'vmbo-kb-3','vmbo-tl':'vmbo-tl-3',mbo:'mbo-4',higher:'hbo-1'};
export function normalisePreferences(input) {
 const p=input&&typeof input==='object'?input:{};
 const system=pick(p.educationSystem,['nl','hu','international'],String(p.level).startsWith('hu-')?'hu':String(p.level).startsWith('international')?'international':'nl');
 const known=schoolLevels('en',system).flatMap(g=>g.options.map(x=>x.value));
 return {
  theme:pick(p.theme,['light','dark','system'],DEFAULTS.theme),accent:pick(p.accent,['blue','teal','violet','rose'],'blue'),density:pick(p.density,['comfortable','compact'],'comfortable'),fontScale:bound(p.fontScale,90,125,100,5),motion:pick(p.motion,['system','reduced'],'system'),readable:p.readable===true,
  educationSystem:system,level:pick(aliases[p.level]||p.level,known,system==='hu'?'hu-gimnazium4-9':system==='international'?'international-9':'havo-3'),customLevel:string(p.customLevel,100),subject:string(p.subject,80,'Biologie')||'Biologie',session:bound(p.session,5,120,30),goal:string(p.goal,400),difficulty:pick(p.difficulty,['support','standard','challenge'],'standard'),explanation:pick(p.explanation,['steps','examples','compact','connections'],'steps'),coach:pick(p.coach,['guided','direct','socratic'],'guided'),examDate:typeof p.examDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(p.examDate)&&Number.isFinite(Date.parse(p.examDate))&&new Date(p.examDate).toISOString().slice(0,10)===p.examDate?p.examDate:'',focus:bound(p.focus,5,120,25,5),break:bound(p.break,1,30,5),instructions:string(p.instructions,600),
 };
}
export function learningRequest(input,lang='nl') {
 const p=normalisePreferences(input),level=schoolLevels(lang,'all').flatMap(g=>g.options).find(x=>x.value===p.level);
 return {subject:localiseSubject(p.subject,lang),subjectId:subjectId(p.subject)||'custom',educationSystem:p.educationSystem,responseLanguage:lang,levelId:p.level,level:p.level==='custom'?(p.customLevel||translate(lang,'Aangepast niveau','Custom level')):level.label,sessionMinutes:p.session,goal:p.goal,difficulty:p.difficulty,explanationStyle:p.explanation,coachingStyle:p.coach,examDate:p.examDate,instructions:p.instructions};
}
export function requestForSet(set,input,lang='nl') {
 const defaults=learningRequest(input,lang),subject=localiseSubject(set.subject||defaults.subject,lang);
 return {...defaults,...set.configuration,subject,subjectId:subjectId(subject)||'custom',responseLanguage:lang,level:set.level||defaults.level,goal:set.goal||defaults.goal,sessionMinutes:Number(set.session)||defaults.sessionMinutes};
}
export function applyPreferences(p) {
 const root=document.documentElement,dark=p.theme==='dark'||p.theme==='system'&&matchMedia('(prefers-color-scheme: dark)').matches;
 root.dataset.theme=dark?'dark':'light';root.dataset.accent=p.accent;root.dataset.density=p.density;root.dataset.motion=p.motion;root.style.setProperty('--reading-scale',String(p.fontScale/100));document.body.classList.toggle('readable',p.readable);
}
