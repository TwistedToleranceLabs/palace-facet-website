/* One versioned relief map and one adaptive policy for both rendering engines. */
(() => {
  const placements=[
    ['.hero',.10,.99,.34,.55,0,-.09,.94],
    ['#table',.26,.005,.48,.57,1,.10,.89],
    ['#table',.69,.995,.52,.43,3,.06,.60],
    ['#room',.63,.025,.50,.49,4,-.06,.68],
    ['#menu',.28,.99,.32,.49,5,.07,.72],
    ['#menu',.70,.025,.76,.45,0,-.12,.76],
    ['#ritual',.28,.91,.55,.54,4,.02,.66],
    ['#bar',.32,1.03,.38,.46,2,-.10,.58],
    ['#gather',.20,.025,.38,.57,4,-.10,.76],
    ['#gather',.71,.985,.60,.48,2,.09,.62],
    ['#visit',.31,.01,.46,.52,0,-.09,.80,true]
  ];
  const lowPower=Boolean(navigator.connection?.saveData)||(navigator.deviceMemory&&navigator.deviceMemory<=2)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=2);
  const images=new Map();
  const loadImage=src=>{
    if(images.has(src))return images.get(src);
    const p=new Promise((resolve,reject)=>{const image=new Image();image.decoding='async';image.onload=()=>resolve(image);image.onerror=reject;image.src=src;}).catch(err=>{images.delete(src);throw err});
    images.set(src,p);return p;
  };
  function adaptiveQuality(){
    let scale=lowPower?.72:1,slow=0,last=0;
    document.documentElement.dataset.surfaceQuality=lowPower?'economy':'full';
    return {
      get scale(){return scale},get pointer(){return !lowPower&&scale>.68},
      sample(now){const gap=now-last;last=now;if(gap<8||gap>160){slow=0;return false}
        slow=gap>34?slow+1:Math.max(0,slow-1);
        if(slow>=8&&scale>.60){scale=Math.max(.60,scale*.82);slow=0;document.documentElement.dataset.surfaceQuality='adaptive';return true}return false;},
      reset(){last=0;slow=0}
    };
  }
  window.LG_SURFACE=Object.freeze({placements,loadImage,adaptiveQuality});
})();
