/* Margot House / The Plaster Table — Canvas2D equivalent to the WebGL relief.
 * Uses the same six original atlas cells. Signed luminance is converted once
 * to translucent neutral shadow/highlight, never a rectangular image background.
 * The artwork stays decorative; all content and interactions work independently.
 */
(() => {
  'use strict';
  const root=document.documentElement;
  const canvas=document.getElementById('plaster-fallback');
  if(!canvas)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  const smooth=v=>{v=clamp(v);return v*v*(3-2*v);};
  const mix=(a,b,t)=>a+(b-a)*t;
  const PAPER='#e1e0dc', TILE=512, MASK=256, TRAILS=5, PARALLAX=.29;
  const config=window.LG_SURFACE;if(!config)return;
  const placements=config.placements,quality=config.adaptiveQuality();
  let ctx, light, pattern, tiles=null, grain=null, maskCanvas,maskCtx,revealCanvas,revealCtx;
  let active=false,loading=false,failed=false,frame=0,activateTimer=0,measureDirty=true;
  let W=1,H=1,DPR=1,docMax=0,target=0,current=0,lastTime=0,velocity=0,metrics=[];
  let previousPointer=null,lastPointer=0;
  const stamps=[];
  function makeCanvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  function prepare(image,stock){
    // Convert neutral gray to alpha-zero. No CSS blend modes or image edge.
    const src=makeCanvas(image.naturalWidth,image.naturalHeight);
    const reader=src.getContext('2d',{willReadFrequently:true});
    reader.drawImage(image,0,0);
    const cw=image.naturalWidth/3,ch=image.naturalHeight/2;
    const result=[];
    for(let i=0;i<6;i++){
      const pixels=reader.getImageData(Math.round(i%3*cw),Math.round(Math.floor(i/3)*ch),Math.round(cw),Math.round(ch));
      const w=pixels.width,h=pixels.height;
      const tile=makeCanvas(w,h), c=tile.getContext('2d'),data=c.createImageData(w,h);
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const p=(y*w+x)*4;
        const raw=(pixels.data[p]-128)/127;
        const shade=Math.pow(Math.max(0,Math.abs(raw)-.009),.82);
        const edge=Math.min(x/(w-1),y/(h-1),1-x/(w-1),1-y/(h-1));
        const feather=smooth(edge/.065);
        // Match the GPU’s lifted shadows and retained ivory highlights.
        if(raw<0){
          data.data[p]=128;data.data[p+1]=126;data.data[p+2]=122;
          data.data[p+3]=Math.round(255*Math.min(1,shade*.54*feather));
        }else{
          data.data[p]=245;data.data[p+1]=244;data.data[p+2]=240;
          data.data[p+3]=Math.round(255*Math.min(1,shade*.96*feather));
        }
      }
      c.putImageData(data,0,0);result.push(tile);
    }
    // The exact same bitmap as the GPU and static CSS paths. A single
    // hardware-friendly repeating draw, no texture synthesis during scrolling.
    grain=stock;
    maskCanvas=makeCanvas(MASK);maskCtx=maskCanvas.getContext('2d');
    revealCanvas=makeCanvas(MASK);revealCtx=revealCanvas.getContext('2d');
    tiles=result;
  }
  function measure(){
    measureDirty=false;
    W=Math.max(1,root.clientWidth||innerWidth);H=Math.max(1,innerHeight);
    docMax=Math.max(0,root.scrollHeight-H);
    DPR=Math.min(W<760?1.04:1.25,devicePixelRatio||1,Math.sqrt(1800000/(W*H)))*quality.scale;
    let w=Math.max(1,Math.round(W*DPR)),h=Math.max(1,Math.round(H*DPR));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    DPR=canvas.width/W;
    ctx.setTransform(DPR,0,0,canvas.height/H,0,0);
    light=ctx.createRadialGradient(W*.43,H*.23,0,W*.43,H*.23,Math.hypot(W,H)*.72);
    light.addColorStop(0,'rgba(255,255,253,.025)');light.addColorStop(1,'rgba(122,120,117,.012)');
    pattern=grain?ctx.createPattern(grain,'repeat'):null;
    const chapters=new Map();
    metrics=placements.flatMap((p,index)=>{
      let info=chapters.get(p[0]);
      if(!info){
        const el=document.querySelector(p[0]);if(!el)return [];
        const r=el.getBoundingClientRect();info={top:r.top+scrollY,height:r.height};
        chapters.set(p[0],info);
      }
      if(info.height<1)return [];
      const [sel,fraction,x,bias,scale,cell,angle,weight,mirror=false]=p;
      if(weight<=0)return []; // no relief for the retired bar placement
      return [{anchor:info.top+info.height*fraction,x,bias,scale,cell,angle,weight,mirror,index,sel}];
    });
    target=clamp(scrollY,0,docMax);
  }
  function collect(y){
    const mob=W<760;
    return metrics.flatMap(m=>{
      const dist=(y-m.anchor)/H;
      const visibility=smooth((dist+1.05)/.72)*(1-smooth((dist-.52)/.72));
      if(visibility<.012)return [];
      const width=Math.min(Math.max(220,W*m.scale*(mob?1.38:1)),H*1.17);
      const cy=(m.bias-dist*PARALLAX)*H;
      if(cy+width*.61<0||cy-width*.61>H)return [];
      const drift=Math.sin(y*.00039+m.index*1.34)*(mob?.014:.026);
      const x=(m.x+(m.mirror?-drift:drift))*W;
      return [{...m,x,cy,width,visibility,sweep:clamp((dist+.73)/1.24)*1.37-.14,depth:m.weight*visibility*(mob?.90:1)}];
    }).sort((a,b)=>b.visibility*b.weight-a.visibility*a.weight).slice(0,5);
  }
  function transformMotif(m){
    ctx.translate(m.x,m.cy);if(m.mirror)ctx.scale(-1,1);ctx.rotate(m.angle);
  }
  function drawMotif(m,now){
    const tile=tiles[m.cell],w=m.width,h=w;
    // Baseline relief can be seen even before the moving contour arrives.
    ctx.save();transformMotif(m);
    ctx.globalAlpha=clamp(.20*m.depth);
    ctx.drawImage(tile,-w/2,-h/2,w,h);
    ctx.restore();

    // A feathered diagonal band advances over the same art with scroll.
    // Pointer impressions locally increase the same alpha, not a cutout.
    const c=maskCtx,R=MASK, threshold=m.sweep;
    c.clearRect(0,0,R,R);
    let hasMask=false;
    if(threshold>-.23){
      // q·(.22,.78) ranges 0..1; project a gradient along that normal.
      const norm=Math.hypot(.22,.78),ux=.22/norm,uy=.78/norm;
      const from=(threshold-.25)*R/norm,to=(threshold+.25)*R/norm;
      const g=c.createLinearGradient(ux*from,uy*from,ux*to,uy*to);
      g.addColorStop(0,'rgba(255,255,255,.93)');
      g.addColorStop(.5,'rgba(255,255,255,.48)');
      g.addColorStop(1,'rgba(255,255,255,0)');
      c.fillStyle=g;c.fillRect(0,0,R,R);hasMask=true;
    }
    const co=Math.cos(m.angle),si=Math.sin(m.angle);
    for(const s of stamps){
      const age=clamp((now-s.t)/1250),amplitude=Math.pow(1-age,2.1)*.95;
      if(amplitude<.012)continue;
      const dx=(s.x*W-m.x)*(m.mirror?-1:1),dy=s.y*H-m.cy;
      const x=(co*dx+si*dy)/w*R+R/2,y=(-si*dx+co*dy)/h*R+R/2;
      const radius=(.18+age*.045)*H/w*R;
      if(x+radius<0||x-radius>R||y+radius<0||y-radius>R)continue;
      const g=c.createRadialGradient(x,y,radius*.10,x,y,radius);
      g.addColorStop(0,'rgba(255,255,255,'+amplitude+')');
      g.addColorStop(1,'rgba(255,255,255,0)');
      c.fillStyle=g;c.fillRect(Math.max(0,x-radius),Math.max(0,y-radius),radius*2,radius*2);
      hasMask=true;
    }
    if(!hasMask)return;
    const b=revealCtx;
    b.clearRect(0,0,R,R);
    b.globalCompositeOperation='source-over';b.drawImage(tile,0,0,R,R);
    b.globalCompositeOperation='destination-in';b.drawImage(maskCanvas,0,0);
    b.globalCompositeOperation='source-over';
    ctx.save();transformMotif(m);ctx.globalAlpha=clamp(.81*m.depth);
    ctx.drawImage(revealCanvas,-w/2,-h/2,w,h);ctx.restore();
  }
  function paint(now){
    frame=0;
    if(!active||document.hidden||reduced.matches||!tiles)return;
    if(quality.sample(now))measureDirty=true;
    if(measureDirty)measure();
    const dt=clamp(now-(lastTime||now-16),1,64);lastTime=now;
    const delta=target-current;
    if(Math.abs(delta)>H*1.65||!Number.isFinite(current))current=target;
    else current+=delta*(1-Math.exp(-dt/92));
    if(Math.abs(target-current)<.12)current=target;
    velocity=mix(velocity,clamp(delta/(H*.30),-1,1),1-Math.exp(-dt/130));
    while(stamps.length&&now-stamps[0].t>1250)stamps.shift();
    ctx.setTransform(DPR,0,0,canvas.height/H,0,0);
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    ctx.fillStyle=PAPER;ctx.fillRect(0,0,W,H);
    // Material follows the continuous world coordinates, not chapter boundaries.
    if(pattern){
      const gy=(current*PARALLAX)%grain.height;
      ctx.save();ctx.translate(0,-gy);ctx.fillStyle=pattern;ctx.fillRect(0,gy,W,H);ctx.restore();
    }
    ctx.fillStyle=light;ctx.fillRect(0,0,W,H);
    for(const m of collect(current))drawMotif(m,now);
    // A barely perceptible light follows the pointer even in blank areas;
    // at a motif the mask above exposes extra sculptural contrast.
    for(const s of stamps){
      const t=clamp((now-s.t)/1250),a=Math.pow(1-t,2.1)*.095;
      if(a<.003)continue;
      const x=s.x*W,y=s.y*H,r=(.17+t*.04)*H;
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,'rgba(255,255,253,'+a+')');
      g.addColorStop(1,'rgba(255,255,253,0)');
      ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    if(Math.abs(target-current)>.12||Math.abs(velocity)>.004||stamps.length)schedule();
  }
  function schedule(){if(active&&!frame&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(paint);}
  function deactivate(reset=false){
    active=false;canvas.hidden=true;
    if(frame)cancelAnimationFrame(frame);frame=0;stamps.length=0;
    if(reset&&root.dataset.surface==='canvas2d')root.dataset.surface='fallback';
  }
  function activate(){
    if(reduced.matches||root.dataset.surface==='webgl'||(root.dataset.surface==='initializing'||root.dataset.surface==='pending')||failed||active)return;
    if(!tiles){
      if(loading)return;loading=true;
      try{ctx=canvas.getContext('2d',{alpha:false,desynchronized:true});if(!ctx)throw Error('Canvas2D unavailable.');}
      catch(e){failed=true;return;}
      const loadImage=config.loadImage;
      Promise.all([
        loadImage('assets/relief-atlas-mussels.webp'),
        loadImage('assets/plaster-stock.webp').catch(()=>null)
      ]).then(([image,stock])=>{
        loading=false;
        try{prepare(image,stock);activate();}
        catch(e){failed=true;console.warn('[Margot House fallback]',e.message);}
      }).catch(()=>{failed=true;loading=false;});return;
    }
    active=true;measure();current=target;velocity=0;lastTime=0;
    paint(performance.now());
    canvas.hidden=false;root.dataset.surface='canvas2d';
    schedule();
  }
  function reconsider(){
    clearTimeout(activateTimer);
    if(reduced.matches){deactivate(true);return;}
    if(root.dataset.surface==='webgl'||(root.dataset.surface==='initializing'||root.dataset.surface==='pending')){deactivate();return;}
    if(root.dataset.surface==='canvas2d'&&active)return;
    // WebGL normally claims the surface first. This also allows context loss
    // recovery, and avoids flashing between canvases during asset decode.
    activateTimer=setTimeout(activate,120);
  }
  new MutationObserver(reconsider).observe(root,{attributes:true,attributeFilter:['data-surface']});
  function refresh(){measureDirty=true;schedule();}
  addEventListener('scroll',()=>{target=clamp(scrollY,0,docMax);schedule();},{passive:true});
  addEventListener('resize',refresh,{passive:true});
  addEventListener('orientationchange',refresh,{passive:true});
  addEventListener('hashchange',refresh,{passive:true});
  addEventListener('pageshow',()=>{refresh();reconsider();},{passive:true});
  if(window.visualViewport)visualViewport.addEventListener('resize',refresh,{passive:true});
  addEventListener('pointermove',e=>{
    if(!active||!quality.pointer||e.pointerType==='touch'||e.isPrimary===false||document.hidden)return;
    const now=performance.now(),x=clamp(e.clientX/W),y=clamp(e.clientY/H);
    const distance=previousPointer?Math.hypot((x-previousPointer.x)*W,(y-previousPointer.y)*H):100;
    if(distance<5&&now-lastPointer<90)return;
    if(now-lastPointer<38&&distance<36)return;
    previousPointer={x,y};lastPointer=now;stamps.push({x,y,t:now});
    while(stamps.length>TRAILS)stamps.shift();schedule();
  },{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){if(frame)cancelAnimationFrame(frame);frame=0;stamps.length=0;}
    else {lastTime=0;quality.reset();current=scrollY;refresh();reconsider();}
  });
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(refresh);
  if('ResizeObserver'in window){
    const ro=new ResizeObserver(refresh);
    document.querySelectorAll('main,main > section,header,footer').forEach(el=>ro.observe(el));
  }
  if(reduced.addEventListener)reduced.addEventListener('change',reconsider);
  else if(reduced.addListener)reduced.addListener(reconsider);
  if(document.readyState==="complete")reconsider();else addEventListener("load",reconsider,{once:true});
})();
