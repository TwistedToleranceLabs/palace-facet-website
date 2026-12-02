import * as THREE from "three";

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function mat(color, extra = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    metalness: extra.metalness ?? 0.28,
    roughness: extra.roughness ?? 0.52,
    emissive: extra.emissive ?? 0x000000,
    emissiveIntensity: extra.emissiveIntensity ?? 0,
    side: extra.side ?? THREE.FrontSide,
    flatShading: extra.flat ?? false
  });
}

function compass(metal, accent, scale = 1) {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.05, 12, 80), metal);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  const inner = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.032, 10, 64), metal);
  inner.rotation.x = Math.PI / 2;
  g.add(inner);

  const spike = (len, rad, material, yaw) => {
    const pivot = new THREE.Group();
    pivot.rotation.y = yaw;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(rad, len, 4), material);
    tip.rotation.x = Math.PI / 2;
    tip.position.z = len * 0.42;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.85, len * 0.38, 4), material);
    tail.rotation.x = -Math.PI / 2;
    tail.position.z = -len * 0.12;
    pivot.add(tip, tail);
    g.add(pivot);
  };
  spike(2.2, 0.2, accent, 0);
  spike(1.75, 0.15, metal, Math.PI / 2);
  spike(1.75, 0.15, metal, Math.PI);
  spike(1.75, 0.15, metal, -Math.PI / 2);
  for (let i = 0; i < 4; i++) spike(1.05, 0.08, metal, Math.PI / 4 + i * Math.PI / 2);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 24), accent);
  g.add(hub);
  const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 16), metal);
  g.add(hole);
  g.scale.setScalar(scale);
  return g;
}

function plate(text, w = 256, h = 128) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#161616";
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "#d8d4cc";
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.fillStyle = "#eeeae2";
  ctx.font = `600 ${w > 300 ? 36 : 32}px "IBM Plex Sans", sans-serif`;
  ctx.fillText(text, 22, h * 0.62);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.PlaneGeometry((w / 256) * 0.9, (h / 128) * 0.45),
    new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })
  );
}

function shingleRoof(shingleMat, cols, rows) {
  const geo = new THREE.BoxGeometry(0.4, 0.03, 0.26);
  const mesh = new THREE.InstancedMesh(geo, shingleMat, cols * rows);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let n = 0;
  for (let z = 0; z < rows; z++) {
    for (let x = 0; x < cols; x++) {
      dummy.position.set((x - cols / 2) * 0.42 + (z % 2) * 0.2, 0, (z - rows / 2) * 0.2);
      dummy.rotation.set(0, (Math.random() - 0.5) * 0.05, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(n, dummy.matrix);
      const g = 0.18 + Math.random() * 0.14;
      color.setRGB(g * 1.15, g * 0.95, g * 0.82);
      mesh.setColorAt(n, color);
      n++;
    }
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}

function inspectScene(scene, camera, renderer) {
  // Keep the original scroll-scrubbed roof fly-through; replace only its attic destination.
  const hint = document.getElementById("inspectHint");
  const stage = hint.closest(".gl-stage");
  const pin = stage.closest(".gl-pin");
  const video = document.createElement("video");
  video.src = "media/fly-through.mp4";
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.setAttribute("playsinline", "");
  video.setAttribute("muted", "");
  video.load();
  video.play().then(() => video.pause()).catch(() => {});
  const vtex = new THREE.VideoTexture(video);
  vtex.colorSpace = THREE.SRGBColorSpace;
  vtex.minFilter = THREE.LinearFilter;
  vtex.magFilter = THREE.LinearFilter;
  vtex.generateMipmaps = false;

  // A high-resolution, neutrally lit photographic plate retains real material
  // texture. The fragment shader supplies the live, physically inspired beam.
  let ready = false, holeReady = false, failed = false;
  const photo = new THREE.TextureLoader().load(
    "media/attic-inspection-v1.webp",
    () => { ready = true; },
    undefined,
    () => { failed = true; }
  );
  photo.colorSpace = THREE.NoColorSpace;
  photo.minFilter = THREE.LinearFilter;
  photo.magFilter = THREE.LinearFilter;
  const aperture = new THREE.TextureLoader().load("media/aperture-inspection-v1.webp", () => { holeReady = true; }, undefined, () => { failed = true; });
  aperture.colorSpace = THREE.SRGBColorSpace;
  aperture.minFilter = THREE.LinearFilter;
  aperture.magFilter = THREE.LinearFilter;
  // A matched close photograph and a feathered local opening plate keep the
  // surrounding clay fixed while the chipped crater opens into a real void.
  let crackReady=false,openingReady=false;
  const crackPlate=new THREE.TextureLoader().load("media/tile-crack-closed-v2.webp",()=>{crackReady=true;});
  const openingPlate=new THREE.TextureLoader().load("media/tile-aperture-rim-v3.png",()=>{openingReady=true;});
  for(const tex of [crackPlate,openingPlate]){
    tex.colorSpace=THREE.NoColorSpace;tex.minFilter=THREE.LinearFilter;tex.magFilter=THREE.LinearFilter;
    tex.generateMipmaps=false;
  }
  const target = new THREE.Vector2(0.50, 0.50);
  const beam = target.clone();
  const stain = new THREE.Vector2(0.65, 0.605);
  const stainScreen = new THREE.Vector2();
  let active = false, found = false, fullLight = false;
  let dwell = 0, lastT = 0, peek = 0, full = 0;
  const smooth = (a,b,x) => { const u = THREE.MathUtils.clamp((x-a)/(b-a),0,1); return u*u*(3-2*u); };
  const hud = document.createElement("div");
  hud.className = "attic-hud";
  hud.hidden = true;
  hud.innerHTML = '<div class="attic-hud__label"><span class="attic-hud__dot"></span> Inside the attic <span class="attic-hud__demo">Illustrative inspection</span></div>' +
    '<div class="attic-hud__title">Look closer.</div>' +
    '<p class="attic-hud__copy" role="status" aria-live="polite">Sweep your flashlight across the rafters and insulation. Can you find the moisture stain?</p>' +
    '<div class="attic-hud__tools"><span class="attic-hud__control">Move cursor / tap / arrow keys</span><button class="attic-hud__toggle" type="button" aria-pressed="false">Show all</button></div>';
  stage.append(hud);
  const label = hud.querySelector(".attic-hud__label");
  const title = hud.querySelector(".attic-hud__title");
  const copy = hud.querySelector(".attic-hud__copy");
  const toggle = hud.querySelector(".attic-hud__toggle");
  stage.setAttribute("role", "region");
  stage.setAttribute("aria-label", "Interactive roof-to-attic inspection");
  stage.tabIndex = -1;

  function setFound(value) {
    if (found === value) return;
    found = value;
    hud.classList.toggle("attic-hud--found", value);
    title.textContent = value ? "Moisture trace located." : "Look closer.";
    copy.textContent = value
      ? "A small opening can let water reach roof decking and insulation. A closer inspection documents what is visible."
      : "Sweep your flashlight across the rafters and insulation. Can you find the moisture stain?";
  }
  function setFullLight(value) {
    fullLight = value;
    toggle.textContent = value ? "Flashlight mode" : "Show all";
    toggle.setAttribute("aria-pressed", String(value));
    if (value) setFound(true);
  }
  toggle.addEventListener("click", () => setFullLight(!fullLight));
  function aim(e) {
    if (e.target.closest?.(".attic-hud")) return;
    const r = stage.getBoundingClientRect();
    target.set(
      THREE.MathUtils.clamp((e.clientX-r.left)/Math.max(1,r.width),0,1),
      1-THREE.MathUtils.clamp((e.clientY-r.top)/Math.max(1,r.height),0,1)
    );
  }
  stage.addEventListener("pointermove", aim);
  stage.addEventListener("pointerdown", aim, {passive:true});
  stage.addEventListener("keydown", e => {
    if (!active || e.target !== stage) return;
    const step = e.shiftKey ? 0.09 : 0.035;
    if (e.key === "ArrowLeft") target.x -= step;
    else if (e.key === "ArrowRight") target.x += step;
    else if (e.key === "ArrowUp") target.y += step;
    else if (e.key === "ArrowDown") target.y -= step;
    else if (e.key === "Escape") { stage.blur(); return; }
    else return;
    e.preventDefault();
    target.x = THREE.MathUtils.clamp(target.x,0,1);
    target.y = THREE.MathUtils.clamp(target.y,0,1);
  });

  const uniforms = {
    tVideo: {value:vtex}, tPhoto: {value:photo}, tAperture: {value:aperture},
    tCrack: {value:crackPlate}, tOpening: {value:openingPlate},
    uCrackMix:{value:0}, uOpen:{value:0}, uMacroMix:{value:0}, uCrackFraming:{value:0}, uExposureMix:{value:0}, uDetailMix:{value:0},
    uCrackZoom:{value:1}, uCrackCenter:{value:new THREE.Vector2(.529054,.439790)},
    uMouse: {value:beam}, uAspect: {value:1.5}, uVidAspect: {value:1.5},
    uPhotoAspect: {value:1.5}, uCenterX: {value:0.5},
    uPeek: {value:0}, uFull: {value:0}, uAll: {value:0}, uAperture: {value:0}, uHoleZoom: {value:1.6}
  };
  const compMat = new THREE.ShaderMaterial({
    uniforms, depthTest:false, depthWrite:false,
    vertexShader: `
      varying vec2 vUv;
      void main() { vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }
    `,
    fragmentShader: `
      uniform sampler2D tVideo;
      uniform sampler2D tPhoto;
      uniform sampler2D tAperture;
      uniform sampler2D tCrack;
      uniform sampler2D tOpening;
      uniform float uCrackMix,uOpen,uMacroMix,uCrackFraming,uCrackZoom,uExposureMix,uDetailMix;
      uniform vec2 uCrackCenter;
      uniform vec2 uMouse;
      uniform float uAspect,uVidAspect,uPhotoAspect,uCenterX,uPeek,uFull,uAll,uAperture,uHoleZoom;
      varying vec2 vUv;
      vec3 displayRGB(vec3 c) {
        return mix(12.92*c,1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-.055,step(vec3(.0031308),c));
      }
      vec3 linearRGB(vec3 c) {
        return mix(c/12.92,pow((max(c,vec3(0.0))+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));
      }
      void main() {
        // Retain the previous video framing and its unmodified photographic colors.
        vec2 vu=vUv;
        if(uAspect>uVidAspect) vu.x=(vUv.x-.5)/(uVidAspect/uAspect)+.5;
        else vu.y=(vUv.y-.5)/(uAspect/uVidAspect)+.5;
        bool inVideo=vu.x>=0.0 && vu.x<=1.0 && vu.y>=0.0 && vu.y<=1.0;
        vec3 vid=inVideo?texture2D(tVideo,vu).rgb:vec3(0.0);
        // Use a clean, genuinely photographic macro at the pause. Aspect-correct
        // cover coordinates and centered scaling avoid the old edge stretching.
        vec2 coverOffset=vUv-.5;
        if(uAspect>1.5) coverOffset.y*=1.5/uAspect;
        else coverOffset.x*=uAspect/1.5;
        vec2 apertureCenter=vec2(.47,.465);
        vec2 hu=coverOffset/uHoleZoom+apertureCenter;
        vec3 clay=texture2D(tAperture,hu).rgb;
        vec3 exterior=mix(vid,clay,uAperture);
        float visibleAperture=uAperture;
        if(uCrackMix>.0001){
          // Register the new photograph with the last video frame, then
          // advance a continuous camera instead of seeking new video frames.
          vec2 chipOffset=mix(vu-.5,coverOffset,uCrackFraming);
          vec2 cu=uCrackCenter+chipOffset/uCrackZoom;
          vec2 holeCenter=vec2(910./1536.,1.-685./1024.);
          float valid=step(0.,cu.x)*step(cu.x,1.)*step(0.,cu.y)*step(cu.y,1.);
          vec3 chip=texture2D(tCrack,clamp(cu,0.,1.)).rgb*valid;
          // One photographic cavity for the entire approach. Only the actual
          // cut wall and cavity grow; the original weathered tile is stationary.
          const float apertureScale=.28;
          vec2 macroUV=apertureCenter+(cu-holeCenter)/apertureScale;
          // Screen-independent detail sampled from intact, weathered clay in
          // the very same macro photograph, to bridge the close image's
          // magnification without a soft ring around the high-detail cut wall.
          vec2 grainTile=1.-abs(mod(macroUV*vec2(4.8,3.2),2.)-1.);
          vec2 grainUV=vec2((.5+319.*grainTile.x)/1536.,1.-(.5+319.*grainTile.y)/1024.);
          float grain=texture2D(tOpening,grainUV).b-128./255.;
          chip=clamp(chip+vec3(grain)*uDetailMix,0.,1.);
          float growth=mix(.28,1.,uOpen);
          vec2 grownUV=apertureCenter+(macroUV-apertureCenter)/growth;
          vec3 rim=vec3(0.);
          if(all(greaterThanEqual(grownUV,vec2(0.)))&&all(lessThanEqual(grownUV,vec2(1.)))) {
            rim=texture2D(tOpening,grownUV).rgb;
            vec3 cutWall=displayRGB(texture2D(tAperture,grownUV).rgb);
            // Restrict feathering to the fracture's actual irregular contour.
            // The outer band gradually returns to the original tile's grain.
            float rimWeight=rim.r*(1.-.45*rim.g)*smoothstep(.015,.23,uOpen);
            chip=mix(chip,cutWall,rimWeight);
          }
          vec3 macroClay=texture2D(tAperture,clamp(macroUV,0.,1.)).rgb;
          // Only switch to the full-frame macro once it covers the viewport;
          // no rectangular patch edge or shifting texture scale can be seen.
          vec3 macroDisplay=displayRGB(macroClay);
          vec3 macroScene=mix(chip,macroDisplay,uMacroMix);
          // Apply a unified exposure curve across the entire tile, not a
          // separately darkened section around the opening.
          macroScene=mix(macroScene,linearRGB(macroScene),uExposureMix);
          exterior=mix(vid,macroScene,uCrackMix);
          clay=macroClay;
          visibleAperture=mix(rim.r,1.,uMacroMix)*uCrackMix;
        }
        float clayLuma=dot(clay,vec3(.299,.587,.114));
        // Light passes through the black fracture only, never across the clay rim.
        float apertureMask=(1.0-smoothstep(.012,.048,clayLuma))*uPeek*visibleAperture;
        float reveal=max(apertureMask,uFull);
        if(reveal<.001) { gl_FragColor=vec4(exterior,1.0); return; }

        // Cover the screen with the photo without stretching its geometry.
        vec2 auv=vUv;
        if(uAspect>uPhotoAspect) auv.y=(vUv.y-.5)*(uPhotoAspect/uAspect)+.5;
        else auv.x=(vUv.x-.5)*(uAspect/uPhotoAspect)+uCenterX;
        vec3 tex=texture2D(tPhoto,auv).rgb;
        vec3 linear=pow(max(tex,vec3(0.0)),vec3(2.2));
        // Screen-aspect-correct, near-instant cursor tracking: round flashlight,
        // bright center, smooth penumbra and a very low ambient exposure.
        vec2 delta=(vUv-uMouse)*vec2(uAspect,1.0);
        float dist=length(delta);
        float core=exp(-dist*dist*16.5);
        float edge=1.0-smoothstep(.12,.315,dist);
        float cone=core*edge;
        vec3 ambient=vec3(.007,.010,.013);
        vec3 incident=ambient+cone*vec3(1.17,1.08,.94);
        incident=mix(incident,vec3(.87,.91,.94),uAll);
        vec3 lit=pow(clamp(linear*incident,0.0,1.0),vec3(1.0/2.2));
        gl_FragColor=vec4(mix(exterior,lit,reveal),1.0);
      }
    `
  });
  const compScene = new THREE.Scene();
  const compCam = new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  compScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),compMat));

  function inspectionProgress(raw) {
    // The longer pin creates an inspection dwell without slowing the original
    // roof push-in: progress stays based on its previous 220/160vh travel.
    if(reduced)return 1;
    const mobile=window.matchMedia("(max-width: 900px)").matches;
    const travel=Math.max(1,pin.offsetHeight-window.innerHeight);
    const base=window.innerHeight*(mobile?1.6:2.2);
    const hold=window.innerHeight*(mobile?.45:.55);
    const scroll=raw*travel;
    // Give the opening its own scroll travel without changing the earlier
    // roof shot, peek dwell or subsequent attic flight.
    const start=base*.575;
    const extra=window.innerHeight*(mobile?.28:.35);
    const stop=base*.72+extra;
    if(scroll<start)return scroll/base;
    if(scroll<stop)return .575+(scroll-start)/Math.max(1,stop-start)*(.72-.575);
    if(scroll<stop+hold)return .72;
    return THREE.MathUtils.clamp((scroll-extra-hold)/base,0,1);
  }

  // These registered coordinates reproduce the previous video's camera on
  // its exact close-up photograph; only the final approach is newly animated.
  const crackCamera=[
    [.570,1.172388,.522108,.450254],
    [.575,1.207483,.525638,.445076],
    [.580,1.244127,.529054,.439790],
    [.585,1.282380,.532359,.434437],
    [.590,1.322308,.535552,.429057],
    [.595,1.363976,.538636,.423688],
    [.600,1.407455,.541611,.418365],
    [.610,1.500138,.547242,.407992],
    [.620,1.600967,.552462,.398189],
    [.630,1.710599,.557290,.389168],
    [.640,1.829738,.561745,.381102],
    [.650,1.959136,.565849,.374124]
  ];
  const hermite=(a,b,da,db,x,span)=>{
    const x2=x*x,x3=x2*x;
    return (2*x3-3*x2+1)*a+(x3-2*x2+x)*da*span+(-2*x3+3*x2)*b+(x3-x2)*db*span;
  };
  function setCrackCamera(p){
    let z,cx,cy;
    if(p<=.65){
      let i=0;
      while(i<crackCamera.length-2&&p>crackCamera[i+1][0])i++;
      const a=crackCamera[i],b=crackCamera[i+1];
      const q=THREE.MathUtils.clamp((p-a[0])/(b[0]-a[0]),0,1);
      z=Math.exp(THREE.MathUtils.lerp(Math.log(a[1]),Math.log(b[1]),q));
      cx=THREE.MathUtils.lerp(a[2],b[2],q);cy=THREE.MathUtils.lerp(a[3],b[3],q);
    }else{
      const q=THREE.MathUtils.clamp((p-.65)/.07,0,1);
      z=Math.exp(hermite(Math.log(1.959136),Math.log(1.6/.28),6.83,0,q,.07));
      cx=hermite(.565849,910/1536,.4104,0,q,.07);
      cy=hermite(.374124,1-685/1024,-.6978,0,q,.07);
    }
    uniforms.uCrackZoom.value=z;
    uniforms.uCrackCenter.value.set(cx,cy);
  }

  return {
    ownLights:true,
    update(t,state) {
      const p=inspectionProgress(state.progress);
      const dt=Math.min(.10,Math.max(0,t-lastT)); lastT=t;
      if(video.readyState>=2 && Number.isFinite(video.duration) && video.duration>0) {
        const want=Math.min(video.duration*.985,p*video.duration);
        if(Math.abs(video.currentTime-want)>.035 && !video.seeking) {
          try { video.currentTime=want; } catch(e) {}
        }
        uniforms.uVidAspect.value=video.videoWidth&&video.videoHeight?video.videoWidth/video.videoHeight:1.5;
      }
      beam.lerp(target, reduced?1:1-Math.exp(-Math.max(dt,.016)*28));
      const hasAssets=ready&&holeReady;
      const bridgeReady=hasAssets&&crackReady&&openingReady;
      const crackMix=bridgeReady&&p<.72?smooth(.575,.600,p):0;
      uniforms.uCrackMix.value=crackMix;
      uniforms.uOpen.value=bridgeReady?smooth(.598,.642,p):0;
      uniforms.uMacroMix.value=bridgeReady?smooth(.692,.720,p):0;
      uniforms.uExposureMix.value=bridgeReady?smooth(.652,.720,p):0;
      uniforms.uDetailMix.value=bridgeReady?.82*smooth(.635,.683,p):0;
      uniforms.uCrackFraming.value=bridgeReady?smooth(.600,.673,p):0;
      if(crackMix>0)setCrackCamera(p);
      stage.dataset.inspectProgress=p.toFixed(5);
      stage.dataset.crackOpening=uniforms.uOpen.value.toFixed(5);
      const apertureAmount=hasAssets?(bridgeReady?(p>=.72?1:0):smooth(.665,.72,p)):0;
      peek=hasAssets?smooth(.68,.72,p):0;
      full=hasAssets?smooth(.845,.91,p):0;
      uniforms.uAperture.value=apertureAmount;
      uniforms.uHoleZoom.value=1.12+.48*smooth(.665,.72,p)+5.8*smooth(.72,.875,p);
      uniforms.uPeek.value=peek;
      uniforms.uFull.value=full;
      uniforms.uAll.value=THREE.MathUtils.lerp(uniforms.uAll.value,fullLight?1:0,reduced?1:.18);

      const nextActive=hasAssets && (peek>.85 || reduced);
      if(nextActive!==active) {
        active=nextActive; hud.hidden=!active;
        stage.classList.toggle("is-attic",active);
        stage.tabIndex=active?0:-1;
        if(!active && stage===document.activeElement) stage.blur();
      }
      const phase=full>.70?"Inside the attic":"Peek through the opening";
      if(active && label.dataset.phase!==phase) {
        label.dataset.phase=phase;
        label.innerHTML='<span class="attic-hud__dot"></span> '+phase+' <span class="attic-hud__demo">Illustrative inspection</span>';
      }
      if(p<.65) { dwell=0; if(found)setFound(false); if(fullLight)setFullLight(false); }
      if(active && !found) {
        const aspect=uniforms.uAspect.value, photoAspect=uniforms.uPhotoAspect.value;
        stainScreen.copy(stain);
        if(aspect>photoAspect) stainScreen.y=(stain.y-.5)/(photoAspect/aspect)+.5;
        else stainScreen.x=(stain.x-uniforms.uCenterX.value)/(aspect/photoAspect)+.5;
        const d=Math.hypot((beam.x-stainScreen.x)*aspect,beam.y-stainScreen.y);
        dwell=d<.16 ? dwell+dt : Math.max(0,dwell-dt*2);
        if(dwell>.28) setFound(true);
      }
      if(hint) {
        const txt=failed&&p>.7?"Attic preview unavailable":p<.68?"Scroll — push in on the hail strike":active?phase:"Through the opening";
        if(hint.textContent!==txt)hint.textContent=txt;
      }
    },
    compose(renderer) {
      const a=Math.max(1,renderer.domElement.width)/Math.max(1,renderer.domElement.height);
      uniforms.uAspect.value=a;
      // Keep the stain safely inside narrow mobile portrait framing.
      const half=Math.min(.5,a/(2*uniforms.uPhotoAspect.value));
      uniforms.uCenterX.value=THREE.MathUtils.clamp(a<.9?.57:.5,half,1-half);
      renderer.setRenderTarget(null);
      renderer.setClearColor(0x000000,1);
      renderer.render(compScene,compCam);
      if (video.readyState >= 2 || (ready && active)) stage.classList.add("inspect-is-ready");
    }
  };
}



function tarpScene(scene, camera, renderer) {
  const stage=renderer.domElement.closest('[data-gl="tarp"]');
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5,2200/Math.max(1,stage.clientWidth)));
  // Compatibility guard for cached HTML from the previous release.
  if(!stage.closest('.gl-pin')){
    stage.closest('.band')?.classList.add('band-tarp');
    stage.classList.add('gl-stage--tarp');
    const wrap=document.createElement('div');wrap.className='gl-pin';
    stage.before(wrap);wrap.append(stage);
  }
  let hud=stage.querySelector('.tarp-hud');
  if(!hud){
    stage.querySelector('.gl-hint')?.remove();
    hud=document.createElement('div');hud.className='tarp-hud';
    hud.innerHTML='<div class="tarp-hud__eyebrow"><span class="tarp-hud__label"></span><span class="tarp-hud__demo">Illustrative sequence</span></div><div class="tarp-hud__title"></div><p class="tarp-hud__copy"></p><div class="tarp-hud__progress" aria-hidden="true"><span></span></div><p class="tarp-hud__instruction"></p>';
    stage.append(hud);
  }
  const label=hud.querySelector('.tarp-hud__label');
  const title=hud.querySelector('.tarp-hud__title');
  const copy=hud.querySelector('.tarp-hud__copy');
  const bar=hud.querySelector('.tarp-hud__progress > span');
  const instruction=hud.querySelector('.tarp-hud__instruction');
  const steps=[
    ['01 / 04 · The impact','Storm damage.','A fallen limb has punctured the roof.'],
    ['02 / 04 · The opening','Damage exposed.','With the limb clear, the opening is visible.'],
    ['03 / 04 · Temporary protection','Cover the opening.','The tarp settles beneath the uphill shingle course.'],
    ['04 / 04 · Temporary protection','Secured in place.','Cap nails secure the tarp along the edges. Temporary, not a permanent repair.']
  ];
  const loader=new THREE.TextureLoader();
  const placeholder=new THREE.DataTexture(new Uint8Array([18,21,18,255]),1,1);
  placeholder.needsUpdate=true;
  const alphaPlaceholder=new THREE.DataTexture(new Uint8Array([0,0,0,0]),1,1);
  alphaPlaceholder.needsUpdate=true;
  const uniforms={
    uMaster:{value:placeholder},uTreeLayer:{value:alphaPlaceholder},uFabric:{value:placeholder},
    uProgress:{value:0},uAspect:{value:1.5},uTreeReady:{value:0},uFabricReady:{value:0}
  };
  let masterReady=false,treeReady=false,fabricReady=false,lastPhase=-1,lastComplete=false;
  let displayProgress=null,lastT=0,lastDraw=-1,lastW=0,lastH=0,lastAssetMask=-1;
  renderer.domElement.addEventListener("webglcontextrestored",()=>{lastDraw=-1;});
  function load(path,key,onReady){
    loader.load(path,tex=>{
      tex.minFilter=THREE.LinearMipmapLinearFilter;tex.magFilter=THREE.LinearFilter;
      tex.generateMipmaps=true;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());uniforms[key].value=tex;onReady();
      if(masterReady&&treeReady&&fabricReady)stage.classList.add('tarp-is-ready');
    },undefined,()=>stage.classList.add('tarp-media-error'));
  }
  load('media/tarp-house-master-v3.webp','uMaster',()=>masterReady=true);
  load('media/tarp-tree-layer-v3.webp','uTreeLayer',()=>{treeReady=true;uniforms.uTreeReady.value=1;});
  load('media/tarp-fabric-v2.webp','uFabric',()=>{fabricReady=true;uniforms.uFabricReady.value=1;});
  const material=new THREE.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:`
      varying vec2 vUv;
      void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader:`
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uMaster,uTreeLayer,uFabric;
      uniform float uProgress,uAspect,uTreeReady,uFabricReady;

      vec3 photo(sampler2D t,vec2 xy){return texture2D(t,vec2(clamp(xy.x,0.,1.),1.-clamp(xy.y,0.,1.))).rgb;}
      // Inverse rigid transform in physical image space.  The same
      // isolated tree moves continuously; there are no video seeks or
      // image swaps to introduce changing roof geometry.
      vec2 treeCoords(vec2 world,float p){
        vec2 pivot=vec2(74./1536.,864./1024.);
        float turn=smoothstep(.025,.39,p);
        float withdraw=smoothstep(.20,.35,p);
        float angle=-1.04*turn;
        vec2 offset=vec2(-.52*withdraw,-.025*smoothstep(.035,.19,p)-.11*withdraw);
        vec2 delta=(world-pivot-offset)*vec2(1.5,1.);
        float c=cos(angle),sn=sin(angle);
        vec2 q=vec2(c*delta.x+sn*delta.y,-sn*delta.x+c*delta.y);
        return pivot+q/vec2(1.5,1.);
      }
      vec4 treeSample(vec2 xy){
        if(xy.x<0.||xy.x>1.||xy.y<0.||xy.y>1.)return vec4(0.);
        return texture2D(uTreeLayer,vec2(xy.x,1.-xy.y));
      }
      vec2 tarpUV(vec2 p){
        float w=1.+.20835058*p.x+.78247813*p.y;
        return vec2(3.86848961*p.x+.04214041*p.y-1.24758658,
                    .12737025*p.x+5.18915813*p.y-1.70278465)/w;
      }
      vec3 cap(vec3 col,vec2 uv,vec2 pos,float rank,float p){
        float seat=smoothstep(.80+rank*.125,.823+rank*.125,p);
        if(seat<=0.)return col;
        vec2 center=pos-vec2(0.,.018*(1.-seat));
        vec2 d=(uv-center)/vec2(.0045,.0060);
        float r=length(d);
        float shade=(1.-smoothstep(.72,1.40,length(d-vec2(.30,.38))))*.54;
        col*=1.-shade*seat;
        float mask=1.-smoothstep(.77,1.07,r);
        vec3 plastic=mix(vec3(.39,.40,.38),vec3(.83,.83,.76),clamp(.65-.38*d.y-.22*d.x,0.,1.));
        float head=1.-smoothstep(.18,.31,length(d));
        plastic=mix(plastic,vec3(.29,.30,.29),head*.87);
        return mix(col,plastic,mask*seat);
      }
      void main(){
        float p=uProgress;
        vec2 screen=vec2(vUv.x,1.-vUv.y);
        // A portrait display preserves the whole property in a 3:2 photo window.
        // The dark frame is intentional; it never stretches the house or the roof.
        float portrait=1.-step(1.12,uAspect);
        float fitAspect=mix(1.5,1.06,smoothstep(.43,.91,p));
        float fitH=min(1.,uAspect/fitAspect);
        vec2 uv=mix(screen,vec2(screen.x,(screen.y-.435)/fitH+.5),portrait);
        if(uv.y<0.||uv.y>1.){
          float glow=1.-smoothstep(.0,.8,abs(screen.y-.435));
          gl_FragColor=vec4(vec3(.038,.043,.037)+glow*vec3(.021,.025,.017),1.);return;
        }
        float travel=smoothstep(.29,.94,p);
        float zoom=mix(1.,1536./660.,travel);
        vec2 dims=vec2(mix(1.,fitAspect/1.5,portrait),mix(min(1.,1.5/uAspect),1.,portrait))/zoom;
        vec2 center=mix(vec2(.5,.5),vec2(1082./1536.,322./1024.),travel);
        center=clamp(center,dims*.5,vec2(1.)-dims*.5);
        vec2 world=center+(uv-.5)*dims;
        // One master photograph at every zoom level.  The ridge, hips,
        // courses, eaves, windows and damage are never cross-faded or warped.
        vec3 base=photo(uMaster,world);
        if(p<.36&&uTreeReady>0.){
          float shadeStrength=.18*(1.-smoothstep(.02,.24,p));
          vec2 shadeUv=treeCoords(world-vec2(.004,.007),p);
          float shade=(treeSample(shadeUv+vec2(.002,.002)).a+
                       treeSample(shadeUv-vec2(.002,.002)).a)*.5;
          base*=1.-shade*shadeStrength;
          vec4 tree=treeSample(treeCoords(world,p));
          base=mix(base,tree.rgb,tree.a*uTreeReady);
        }
        vec2 detail=(world-vec2(752./1536.,102./1024.))/vec2(660./1536.,440./1024.);
        float inside=min(min(detail.x,detail.y),min(1.-detail.x,1.-detail.y));
        vec2 t=tarpUV(detail);
        float spread=smoothstep(.51,.79,p);
        float installed=smoothstep(.505,.535,p)*uFabricReady;
        // A small rolled leading edge travels downhill; the covered roof
        // remains completely fixed while the material unfolds over it.
        float leading=.018+.982*spread;
        leading+=sin(t.x*18.+spread*11.)*.009*(1.-spread)*sin(spread*3.14159);
        float tuck=.004+.0015*sin(t.x*49.);
        float sd=max(max(-t.x,t.x-1.),max(tuck-t.y,t.y-leading));
        if(installed>0.&&sd<.027&&inside>-.001){
          float shadow=(1.-smoothstep(.001,.022,sd))*installed;
          base*=1.-.29*shadow;
          float cover=(1.-smoothstep(-.002,.002,sd))*installed;
          float ripple=sin(t.x*12.+t.y*31.-spread*11.)*.006*(1.-spread);
          vec3 fabric=photo(uFabric,vec2(t.x,t.y+ripple));
          fabric*=vec3(.91,.94,.94);
          float side=min(t.x,1.-t.x);
          float hem=1.-smoothstep(.008,.029,min(side,1.-t.y));
          fabric*=1.-hem*.20;
          float stitch=1.-smoothstep(.002,.004,abs(side-.014));
          fabric+=stitch*vec3(.024,.035,.043);
          // Occlusion under the existing uphill shingle lap.
          fabric*=mix(.44,1.,smoothstep(tuck,tuck+.026,t.y));
          float curl=1.-smoothstep(.003,.036,abs(t.y-leading+.010));
          curl*=1.-smoothstep(.88,1.,spread);
          fabric=mix(fabric,fabric*1.23+vec3(.01,.021,.028),curl*.68);
          // One small plastic-cap nail per visible course on both sides;
          // a final row along the downhill hem. They seat after the fabric.
          float row=clamp(floor((t.y-.06)/.101+.5),0.,9.);
          float ny=.06+row*.101;
          float sx=t.x<.5?.022:.978;
          fabric=cap(fabric,t,vec2(sx,ny),row/9.*.78+(t.x<.5?0.:.06),p);
          float bx=clamp(floor((t.x-.035)/.133+.5),0.,7.);
          fabric=cap(fabric,t,vec2(.035+bx*.133,.976),.77+bx/7.*.23,p);
          base=mix(base,fabric,cover);
        }
        gl_FragColor=vec4(clamp(base,0.,1.),1.);
      }
    `
  });
  const compScene=new THREE.Scene();
  const compCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  compScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material));
  return {
    ownLights:true,
    update(t,state){
      const target=reduced?1:state.progress;
      // Frame-rate-independent easing absorbs mouse-wheel/scroll step
      // granularity.  It settles exactly at the stop and reverses smoothly.
      if(displayProgress===null||reduced)displayProgress=target;
      else {
        const dt=Math.max(.001,Math.min(.08,t-lastT));
        displayProgress+=(target-displayProgress)*(1-Math.exp(-18*dt));
        if(Math.abs(target-displayProgress)<.00025)displayProgress=target;
      }
      lastT=t;
      const p=displayProgress;
      uniforms.uProgress.value=p;
      stage.dataset.tarpProgress=p.toFixed(5);
      const phase=p<.34?0:p<.51?1:p<.80?2:3;
      const complete=p>=.951;
      if(phase!==lastPhase||complete!==lastComplete){
        lastPhase=phase;lastComplete=complete;label.textContent=steps[phase][0];
        title.textContent=phase===3&&!complete?'Securing the tarp.':steps[phase][1];
        copy.textContent=phase===3&&!complete?'Small cap nails seat along the shingle courses and downhill edge.':steps[phase][2];
        instruction.textContent=complete?'Scroll to continue · Scroll back to replay':'Scroll to follow the sequence';
        stage.dataset.tarpPhase=String(phase+1);
      }
      bar.style.transform='scaleX('+p.toFixed(4)+')';
      stage.dataset.tarpReady=masterReady&&treeReady&&fabricReady?'true':'false';
    },
    compose(r){
      const w=Math.max(1,r.domElement.width),h=Math.max(1,r.domElement.height);
      const assetMask=(masterReady?1:0)+(treeReady?2:0)+(fabricReady?4:0);
      const draw=uniforms.uProgress.value;
      // Photograph is stationary when the visitor stops scrolling: no GPU
      // work is needed until the scroll value, viewport, or assets change.
      if(draw===lastDraw&&w===lastW&&h===lastH&&assetMask===lastAssetMask)return;
      lastDraw=draw;lastW=w;lastH=h;lastAssetMask=assetMask;
      uniforms.uAspect.value=w/h;
      r.setRenderTarget(null);r.setClearColor(0x0e100e,1);r.render(compScene,compCam);
    }
  };
}


function trustScene(scene, camera, renderer) {
  const stage = document.querySelector('.gl-stage--trust');
  // Older cached markup can still use the previous scene until the page refreshes.
  if (!stage || !stage.querySelector('.trust-instrument')) return legacyTrustScene(scene,camera);
  const label = stage.querySelector('.trust-hud__label');
  const title = stage.querySelector('.trust-hud__title');
  const copy = stage.querySelector('.trust-hud__copy');
  const meter = stage.querySelector('.trust-hud__meter span');
  const PI = Math.PI;
  const A = 1672/941;
  const clamp = (x,a=0,b=1)=>Math.max(a,Math.min(b,x));
  const smooth=(a,b,x)=>{const q=clamp((x-a)/(b-a));return q*q*(3-2*q);};
  const lerp=(a,b,q)=>a+(b-a)*q;
  const show=(p,a,b,c,d)=>smooth(a,b,p)*(1-smooth(c,d,p));
  let houseReady=false, atlasReady=false, assetFailed=false, rendered=false;
  const loader = new THREE.TextureLoader();
  const house = loader.load('media/trust-house-v1.webp',()=>{houseReady=true;},undefined,()=>{assetFailed=true;});
  const atlas = loader.load('media/trust-actors-v1.webp',()=>{atlasReady=true;},undefined,()=>{assetFailed=true;});
  let skyReady=false;
  const stormSky=loader.load('media/trust-storm-v1.webp',()=>{skyReady=true;});
  for(const texture of [house,atlas,stormSky]){
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.minFilter=THREE.LinearFilter;
    texture.magFilter=THREE.LinearFilter;
    texture.generateMipmaps=false;
  }
  const world = new THREE.Scene();
  world.background = new THREE.Color(0x101817);
  const view = new THREE.OrthographicCamera(-A/2,A/2,.5,-.5,.1,100);
  view.position.z=10;
  const photograph = new THREE.Mesh(new THREE.PlaneGeometry(A,1),
    new THREE.MeshBasicMaterial({map:house,toneMapped:false,depthTest:false,depthWrite:false}));
  photograph.renderOrder=0;
  world.add(photograph);
  const stormPlane=new THREE.Mesh(new THREE.PlaneGeometry(A,1),new THREE.MeshBasicMaterial({map:stormSky,transparent:true,opacity:0,depthWrite:false,depthTest:false,toneMapped:false}));
  stormPlane.renderOrder=.5;world.add(stormPlane);
  stormPlane.visible=false;

  // All actors are registered to the exact same photograph. No independent
  // house frames, perspective morphing or cross-faded architectural geometry.
  const slots = {
    whiteTruck:[8,8,407,420],grayTruck:[423,8,420,394],van:[851,8,380,420],
    walker:[1239,8,146,250],bundle:[8,436,150,250],
    supervisor:[166,436,95,250],hiVis:[269,436,106,250],
    ladderman:[383,436,162,250],kneeler:[553,436,250,209],
    ladder:[811,436,122,400],pallet:[941,436,400,344],
    tools:[8,844,400,209],bin:[416,844,400,370]
  };
  const actors={};
  function actor(name, shadowWeight=1) {
    const [x,y,w,h]=slots[name],geo=new THREE.PlaneGeometry(1,1);
    const uv=geo.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(x+.5+uv.getX(i)*(w-1))/1536,1-(y+.5+(1-uv.getY(i))*(h-1))/1222);
    const mat=new THREE.MeshBasicMaterial({map:atlas,transparent:true,
      depthTest:false,depthWrite:false,side:THREE.DoubleSide,toneMapped:false,opacity:0,alphaTest:.008});
    const mesh=new THREE.Mesh(geo,mat);
    const sm=new THREE.ShaderMaterial({
      transparent:true,depthTest:false,depthWrite:false,uniforms:{uOpacity:{value:0}},
      vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 vUv;uniform float uOpacity;void main(){vec2 d=(vUv-.5)*2.;float a=(1.-smoothstep(.08,1.,dot(d,d)))*uOpacity;gl_FragColor=vec4(.012,.017,.013,a);}'
    });
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1,1),sm);
    shadow.renderOrder=1;
    mesh.visible=shadow.visible=false;
    world.add(shadow,mesh);
    actors[name]={mesh,shadow,aspect:w/h,shadowWeight};
  }
  for(const n of Object.keys(slots))actor(n,n==='ladder'?.28:n==='pallet'?.85:1);
  const set=(name,x,y,height,alpha=1,flip=false,bob=0)=>{
    const a=actors[name],{mesh,shadow}=a;
    const visible=alpha>.003;
    mesh.visible=shadow.visible=visible;
    if (!visible) return;
    const width=height*a.aspect;
    mesh.material.opacity=alpha;
    mesh.scale.set(width*(flip?-1:1),height,1);
    mesh.position.set((x-.5)*A,.5-y+height/2+bob,.02);
    mesh.renderOrder=100+Math.round(y*1000);
    // A low, soft contact shadow travels with every asset; its direction
    // agrees with the sunlight in the base image.
    shadow.position.set((x-.5)*A-width*.09,.5-y+.001,.01);
    shadow.scale.set(width*1.18,Math.max(.009,height*.17),1);
    shadow.material.uniforms.uOpacity.value=alpha*.56*a.shadowWeight;
  };
  function vehicle(name,p,start,arrive,depart,end,x0,x1,parkY,scale=1) {
    const inQ=smooth(start,arrive,p),outQ=smooth(depart,end,p);
    const travel=inQ*(1-outQ);
    const y=lerp(1.23,parkY,travel);
    const x=lerp(x0,x1,travel);
    // Photographic perspective, larger at the street, smaller deep in the drive.
    const h=scale*(.112+.195*clamp(y-.64,0,.60));
    const showVehicle=(p>start&&p<end&&y-h<1.05)?1:0;
    set(name,x,y,h,showVehicle);
    return showVehicle&&y<1.0?1:0;
  }

  const renderTarget = new THREE.WebGLRenderTarget(2,2,{
    minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false,stencilBuffer:false
  });
  renderTarget.texture.colorSpace=THREE.LinearSRGBColorSpace;
  const weatherUniforms={
    tScene:{value:renderTarget.texture},uStorm:{value:0},uRush:{value:0},
    uFinal:{value:0},uTime:{value:0},uTravel:{value:0},uAspect:{value:1},
    uPortrait:{value:0},uPicture:{value:new THREE.Vector2(0,1)}
  };
  const finishMat = new THREE.ShaderMaterial({
    uniforms:weatherUniforms,depthTest:false,depthWrite:false,toneMapped:false,
    vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      varying vec2 vUv;
      uniform sampler2D tScene;
      uniform float uStorm,uRush,uFinal,uTime,uTravel,uAspect,uPortrait;
      uniform vec2 uPicture;
      float random2(vec2 a){return fract(sin(dot(a,vec2(27.172,113.95)))*43758.5453);}
      float rainLayer(vec2 p,float scale,float speed,float spread){
        vec2 cells=vec2((p.x+p.y*.35)*scale,(p.y+uTime*speed)*scale*.085);
        vec2 id=floor(cells),f=fract(cells);
        float r=random2(id);
        float x=.12+.76*r;
        float shaft=(1.-smoothstep(spread*.30,spread,abs(f.x-x)));
        float taper=smoothstep(0.,.16,f.y)*(1.-smoothstep(.52,.98,f.y));
        return shaft*taper*step(.58,r);
      }
      void main(){
        vec3 original=texture2D(tScene,vUv).rgb;
        // A continuous weather grade across the single set; everything in
        // the property responds to the same exposure and moving cloud light.
        float cloud=.965+.035*sin(vUv.x*5.2+uTravel*16.)+.018*cos(vUv.y*8.-uTravel*19.);
        vec3 daylight=original*mix(1.,cloud,uRush);
        vec3 wet=daylight*vec3(.34,.47,.64)+vec3(.007,.012,.022);
        wet=mix(wet,vec3(.037,.054,.076),.08);
        vec3 c=mix(daylight,wet,uStorm);
        float pic=mix(1.,smoothstep(uPicture.x,uPicture.x+.014,vUv.y)*
          (1.-smoothstep(uPicture.y-.014,uPicture.y,vUv.y)),uPortrait);
        vec2 q=vUv*vec2(uAspect,1.);
        float rain=rainLayer(q,104.,1.65,.071)*.66+rainLayer(q+vec2(.147,.061),62.,.94,.057)*.34;
        c=mix(c,vec3(.50,.67,.85),rain*uStorm*pic*.26);
        vec2 edge=(vUv-.5)*vec2(1.12,.87);
        c*=1.-.20*smoothstep(.20,.68,length(edge));
        // On portrait screens, the entire driveway remains visible in a
        // deliberate cinematic picture band instead of cropping the action.
        vec3 surround=mix(vec3(.008,.017,.018),vec3(.025,.039,.038),smoothstep(0.,.7,vUv.y));
        c=mix(surround,c,pic);
        // Quiet, dark editorial finish lets the material of the fixed mark
        // become the last thing the viewer sees.
        c=mix(c,vec3(.0055,.013,.014)+c*.13,uFinal*.965);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `
  });
  const finalScene=new THREE.Scene();
  const finalCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  finalScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),finishMat));

  const phases=[
    {until:.16,label:'01 / 04  •  THE AFTERMATH',title:'The storm passes.',copy:'Uncertainty is what remains.'},
    {until:.40,label:'02 / 04  •  THE ARRIVAL',title:'Everyone has a direction.',copy:'Different people. Different priorities.'},
    {until:.69,label:'03 / 04  •  THE NOISE',title:'The pressures change.',copy:'The condition of your property does not depend on who is looking.'},
    {until:2,label:'04 / 04  •  THE CONSTANT',title:'One unwavering standard.',copy:'The facts lead the way.'}
  ];
  let activePhase=-1, bearing=0,p=0,lastW=0,lastH=0;
  function setPhase(i){
    if(i===activePhase)return;
    activePhase=i;
    const q=phases[i];
    label.textContent=q.label;title.textContent=q.title;copy.textContent=q.copy;
    stage.dataset.trustPhase=String(i+1);
  }
  return {
    ownLights:true,
    update(t,state){
      p=reduced?1:clamp(state.progress);
      const storm=(1-smooth(.035,.24,p))*.91;
      stormPlane.visible=skyReady&&storm>.005;
      stormPlane.material.opacity=skyReady?Math.min(1,storm/.91):0;
      const rush=show(p,.18,.36,.64,.83);
      const final=smooth(.83,.995,p);
      let count=0;
      // Each vehicle moves forward into a real driveway bay and later backs
      // out along that same route. No spinning or dissolving cars across roofs.
      count+=vehicle('whiteTruck',p,.10,.29,.66,.79,.15,.202,.713,1.08);
      count+=vehicle('grayTruck',p,.22,.39,.74,.88,.30,.321,.718,1.01);
      count+=vehicle('van',p,.38,.51,.60,.70,.085,.105,.861,1.07);

      // Site equipment remains in a fixed footprint, with separate arrival
      // and pack-up windows. People use the walkway, driveway and front yard.
      set('ladder',.353,.647,.208,show(p,.28,.37,.68,.77));
      set('pallet',.359,.813,.056,show(p,.31,.42,.67,.78));
      set('tools',.404,.733,.043,show(p,.31,.38,.68,.78));
      set('bin',.083,.726,.076,show(p,.39,.47,.62,.70));
      const w=smooth(.24,.50,p), w2=smooth(.61,.76,p);
      const walkX=lerp(lerp(.284,.493,w),.365,w2), walkY=lerp(lerp(.755,.668,w),.707,w2);
      const pace=(p<.50||p>.61)?Math.sin(p*460)*.0012:0;
      set('walker',walkX,walkY,.102,show(p,.24,.31,.72,.80),p>.61,pace);
      const b=smooth(.36,.53,p);
      set('bundle',lerp(.385,.273,b),lerp(.827,.766,b),.112,show(p,.36,.42,.55,.60),false,Math.sin(p*530)*.0013);
      set('supervisor',.438+smooth(.43,.61,p)*.035,.704,.112,show(p,.32,.41,.68,.76));
      set('hiVis',.652-smooth(.42,.61,p)*.084,.678,.103,show(p,.40,.47,.66,.75));
      set('ladderman',lerp(.14,.31,smooth(.25,.44,p)),lerp(.81,.67,smooth(.25,.44,p)),.106,show(p,.25,.32,.47,.53),false,Math.sin(p*460)*.0012);
      set('kneeler',.388,.816,.072,show(p,.45,.53,.65,.73));
      weatherUniforms.uStorm.value=storm;
      weatherUniforms.uRush.value=rush;
      weatherUniforms.uFinal.value=final;
      weatherUniforms.uTravel.value=p;
      weatherUniforms.uTime.value=reduced?0:t%1000;
      const h=Math.max(1,stage.clientHeight), wv=Math.max(1,stage.clientWidth), portrait=wv/h<1.0;
      const uiMove=smooth(.78,.97,p);
      const x=portrait?50:lerp(69,50,uiMove);
      const y=portrait?lerp(25,36,uiMove):lerp(36,37,uiMove);
      const s=portrait?Math.min(wv*.57,h*.29):Math.min(wv*.30,h*.43);
      const size=s*lerp(1,1.11,uiMove);
      // Only the engraved OUTER dial can respond to the viewer. The original
      // compass rose has no transform or bearing change, at any input angle.
      const cursor=reduced?0:state.hover*(state.mx*29+state.my*8)*(1-uiMove);
      bearing=lerp(bearing,cursor,reduced?1:.30);
      const rotation=reduced?0:lerp(0,164,smooth(.02,.76,p))*(1-uiMove)+bearing;
      stage.style.setProperty('--trust-x',x+'%');
      stage.style.setProperty('--trust-y',y+'%');
      stage.style.setProperty('--trust-size',size+'px');
      stage.style.setProperty('--trust-dial',rotation.toFixed(3)+'deg');
      stage.style.setProperty('--trust-final',final.toFixed(4));
      stage.style.setProperty('--trust-caption-opacity',(1-smooth(.80,.90,p)).toFixed(4));
      stage.style.setProperty('--trust-title-opacity',smooth(.87,.985,p).toFixed(4));
      meter.style.transform='scaleX('+p.toFixed(4)+')';
      setPhase(phases.findIndex(x=>p<x.until));
      stage.dataset.trustProgress=p.toFixed(5);
      stage.dataset.trustVehicleCount=String(count);
      stage.dataset.trustBearing='0';
      stage.dataset.trustDial=rotation.toFixed(3);
    },
    compose(renderer){
      if(assetFailed||!houseReady||!atlasReady)return;
      const w=Math.max(1,renderer.domElement.width),h=Math.max(1,renderer.domElement.height);
      if(w!==lastW||h!==lastH){renderTarget.setSize(w,h);lastW=w;lastH=h;}
      const aspect=w/h,portrait=aspect<1.0;
      const push=1+.040*smooth(.12,.64,p)-.028*smooth(.76,.96,p);
      // Desktop uses a restrained optical push. A portrait view preserves
      // the entire driveway in a framed photo band under the compass.
      const viewH=(portrait?A/aspect*1.015:Math.min(1,A/aspect))/push;
      const viewW=viewH*aspect;
      view.left=-viewW/2;view.right=viewW/2;view.top=viewH/2;view.bottom=-viewH/2;
      view.position.x=portrait?-.012:-.018*smooth(.12,.36,p)*(1-smooth(.76,1,p));
      view.position.y=portrait?-.07*viewH:0;
      view.updateProjectionMatrix();
      const imageCenter=.5-view.position.y/viewH;
      weatherUniforms.uAspect.value=aspect;
      weatherUniforms.uPortrait.value=portrait?1:0;
      weatherUniforms.uPicture.value.set(imageCenter-.5/viewH,imageCenter+.5/viewH);
      renderer.setRenderTarget(renderTarget);
      renderer.render(world,view);
      renderer.setRenderTarget(null);
      renderer.render(finalScene,finalCam);
      if(!rendered){stage.classList.add('trust-is-ready');rendered=true;}
    }
  };
}


function legacyTrustScene(scene, camera) {
  camera.position.set(0.15, 1.7, 6.6);
  camera.lookAt(0, 0.55, 0);

  const steel = mat(0xd0cbc3, { metalness: 0.58, roughness: 0.3 });
  const brass = mat(0xcbb07a, { metalness: 0.72, roughness: 0.28, emissive: 0x3d2c12, emissiveIntensity: 0.16 });
  const mute = mat(0x3a3a3a, { roughness: 0.72, metalness: 0.12 });
  const paper = mat(0xefebe3, { roughness: 0.68, metalness: 0 });

  const ground = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 0.08, 64), mat(0x1c1c1c, { roughness: 0.9 }));
  ground.position.y = -1.05;
  scene.add(ground);

  const findings = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const page = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.02, 1.55), paper);
    page.position.y = i * 0.03;
    findings.add(page);
  }
  const bruise = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), mat(0x6a5348, { roughness: 0.85 }));
  bruise.position.set(0.28, 0.16, 0.2);
  findings.add(bruise);
  const rose = compass(steel, brass, 0.28);
  rose.position.set(0, 0.22, -0.35);
  findings.add(rose);
  const lock = plate("same findings");
  lock.position.set(0, 0.95, 0);
  findings.add(lock);
  findings.position.y = 0.15;
  scene.add(findings);

  const payers = [
    { label: "homeowner", color: 0x4a4a4a, angle: 0 },
    { label: "commercial", color: 0x3d3d3d, angle: (Math.PI * 2) / 3 },
    { label: "roofer", color: 0x454545, angle: (Math.PI * 4) / 3 }
  ].map((p) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.55), mat(p.color, { roughness: 0.7 })));
    const lab = plate(p.label);
    lab.position.y = 0.55;
    g.add(lab);
    scene.add(g);
    return { group: g, label: lab, angle: p.angle };
  });

  const left = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.1, 4), mute);
  left.rotation.z = Math.PI / 2;
  const right = left.clone();
  right.rotation.z = -Math.PI / 2;
  scene.add(left, right);

  return {
    update(t, state) {
      findings.rotation.set(0, 0, 0);
      lock.lookAt(camera.position);
      payers.forEach((p) => {
        const a = p.angle + t * 0.28;
        p.group.position.set(Math.cos(a) * 2.55, 0.05, Math.sin(a) * 2.55);
        p.label.lookAt(camera.position);
      });
      const push = Math.abs(Math.sin(t * 1.5)) * 0.18;
      left.position.set(-1.15 - push, 0.2, 0);
      right.position.set(1.15 + push, 0.2, 0);
      camera.position.x = 0.15 + state.mx * 0.65;
      camera.position.y = 1.7 - state.my * 0.22;
      camera.lookAt(0, 0.55, 0);
    }
  };
}

function lights(scene) {
  scene.add(new THREE.HemisphereLight(0xe6e1d8, 0x141414, 0.85));
  const sun = new THREE.DirectionalLight(0xfff4e6, 1.2);
  sun.position.set(5, 8, 4);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x6d7c8a, 0.35);
  fill.position.set(-4, 2, -3);
  scene.add(fill);
}

function boot(stage, build) {
  const canvas = stage.querySelector("canvas");
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x0c0c0c, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0c0c0c, 0.042);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  const api = build(scene, camera, renderer);
  if (!api.ownLights) lights(scene);
  const clock = new THREE.Clock();
  const state = { hover: 0, live: 0, mx: 0, my: 0, progress: 0 };
  let visible = false;
  let running = false;
  const pin = stage.closest(".gl-pin");

  const resize = () => {
    const w = Math.max(1, stage.clientWidth);
    const h = Math.max(1, stage.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(stage);
  resize();

  stage.addEventListener("pointerenter", () => { state.hover = 1; });
  stage.addEventListener("pointerleave", () => { state.hover = 0; });
  stage.addEventListener("pointermove", (e) => {
    const r = stage.getBoundingClientRect();
    state.mx = ((e.clientX - r.left) / r.width) * 2 - 1;
    state.my = ((e.clientY - r.top) / r.height) * 2 - 1;
  });

  const loop = () => {
    if (!visible) { running = false; return; }
    running = true;
    const t = clock.getElapsedTime();
    const rect = stage.getBoundingClientRect();
    const overTop = rect.top < window.innerHeight * 0.4 && rect.bottom > window.innerHeight * 0.16;
    const target = state.hover || overTop ? 1 : 0;
    state.live += (target - state.live) * 0.07;
    stage.style.setProperty("--live", state.live.toFixed(3));
    if (pin) {
      const pr = pin.getBoundingClientRect();
      const travel = Math.max(1, pin.offsetHeight - window.innerHeight);
      state.progress = THREE.MathUtils.clamp(-pr.top / travel, 0, 1);
    }
    if (!reduced || api.ownLights) api.update(t, state, renderer);
    if (typeof api.compose === "function") api.compose(renderer);
    else renderer.render(scene, camera);
    requestAnimationFrame(loop);
  };

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !running) loop();
  }, { threshold: 0.02 }).observe(pin || stage);

  if (reduced) {
    api.update(0, state);
    if (typeof api.compose === "function") api.compose(renderer);
    else renderer.render(scene, camera);
  }
}

const builders = { inspect: inspectScene, tarp: tarpScene, trust: trustScene };

function start() {
  document.querySelectorAll(".gl-stage[data-gl]").forEach((stage) => {
    const name = stage.dataset.gl;
    if (reduced || !builders[name]) return;
    try {
      boot(stage, builders[name]);
      stage.closest(".band")?.classList.add("gl-enhanced");
    } catch (error) {
      stage.classList.add("gl-failed");
      console.warn("Motion preview unavailable:", name, error.message);
    }
  });
}

start();
