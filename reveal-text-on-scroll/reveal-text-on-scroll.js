const clamp=(v)=>Math.min(1,Math.max(0,v));
const kind=new Set(['chars','words','lines']);
class RevealTextOnScroll extends HTMLElement {
 #events;#mq;#region;#panel;#source;#stage;#units=[];#raf=0;#effectFrame=0;#start=0;#started=false;#intersection;#last=-1;
 connectedCallback(){
  this.#source=this.querySelector('[data-source]');if(!this.#source)return;
  this.#panel=this.closest('[data-panel]')??this;this.#region=this.closest('[data-scroll-root]');
  this.#events=new AbortController();const signal=this.#events.signal;this.#mq=matchMedia('(prefers-reduced-motion: reduce)');
  this.#build();
  const root=this.#region??null;
  if(this.getAttribute('trigger')==='load'){
   this.#intersection=new IntersectionObserver(([entry])=>{if(this.#started||!entry.isIntersecting)return;this.#started=true;this.#restart(false);this.#intersection.disconnect()},{root,threshold:.25});
   this.#intersection.observe(this.#panel);
  }else{
   (this.#region??window).addEventListener('scroll',()=>this.#scroll(),{signal,passive:true});this.#scroll();
  }
  window.addEventListener('resize',()=>this.#scroll(),{signal,passive:true});
  this.#mq.addEventListener('change',()=>{if(this.#mq.matches){cancelAnimationFrame(this.#effectFrame);this.#draw(1)}else if(this.getAttribute('trigger')==='load'){if(this.#started)this.#restart(false)}else this.#scroll()},{signal});
  this.#mq.matches&&this.#draw(1);
 }
 disconnectedCallback(){
  this.#events?.abort();this.#intersection?.disconnect();cancelAnimationFrame(this.#raf);cancelAnimationFrame(this.#effectFrame);this.#stage?.remove();this.#source?.classList.remove('reveal-original');this.#units=[];this.#started=false;this.#last=-1;
 }
 replay(){this.#started=true;this.#restart(true)}
 #build(){
  const mode=kind.has(this.getAttribute('split'))?this.getAttribute('split'):'chars';
  const visual=document.createElement('div');visual.className='reveal-visual';visual.setAttribute('aria-hidden','true');
  const append=(parent,text)=>{
   const token=document.createElement('span');token.className='reveal-unit';token.textContent=text;parent.append(token);this.#units.push(token);
  };
  if(mode==='lines'){
   const authored=[...this.#source.querySelectorAll('[data-line]')].map(x=>x.textContent);
   const rows=authored.length?authored:this.#source.textContent.split('\n').filter(s=>s.trim());
   for(const line of rows){const mask=document.createElement('span');mask.className='reveal-line';append(mask,line);visual.append(mask)}
  }else{
   const words=this.#source.textContent.trim().split(/(\s+)/u);
   let segmenter;
   if(mode==='chars'&&typeof Intl.Segmenter==='function')segmenter=new Intl.Segmenter(undefined,{granularity:'grapheme'});
   for(const word of words){
    if(/^\s+$/u.test(word)){visual.append(document.createTextNode(word));continue}
    if(!word)continue;
    if(mode==='words'){append(visual,word);continue}
    const box=document.createElement('span');box.className='reveal-word';
    const letters=segmenter?[...segmenter.segment(word)].map(x=>x.segment):Array.from(word);
    for(const letter of letters)append(box,letter);
    visual.append(box);
   }
  }
  this.#source.classList.add('reveal-original');this.append(visual);this.#stage=visual;
 }
 #scroll(){
  cancelAnimationFrame(this.#raf);
  if(this.getAttribute('trigger')==='load')return;
  this.#raf=requestAnimationFrame(()=>{
   const frame=this.#region?.getBoundingClientRect(), top=frame?.top??0, h=frame?.height??innerHeight;
   const p=this.#panel.getBoundingClientRect();const progress=clamp((top+h*.75-p.top)/(h*.67));
   this.#draw(this.#mq.matches?1:progress);
  });
 }
 #restart(override){
  if(this.#mq.matches){this.#draw(1);return}
  if(!override&&this.getAttribute('trigger')!=='load')return;
  cancelAnimationFrame(this.#effectFrame);this.#start=0;this.#draw(0);
  const step=t=>{
   if(!this.#start)this.#start=t;
   const p=clamp((t-this.#start)/Math.max(300,Math.min(4200,Number(this.getAttribute('duration'))||1100)));
   this.#draw(p);if(p<1)this.#effectFrame=requestAnimationFrame(step);
  };
  this.#effectFrame=requestAnimationFrame(step);
 }
 #draw(p){
  if(Math.abs(p-this.#last)<.0007)return;this.#last=p;this.dataset.progress=p.toFixed(3);
  const count=this.#units.length,reverse=this.getAttribute('preset')==='wave-rtl',instant=this.getAttribute('preset')==='typewriter';
  this.#units.forEach((el,i)=>{
   const rank=reverse?count-1-i:i;
   const delay=rank/Math.max(1,count-1)*.70;
   const q=clamp((p-delay)/.30), ease=instant?Number(q>0):q*q*(3-2*q);
   el.style.setProperty('--in',ease.toFixed(3));el.style.setProperty('--out',(1-ease).toFixed(3));
  });
 }
}
if(!customElements.get('reveal-text-on-scroll'))customElements.define('reveal-text-on-scroll',RevealTextOnScroll);
export {RevealTextOnScroll};
