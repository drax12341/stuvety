import {translate} from './i18n.js';
const escape=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function installInteractions(o) {
 let origin=null,suppressUntil=0,frame=false;
 const t=(nl,en)=>translate(o.lang(),nl,en);
 function commandRows(query='') {
  const views=[['home',t('Overzicht','Overview')],['library',t('Mijn bibliotheek','My library')],['practice',t('Herhalen','Practice')],['planner',t('Studieplanner','Study planner')]];
  const entries=[...views.map(([key,title])=>({title,kind:t('Navigatie','Navigation'),attr:`data-command-view="${key}"`})),{title:t('Nieuw leerprogramma','New learning program'),kind:t('Actie','Action'),attr:'data-command-action="new"'},{title:t('Focustimer starten','Start focus timer'),kind:t('Actie','Action'),attr:'data-command-action="focus"'},...o.sets().map(s=>({title:s.title,kind:s.subject||t('Studieset','Study set'),attr:`data-command-open="${escape(s.id)}"`}))].filter(x=>x.title.toLocaleLowerCase().includes(query.toLocaleLowerCase())).slice(0,12);
  return entries.map(x=>`<button class="command-result" ${x.attr}><span>${escape(x.title)}</span><small>${escape(x.kind)}</small><kbd>↵</kbd></button>`).join('')||`<p class="command-empty">${t('Geen resultaten. Probeer een ander woord.','No results. Try another word.')}</p>`;
 }
 function palette(){if(document.querySelector('#modal').open)document.querySelector('#modal').close();o.modal(t('Waar wil je naartoe?','Where would you like to go?'),`<div class="command-search"><label class="sr-only" for="command-search">${t('Zoek acties en studiemateriaal','Search actions and study material')}</label><input id="command-search" type="search" placeholder="${t('Zoek je lesstof of een actie…','Search your material or an action…')}" autocomplete="off"><kbd>Esc</kbd></div><div class="command-results" id="command-results">${commandRows()}</div><p class="command-help">${t('Tab of ↓ om te kiezen · Enter om te openen','Tab or ↓ to choose · Enter to open')} <span>Ctrl / ⌘ K</span></p>`);document.querySelector('#command-search').focus();}
 document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();palette();}
  if(e.key==='Escape')document.body.classList.remove('immersive');
  if(document.activeElement?.id==='command-search'&&['ArrowDown','Enter'].includes(e.key)){const first=document.querySelector('.command-result');if(first){e.preventDefault();e.key==='Enter'?first.click():first.focus();}}
  else if(document.activeElement?.matches('.command-result')&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();const rows=[...document.querySelectorAll('.command-result')],i=rows.indexOf(document.activeElement);rows[(i+(e.key==='ArrowDown'?1:-1)+rows.length)%rows.length].focus();}
  if(document.activeElement?.matches('.flashcard')){if(e.key==='ArrowDown'){e.preventDefault();o.action('flip');}if(['ArrowLeft','ArrowRight'].includes(e.key)&&document.activeElement.classList.contains('flipped')){e.preventDefault();o.action(e.key==='ArrowRight'?'known':'again');}}
 });
 document.addEventListener('input',e=>{if(e.target.id==='command-search')document.querySelector('#command-results').innerHTML=commandRows(e.target.value);});
 document.addEventListener('pointerdown',e=>{const target=e.target.closest('.flashcard,.sheet-handle');if(target&&e.isPrimary){origin={x:e.clientX,y:e.clientY,target,id:e.pointerId};target.setPointerCapture?.(e.pointerId);}});
 document.addEventListener('pointercancel',()=>origin=null);
 document.addEventListener('pointerup',e=>{
  if(!origin||origin.id!==e.pointerId)return;const {x,y,target}=origin;origin=null;
  const dx=e.clientX-x,dy=e.clientY-y;if(Math.max(Math.abs(dx),Math.abs(dy))<65)return;
  if(target.matches('.sheet-handle')&&dy>75&&Math.abs(dy)>Math.abs(dx)){document.querySelector('#modal').close();return;}
  if(!target.matches('.flashcard'))return;
  suppressUntil=Date.now()+400;
  if(dy>65&&Math.abs(dy)>Math.abs(dx)*1.2)o.action('flip');
  else if(Math.abs(dx)>Math.abs(dy)*1.2){if(target.classList.contains('flipped'))o.action(dx>0?'known':'again');else o.toast(t('Onthul eerst het antwoord.','Reveal the answer first.'));}
 });
 document.addEventListener('click',e=>{if(e.isTrusted&&Date.now()<suppressUntil&&e.target.closest('.flashcard')){e.preventDefault();e.stopImmediatePropagation();}},true);
 const scrollProgress=document.createElement('div');scrollProgress.id='reading-progress';scrollProgress.setAttribute('aria-hidden','true');document.body.append(scrollProgress);
 const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;scrollProgress.style.transform=`scaleX(${max>0?Math.min(1,scrollY/max):0})`;frame=false;};
 addEventListener('scroll',()=>{if(!frame){frame=true;requestAnimationFrame(update);}},{passive:true});addEventListener('resize',update);
 return {palette,click(el){if(el.dataset.action==='commands'){palette();return true;}const {commandView,commandOpen,commandAction}=el.dataset;if(commandView||commandOpen||commandAction){document.querySelector('#modal').close();if(commandView)o.navigate(commandView);if(commandOpen)o.openSet(commandOpen,'program');if(commandAction)o.action(commandAction);return true;}return false;}};
}
