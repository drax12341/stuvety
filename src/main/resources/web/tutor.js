const text=(value,max=20000)=>typeof value==='string'&&value.trim().length>0&&value.length<=max;
const normal=value=>String(value).normalize('NFKC').replace(/\s+/g,' ').trim().toLocaleLowerCase();
export function validTutorResponse(data,source) {
 if(!data||!text(data.answer))return false;
 if(data.steps!==undefined&&(!Array.isArray(data.steps)||data.steps.length>6||!data.steps.every(s=>s&&text(s.title,200)&&text(s.text,4000))))return false;
 for(const field of ['example','checkQuestion','limitation'])if(data[field]!==undefined&&(typeof data[field]!=='string'||data[field].length>6000))return false;
 if(data.followUps!==undefined&&(!Array.isArray(data.followUps)||data.followUps.length>4||!data.followUps.every(s=>text(s,500))))return false;
 if(data.sourceQuotes!==undefined&&(!Array.isArray(data.sourceQuotes)||data.sourceQuotes.length>3||!data.sourceQuotes.every(q=>text(q,2000)&&q.trim().length>=8&&normal(source).includes(normal(q)))))return false;
 return true;
}
export function sourceMatches(source,query) {
 const tokens=[...new Set(normal(query).match(/[\p{L}\p{N}]{3,}/gu)||[])];if(!tokens.length)return [];
 const passages=String(source).match(/[^.!?\n]+[.!?]?/g)||[];
 return passages.map((line,index)=>({line:line.trim(),index,score:tokens.reduce((n,word)=>n+(normal(line).includes(word)?1:0),0)})).filter(x=>x.score).sort((a,b)=>b.score-a.score||a.index-b.index).slice(0,4).map(x=>x.line);
}
