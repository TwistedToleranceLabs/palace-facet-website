(() => {
  const root=document.documentElement;
  const motionPreference=matchMedia('(prefers-reduced-motion: reduce)');
  let reduced=motionPreference.matches;
  const motionCallbacks=[];
  const onMotionChange=()=>{reduced=motionPreference.matches;motionCallbacks.forEach(fn=>fn());};
  if(motionPreference.addEventListener)motionPreference.addEventListener('change',onMotionChange);else motionPreference.addListener(onMotionChange);
  root.classList.add('js');
  // The page never waits for its animation; typography, food and reservations are available immediately.
  const reveals=[...document.querySelectorAll('.reveal')];
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      for(const e of entries)if(e.isIntersecting){e.target.classList.add('in-view');observer.unobserve(e.target)}
    },{rootMargin:'0px 0px 10% 0px',threshold:.03});
    reveals.forEach(e=>observer.observe(e));
  }else reveals.forEach(e=>e.classList.add('in-view'));

  // The coupe follows the ink line in both scroll directions. The shared
  // feathered veil is measured from the lettering, not the viewport width.
  const passage=document.querySelector('.ink-transition');
  if(passage){
    const trail=passage.querySelector('.trail path'),walker=passage.querySelector('.wanderer');
    const phrase=passage.querySelector('.hand'),length=trail.getTotalLength(),count=240;
    const samples=Array.from({length:count+1},(_,i)=>trail.getPointAtLength(length*i/count));
    const clamp=v=>Math.max(0,Math.min(1,v));
    let frame=0,visible=false,progress=null,lastTime=0,layout;
    const liquid=walker.querySelector('.skater-wine'),meniscus=walker.querySelector('.skater-meniscus');
    const armL=walker.querySelector('.skater-arm-left'),armR=walker.querySelector('.skater-arm-right');
    const eyeL=walker.querySelector('.skater-eye-left'),eyeR=walker.querySelector('.skater-eye-right'),smile=walker.querySelector('.skater-smile');
    const physics={x:null,y:null,vx:0,vy:0,ax:0,ay:0,slosh:0,sloshV:0,wave:0,waveV:0,arms:0,armsV:0};
    const limit=(v,a,b)=>Math.max(a,Math.min(b,v));
    const fmt=v=>v.toFixed(2);
    // A small underdamped spring gives the wine a little inertia, but never
    // lets the decorative movement loop endlessly when the visitor pauses.
    function spring(key,target,dt,k,damping){
      const speed=key+'V';
      for(let remaining=dt;remaining>0;){
        const step=Math.min(.016,remaining);
        physics[speed]+=(k*(target-physics[key])-damping*physics[speed])*step;
        physics[key]+=physics[speed]*step;remaining-=step;
      }
      if(Math.abs(physics[key]-target)<.012&&Math.abs(physics[speed])<.05){physics[key]=target;physics[speed]=0}
    }
    function animateCharacter(px,py,tilt,t,dt,reset){
      const p=physics;
      const rad=tilt*Math.PI/180;
      if(reset||reduced||p.x===null||!dt){
        Object.assign(p,{x:px,y:py,vx:0,vy:0,ax:0,ay:0,slosh:-27*Math.tan(rad),sloshV:0,wave:0,waveV:0,arms:0,armsV:0});
      }else{
        const sec=limit(dt/1000,.008,.055),oldVx=p.vx,oldVy=p.vy;
        const velocityResponse=1-Math.exp(-sec/.055),accelResponse=1-Math.exp(-sec/.10);
        p.vx+=(limit((px-p.x)/sec,-1800,1800)-p.vx)*velocityResponse;
        p.vy+=(limit((py-p.y)/sec,-650,650)-p.vy)*velocityResponse;
        p.ax+=(limit((p.vx-oldVx)/sec,-4500,4500)-p.ax)*accelResponse;
        p.ay+=(limit((p.vy-oldVy)/sec,-2500,2500)-p.ay)*accelResponse;
        p.x=px;p.y=py;
        // Effective gravity in the moving glass: horizontal acceleration
        // banks the free surface, while vertical acceleration changes its
        // restoring force. Counter-rotate the glass's own slight pitch.
        const effectiveG=limit(3200-p.ay,1300,5000);
        const equilibrium=limit(27*(p.ax/effectiveG-Math.tan(rad)),-6,6);
        spring('slosh',equilibrium,sec,86,12);
        spring('wave',limit(-p.ay/1250,-1.8,1.8),sec,105,13);
        spring('arms',limit(p.vy/175+p.ax/4200,-1,1),sec,92,15);
        if(Math.abs(p.vx)<.3)p.vx=0;if(Math.abs(p.vy)<.3)p.vy=0;
        if(Math.abs(p.ax)<1)p.ax=0;if(Math.abs(p.ay)<1)p.ay=0;
      }
      const bank=limit(p.slosh,-7,7),wave=limit(p.wave,-2,2);
      const energy=reduced?0:limit(Math.abs(p.vx)/700,0,1);
      // A concave bowl clips a constant-volume, softly curved wine surface.
      // The face stays above the fill and the illustration stays legible.
      const left=54-bank,right=54+bank;
      const surface=`M19 ${fmt(left)} C31 ${fmt(left+bank*.45+wave)} 42 ${fmt(54-wave)} 51 54 S70 ${fmt(right-wave)} 82 ${fmt(right)}`;
      liquid.setAttribute('d',surface+' L82 71 L19 71Z');
      meniscus.setAttribute('d',surface);
      // Each arm begins on the actual bowl contour at y=44; the two
      // rounded hand tips are continuations of their arms, never loose marks.
      // Posture follows the slope and inertial spring, with a tiny alternating
      // wrist sway as she travels. The shoulders never change position.
      const balance=reduced?0:limit(p.arms*.75-tilt*.095,-1.2,1.2);
      const sway=reduced?0:Math.sin(px/30)*1.4*(.45+energy*.55);
      const spread=energy*1.5;
      const leftLift=balance*5+sway-2*energy;
      const rightLift=-balance*5-sway-2*energy;
      armL.setAttribute('d',`M26 44 C20 ${fmt(42+leftLift*.3)} 14 ${fmt(43+leftLift*.65)} ${fmt(10-spread)} ${fmt(47+leftLift)} Q${fmt(8-spread)} ${fmt(50+leftLift)} ${fmt(6-spread)} ${fmt(49+leftLift)}`);
      armR.setAttribute('d',`M77.5 44 C84 ${fmt(45+rightLift*.3)} 89 ${fmt(44+rightLift*.65)} ${fmt(92+spread)} ${fmt(40+rightLift)} Q${fmt(94+spread)} ${fmt(37+rightLift)} ${fmt(96+spread)} ${fmt(39+rightLift)}`);
      // Brief, smooth little eye squeezes near two exposed turns, not a
      // repetitive blink timer. Her smile opens slightly with the glide.
      const blink=reduced?0:Math.max(0,1-Math.abs(t-.22)/.027,1-Math.abs(t-.78)/.027);
      const blinkEase=blink*blink*(3-2*blink),eyeCurve=45-2.7*blinkEase+.45*energy;
      eyeL.setAttribute('d',`M38 42 Q42 ${fmt(eyeCurve)} 44 42`);
      eyeR.setAttribute('d',`M57 42 Q62 ${fmt(eyeCurve)} 65 42`);
      const joy=energy*.75+Math.abs(balance)*.25;
      smile.setAttribute('d',`M${fmt(46-1.5*joy)} 50 Q51 ${fmt(56+2*joy)} ${fmt(57+1.5*joy)} 50`);
      return !reduced&&(Math.abs(p.vx)+Math.abs(p.vy)>.5||Math.abs(p.ax)+Math.abs(p.ay)>2||Math.abs(p.sloshV)+Math.abs(p.waveV)+Math.abs(p.armsV)>.15);
    }
    function measure(){
      const band=passage.getBoundingClientRect(),label=phrase.getBoundingClientRect();
      if(!band.width)return;
      const half=parseFloat(getComputedStyle(walker).width)*.5,feather=innerWidth<=760?12:20;
      const start=label.left-band.left-5,end=label.right-band.left+5;
      passage.style.setProperty('--veil-start',start+'px');
      passage.style.setProperty('--veil-end',end+'px');
      passage.style.setProperty('--veil-feather',feather+'px');
      // Keep visible travel on screen, even on mobile, and quietly shorten
      // the time spent fully hidden behind the long handwritten phrase.
      const first=(half+5)/band.width,last=1-first,range=last-first;
      const concealed=clamp((end-start-2*half)/band.width/range);
      const hiddenTime=Math.min(concealed,.25);
      layout={first,last,range,concealed,hiddenTime};
      passage.classList.add('is-tracking');
    }
    function route(t){
      const {first,range,concealed,hiddenTime}=layout;
      const timeIn=(1-hiddenTime)/2,timeOut=1-timeIn;
      const edge=(1-concealed)/2;
      let x;
      if(hiddenTime<.001 || concealed<=hiddenTime)x=t;
      else if(t<=timeIn)x=t/timeIn*edge;
      else if(t>=timeOut)x=1-edge+(t-timeOut)/timeIn*edge;
      else{
        const u=(t-timeIn)/hiddenTime;
        const linear=(edge/timeIn)*hiddenTime/concealed;
        const smooth=u*u*(3-2*u);
        x=edge+concealed*(linear*u+(1-linear)*smooth);
      }
      return first+range*x;
    }
    function locate(x){
      // Invert the sampled path by horizontal position for even on-screen
      // movement regardless of the SVG's responsive aspect ratio.
      let lo=0,hi=count;
      while(hi-lo>1){const mid=(lo+hi)>>1;if(samples[mid].x/1200<x)lo=mid;else hi=mid}
      const a=samples[lo],b=samples[hi],t=clamp((x*1200-a.x)/(b.x-a.x||1));
      return {y:(a.y+(b.y-a.y)*t)/110,fraction:(lo+t)/count,slope:(b.y-a.y)/(b.x-a.x||1)};
    }
    function render(t,dt=0,reset=false){
      if(!layout)return false;
      const r=passage.getBoundingClientRect();
      const x=route(t),point=locate(x),px=x*r.width,py=point.y*r.height;
      const tilt=Math.max(-5,Math.min(5,Math.atan(point.slope*r.height/r.width*1200/110)*180/Math.PI*.4));
      walker.style.transform='translate('+px.toFixed(2)+'px,'+py.toFixed(2)+'px) translate(-50%,-89.5%) rotate('+tilt.toFixed(2)+'deg)';
      walker.style.setProperty('--step',reduced?'0deg':(Math.sin(px/27)*7).toFixed(2)+'deg');
      const tail=clamp((t-.87)/.13),completion=tail*tail*(3-2*tail);
      const drawn=clamp(point.fraction+.025);
      passage.style.setProperty('--trail-offset',String(reduced?0:(1-drawn)*(1-completion)));
      return animateCharacter(px,py,tilt,t,dt,reset);
    }
    function paint(now){
      frame=0;if(!visible||reduced)return;
      const r=passage.getBoundingClientRect(),h=innerHeight;
      // The glass reaches the phrase at the viewport midpoint, and is
      // already emerging by the time the next chapter draws the eye.
      const target=clamp((h*.93-(r.top+r.height*.5))/(h*.86));
      const dt=Math.min(64,Math.max(1,now-lastTime));lastTime=now;
      const reset=progress===null||Math.abs(target-progress)>.58;
      progress=reset?target:progress+(target-progress)*(1-Math.exp(-dt/34));
      if(Math.abs(target-progress)<.001)progress=target;
      const settling=render(progress,dt,reset);
      if(progress!==target||settling)queue();
    }
    function queue(){if(visible&&!frame&&!reduced)frame=requestAnimationFrame(paint)}
    function refresh(){measure();if(reduced)render(1);else if(visible)queue()}
    refresh();
    {
      if('IntersectionObserver' in window){
        const io=new IntersectionObserver(entries=>{
          visible=entries[0].isIntersecting;
          if(visible){progress=null;lastTime=0;queue()}else if(frame){cancelAnimationFrame(frame);frame=0}
        });io.observe(passage);
      }else{visible=true;queue()}
      window.addEventListener('scroll',queue,{passive:true});
    }
    motionCallbacks.push(()=>{if(frame){cancelAnimationFrame(frame);frame=0}progress=null;refresh();});
    window.addEventListener('resize',refresh,{passive:true});
    if('ResizeObserver' in window){const ro=new ResizeObserver(refresh);ro.observe(passage);ro.observe(phrase)}
    if(document.fonts)document.fonts.ready.then(refresh);
  }

  // A scroll-led settling photograph. Only transforms change, so the
  // paragraph remains legible and the following chapter never jumps.
  const room=document.querySelector('.room-spread');
  if(room){
    const photo=room.querySelector('.room-photo'),copy=room.querySelector('.room-copy');
    const clamp=v=>Math.max(0,Math.min(1,v));
    let frame=0,near=true,last=0,progress=null,geometry;
    function measure(){
      const width=room.clientWidth,base=photo.offsetWidth;
      if(!width||!base)return;
      const mobile=matchMedia('(max-width:760px)').matches;
      const gap=Math.max(24,Math.min(54,width*.04));
      const naturalGap=copy.offsetLeft-photo.offsetLeft-base;
      const spare=Math.max(0,width-copy.offsetLeft-copy.offsetWidth);
      // Keep the photo close to half the editorial frame at entry, while
      // allowing for the actual copy width at intermediate screen sizes.
      const entry=mobile?Math.min(base*1.035,base+18):
        Math.max(base,Math.min(width*.49,base+naturalGap-gap+spare));
      const travel=mobile?0:Math.max(0,Math.min(spare,entry-base+gap-naturalGap));
      geometry={scale:entry/base,travel,rise:mobile?9:18};
      room.classList.add('room-motion');
    }
    function target(){
      const r=room.getBoundingClientRect(),h=innerHeight;
      return clamp((h*.96-(r.top+r.height*.5))/(h*.96-h*.47));
    }
    function render(t){
      if(!geometry)return;
      const remaining=1-t*t*(3-2*t);
      room.style.setProperty('--room-scale',(1+(geometry.scale-1)*remaining).toFixed(5));
      room.style.setProperty('--room-x',(geometry.travel*remaining).toFixed(2)+'px');
      room.style.setProperty('--room-y',(geometry.rise*remaining).toFixed(2)+'px');
    }
    function paint(now){
      frame=0;if(!near||reduced)return;
      const next=target(),dt=Math.min(60,Math.max(1,now-last));last=now;
      progress=progress===null||Math.abs(next-progress)>.7?next:progress+(next-progress)*(1-Math.exp(-dt/45));
      if(Math.abs(next-progress)<.001)progress=next;
      render(progress);
      if(progress!==next)queue();
    }
    function queue(){if(near&&!frame&&!reduced)frame=requestAnimationFrame(paint)}
    function refresh(){measure();progress=reduced?1:target();render(progress);queue()}
    refresh();
    if('IntersectionObserver' in window){
      const observer=new IntersectionObserver(entries=>{
        near=entries[0].isIntersecting;
        if(near){progress=target();last=0;render(progress);queue()}
        else if(frame){cancelAnimationFrame(frame);frame=0}
      },{rootMargin:'25% 0px 25% 0px'});
      observer.observe(room);
    }
    motionCallbacks.push(()=>{if(frame){cancelAnimationFrame(frame);frame=0}refresh()});
    window.addEventListener('scroll',queue,{passive:true});
    window.addEventListener('resize',refresh,{passive:true});
    if('ResizeObserver' in window){const observer=new ResizeObserver(refresh);observer.observe(room);observer.observe(copy)}
    if(document.fonts)document.fonts.ready.then(refresh);
  }

  // The pen study comes to life once per scroll passage (and reverses with
  // scroll). One shared clock gives the bottle, connected stream and meniscus
  // consistent choreography. No layout changes or perpetual animation.
  const draft=document.querySelector('.ritual-draft');
  if(draft){
    draft.classList.add('is-inked');
    {
      const bottle=draft.querySelector('.pour-bottle'),stream=draft.querySelector('.pour-stream');
      const wine=draft.querySelector('.wine-fill'),ripple=draft.querySelector('.wine-ripple');
      const clamp=v=>Math.max(0,Math.min(1,v));
      const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
      const stage=(t,a,b)=>ease((t-a)/(b-a));
      const fmt=v=>v.toFixed(2);
      let frame=0,near=true,progress=null,lastTime=0;
      function target(){
        const r=draft.getBoundingClientRect(),h=innerHeight;
        // Start as the vignette enters and finish while it is still in view.
        return clamp((h*.94-(r.top+r.height*.5))/(h*.94-h*.39));
      }
      function render(t){
        // Raise, incline towards the waiting glass, pour, then set down.
        const lift=stage(t,.055,.30)*(1-stage(t,.72,.98));
        const angle=98*lift,rad=angle*Math.PI/180,dx=-5*lift,dy=-79*lift;
        const cos=Math.cos(rad),sin=Math.sin(rad);
        bottle.setAttribute('transform',`translate(${fmt(dx)} ${fmt(dy)}) rotate(${fmt(angle)} 294 246)`);
        // Transform the actual mouth of the bottle, so the wine never appears
        // to emerge from an unrelated point as the bottle tips or returns.
        const x=294+dx+3*cos+132*sin,y=246+dy+3*sin-132*cos;
        const level=342-55*stage(t,.34,.73);
        const flow=stage(t,.265,.35)*(1-stage(t,.68,.75));
        const destination=Math.max(286,level);
        stream.setAttribute('d',`M${fmt(x)} ${fmt(y)} C${fmt(x+20)} ${fmt(y+9)} 463 ${fmt(y+35)} 464 ${fmt(destination)}`);
        stream.style.opacity=fmt(.86*flow);
        stream.style.strokeDasharray='1';
        stream.style.strokeDashoffset=fmt(1-stage(t,.265,.35));
        wine.setAttribute('y',fmt(level));
        // A small, clipped surface ripple accompanies the falling stream;
        // it fades as the final glass rests rather than looping indefinitely.
        const spread=4+19*stage(t,.37,.68),wave=1.5+Math.sin(t*43)*.8;
        ripple.setAttribute('d',`M${fmt(464-spread)} ${fmt(level+1)} Q464 ${fmt(level-wave)} ${fmt(464+spread)} ${fmt(level+1)}`);
        ripple.style.opacity=fmt(.58*stage(t,.35,.43)*(1-stage(t,.71,.84)));
      }
      function paint(now){
        frame=0;if(!near||reduced)return;
        const next=target(),dt=Math.min(55,Math.max(1,now-lastTime));lastTime=now;
        progress=progress===null||Math.abs(next-progress)>.7?next:progress+(next-progress)*(1-Math.exp(-dt/48));
        if(Math.abs(next-progress)<.001)progress=next;
        render(progress);
        if(progress!==next)queue();
      }
      function queue(){if(near&&!frame&&!reduced)frame=requestAnimationFrame(paint)}
      draft.classList.add('is-pouring');
      progress=reduced?1:target();render(progress);
      if('IntersectionObserver' in window){
        const io=new IntersectionObserver(entries=>{
          near=entries[0].isIntersecting;
          if(near){progress=null;lastTime=0;queue()}
          else if(frame){cancelAnimationFrame(frame);frame=0}
        },{rootMargin:'15% 0px 15% 0px'});
        io.observe(draft);
      }
      motionCallbacks.push(()=>{if(frame){cancelAnimationFrame(frame);frame=0}progress=reduced?1:target();render(progress);queue()});
      window.addEventListener('scroll',queue,{passive:true});
      window.addEventListener('resize',queue,{passive:true});
      if(document.fonts)document.fonts.ready.then(queue);
    }
  }
})();
