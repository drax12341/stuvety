// Deterministic mocked provider data for contract and browser tests, never production content.
export const source='Fotosynthese zet lichtenergie om in chemische energie. Chlorofyl is de groene kleurstof in planten en absorbeert zonlicht. Planten gebruiken water en koolstofdioxide om glucose te maken. Zuurstof komt hierbij vrij als bijproduct. De fotosynthese vindt plaats in de chloroplasten van plantencellen. Glucose dient als energiebron voor de groei van de plant.';
const sentences=source.match(/[^.]+\./g).map(s=>s.trim());
const questions=[
 {question:'Wat gebeurt er met lichtenergie bij fotosynthese?',options:['Die wordt omgezet in chemische energie.','Die wordt alleen gereflecteerd.','Die verdwijnt volledig.','Die wordt uitsluitend warmte.'],answer:0,explanation:sentences[0]},
 {question:'Welke stoffen gebruikt een plant om glucose te maken?',options:['Water en koolstofdioxide','Zuurstof en glucose','Alleen licht','Alleen zuurstof'],answer:0,explanation:sentences[2]},
 {question:'Wat is volgens de bron een bijproduct van fotosynthese?',options:['Zuurstof','Chlorofyl','Zonlicht','Koolstofdioxide'],answer:0,explanation:sentences[3]},
];
const concepts=[
 {id:'c1',title:'Chlorofyl',definition:'De groene kleurstof die zonlicht absorbeert.',evidence:sentences[1],prerequisites:[]},
 {id:'c2',title:'Fotosynthese',definition:'Omzetting van lichtenergie in chemische energie.',evidence:sentences[0],prerequisites:['c1']},
 {id:'c3',title:'Glucose',definition:'Een energiebron voor groei die met water en koolstofdioxide wordt gemaakt.',evidence:sentences[5],prerequisites:['c2']},
];
const steps=[{title:'Licht opnemen',text:sentences[1]},{title:'Glucose maken',text:sentences[2]},{title:'Zuurstof afgeven',text:sentences[3]}];
export const aiProgram={
 title:'Fotosynthese begrijpen en toepassen',summary:sentences,cards:sentences.map((s,i)=>({front:['Wat doet fotosynthese?','Wat is de functie van chlorofyl?','Welke grondstoffen heeft een plant nodig?','Welk bijproduct komt vrij?','Waar vindt fotosynthese plaats?','Waarvoor gebruikt een plant glucose?'][i],back:s})),
 quiz:[...questions,...questions],scenes:sentences.map((text,i)=>({title:'Kernpunt '+(i+1),text})),extractedSource:'',
 learning:{kind:'ai',overview:'Onderzoek hoe een plant licht opvangt en gebruikt om glucose te maken. Bouw het proces op, pas het toe en controleer je redenering in de bron.',objectives:['De rol van chlorofyl uitleggen.','De grondstoffen en producten van fotosynthese onderscheiden.','Het verband tussen lichtenergie, glucose en plantengroei uitleggen.'],gaps:['De bron beschrijft geen gedetailleerde chemische reactievergelijking.'],concepts,
 lessons:['Licht opvangen','Van grondstof naar glucose','Energie voor groei'].map((title,i)=>({id:'lesson-'+(i+1),title,objective:['Leg uit hoe chlorofyl licht opneemt.','Onderscheid wat een plant gebruikt en wat ontstaat.','Leg uit hoe glucose bijdraagt aan de groei.'][i],conceptIds:[concepts[i].id],minutes:7,explanation:sentences.slice(i,i+3).join(' '),analogy:'Vergelijk de omzetting met het opslaan van energie in een voorraad. Dit is een vereenvoudiging van het proces.',steps,workedExample:{question:questions[i].question,steps:[questions[i].explanation,'Verbind de informatie uit de bron aan de vraag.'],answer:questions[i].options[0]},check:{...questions[i],hint:'Denk aan de bronzin over dit onderdeel van het proces.'},challenge:{question:'Leg uit hoe licht en chlorofyl bijdragen aan fotosynthese.',modelAnswer:sentences[0]+' '+sentences[1],rubric:['Noem de opname van zonlicht door chlorofyl.','Leg de omzetting naar chemische energie uit.']},sourceQuote:sentences[i]}))},
};
export const feedback={score:2,feedback:'Je legt de opname van licht en de energieomzetting helder uit. Verbind dit nu met de productie van glucose.',missing:[],nextQuestion:'Welke twee grondstoffen gebruikt de plant om glucose te maken?',sourceQuote:sentences[0]};
export const envelope=data=>({status:'completed',output:[{type:'message',role:'assistant',content:[{type:'output_text',text:JSON.stringify(data)}]}]});
