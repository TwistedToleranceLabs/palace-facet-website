const STUDIO_API_ORIGIN = location.hostname === "twistedtolerancelabs.github.io" ? "https://vabeb3rbrvnerox6jff5gnxybi0tbepb.lambda-url.us-east-2.on.aws" : "";
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
let paused = reduced.matches;
const projects = {
  lilah: {name:'Margot House', title:'MARGOT HOUSE.', category:'Hospitality / portfolio adaptation', description:'Make the website feel like the place everyone wants a table.', features:['Plaster & ink art direction','Interactive menu','Reservation pathways'], domain:'Margot House / restaurant experience'},
  hero: {name:'Northline Inspection', title:'NORTHLINE.', category:'Property inspection / portfolio adaptation', description:'Turn a technical service into a brand people feel confident choosing.', features:['Interactive property showcase','Clear service pricing','Inspection journey'], domain:'Northline / property experience'},
  oak: {name:'Cedar Grove Dentistry', title:'CEDAR GROVE.', category:'Family dentistry / portfolio adaptation', description:'A warmer first impression, from the first tooth to the next generation.', features:['Family smile studio','English & Korean','Patient pathways'], domain:'Cedar Grove / dental experience'},
  true: {name:'Trueform Roof & Property', title:'TRUEFORM.', category:'Roof & property / portfolio adaptation', description:'Make the invisible visible. A cinematic roof-to-attic experience built around trust.', features:['Roof-to-attic experience','Interactive service stories','Inspection pathways'], domain:'Trueform / roof & property experience'}
};

const tabs = [...document.querySelectorAll('[data-project]')];
const panel = document.querySelector('#project-panel');
function setProject(key, focus = false) {
  const p=projects[key]; if(!p)return;
  tabs.forEach(tab=>{ const active=tab.dataset.project===key;tab.setAttribute('aria-selected',String(active));tab.tabIndex=active?0:-1;if(active&&focus)tab.focus(); });
  panel.dataset.active=key;panel.setAttribute('aria-labelledby',`tab-${key}`);
  document.querySelector('#project-name').textContent=p.title;
  document.querySelector('#project-category').textContent=p.category;
  document.querySelector('#project-description').textContent=p.description;
  document.querySelector('#project-domain').textContent=p.domain;
  document.querySelector('#project-watermark').textContent=p.title;
  document.querySelector('#project-features').replaceChildren(...p.features.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
  const img=document.querySelector('#project-image');img.src=`assets/${key}.webp`;img.alt=`${p.name} website design preview`;
  panel.querySelectorAll('[data-preview]').forEach(button=>{button.dataset.preview=key;button.setAttribute('aria-label',`Explore the ${p.name} website`);});
}
tabs.forEach((tab,index)=>{
  tab.addEventListener('click',()=>setProject(tab.dataset.project));
  tab.addEventListener('keydown',e=>{let next=index;if(e.key==='ArrowRight')next=(index+1)%tabs.length;else if(e.key==='ArrowLeft')next=(index-1+tabs.length)%tabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;e.preventDefault();setProject(tabs[next].dataset.project,true);});
});
setProject('lilah');

const preview=document.querySelector('#preview-dialog');
const iframe=preview.querySelector('iframe');
const stage=preview.querySelector('.preview-stage');
let lastFocus;
iframe.addEventListener('load',()=>{if(!iframe.getAttribute('src'))return;stage.setAttribute('aria-busy','false');stage.querySelector('.preview-loading').hidden=true;});
function openPreview(key){if(!projects[key])return;lastFocus=document.activeElement;document.querySelector('#preview-title').textContent=projects[key].name;iframe.title=`${projects[key].name} portfolio website copy`;stage.setAttribute('aria-busy','true');stage.querySelector('.preview-loading').hidden=false;iframe.src=`demos/${key}/`;stage.classList.remove('mobile');document.querySelectorAll('[data-device]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.device==='desktop')));preview.showModal();document.body.classList.add('modal-open');}
document.querySelectorAll('[data-preview]').forEach(button=>button.addEventListener('click',()=>openPreview(button.dataset.preview)));
document.querySelectorAll('[data-device]').forEach(button=>button.addEventListener('click',()=>{stage.classList.toggle('mobile',button.dataset.device==='mobile');document.querySelectorAll('[data-device]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));}));
document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',()=>document.getElementById(button.dataset.close).close()));
document.querySelectorAll('dialog').forEach(dialog=>{dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');if(dialog===preview){iframe.removeAttribute('src');stage.setAttribute('aria-busy','false');stage.querySelector('.preview-loading').hidden=true;}lastFocus?.focus();begin();});dialog.addEventListener('click',e=>{if(e.target===dialog){const rect=dialog.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();}});});
document.querySelector('#preview-to-packages').addEventListener('click',()=>{preview.close();document.querySelector('#packages').scrollIntoView({behavior:paused?'instant':'smooth'});document.querySelector('#packages-title').focus({preventScroll:true});});

const offers={
 'website-only':{name:'Website Only',price:'$349 one time',description:'Custom design. Deep Operational Review. Agreed setup, launch and handoff. No monthly plan.',interest:'Launch'},
 'supplement':{name:'Supplement',price:'$295 / month · $0 build & setup',description:'A custom website, ongoing care, search visibility and regular operational reviews.',interest:'Local'},
 'flagship-renovation':{name:'Flagship Renovation',price:'$395 / month + $499 custom build',description:'Everything in Supplement, plus a custom site and supported business tools crafted through one-on-one video collaboration.',interest:'Growth'},
 'custom':{name:'Your next project',price:'Scoped around your business',description:'Tell us what you want to build. We will work through the direction, investment and next steps together.',interest:'Custom'}
};
const start=document.querySelector('#start-dialog');
document.querySelectorAll('[data-start]').forEach(button=>button.addEventListener('click',()=>{
 const key=button.dataset.start,p=offers[key];lastFocus=button;document.querySelector('#start-title').textContent=p.name;document.querySelector('#start-price').textContent=p.price;document.querySelector('#start-description').textContent=p.description;
 const link=document.querySelector('#start-link');link.href=`https://www.palacefacet.com/flagship/inquire?interest=${p.interest}&package=${key}&source=studio-concept`;link.textContent=key==='custom'?'Continue with my project':`Continue with ${p.name}`;
 start.showModal();document.body.classList.add('modal-open');
}));
const menu=document.querySelector('.menu-toggle'), mobile=document.querySelector('#mobile-menu');
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||mobile.hidden)return;mobile.hidden=true;menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');menu.focus();});
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');mobile.hidden=!open;});
mobile.querySelectorAll('a,button').forEach(el=>el.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');mobile.hidden=true;}));

// The gallery is spatial, but uses images, not four simultaneously running client sites.
const orbit=document.querySelector('.orbit');
// Repeat the examples around the full orbit so the gallery never exposes an empty side.
[...orbit.children].forEach(original=>{const copy=original.cloneNode(true);copy.tabIndex=-1;copy.setAttribute('aria-hidden','true');copy.addEventListener('click',()=>openPreview(copy.dataset.preview));orbit.append(copy);});
const cards=[...document.querySelectorAll('.orbit-card')];
const canvas=document.querySelector('#atmosphere'),ctx=canvas.getContext('2d');
let visible=true,time=0,last=0,frame=0,hover=false,canvasW=0,canvasH=0;
new ResizeObserver(()=>{const box=canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,1.5);canvasW=box.width;canvasH=box.height;canvas.width=box.width*dpr;canvas.height=box.height*dpr;ctx?.setTransform(dpr,0,0,dpr,0,0);render();}).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)begin();},{threshold:.01}).observe(document.querySelector('.hero'));
orbit.addEventListener('pointerenter',()=>{hover=true;});orbit.addEventListener('pointerleave',()=>{hover=false;});orbit.addEventListener('focusin',()=>{hover=true;});orbit.addEventListener('focusout',()=>{hover=false;});
function render(){
 const small=window.innerWidth<760;
 cards.forEach((card,i)=>{
  const angle=(i/cards.length)*Math.PI*2+time*.19;
  const depth=Math.cos(angle),scale=.76+.24*(depth+1)/2;
  const x=Math.sin(angle)*(small?235:Math.min(window.innerWidth*.29,430));
  const y=-10+(1-depth)*-17;
  card.style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,${depth*80}px) rotateY(${-Math.sin(angle)*27}deg) scale(${scale})`;
  card.style.zIndex=String(Math.round((depth+1)*100));card.style.opacity='1';card.style.filter=`brightness(${.48+.52*(depth+1)/2})`;
 });
 if(!ctx)return;
 ctx.clearRect(0,0,canvasW,canvasH);
 const cx=canvasW*.5,cy=canvasH*.46;
 const glow=ctx.createRadialGradient(cx,cy,5,cx,cy,canvasW*.56);glow.addColorStop(0,'#a3bf003c');glow.addColorStop(.35,'#5d71001d');glow.addColorStop(1,'#080b0e00');ctx.fillStyle=glow;ctx.fillRect(0,0,canvasW,canvasH);
 for(let i=0;i<30;i++){
  const a=i*Math.PI*2/30+time*.009,spread=.013+(i%3)*.006,r=Math.max(canvasW,canvasH)*1.2;
  const grad=ctx.createLinearGradient(cx,cy,cx+Math.cos(a)*r,cy+Math.sin(a)*r);grad.addColorStop(0,'#d0ff0000');grad.addColorStop(.13,'#d0ff0012');grad.addColorStop(.64,'#d0ff0003');grad.addColorStop(1,'#d0ff0000');ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a-spread)*r,cy+Math.sin(a-spread)*r);ctx.lineTo(cx+Math.cos(a+spread)*r,cy+Math.sin(a+spread)*r);ctx.fill();
 }
 // A quiet, rotating obsidian form keeps Palace's faceted material language behind the work.
 const rotation=time*.085+.4, crystalScale=small?.7:1.2;
 const vertices=[[0,-190,0],[0,190,0],[115,0,0],[0,0,115],[-115,0,0],[0,0,-115]].map(([x,y,z])=>{
  const rx=x*Math.cos(rotation)-z*Math.sin(rotation),rz=x*Math.sin(rotation)+z*Math.cos(rotation);
  const ry=y*Math.cos(.3)-rz*Math.sin(.3),depth=y*Math.sin(.3)+rz*Math.cos(.3),perspective=800/(800+depth);
  return [cx+(rx*Math.cos(.2)-ry*Math.sin(.2))*perspective*crystalScale,cy+(rx*Math.sin(.2)+ry*Math.cos(.2))*perspective*crystalScale,depth];
 });
 const faces=[[0,2,3],[0,3,4],[0,4,5],[0,5,2],[1,3,2],[1,4,3],[1,5,4],[1,2,5]].sort((a,b)=>a.reduce((s,i)=>s+vertices[i][2],0)-b.reduce((s,i)=>s+vertices[i][2],0));
 faces.forEach((face,i)=>{ctx.beginPath();face.forEach((index,j)=>{const v=vertices[index];j?ctx.lineTo(v[0],v[1]):ctx.moveTo(v[0],v[1]);});ctx.closePath();ctx.fillStyle=i%2?'#d0ff0007':'#00000024';ctx.fill();ctx.strokeStyle='#c1d9820a';ctx.lineWidth=.7;ctx.stroke();});
 for(let i=0;i<42;i++){
  const a=i*2.39996,progress=((i*.027+time*.035)%1),r=100+progress*Math.max(canvasW,canvasH)*.7;
  ctx.strokeStyle=i%3?'#ffffff36':'#d0ff0070';ctx.lineWidth=i%4?1:1.6;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r*.65);ctx.lineTo(cx+Math.cos(a)*(r+2+progress*6),cy+Math.sin(a)*(r+2+progress*6)*.65);ctx.stroke();
 }
}
function tick(now){frame=0;if(paused||!visible||document.hidden||preview.open||start.open)return;const delta=Math.min((now-last)/1000,.04);last=now;if(!hover)time+=delta;render();frame=requestAnimationFrame(tick);}
function begin(){last=performance.now();if(!frame&&!paused&&visible&&!document.hidden)frame=requestAnimationFrame(tick);else render();}
function updateMotion(){document.body.classList.toggle('paused',paused);const button=document.querySelector('.motion-toggle');button.setAttribute('aria-pressed',String(paused));button.setAttribute('aria-label',paused?'Play animated gallery and background':'Pause animated gallery and background');button.querySelector('.motion-label').textContent=paused?'Play motion':'Pause motion';button.querySelector('.pause-icon').textContent=paused?'▷':'Ⅱ';if(paused){cancelAnimationFrame(frame);frame=0;}begin();}
document.querySelector('.motion-toggle').addEventListener('click',()=>{paused=!paused;updateMotion();});reduced.addEventListener('change',e=>{paused=e.matches;updateMotion();});document.addEventListener('visibilitychange',begin);updateMotion();
const words=['NOTICED.','CHOSEN.','BOOKED.'];let wordIndex=0;
setInterval(()=>{const word=document.querySelector('.headline-word');if(!word||paused||!visible||document.hidden||preview.open||start.open)return;word.classList.add('changing');setTimeout(()=>{wordIndex=(wordIndex+1)%words.length;word.textContent=words[wordIndex];word.classList.remove('changing');},200);},3800);

// A separate, visibly labeled comparison never invents an old client site.
const compare=document.querySelector('#comparison-range');
compare?.addEventListener('input',()=>{document.querySelector('.comparison').style.setProperty('--split',`${compare.value}%`);document.querySelector('#comparison-value').textContent=`Refined design: ${compare.value}% revealed`;});
const grader=document.querySelector('#grader-form');
grader?.addEventListener('submit',async e=>{
 e.preventDefault();const input=grader.querySelector('input'),button=grader.querySelector('button'),result=document.querySelector('#grader-result');
 button.disabled=true;button.textContent='Checking…';result.hidden=false;result.textContent='Checking the public page and its search foundations…';
 try{const response=await fetch(STUDIO_API_ORIGIN+'/api/audit-url',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:input.value})});const report=await response.json();if(!response.ok)throw new Error(report.error||'Could not check that website.');result.replaceChildren();const heading=document.createElement('strong');heading.textContent=report.score===null?'This site needs a manual look.':`${report.passed} of ${report.total} page foundations detected`;result.append(heading);const note=document.createElement('p');note.textContent=report.note;result.append(note);if(report.findings?.length){const ul=document.createElement('ul');report.findings.forEach(f=>{const li=document.createElement('li');li.textContent=f;ul.append(li);});result.append(ul);}document.querySelector('#teardown-url').value=input.value;}
 catch(error){result.textContent=`${error.message} You can still request a personal teardown below.`;}
 finally{button.disabled=false;button.textContent='Check my site';}
});
const teardown=document.querySelector('#teardown-form');
let inquiryNonce=crypto.randomUUID();
teardown?.addEventListener('submit',async e=>{e.preventDefault();const button=teardown.querySelector('button'),status=document.querySelector('#teardown-status'),data={...Object.fromEntries(new FormData(teardown)),consent:true,nonce:inquiryNonce};button.disabled=true;button.textContent='Sending…';status.textContent='';try{const response=await fetch(STUDIO_API_ORIGIN+'/api/teardown',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const result=await response.json();if(!response.ok||!result.received)throw new Error(result.error||'Request could not be sent.');status.textContent=result.message;teardown.reset();inquiryNonce=crypto.randomUUID();}catch(error){status.textContent=`${error.message} Please use the project inquiry link to reach us.`;}finally{button.disabled=false;button.textContent='Request my free teardown';}});
