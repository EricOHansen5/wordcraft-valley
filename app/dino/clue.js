/* ================================================================
   DINO CLUE: Who is it?
   A riddle game in the games hut. A notebook shows two or three short clues he reads himself ("It ate plants." "It was as long as
   a bus."), and under it stand three or four of the animals he has built. He taps the one the clues fit. A wrong tap costs
   nothing; after two the clues are read to him and the right animal glows. Five riddles make a case.
   Every clue comes from the animal's own data (what it ate, its size, whether it swam, the bones it has), so a new animal has
   riddles the day it is added. Every word he reads is at reading level 6 or below; from level 8 the clues
   are longer (h), at level 8, and there are always three.
   The save is DinoS().clue: {n: riddles solved, c: cases closed}.
   ================================================================ */
const DinoClue=(()=>{
  const K=DinoKit,INK="#2e2620",CASE=5,NEED=3;
  const LINES={hello:"Read the clues. Then tap the animal they fit!",wrong:"Not that one! Read the clues again.",yes:"You got it!",done:"Case closed! You are a top detective!",next:"Here is a new case."};
  const D=()=>WCV.dinos,info=id=>D().list.find(d=>d.id===id),fact=id=>D().facts[id]||{},built=()=>Dino.built(),open=()=>built().length>=NEED;
  function sv(){const s=DinoS();if(!s.clue||typeof s.clue!=="object"||Array.isArray(s.clue))s.clue={};const x=s.clue;x.n=x.n>=0&&x.n<1e6?Math.floor(x.n):0;x.c=x.c>=0&&x.c<1e6?Math.floor(x.c):0;return x;}
  // ---------- the clues ----------
  const len=d=>+fact(d.id).lengthM||0,has=b=>d=>d.bones.indexOf(b)>=0,plants=d=>d.diet!=="meat";
  const CLUES=[{k:"plants",t:"It ate plants.",h:"It ate leaves and other green plants.",f:plants},{k:"noplants",t:"It ate no plants.",h:"It did not like to eat plants at all.",f:d=>!plants(d)},
    {k:"swam",t:"It swam.",h:"It went into the water to swim.",f:d=>!!d.swim},{k:"noswim",t:"It did not swim.",h:"Its home was on land, not in the water.",f:d=>!d.swim&&!d.wet&&d.kind!=="fish"&&!["flipper","fin","shell","gill"].some(b=>d.bones.indexOf(b)>=0)},
    {k:"bus",t:"It was as long as a bus.",h:"From its nose to its tail, it was as long as a bus.",f:d=>len(d)>=9&&len(d)<=15},{k:"cat",t:"It was as small as a cat.",h:"It was as small as a cat, or even smaller.",f:d=>len(d)>0&&len(d)<=1},{k:"fish",t:"It was a fish.",h:"It was a fish, so it had to stay in the water.",f:d=>d.kind==="fish"},
    {k:"horn",t:"It had horns.",h:"It had at least one horn on its head.",f:has("horn")},{k:"plate",t:"It had plates on its back.",h:"It had flat, hard plates on its back.",f:has("plate")},{k:"spike",t:"It had spikes.",h:"It had sharp spikes to help keep it safe.",f:has("spike")},{k:"claw",t:"It had big claws.",h:"It had huge, hard claws.",f:has("claw")},
    {k:"wing",t:"It had wings.",h:"It had wings, but it was not a bird.",f:has("wing")},{k:"neck",t:"It had a long neck.",h:"It had a long neck to help it reach far.",f:has("neck")},{k:"shell",t:"It had a shell.",h:"It had a hard shell to keep it safe.",f:has("shell")},{k:"tusk",t:"It had tusks.",h:"It had tusks that stuck out of its mouth.",f:has("tusk")},{k:"fin",t:"It had fins.",h:"It had fins to help it turn in the water.",f:has("fin")},{k:"crest",t:"It had a crest.",h:"There was a crest on top of its head.",f:has("crest")}];
  // two clues that say the same thing twice are no riddle
  const SAME=[["swam","fish"],["swam","fin"],["fish","fin"],["noswim","wing"]],same=(a,b)=>SAME.some(s=>s.indexOf(a)>=0&&s.indexOf(b)>=0&&a!==b);
  const level=n=>K.hard()?{a:4,c:3}:n<5?{a:3,c:2}:n<15?{a:4,c:2}:{a:4,c:3};
  let last="";
  /* a riddle for these animals after n solved: {id: the answer, ids: who stands there, clues: [{k,t}]}. The clues fit the answer
     and no other animal that stands there; where it can be done, every clue fits some other animal too, so no clue is enough alone. */
  function make(ids,n){
    const ds=ids.map(info).filter(Boolean),lv=level(n);if(ds.length<NEED)return null;let best=null;
    for(let i=0;i<80;i++){
      const A=K.pick(ds);if(A.id===last&&ds.length>NEED)continue;
      const mine=Read.shuffle(CLUES.filter(c=>c.f(A))),cl=[];mine.forEach(c=>{if(cl.length<lv.c&&!cl.some(x=>same(x.k,c.k)))cl.push(c);});if(cl.length<2)continue;
      const out=Read.shuffle(ds.filter(d=>d.id!==A.id&&cl.some(c=>!c.f(d)))),want=Math.min(lv.a,ds.length)-1;if(out.length<2)continue;
      // first the ones that fit a clue no one else there fits yet, then any
      const pickd=[];cl.forEach(c=>{if(pickd.length<want&&!pickd.some(c.f)){const d=out.find(x=>c.f(x)&&pickd.indexOf(x)<0);if(d)pickd.push(d);}});
      out.forEach(d=>{if(pickd.length<want&&pickd.indexOf(d)<0)pickd.push(d);});
      const score=cl.filter(c=>pickd.some(c.f)).length*10+cl.length*3+pickd.length+Math.random();
      if(!best||score>best.score)best={score,id:A.id,ids:Read.shuffle([A].concat(pickd)).map(d=>d.id),clues:cl.map(c=>({k:c.k,t:K.hard()?c.h:c.t,w:bare(c.t.split(" ").pop())}))};
    }
    if(best){last=best.id;delete best.score;}return best;
  }
  const css=`
.dnc{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(#f3e3b8 0,#ecd9a6 58%,#7b9b5a 58%,#5d7d44 100%)}
.dnc-top{flex:none;display:flex;align-items:center;justify-content:center;gap:8px;padding:8px 12px 0}.dnc-top i{font-style:normal;font-size:30px;line-height:1;opacity:.28;filter:grayscale(1)}.dnc-top i.on{opacity:1;filter:none}
.dnc-top b{position:absolute;right:12px;top:8px;background:#fff;border:3px solid ${INK};border-radius:16px;padding:6px 12px;color:${INK};font:900 20px/1.2 ui-rounded,system-ui,sans-serif}
.dnc-n{flex:none;position:relative;align-self:center;width:min(720px,calc(100% - 24px));box-sizing:border-box;margin:8px 0 4px;background:#fffdf2;border:4px solid ${INK};border-radius:8px 22px 22px 8px;border-left-width:16px;padding:10px 16px 12px;color:${INK};box-shadow:0 5px 0 rgba(0,0,0,.3);font:900 clamp(26px,4.2vw,40px)/1.3 ui-rounded,system-ui,sans-serif}
.dnc-n p{margin:2px 0;padding-left:1.4em;text-indent:-1.4em}.dnc-n p::before{content:"\\1F50D";display:inline-block;width:1.4em;text-indent:0;font-size:.8em}.dnc-n b{display:inline-block;border-radius:10px;text-indent:0}.dnc-n.lit b{background:#ffd23f;box-shadow:0 0 0 3px #ffd23f}
.dnc-n .go{display:block;margin:8px auto 0}.dnc-n h4{margin:0 0 4px;text-align:center;font:900 1em/1.2 ui-rounded,system-ui,sans-serif}
.dnc-g{flex:1;min-height:0;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:8px 12px max(12px,env(safe-area-inset-bottom))}.dnc-g.three{grid-template-columns:repeat(3,1fr)}
@media(orientation:portrait){.dnc-g,.dnc-g.three{grid-template-columns:repeat(2,1fr);grid-auto-rows:1fr}}
.dnc-a{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:0;min-height:0;border:4px solid ${INK};border-radius:20px;background:rgba(255,253,242,.9);padding:6px 6px 5px;box-shadow:0 5px 0 rgba(0,0,0,.3);touch-action:manipulation;color:${INK};font:900 clamp(15px,2.2vw,21px)/1.15 ui-rounded,system-ui,sans-serif;overflow:hidden}
.dnc-a .dnimg{flex:1;min-height:0;width:100%;height:auto;object-fit:contain;pointer-events:none}.dnc-a span{flex:none;margin-top:3px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dnc-a.glow{box-shadow:0 0 0 6px #ffd23f;animation:dnglow 1.1s ease-in-out infinite alternate}.dnc-a.bad{animation:dncno .4s}.dnc-a.yes{background:#c9f2b8;box-shadow:0 0 0 6px #5fb35b}.dnc-a.off{opacity:.35}
@keyframes dncno{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}`;
  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}},pic=id=>{try{return DinoArt.img(id,{size:260});}catch(e){return"";}};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),bare=w=>w.toLowerCase().replace(/[^a-z]/g,"");
  let st=null;
  function mount(b){
    if(!open()){Dino.go("map");return null;}
    b.innerHTML=`<div class="dnc"><div class="dnc-top"></div><div class="dnc-n"></div><div class="dnc-g"></div></div>`;
    const top=b.querySelector(".dnc-top"),note=b.querySelector(".dnc-n"),grid=b.querySelector(".dnc-g"),timers=[];let dead=false,run=0;
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms)),T=DinoS().tut;
    const S=st={q:null,miss:0,t0:0,won:false};
    const stamps=()=>{const x=sv(),k=x.n%CASE;top.innerHTML=Array.apply(null,Array(CASE)).map((_,i)=>`<i class="${i<k?"on":""}">\u{1F43E}</i>`).join("")+`<b>\u{1F4D3} ${x.c}</b>`;};
    function ask(q){
      q=q||make(built(),sv().n);S.q=q;S.miss=0;S.won=false;S.t0=performance.now();run++;note.className="dnc-n";stamps();
      if(!q){delete grid.dataset.ans;note.textContent="";grid.innerHTML="";return;}
      note.innerHTML=q.clues.map(c=>`<p>${c.t.split(" ").map(w=>`<b data-s="${bare(w)}">${esc(w)}</b>`).join(" ")}</p>`).join("");
      grid.className="dnc-g"+(q.ids.length===3?" three":"");grid.dataset.ans=q.id;
      grid.innerHTML=q.ids.map(id=>`<button class="dnc-a" data-id="${id}" aria-label="${esc(info(id).short)}">${pic(id)}<span>${esc(info(id).short)}</span></button>`).join("");
      grid.querySelectorAll("[data-id]").forEach(e=>e.onclick=()=>tap(e));
    }
    // the clues, read to him one after the other
    function readAll(){const me=++run,q=S.q;let p=Promise.resolve();q.clues.forEach(c=>{p=p.then(()=>me===run&&!dead?K.say(c.t):null);});return p;}
    function tap(e){
      const q=S.q;if(dead||!q||S.won)return;const id=e.dataset.id;
      if(id!==q.id){S.miss++;Sound.sfx.nope();e.classList.add("bad");later(450,()=>e.classList.remove("bad"));q.clues.forEach(c=>K.rec(c.w,false,S.miss));
        if(S.miss<2)return K.say(LINES.wrong);
        note.classList.add("lit");const x=grid.querySelector(`[data-id="${q.id}"]`);if(x)x.classList.add("glow");return readAll();}
      // right: the others step back, and the notebook names it
      S.won=true;run++;const x=sv();x.n++;const whole=x.n%CASE===0;if(whole)x.c++;save();
      q.clues.forEach(c=>K.rec(c.w,true,S.miss,{ms:performance.now()-S.t0}));K.readOne(!S.miss,1);sfx("sparkle");try{DinoSfx.voice(id,"happy");}catch(z){}
      delete grid.dataset.ans;grid.querySelectorAll("[data-id]").forEach(a=>{a.classList.remove("glow");a.classList.add(a===e?"yes":"off");});stamps();if(whole)top.querySelectorAll("i").forEach(i=>i.classList.add("on"));
      note.className="dnc-n";note.innerHTML=`<h4>${esc(info(id).short)}!</h4>${q.clues.map(c=>`<p>${esc(c.t)}</p>`).join("")}<button class="dnbtn go" data-ok>${whole?"\u{1F4D3} New case":"\u{1F50D} Next"}</button>`;
      if(whole){try{confetti();}catch(z){}sfx("levelup");K.say(LINES.done);}else K.say(info(id).name);
      const o=note.querySelector("[data-ok]");o.style.pointerEvents="none";later(450,()=>{o.style.pointerEvents="";});o.onclick=()=>{Sound.sfx.pop();ask();};
    }
    note.onclick=e=>{const w=e.target.closest("[data-s]");if(w&&S.q&&S.miss&&!S.won)K.sayWord(w.dataset.s);};
    const kd=e=>{if(Modes.top()!=="dino"||e.repeat)return;if(e.key==="Enter"||e.key===" "){const o=note.querySelector("[data-ok]");if(o&&document.activeElement!==o&&o.style.pointerEvents!=="none"){e.preventDefault();o.click();}}};
    addEventListener("keydown",kd);
    S._ask=q=>ask(q);
    ask();if(!T.clue){T.clue=1;save();K.say(LINES.hello);}
    try{DinoSfx.music("map");}catch(e){}
    return()=>{dead=true;run++;timers.forEach(clearTimeout);removeEventListener("keydown",kd);st=null;try{DinoSfx.stop();}catch(e){}};
  }
  Dino.screens.clue={title:"Who is it?",up:"games",mount};
  DinoGames.add({id:"clue",name:"Who is it?",icon:"\u{1F50D}",sub:"Read the clues",order:1,open});
  const voiceLines=()=>Object.keys(LINES).map(k=>LINES[k]).concat(CLUES.map(c=>c.t),CLUES.map(c=>c.h),[].concat(...CLUES.map(c=>c.h.split(" ").map(bare))));
  return{css,voiceLines,open,sv,level,CLUES,CASE,NEED,_make:make,_S:()=>st};
})();
