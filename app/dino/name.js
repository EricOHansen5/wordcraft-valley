/* ================================================================
   DINO NAME: Say the big name
   A game in the games hut for long words. One of his animals stands in shadow. Its name is said, and the name's chunks lie mixed
   up under it, written the way they sound (tie RAN oh SORE us). He taps them in order; each chunk says itself. When the name is
   whole it is said again, the animal steps out of the shadow, and its real spelling shows. A wrong chunk says itself and costs
   nothing; after two wrong for the same place the right one glows.
   Short names come first (three chunks), then longer ones, and after ten names one chunk too many lies among them.
   The save is DinoS().names: {n: names made, d: {animal: times}}.
   ================================================================ */
const DinoName=(()=>{
  const K=DinoKit,INK="#2e2620",NEED=3;
  const LINES={hello:"Tap the parts of the name in order. Then say the big name!",done:"You said a very big name!"};
  const D=()=>WCV.dinos,info=id=>D().list.find(d=>d.id===id),built=()=>Dino.built(),open=()=>built().length>=NEED;
  // the chunks as they are said (lab.js: T. rex has its "rex") and as they are shown: the loud chunk in capitals
  const says=d=>DinoLab.says(d),shown=d=>says(d).map((s,i)=>d.syl[i]||s.toUpperCase());
  function sv(){const s=DinoS();if(!s.names||typeof s.names!=="object"||Array.isArray(s.names))s.names={};const x=s.names;x.n=x.n>=0&&x.n<1e6?Math.floor(x.n):0;
    if(!x.d||typeof x.d!=="object"||Array.isArray(x.d))x.d={};Object.keys(x.d).forEach(k=>{if(!info(k)||!(x.d[k]>0))delete x.d[k];else x.d[k]=Math.floor(x.d[k]);});return x;}
  const most=n=>n<4?3:n<10?4:n<20?5:9,extra=n=>n>=10;
  let last="";
  // the next name: one of his animals, short names first, the ones he has made least often before the others
  function next(ids,n){
    const x=sv(),ds=ids.map(info).filter(Boolean);if(!ds.length)return null;let cap=most(n),pool=[];
    for(;cap<=9&&!pool.length;cap++)pool=ds.filter(d=>says(d).length<=cap);if(!pool.length)pool=ds.slice();
    const c=pool.filter(d=>d.id!==last),from=c.length?c:pool,low=Math.min.apply(null,from.map(d=>x.d[d.id]|0)),d=K.pick(from.filter(v=>(x.d[v.id]|0)===low));last=d.id;
    const parts=shown(d),tiles=parts.slice();
    if(extra(n)){const o=Read.shuffle(D().list.filter(v=>v.id!==d.id)).map(v=>K.pick(shown(v))).find(s=>parts.every(p=>p.toLowerCase()!==s.toLowerCase()));if(o)tiles.push(o);}
    return{id:d.id,parts,tiles:mixed(tiles,parts)};
  }
  const mixed=(a,p)=>{for(let n=0;n<20;n++){const b=Read.shuffle(a.slice());if(b.some((x,i)=>x!==p[i]))return b;}return a.slice().reverse();};
  const css=`
.dnv{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;background:linear-gradient(#2b2350 0,#4b3b78 55%,#3d5a3a 55%,#2c4329 100%);overflow:hidden}
.dnv.won{background:linear-gradient(#bfe6f5 0,#e9f6d8 55%,#8fc46f 55%,#6da552 100%)}
.dnv-v{position:absolute;right:12px;top:8px;background:#fff;border:3px solid ${INK};border-radius:16px;padding:6px 12px;color:${INK};font:900 20px/1.2 ui-rounded,system-ui,sans-serif}
.dnv-p{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center;padding:8px 12px 0;box-sizing:border-box}
.dnv-p .dnimg{max-width:min(92%,560px);max-height:100%;width:auto;height:auto;object-fit:contain;filter:brightness(0) opacity(.8);transition:filter .7s}.dnv.won .dnv-p .dnimg{filter:none;animation:dnvin .7s}
@keyframes dnvin{0%{transform:scale(.7)}60%{transform:scale(1.12)}100%{transform:scale(1)}}
.dnv-h{flex:none;min-height:1.3em;margin:2px 0;color:#fff;text-align:center;font:900 clamp(26px,4.6vw,44px)/1.2 ui-rounded,system-ui,sans-serif}.dnv.won .dnv-h{color:${INK}}
.dnv-s,.dnv-t{flex:none;display:flex;flex-wrap:wrap;justify-content:center;gap:8px;padding:4px 10px;max-width:100%;box-sizing:border-box}
.dnv-s i{font-style:normal;min-width:64px;min-height:60px;box-sizing:border-box;display:grid;place-items:center;padding:4px 10px;border:4px dashed rgba(255,255,255,.7);border-radius:16px;color:${INK};font:900 clamp(24px,3.8vw,36px)/1 ui-rounded,system-ui,sans-serif}
.dnv-s i.next{border-color:#ffd23f;box-shadow:0 0 0 3px #ffd23f}.dnv-s i.on{border-style:solid;border-color:${INK};background:#fffaf0}.dnv.won .dnv-s i{background:#c9f2b8;border-color:${INK}}
.dnv-t{min-height:86px;padding-bottom:max(14px,env(safe-area-inset-bottom));align-items:center}
.dnv-t button{min-width:72px;min-height:68px;padding:6px 14px;border:4px solid ${INK};border-radius:18px;background:#fff;color:${INK};box-shadow:0 5px 0 rgba(0,0,0,.35);touch-action:manipulation;font:900 clamp(26px,4.2vw,40px)/1 ui-rounded,system-ui,sans-serif}
.dnv-t button.used{visibility:hidden}.dnv-t button.glow{background:#ffd23f}.dnv-t button.bad{animation:dnvno .4s}.dnv-t .ear{background:#cfeaff;font-size:clamp(20px,3vw,28px)}
@keyframes dnvno{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}`;
  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}},pic=id=>{try{return DinoArt.img(id,{size:420});}catch(e){return"";}};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  let st=null;
  function mount(b){
    if(!open()){Dino.go("map");return null;}
    b.innerHTML=`<div class="dnv"><div class="dnv-v"></div><div class="dnv-p"></div><div class="dnv-h"></div><div class="dnv-s"></div><div class="dnv-t"></div></div>`;
    const root=b.querySelector(".dnv"),pane=b.querySelector(".dnv-p"),head=b.querySelector(".dnv-h"),slots=b.querySelector(".dnv-s"),bank=b.querySelector(".dnv-t"),timers=[];let dead=false,run=0;
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms)),T=DinoS().tut;
    const S=st={q:null,at:0,miss:0,lost:0,won:false};
    const count=()=>{b.querySelector(".dnv-v").textContent="\u{1F5E3}\uFE0F "+sv().n;};
    function ask(q){
      q=q||next(built(),sv().n);S.q=q;S.at=0;S.miss=0;S.lost=0;S.won=false;run++;root.classList.remove("won");count();if(!q)return;
      const d=info(q.id);pane.innerHTML=pic(q.id);head.textContent="";
      slots.innerHTML=q.parts.map(()=>"<i></i>").join("");
      bank.innerHTML=q.tiles.map((t,i)=>`<button data-t="${esc(t)}" data-i="${i}">${esc(t)}</button>`).join("")+`<button class="ear" data-ear aria-label="Hear the name">\u{1F442}</button>`;
      bank.dataset.ans=q.id;bank.dataset.tiles=JSON.stringify(q.parts);mark();
      bank.querySelectorAll("[data-t]").forEach(e=>e.onclick=()=>tap(e));bank.querySelector("[data-ear]").onclick=()=>{if(!S.won)K.say(d.name);};
      const me=run,go=()=>{if(me===run&&!dead&&!S.at&&!S.miss)K.say(d.name);};
      if(!T.name){T.name=1;save();Promise.resolve(K.say(LINES.hello)).then(go,go);}else later(350,go);
    }
    const mark=()=>{[].forEach.call(slots.children,(e,i)=>e.classList.toggle("next",i===S.at&&!S.won));};
    function tap(e){
      const q=S.q;if(dead||!q||S.won||e.classList.contains("used"))return;const d=info(q.id),want=q.parts[S.at],t=e.dataset.t;
      if(t!==want){S.miss++;S.lost++;Sound.sfx.nope();e.classList.add("bad");later(450,()=>e.classList.remove("bad"));K.say(t.toLowerCase(),.85);
        if(S.miss>=2){const x=[].slice.call(bank.querySelectorAll("[data-t]")).find(v=>!v.classList.contains("used")&&v.dataset.t===want);if(x)x.classList.add("glow");}return;}
      e.classList.add("used");bank.querySelectorAll(".glow").forEach(x=>x.classList.remove("glow"));const s=slots.children[S.at];s.textContent=want;s.classList.add("on");
      const a=K.say(says(d)[S.at],.85);S.at++;S.miss=0;Sound.sfx.pop();mark();if(S.at<q.parts.length)return;
      // the name is whole: it is said, and the animal steps out
      S.won=true;const me=++run,x=sv();x.n++;x.d[q.id]=(x.d[q.id]|0)+1;save();K.readOne(!S.lost,1);delete bank.dataset.ans;count();
      const out=()=>{if(me!==run||dead)return;root.classList.add("won");head.textContent=d.name;sfx("sparkle");try{DinoSfx.voice(q.id,"happy");}catch(z){}K.say(d.name);
        if([10,25,50,100].indexOf(x.n)>=0){try{confetti();}catch(z){}later(1600,()=>K.say(LINES.done));}
        bank.innerHTML=`<button class="dnbtn go" data-ok>\u{1F5E3}\uFE0F Next name</button>`;const o=bank.querySelector("[data-ok]");o.style.pointerEvents="none";later(450,()=>{o.style.pointerEvents="";});o.onclick=()=>{Sound.sfx.pop();ask();};};
      Promise.resolve(a).then(()=>later(250,out),()=>later(250,out));
    }
    const kd=e=>{if(Modes.top()!=="dino"||e.repeat)return;if(e.key==="Enter"||e.key===" "){const o=bank.querySelector("[data-ok]");if(o&&document.activeElement!==o&&o.style.pointerEvents!=="none"){e.preventDefault();o.click();}}};
    addEventListener("keydown",kd);
    S._ask=q=>ask(q);
    ask();try{DinoSfx.music("map");}catch(e){}
    return()=>{dead=true;run++;timers.forEach(clearTimeout);removeEventListener("keydown",kd);st=null;try{DinoSfx.stop();}catch(e){}};
  }
  Dino.screens.name={title:"Say the big name",up:"games",mount};
  DinoGames.add({id:"name",name:"Big names",icon:"\u{1F5E3}\uFE0F",sub:"Build the name",order:2,open});
  const voiceLines=()=>Object.keys(LINES).map(k=>LINES[k]);
  return{css,voiceLines,open,sv,most,extra,says,shown,NEED,_next:next,_S:()=>st};
})();
