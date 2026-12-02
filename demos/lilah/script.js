/* Guest controls are independent of decorative animation. Native content remains available without JS. */
(() => {
  'use strict';
  const root=document.documentElement;
  const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('.mobile-nav');
  if(toggle&&nav){
    const setNav=(on,restore=false)=>{toggle.setAttribute('aria-expanded',String(on));toggle.setAttribute('aria-label',on?'Close menu':'Open menu');nav.hidden=!on;if(restore)toggle.focus()};
    toggle.addEventListener('click',()=>setNav(toggle.getAttribute('aria-expanded')!=='true'));
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>setNav(false)));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true')setNav(false,true)});
    const mobile=matchMedia('(max-width:760px)');
    const reset=()=>{if(!mobile.matches)setNav(false)};
    if(mobile.addEventListener)mobile.addEventListener('change',reset);else mobile.addListener(reset);
    root.classList.add('nav-ready');
  }

  /* A compact masthead appears only when returning upwards or navigating by keyboard. */
  const quick=document.querySelector('.quick-nav'),mast=document.querySelector('.masthead');
  if(quick&&mast){
    let last=Math.max(0,scrollY),pending=0,direction=0,accum=0;
    const sections=[...document.querySelectorAll('main section[id]')];
    const activeLinks=[...document.querySelectorAll('.quick-nav a,.desktop-nav a,.mobile-nav a')];
    function update(){
      pending=0;const y=Math.max(0,scrollY),delta=y-last,threshold=Math.max(160,mast.offsetHeight+60);
      if(Math.sign(delta)!==direction){direction=Math.sign(delta);accum=0}
      accum+=Math.abs(delta);
      if(y<threshold){if(!quick.contains(document.activeElement))quick.hidden=true}
      else if(accum>14){if(direction<0)quick.hidden=false;else if(direction>0&&!quick.contains(document.activeElement))quick.hidden=true}
      last=y;
      const active=sections.filter(s=>s.getBoundingClientRect().top<=Math.min(innerHeight*.35,220)).at(-1);
      const id=active?.id==='room'?'table':active?.id==='ritual'?'menu':active?.id;
      activeLinks.forEach(a=>{if(a.getAttribute('href')==='#'+id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
    }
    function queue(){if(!pending)pending=requestAnimationFrame(update)}
    addEventListener('scroll',queue,{passive:true});addEventListener('resize',queue,{passive:true});
    quick.addEventListener('focusout',()=>requestAnimationFrame(()=>{if(!quick.contains(document.activeElement)&&scrollY<160)quick.hidden=true}));
    // Scroll and resize events compute section state without forcing layout during startup.
  }

  const catalog=window.LG_MENU;
  const tabs=[...document.querySelectorAll('[data-menu]')],panels=[...document.querySelectorAll('.menu-panel')];
  const photo=document.querySelector('#menu-image'),caption=document.querySelector('#menu-image-caption'),count=document.querySelector('#photo-count'),status=document.querySelector('#photo-status');
  if(catalog&&tabs.length===panels.length&&photo&&caption&&count&&status){
    const box=photo.closest('.folio-photo'),feedback=box.querySelector('.photo-feedback'),cache=new Map();
    const medium=matchMedia('(max-width:760px)');
    const narrowSet=new Set(['steak-fritters', 'velvet-verde', 'watermelon-salad', 'mussels-toast', 'hospitality']);
    const srcFor=slug=>'assets/editorial-'+slug+(medium.matches&&narrowSet.has(slug)?'-mobile':'')+'.webp';
    let current='tapas',index=0,request=0;
    function loadPhoto(slug){
      const src=srcFor(slug);if(cache.has(src))return cache.get(src);
      const next=new Image();next.decoding='async';
      const promise=new Promise((resolve,reject)=>{
        next.onload=()=>{const done=()=>resolve(src);next.decode?next.decode().then(done,done):done()};
        next.onerror=()=>reject(new Error('Image unavailable'));next.src=src;
      }).catch(e=>{cache.delete(src);throw e});
      cache.set(src,promise);return promise;
    }
    function prewarm(){const list=catalog[current].photos;const next=list[(index+1)%list.length];if(next)loadPhoto(next[0]).catch(()=>{})}
    function showPhoto(){
      const list=catalog[current].photos,requestedIndex=index,[slug,title,alt,width,height]=list[index],id=++request;
      box.classList.remove('photo-error');box.classList.add('photo-loading');box.setAttribute('aria-busy','true');
      feedback.textContent='Loading photograph…';status.textContent='Loading photograph';
      count.textContent=(requestedIndex+1)+' / '+list.length;
      loadPhoto(slug).then(src=>{
        if(id!==request)return;
        photo.src=src;photo.alt=alt;photo.width=width;photo.height=height;
        box.classList.toggle('landscape',width/height>1.3);caption.textContent=title;
        box.classList.remove('photo-loading','photo-error');box.setAttribute('aria-busy','false');feedback.textContent='';
        status.textContent=title+', photograph '+(requestedIndex+1)+' of '+list.length;prewarm();
      }).catch(()=>{
        if(id!==request)return;
        box.classList.remove('photo-loading');box.classList.add('photo-error');box.setAttribute('aria-busy','false');
        caption.textContent='Photograph unavailable';feedback.textContent='Photograph unavailable. Try another.';status.textContent=feedback.textContent;
      });
    }
    function switchTab(btn,initial=false){
      if(!btn||!catalog[btn.dataset.menu])return;
      const key=btn.dataset.menu;if(!initial&&key===current)return;
      current=key;index=0;
      tabs.forEach(t=>{const on=t===btn;t.setAttribute('aria-selected',String(on));t.tabIndex=on?0:-1});
      panels.forEach(panel=>{panel.hidden=panel.id!=='menu-'+key;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby','tab-'+panel.id.slice(5));panel.tabIndex=0});
      const source=document.querySelector('.menu-source a');if(source)source.hidden=key==='drinks';
      if(!initial||key!=='tapas')showPhoto();
    }
    tabs.forEach((t,i)=>{t.addEventListener('click',()=>switchTab(t));t.addEventListener('keydown',e=>{
      let j=i;if(e.key==='ArrowRight')j=(i+1)%tabs.length;else if(e.key==='ArrowLeft')j=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')j=0;else if(e.key==='End')j=tabs.length-1;else return;
      e.preventDefault();tabs[j].focus();switchTab(tabs[j]);
    })});
    function fromHash(){
      const key=location.hash.slice(6),tab=tabs.find(t=>t.dataset.menu===key);
      if(tab){switchTab(tab);requestAnimationFrame(()=>document.querySelector('#menu').scrollIntoView({block:'start'}))}
    }
    document.querySelectorAll('a[href^="#menu-"]').forEach(a=>a.addEventListener('click',e=>{
      const tab=tabs.find(t=>'#menu-'+t.dataset.menu===a.getAttribute('href'));
      if(!tab||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();history.pushState(null,'',a.getAttribute('href'));switchTab(tab);
      tab.focus({preventScroll:true});document.querySelector('#menu').scrollIntoView({block:'start'});
    }));
    addEventListener('hashchange',fromHash);
    document.querySelector('#photo-prev').addEventListener('click',()=>{index=(index+catalog[current].photos.length-1)%catalog[current].photos.length;showPhoto()});
    document.querySelector('#photo-next').addEventListener('click',()=>{index=(index+1)%catalog[current].photos.length;showPhoto()});
    if(medium.addEventListener)medium.addEventListener('change',()=>showPhoto());else medium.addListener(()=>showPhoto());
    if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){prewarm();observer.disconnect()}},{rootMargin:'180px'});observer.observe(box)}
    else prewarm();
    switchTab(tabs[0],true);root.classList.add('menu-ready');fromHash();
  }

  const dialog=document.querySelector('#event-dialog');
  if(dialog&&typeof dialog.showModal==='function'){
    let opener;
    document.querySelectorAll('[data-event]').forEach(link=>link.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      e.preventDefault();opener=link;dialog.showModal();
    }));
    dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
    dialog.addEventListener('close',()=>opener?.focus());
  }
})();
