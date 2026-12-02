/** Decorative only: bounded canvas work, no network, paused when hidden or motion is reduced. */
export function installMotion(){
 const root=document.documentElement,canvas=document.createElement('canvas');
 canvas.className='knowledge-field';canvas.setAttribute('aria-hidden','true');canvas.dataset.active='false';
 document.body.prepend(canvas);
 const ctx=canvas.getContext('2d'),media=matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,last=0,width=0,height=0,accent='#3e63dd',dark=false;
 const points=Array.from({length:22},(_,i)=>({x:((i*73+19)%100)/100,y:((i*47+11)%100)/100,phase:i*2.39}));
 const reduced=()=>root.dataset.motion==='reduced'||media.matches;
 function resize(){
  width=innerWidth;height=innerHeight;const scale=Math.min(devicePixelRatio||1,1.5);
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
  ctx?.setTransform(scale,0,0,scale,0,0);draw(last);
 }
 function draw(time){
  if(!ctx)return;ctx.clearRect(0,0,width,height);ctx.strokeStyle=accent;ctx.fillStyle=accent;
  const positions=points.map(p=>({x:p.x*width+Math.sin(time/14000+p.phase)*22,y:p.y*height+Math.cos(time/16000+p.phase)*26}));
  positions.forEach((p,i)=>{for(let j=i+1;j<positions.length;j++){
   const q=positions[j],distance=Math.hypot(p.x-q.x,p.y-q.y);
   if(distance<210){ctx.globalAlpha=(1-distance/210)*(dark?.13:.10);ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}
  }ctx.globalAlpha=dark?.32:.23;ctx.beginPath();ctx.arc(p.x,p.y,i%5===0?2.5:1.6,0,Math.PI*2);ctx.fill();});ctx.globalAlpha=1;
 }
 function tick(time){if(time-last>=40){last=time;draw(time);}frame=requestAnimationFrame(tick);}
 function refresh(){
  accent=getComputedStyle(root).getPropertyValue('--blue').trim()||accent;dark=root.dataset.theme==='dark';
  cancelAnimationFrame(frame);frame=0;canvas.dataset.active=String(!reduced()&&!document.hidden);
  draw(last);if(canvas.dataset.active==='true')frame=requestAnimationFrame(tick);
 }
 new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-motion','data-theme','data-accent']});
 media.addEventListener('change',refresh);document.addEventListener('visibilitychange',refresh);addEventListener('resize',resize,{passive:true});
 resize();refresh();
 return {enter(element){if(!reduced())element.animate([{opacity:.5,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:280,easing:'cubic-bezier(.2,.8,.2,1)'});}};
}
