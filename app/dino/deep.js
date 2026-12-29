/* ================================================================
   DINO DEEP: Deep Dig, a second dig under every island (screen "deep", args {site, won})
   It opens on an island when its four animals are alive. Deep in the rock lie three fossils: a bronze, a silver and a gold one.
   This screen is the cave where they stand; the digging itself is dig.js with args {deep: level, site}. He spells a word for every
   bone, and the words get harder: bronze takes some from his changing mix, silver from his level, gold from one level above it,
   and silver and gold have four sounds too many instead of two. After each fossil the next one waits for another day.
   The save is DinoS().deep: {<site>: {m: fossils found 0-3, day: the last day one was finished, bones, finds: of the next one}}.
   ================================================================ */
const DinoDeep=(()=>{
  const K=DinoKit,INK="#2e2620",NAMES=["Bronze","Silver","Gold"],MORE=[2,4,4];
  const METAL=[["#ffd9b0","#c9783c","#8a4a1e"],["#ffffff","#b4c0cc","#74818f"],["#fff6b8","#f5b81e","#b87a06"]];
  const LINES={hello:"Deep Dig! Three rare fossils are hiding far under this island.",start:"Down we go, deep under the ground! Dig up all five pieces.",
    won0:"You found the bronze fossil! It is so old, and it is all yours.",won1:"You found the silver fossil! Look at it shine!",won2:"You found the gold fossil! It is the best one of all!",
    wait:"The next one is still too deep. Come back tomorrow, and we will dig again!",locked:"Bring all four animals of this island to life first. Then we can dig deep!",
    open:"Something new! You can dig deep under the islands now. Tap an island, then tap Deep Dig!",all:"Bronze, silver and gold! You found every fossil under this island!"};
  const siteOf=id=>WCV.dinos.sites.find(s=>s.id===id)||WCV.dinos.sites[0];
  // the animal of a level: the island's first one, the best known, is the gold one
  const animal=(site,lv)=>siteOf(site).dinos[[1,2,0][K.clamp(lv,0,2)]];
  const M=K.medals("deep",(x,site)=>{["bones","finds"].forEach(k=>{if(!Array.isArray(x[k]))x[k]=[];});
    const own=x.m<3?K.dino(animal(site,x.m)).bones:[],ok=x.bones.filter((w,i)=>own.indexOf(w)>=0&&x.bones.indexOf(w)===i);if(ok.length!==x.bones.length)x.bones=ok;});
  const sv=M.sv,todo=M.todo,open=M.open,aim=()=>M.aim(x=>x.bones.length);
  // what the dig keeps while he digs: the bones and finds of this level
  const start=site=>{const x=sv(site);return{bones:x.bones,finds:x.finds};};
  // the last bone is in: what he had of this level goes with it
  function finish(site,lv){const x=sv(site);if(x.m!==lv)return false;x.bones=[];x.finds=[];return M.finish(site,lv);}
  /* the word for the n-th bone he finds (0-4): {w, bone, more: how many sounds do not belong}. used: the words of this dig so far */
  const MINE=[[1,3],[1,2,3],[1,2,3,4]];
  function word(lv,n,bone,used){
    const more=MORE[lv],own={w:bone,bone:true,more};if(MINE[lv].indexOf(n)<0)return own;
    const free=w=>used.indexOf(w)<0,mix=K.fillMix().mix.filter(m=>free(m.w)),tier=currentTier();let l=[];
    if(lv===0){mix.forEach(m=>{for(let i=m.s;i<3;i++)l.push(m.w);});}     // the ones he knows least come most often
    else for(let t=lv===2?tier+1:tier;t>=1&&!l.length;t--)l=allWords().filter(x=>x.t===t&&K.fitsMix(x,t)&&free(x.w)).map(x=>x.w);
    return l.length?{w:K.pick(l),bone:false,more}:own;}
  // turns what is drawn on a canvas into metal
  function metal(cv,lv){const c=cv.getContext("2d"),m=METAL[lv],g=c.createLinearGradient(0,0,cv.width*.5,cv.height);[0,.3,.5,.62,1].forEach((p,i)=>g.addColorStop(p,m[[0,1,0,1,2][i]]));
    c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation="source-atop";c.globalAlpha=.66;c.fillStyle=g;c.fillRect(0,0,cv.width,cv.height);c.restore();return cv;}

  const css=`
.dn-deep{background:#241a2c}
.dnp{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,2vh,20px);padding:12px;overflow:auto;background:radial-gradient(circle at 50% 42%,rgba(255,214,130,.34) 0,rgba(255,190,90,.08) 46%,rgba(0,0,0,.42) 100%)}
.dnp h3{margin:0;color:#fff3d0;font:900 clamp(24px,4vw,38px)/1.1 ui-rounded,system-ui,sans-serif;text-align:center;text-shadow:0 3px 0 rgba(0,0,0,.5)}
.dnp-r{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;width:100%;max-width:960px}
.dnp-f{position:relative;min-width:0;display:flex;flex-direction:column;align-items:center;gap:6px;border:4px solid ${INK};border-radius:26px;padding:10px 8px 12px;background:linear-gradient(#4b3a50,#33263a);color:#fff3d0;box-shadow:0 7px 0 rgba(0,0,0,.45);font:900 clamp(17px,2.5vw,24px)/1.15 ui-rounded,system-ui,sans-serif;touch-action:manipulation}
.dnp-f canvas{display:block;width:100%;height:auto;pointer-events:none}.dnp-f.on{background:radial-gradient(circle at 50% 40%,#8d6f63,#3d2d40 75%)}.dnp-f.b0{border-color:#c9783c}.dnp-f.b1{border-color:#b4c0cc}.dnp-f.b2{border-color:#f5b81e}
.dnp-f small{font-size:.76em;font-weight:800;opacity:.85}.dnp-f.next{animation:dnglow 1.1s ease-in-out infinite alternate}
.dnp-f.new canvas{animation:dnpnew 1s cubic-bezier(.2,1.5,.5,1) both}@keyframes dnpnew{from{transform:scale(.2) rotate(-25deg);opacity:0}}
.dnp-go{min-height:78px;font-size:30px;padding:8px 34px}.dnp-w{color:#fff3d0;font:900 clamp(20px,3vw,28px)/1.2 ui-rounded,system-ui,sans-serif;text-align:center}
@media(orientation:portrait){.dnp-r{grid-template-columns:1fr;max-width:430px;gap:8px}.dnp-f{padding:6px 8px 8px;gap:2px}.dnp-f canvas{width:min(100%,27vh)}}
@media(max-height:500px){.dnp-f canvas{width:min(100%,34vh)}.dnp-go{min-height:58px;font-size:24px}}
@media(prefers-reduced-motion:reduce){.dnp-f.next,.dnp-f.new canvas{animation:none}}`;
  function mount(b,args){
    const s=siteOf(args.site),x=sv(s.id),st=todo(s.id);if(st==="locked"){K.say(LINES.locked);Dino.go("map");return null;}
    try{b.style.backgroundColor="";}catch(e){}
    const short=id=>K.dino(id).short,won=args.won>=0&&args.won<x.m?args.won:-1;
    b.innerHTML=`<div class="dnp"><h3>Deep under ${esc(s.name)}</h3><div class="dnp-r">${[0,1,2].map(i=>{const on=i<x.m,nx=i===x.m,id=animal(s.id,i);
      return`<button class="dnp-f b${i}${on?" on":""}${nx&&st==="dig"?" next":""}${i===won?" new":""}" data-f="${i}" aria-label="${NAMES[i]} ${on?short(id):nx&&st==="dig"?"fossil: dig":"fossil, not found yet"}"><canvas width="480" height="300"></canvas><span>${NAMES[i]}</span><small>${on?esc(short(id)):nx?st==="wait"?"\u{1F319} Tomorrow":x.bones.length+" / 5":"\u{1F512}"}</small></button>`;}).join("")}</div>
      ${st==="dig"?`<button class="dnbtn go dnp-go" data-dig>\u26CF\uFE0F Dig!</button>`:`<div class="dnp-w">${st==="done"?"\u{1F3C6} All three!":"\u{1F319} Come back tomorrow!"}</div>`}</div>`;
    b.querySelectorAll(".dnp-f canvas").forEach((cv,i)=>{const id=animal(s.id,i),c=cv.getContext("2d");try{
      const h=Math.min(262,440/DinoArt.aspect(id)),o={x:240,y:282-(262-h)*.4,h,t:0,pose:"idle",dir:1};
      if(i<x.m){DinoArt.skeleton(c,id,o);metal(cv,i);}else DinoArt.silhouette(c,id,Object.assign({color:"rgba(18,10,24,.72)"},o));}catch(e){console.warn("deep:",e&&e.message);}});
    const dig=()=>{Sound.sfx.pop();Dino.go("dig",{id:animal(s.id,x.m),deep:x.m,site:s.id});};
    const g=b.querySelector("[data-dig]");if(g)g.onclick=dig;let tell=0;
    b.querySelectorAll("[data-f]").forEach(e=>e.onclick=()=>{const i=+e.dataset.f;
      if(i<x.m){const id=animal(s.id,i),m=(WCV.dinos.facts[id]||{}).more||[];try{DinoSfx.voice(id,"roar");}catch(q){}if(m.length)K.say(m[tell++%m.length]);}
      else if(i===x.m&&st==="dig")dig();else{Sound.sfx.soft();if(st==="wait")K.say(LINES.wait);}});
    if(won>=0){try{confetti();DinoSfx.play("fanfare");}catch(e){}Promise.resolve(K.say(LINES["won"+won])).then(()=>{if(b.isConnected&&Dino.cur()==="deep")K.say(x.m>=3?LINES.all:LINES.wait);});}
    else if(!DinoS().tut.deep){DinoS().tut.deep=1;save();K.say(LINES.hello);}
    else if(st==="wait")K.say(LINES.wait);
    try{DinoSfx.music("dig");}catch(e){}
    return()=>{try{DinoSfx.stop();}catch(e){}};
  }
  Dino.screens.deep={title:"Deep Dig",mount};
  return{css,LINES,NAMES,sv,todo,open,aim,animal,start,finish,word,metal,voiceLines:()=>Object.keys(LINES).map(k=>LINES[k])};
})();
