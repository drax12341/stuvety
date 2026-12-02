export const DEFAULTS=Object.freeze({theme:'light',accent:'blue',density:'comfortable',fontScale:100,motion:'system',readable:false,level:'havo-3',customLevel:'',subject:'Biologie',session:30,goal:'',difficulty:'standard',explanation:'steps',coach:'guided',examDate:'',focus:25,break:5,instructions:''});
const pick=(value,options,fallback)=>options.includes(value)?value:fallback;
const bound=(value,min,max,fallback,step=1)=>Number.isFinite(Number(value))&&value!==''?Math.max(min,Math.min(max,Math.round(Number(value)/step)*step)):fallback;
const string=(value,max,fallback='')=>typeof value==='string'?value.trim().slice(0,max):fallback;
export function schoolLevels(lang='nl') {
 const year=lang==='nl'?'leerjaar':'year';
 const groups=[['VMBO bb','vmbo-bb',4],['VMBO kb','vmbo-kb',4],['VMBO gl','vmbo-gl',4],['VMBO tl','vmbo-tl',4],['HAVO','havo',5],['VWO','vwo',6],['Gymnasium','gymnasium',6],[lang==='nl'?'Praktijkonderwijs':'Practical education','pro',6]];
 return [...groups.map(([label,key,count])=>({label,options:Array.from({length:count},(_,i)=>({value:`${key}-${i+1}`,label:`${label} · ${year} ${i+1}`}))})),{label:'MBO',options:[1,2,3,4].map(n=>({value:'mbo-'+n,label:'MBO · '+(lang==='nl'?'niveau ':'level ')+n}))},{label:lang==='nl'?'Hoger onderwijs':'Higher education',options:['hbo','university'].flatMap(track=>[1,2,3,4].map(n=>({value:track+'-'+n,label:(track==='hbo'?'HBO':lang==='nl'?'Universiteit':'University')+' · '+year+' '+n})))},{label:lang==='nl'?'Anders':'Other',options:[{value:'custom',label:lang==='nl'?'Zelf invullen…':'Custom level…'}]}];
}
const aliases={'havo-exam':'havo-5','vwo-exam':'vwo-6','vmbo-bk':'vmbo-kb-3','vmbo-tl':'vmbo-tl-3',mbo:'mbo-4',higher:'hbo-1'};
export function normalisePreferences(input) {
 const p=input&&typeof input==='object'?input:{};
 const known=schoolLevels().flatMap(g=>g.options.map(x=>x.value));
 return {
  theme:pick(p.theme,['light','dark','system'],DEFAULTS.theme),accent:pick(p.accent,['blue','teal','violet','rose'],'blue'),density:pick(p.density,['comfortable','compact'],'comfortable'),fontScale:bound(p.fontScale,90,125,100,5),motion:pick(p.motion,['system','reduced'],'system'),readable:p.readable===true,
  level:pick(aliases[p.level]||p.level,known,'havo-3'),customLevel:string(p.customLevel,100),subject:string(p.subject,80,'Biologie')||'Biologie',session:bound(p.session,5,120,30),goal:string(p.goal,400),difficulty:pick(p.difficulty,['support','standard','challenge'],'standard'),explanation:pick(p.explanation,['steps','examples','compact','connections'],'steps'),coach:pick(p.coach,['guided','direct','socratic'],'guided'),examDate:typeof p.examDate==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(p.examDate)&&Number.isFinite(Date.parse(p.examDate))&&new Date(p.examDate).toISOString().slice(0,10)===p.examDate?p.examDate:'',focus:bound(p.focus,5,120,25,5),break:bound(p.break,1,30,5),instructions:string(p.instructions,600),
 };
}
export function learningRequest(input,lang='nl') {
 const p=normalisePreferences(input),level=schoolLevels(lang).flatMap(g=>g.options).find(x=>x.value===p.level);
 return {subject:p.subject,level:p.level==='custom'?(p.customLevel||(lang==='nl'?'Aangepast niveau':'Custom level')):level.label,sessionMinutes:p.session,goal:p.goal,difficulty:p.difficulty,explanationStyle:p.explanation,coachingStyle:p.coach,examDate:p.examDate,instructions:p.instructions};
}
export function applyPreferences(p) {
 const root=document.documentElement,dark=p.theme==='dark'||p.theme==='system'&&matchMedia('(prefers-color-scheme: dark)').matches;
 root.dataset.theme=dark?'dark':'light';root.dataset.accent=p.accent;root.dataset.density=p.density;root.dataset.motion=p.motion;root.style.setProperty('--reading-scale',String(p.fontScale/100));document.body.classList.toggle('readable',p.readable);
}
