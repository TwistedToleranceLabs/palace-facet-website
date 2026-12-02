/* Margot House — "The Plaster Table"
 * Original, continuously lit relief surface. This is a texture-shaded 2.5D
 * rendering (not a claim of modeled geometry). A single viewport shader
 * integrates six independent grayscale relief fragments into the same plaster;
 * chapter positions, scroll travel and cursor impressions control their depth.
 *
 * CSS contract: #plaster-canvas is fixed, inset:0, pointer-events:none; the
 * document's content is in a higher stacking layer. The CSS fallback is
 * always a cool ivory plaster surface. data-surface="webgl" is present on <html>
 * only after the GPU's first successful frame. No loader or content gate.
 */
(() => {
  'use strict';
  const root = document.documentElement;
  const canvas = document.getElementById('plaster-canvas');
  if (!canvas) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (n, min=0, max=1) => Math.max(min, Math.min(max, n));
  const smooth = (n) => { n=clamp(n); return n*n*(3-2*n); };
  const mix=(a,b,t)=>a+(b-a)*t;
  const DPR_LIMIT = 1.30, PIXEL_LIMIT = 2200000, SLOTS = 8, TRAILS = 5;

  // Selector, relative chapter anchor, horizontal position, vertical bias,
  // viewport-width scale, row-major atlas cell, angle, relief weight, optional mirror.
  // Most shapes extend beyond a page edge. The inner surface remains calmer
  // behind the actual words and photographs. Second fragments cross chapters
  // at different heights to prevent the appearance of discrete scene cuts.
  const config=window.LG_SURFACE;if(!config)return;
  const placements=config.placements,quality=config.adaptiveQuality();
  let gl, program, buffer, texture, stockTexture, uniforms;
  let ready=false, stopped=false, lost=false, frame=0, generation=0;
  let atlas=null, stock=null, atlasAspect=1, W=1, H=1, docMax=0, metrics=[], needsMeasure=true;
  let scrollTarget=0, scrollCurrent=0, velocity=0, lastTime=0;
  const stamps=[];
  const motifData=new Float32Array(SLOTS*4),
        paramData=new Float32Array(SLOTS*4),
        revealData=new Float32Array(SLOTS*2),
        trailData=new Float32Array(TRAILS*4);
  let previousPointer=null, lastPointerStamp=0;

  const vertexSource=`
    attribute vec2 aPosition;
    void main(){ gl_Position=vec4(aPosition,0.0,1.0); }
  `;
  const fragmentSource = precision => `
    precision ${precision} float;
    const int N=${SLOTS};
    const int T=${TRAILS};
    uniform sampler2D uAtlas;
    uniform sampler2D uStock;
    uniform vec2 uResolution;
    uniform vec2 uViewport;
    uniform float uScroll;
    uniform float uVelocity;
    uniform vec2 uAtlasPixel;
    uniform vec4 uMotifs[N];
    uniform vec4 uParams[N];
    uniform vec2 uReveal[N];
    uniform vec4 uTrail[T];

    float hash(vec2 p){
      vec3 p3=fract(vec3(p.xyx)*0.1031);
      p3+=dot(p3,p3.yzx+33.33);
      return fract((p3.x+p3.y)*p3.z);
    }
    float valueNoise(vec2 v){
      vec2 i=floor(v); vec2 f=fract(v); f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                 mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
    }

    void main(){
      // Screen coordinates with y=0 at the top. Texture coordinates are
      // explicitly addressed row-major (the HTML image is not Y-flipped).
      vec2 uv=vec2(gl_FragCoord.x/uResolution.x,1.-gl_FragCoord.y/uResolution.y);
      vec2 px=uv*uViewport;
      vec2 wall=vec2(px.x,px.y+uScroll*.29);
      // The same original, seamless plaster stock is used by CSS, Canvas2D
      // and the GPU. Sampling one material replaces three per-pixel noises.
      vec3 ivory=texture2D(uStock,wall/1024.).rgb;
      float light=0.003*(1.-length((uv-vec2(.44,.22))*vec2(.7,.85)))-.0015;
      float plaster=light;

      float impression=0.;
      float aspect=uViewport.x/uViewport.y;
      for(int k=0;k<T;k++){
        vec4 s=uTrail[k];
        if(s.z>0.001){
          vec2 d=(uv-s.xy)*vec2(aspect,1.);
          impression=max(impression,s.z*(1.-smoothstep(s.w*.20,s.w,length(d))));
        }
      }

      float relief=0.;
      float sheen=0.;
      for(int i=0;i<N;i++){
        vec4 m=uMotifs[i];
        vec4 a=uParams[i];
        if(a.y>0.003 && abs(m.z)>0.001 && m.w>0.001){
          vec2 local=(uv-m.xy)/m.zw;
          vec2 q=mat2(a.z,-a.w,a.w,a.z)*local+vec2(.5);
          // A completely neutral cell perimeter, and a broad secondary
          // feather, mean there are no visible rectangles even with loss.
          if(q.x>0. && q.x<1. && q.y>0. && q.y<1.){
            vec2 edge=min(q,1.-q);
            float feather=smoothstep(0.,.065,min(edge.x,edge.y));
            float column=mod(a.x,3.);
            float row=floor(a.x/3.);
            vec2 cell=vec2(column,row);
            vec2 inset=uAtlasPixel*vec2(3.,2.)*1.5;
            vec2 coord=(cell+inset+q*(1.-2.*inset))/vec2(3.,2.);
            float raw=texture2D(uAtlas,coord).r;
            // 128/255 is paper-neutral; the bounded threshold suppresses
            // tiny compression shifts in neutral background.
            float centered=(raw-0.5019608)*2.;
            float tonal=sign(centered)*max(0.,abs(centered)-.009);
            tonal=sign(tonal)*pow(abs(tonal),.82);
            // Feathered contour travels diagonally across the sculpture as
            // the viewer approaches it; coherent low relief remains ahead
            // of it. Nearby cursor impressions briefly deepen the same grain.
            float contour=q.y*.78+q.x*.22+
                          (valueNoise(q*5.+uReveal[i].y)-.5)*.11;
            float exposed=smoothstep(contour-.27,contour+.27,uReveal[i].x);
            float depth=(.22+.78*exposed);
            depth=min(1.22,depth+impression*.57);
            // Diffuse ivory lighting: lift the recessed shadows more than
            // the pale raised edges, retaining the original sculptural form.
            float signedShade=tonal<0. ? tonal*.74 : tonal*.60;
            relief+=signedShade*feather*a.y*depth;
            // A tiny changing light term estimated from shading derivatives,
            // intentionally much weaker than the original baked relief.
            // The original texture remains the artistic source of shadow.
            if(abs(tonal)>.015){
              float x1=texture2D(uAtlas,coord+vec2(uAtlasPixel.x*1.5,0.)).r;
              float y1=texture2D(uAtlas,coord+vec2(0.,uAtlasPixel.y*1.5)).r;
              float movingLight=clamp((x1-raw)*.22+(y1-raw)*.16,-.008,.008);
              sheen+=movingLight*a.y*feather*(.5+impression*.7+abs(uVelocity)*.2);
            }
          }
        }
      }
      relief=clamp(relief,-.130,.061);
      vec3 tint=relief<0. ? vec3(.93,.96,1.02) : vec3(.74,.76,.81);
      vec3 color=ivory+vec3(plaster+sheen+impression*.007)+relief*tint;
      gl_FragColor=vec4(clamp(color,0.,1.),1.);
    }
  `;

  function fallback(){
    ready=false;
    canvas.hidden=true;
    root.dataset.surface='fallback';
    if(frame){cancelAnimationFrame(frame);frame=0;}
  }
  function programFromSources(vertex, fragment){
    function compile(type,source){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source); gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
        const message=gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(message||'Relief shader could not compile.');
      }
      return shader;
    }
    const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
    const p=gl.createProgram();
    gl.attachShader(p,vs);gl.attachShader(p,fs);gl.linkProgram(p);
    gl.deleteShader(vs);gl.deleteShader(fs);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)){
      const message=gl.getProgramInfoLog(p);
      gl.deleteProgram(p);
      throw new Error(message||'Relief shader could not link.');
    }
    return p;
  }
  function destroyResources(){
    if(!gl||lost||gl.isContextLost())return;
    if(texture)gl.deleteTexture(texture);
    if(stockTexture)gl.deleteTexture(stockTexture);
    if(buffer)gl.deleteBuffer(buffer);
    if(program)gl.deleteProgram(program);
    texture=stockTexture=buffer=program=null;
  }
  function measure(){
    needsMeasure=false;
    W=Math.max(1,root.clientWidth||innerWidth);
    H=Math.max(1,innerHeight);
    docMax=Math.max(0,root.scrollHeight-H);
    const y=clamp(window.scrollY,0,docMax);
    // Cache world-space positions; never read layout from per-motif shader
    // scheduling. Font/layout resize and image-size changes invalidate this.
    const chapters=new Map();
    metrics=placements.flatMap((p,index)=>{
      let info=chapters.get(p[0]);
      if(!info){
        const el=document.querySelector(p[0]);
        if(!el)return [];
        const r=el.getBoundingClientRect();
        info={top:r.top+window.scrollY,height:r.height};
        chapters.set(p[0],info);
      }
      if(info.height<1)return [];
      const [sel,fraction,x,bias,scale,cell,angle,weight,mirror=false]=p;
      if(weight<=0)return []; // no relief for the retired bar placement
      return [{anchor:info.top+info.height*fraction,x,bias,scale,cell,angle,weight,mirror,index,sel}];
    });
    scrollTarget=y;
    const dpr=Math.min(W<760?1.08:DPR_LIMIT,devicePixelRatio||1,Math.sqrt(PIXEL_LIMIT/(W*H)))*quality.scale;
    const w=Math.max(1,Math.round(W*dpr)),h=Math.max(1,Math.round(H*dpr));
    if(canvas.width!==w||canvas.height!==h){
      canvas.width=w;canvas.height=h;
    }
    if(gl)gl.viewport(0,0,w,h);
  }
  function readMotifs(y){
    const isMobile=W<760;
    const candidates=[];
    for(const m of metrics){
      const distance=(y-m.anchor)/H;
      const chapterVisibility=smooth((distance+1.05)/.72)*(1.-smooth((distance-.52)/.72));
      if(chapterVisibility<.012)continue;
      const width=Math.min(Math.max(220,W*m.scale*(isMobile?1.38:1)),H*1.17);
      const height=width/atlasAspect;
      const drift=Math.sin(y*.00039+m.index*1.34)*(isMobile?.014:.026);
      const x=m.x+(m.mirror?-drift:drift), cy=m.bias-distance*.29;
      const sizeX=(m.mirror?-1:1)*width/W,sizeY=height/H;
      if(cy+sizeY*.60<-.04||cy-sizeY*.60>1.04)continue;
      const coverage=Math.max(0,Math.min(1,cy+sizeY*.5)-Math.max(0,cy-sizeY*.5));
      // The first view is already sculptural, while midpage and footer
      // scenes deepen as their own world anchor enters the viewport.
      const sweep=clamp((distance+.73)/1.24)*1.37-.14;
      const strength=.27*m.weight*chapterVisibility*(isMobile?.86:1);
      candidates.push({x,cy,sizeX,sizeY,cell:m.cell,strength,angle:m.angle,
        sweep,seed:m.index*.317,score:chapterVisibility*(coverage+.19)*m.weight});
    }
    // Limit the shader to a fixed number of independently moving fragments.
    // Low-score motifs enter/leave close to zero depth, making swaps invisible.
    candidates.sort((a,b)=>b.score-a.score);
    motifData.fill(0);paramData.fill(0);revealData.fill(0);
    for(let i=0;i<Math.min(SLOTS,candidates.length);i++){
      const m=candidates[i],j=i*4,k=i*2;
      motifData[j]=m.x;motifData[j+1]=m.cy;
      motifData[j+2]=m.sizeX;motifData[j+3]=m.sizeY;
      paramData[j]=m.cell;paramData[j+1]=m.strength;
      paramData[j+2]=Math.cos(m.angle);paramData[j+3]=Math.sin(m.angle);
      revealData[k]=m.sweep;revealData[k+1]=m.seed;
    }
  }
  function draw(now){
    frame=0;
    if(!ready||lost||document.hidden||reduced.matches)return;
    if(quality.sample(now))needsMeasure=true;
    if(needsMeasure)measure();
    const dt=clamp(now-(lastTime||now-16),1,64);
    lastTime=now;
    // Do not leave the relief stranded on an old section after anchor jumps.
    const delta=scrollTarget-scrollCurrent;
    if(Math.abs(delta)>H*1.65||!Number.isFinite(scrollCurrent))scrollCurrent=scrollTarget;
    else scrollCurrent+=delta*(1-Math.exp(-dt/92));
    if(Math.abs(scrollTarget-scrollCurrent)<.12)scrollCurrent=scrollTarget;
    const speed=clamp(delta/(H*.30),-1,1);
    velocity=mix(velocity,speed,1-Math.exp(-dt/130));
    readMotifs(scrollCurrent);
    while(stamps.length&&now-stamps[0].t>1250)stamps.shift();
    trailData.fill(0);
    for(let i=0;i<Math.min(TRAILS,stamps.length);i++){
      const s=stamps[stamps.length-1-i],t=clamp((now-s.t)/1250);
      const amplitude=Math.pow(1-t,2.1)*.93;
      trailData[i*4]=s.x;trailData[i*4+1]=s.y;
      trailData[i*4+2]=amplitude;trailData[i*4+3]=.20+t*.045;
    }
    gl.useProgram(program);
    gl.uniform2f(uniforms.resolution,canvas.width,canvas.height);
    gl.uniform2f(uniforms.viewport,W,H);
    gl.uniform1f(uniforms.scroll,scrollCurrent);
    gl.uniform1f(uniforms.velocity,velocity);
    gl.uniform4fv(uniforms.motifs,motifData);
    gl.uniform4fv(uniforms.params,paramData);
    gl.uniform2fv(uniforms.reveal,revealData);
    gl.uniform4fv(uniforms.trail,trailData);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if(Math.abs(scrollTarget-scrollCurrent)>.12||Math.abs(velocity)>.004||stamps.length)
      schedule();
  }
  function schedule(){
    if(ready&&!frame&&!lost&&!document.hidden&&!reduced.matches)
      frame=requestAnimationFrame(draw);
  }
  function refresh(){
    needsMeasure=true;
    if(ready)schedule();
  }
  function trackScroll(){
    scrollTarget=clamp(window.scrollY,0,docMax);
    schedule();
  }
  function trackPointer(e){
    if(!ready||!quality.pointer||e.pointerType==='touch'||e.isPrimary===false||document.hidden)return;
    const now=performance.now(),x=clamp(e.clientX/W),y=clamp(e.clientY/H);
    const distance=previousPointer?Math.hypot((x-previousPointer.x)*W,(y-previousPointer.y)*H):100;
    if(distance<5&&now-lastPointerStamp<90)return;
    if(now-lastPointerStamp<38&&distance<36)return;
    previousPointer={x,y};
    lastPointerStamp=now;
    stamps.push({x,y,t:now});
    while(stamps.length>TRAILS)stamps.shift();
    schedule();
  }

  function initialize(){
    const token=++generation;
    if(reduced.matches||lost||stopped){fallback();return;}
    try{
      gl=canvas.getContext('webgl',{
        alpha:false,antialias:false,depth:false,stencil:false,
        premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'
      });
      if(!gl)throw new Error('WebGL is unavailable.');
      root.dataset.surface='initializing';
      destroyResources();
      const range=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);
      program=programFromSources(vertexSource,fragmentSource(range&&range.precision>0?'highp':'mediump'));
      gl.useProgram(program);
      buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      const a=gl.getAttribLocation(program,'aPosition');
      gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
      const locate=name=>gl.getUniformLocation(program,name);
      uniforms={
        resolution:locate('uResolution'),viewport:locate('uViewport'),
        scroll:locate('uScroll'),velocity:locate('uVelocity'),
        atlasPixel:locate('uAtlasPixel'),motifs:locate('uMotifs[0]'),
        params:locate('uParams[0]'),reveal:locate('uReveal[0]'),
        trail:locate('uTrail[0]'),atlas:locate('uAtlas'),stock:locate('uStock')
      };
      const useAtlas=(image,stockImage)=>{
        if(token!==generation||lost||reduced.matches||stopped)return;
        try {
          if(!image.naturalWidth||!image.naturalHeight)throw new Error('Relief atlas is empty.');
          atlas=image; stock=stockImage; atlasAspect=(image.naturalWidth/3)/(image.naturalHeight/2);
          texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D,texture);
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
          gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
          gl.uniform1i(uniforms.atlas,0);
          stockTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D,stockTexture);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,stockImage);
          gl.uniform1i(uniforms.stock,1);gl.activeTexture(gl.TEXTURE0);
          gl.uniform2f(uniforms.atlasPixel,1/image.naturalWidth,1/image.naturalHeight);
          measure();scrollCurrent=scrollTarget;velocity=0;lastTime=0;
          ready=true;
          if(document.hidden){
            canvas.hidden=false;root.dataset.surface='webgl';
            return; // visibilitychange will perform the frame.
          }
          draw(performance.now());
          if(gl.getError()!==gl.NO_ERROR)throw new Error('Relief surface could not render.');
          canvas.hidden=false;
          root.dataset.surface='webgl';
        }catch(err){console.warn('[Margot House surface]',err.message);fallback();}
      };
      function loadImage(cached,src){return cached&&cached.complete&&cached.naturalWidth?Promise.resolve(cached):config.loadImage(src);}
      Promise.all([
        loadImage(atlas,'assets/relief-atlas-mussels.webp'),
        loadImage(stock,'assets/plaster-stock.webp')
      ]).then(([image,stockImage])=>useAtlas(image,stockImage))
        .catch(()=>{if(token===generation)fallback();});
    }catch(err){
      console.warn('[Margot House surface]',err.message);
      fallback();
    }
  }

  // A separate, decorative enhancement: no page control is dependent on it.
  root.dataset.surface='pending';
  canvas.hidden=true;
  canvas.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    lost=true;++generation;fallback();
  },false);
  canvas.addEventListener('webglcontextrestored',()=>{
    lost=false;program=buffer=texture=stockTexture=null;initialize();
  },false);
  addEventListener('scroll',trackScroll,{passive:true});
  addEventListener('resize',refresh,{passive:true});
  addEventListener('orientationchange',refresh,{passive:true});
  addEventListener('pointermove',trackPointer,{passive:true});
  if(window.visualViewport)window.visualViewport.addEventListener('resize',refresh,{passive:true});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){
      if(frame){cancelAnimationFrame(frame);frame=0;}
      stamps.length=0;
    }else{
      lastTime=0;quality.reset();needsMeasure=true;
      if(ready){scrollCurrent=window.scrollY;schedule();}
    }
  });
  // Browser history and native anchor navigation do not require special
  // scroll interception. Layout changes simply recompute world anchors.
  addEventListener('hashchange',()=>{refresh();trackScroll();},{passive:true});
  addEventListener('pageshow',()=>{stopped=false;refresh();trackScroll();},{passive:true});
  addEventListener('pagehide',()=>{if(frame){cancelAnimationFrame(frame);frame=0;}},{passive:true});
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(refresh);
  if('ResizeObserver' in window){
    const resizeObserver=new ResizeObserver(refresh);
    document.querySelectorAll('main, main > section, header, footer').forEach(el=>resizeObserver.observe(el));
  }
  const motionChange=()=>{
    if(reduced.matches){++generation;stamps.length=0;fallback();destroyResources();}
    else initialize();
  };
  if(reduced.addEventListener)reduced.addEventListener('change',motionChange);
  else if(reduced.addListener)reduced.addListener(motionChange);
  let requested=false, startupTimer=0;
  function requestSurface(){
    if(requested||ready||reduced.matches)return;
    requested=true;
    // Let the guest's first input and initial content paint finish before compiling the decorative shader.
    startupTimer=setTimeout(()=>{
      const run=()=>{if(!reduced.matches&&!ready&&!lost)initialize();};
      if('requestIdleCallback' in window)requestIdleCallback(run,{timeout:1000});else requestAnimationFrame(run);
    },180);
    removeEventListener('scroll',startOnScroll);
    removeEventListener('pointerdown',requestSurface);
    removeEventListener('pointermove',startOnPointer);
    removeEventListener('keydown',requestSurface);
  }
  function startOnScroll(){if(Math.abs(scrollY)>12)requestSurface()}
  function startOnPointer(e){if(e.pointerType!=='touch')requestSurface()}
  if(reduced.matches)root.dataset.surface='fallback';
  else{
    addEventListener('scroll',startOnScroll,{passive:true});
    addEventListener('pointerdown',requestSurface,{passive:true});
    addEventListener('pointermove',startOnPointer,{passive:true});
    addEventListener('keydown',requestSurface);
    startOnScroll();
  }
})();
