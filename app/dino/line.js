/* ================================================================
   DINO LINE: Line them up
   A game in the games hut. Three of his animals stand mixed up (later four, then five) under a sign he reads: "Small to big!",
   "Big to small!" or, for when they lived, "First to last!". He taps them in that order and each walks into the line. When the
   line is whole it shows how long each one was (or how long ago it lived), and a last line to read asks for one of them:
   "Tap the big one." He taps it in the line.
   A wrong tap costs nothing; after two the right one glows. The animals in one line are never close: each is at least a third
   longer than the one before, or lived at least ten million years apart.
   The save is DinoS().line: {n: lines made}.
   ================================================================ */
const DinoLine=(()=>{
  const K=DinoKit,INK="#2e2620",NEED=3;
  const LINES={hello:"Read the sign. Then tap the animals in that order!",size:"Small to big!",sized:"Big to small!",age:"First to last!",agehelp:"Tap the one that lived first. Then the next one.",
    big:"Tap the big one.",small:"Tap the small one.",first:"Tap the first one.",last:"Tap the last one.",wrong:"Not that one! Read the sign again.",done:"What a line! You know your animals!"};
  const D=()=>WCV.dinos,info=id=>D().list.find(d=>d.id===id),fact=id=>D().facts[id]||{},built=()=>Dino.built();
  const len=d=>+fact(d.id).lengthM||0,mya=d=>+fact(d.id).mya||0,open=()=>built().map(info).filter(d=>d&&len(d)>0).length>=NEED;
  function sv(){const s=DinoS();if(!s.line||typeof s.line!=="object"||Array.isArray(s.line))s.line={};const x=s.line;x.n=x.n>=0&&x.n<1e6?Math.floor(x.n):0;return x;}
  const many=n=>n<12?3:n<25?4:5,kinds=n=>n<5?["size"]:n<8?["size","sized"]:["size","sized","age"];
  // far enough apart to tell: a third longer, or ten million years (and a third) earlier
  const apart={size:(a,b)=>len(b)>=len(a)*1.34,age:(a,b)=>mya(a)>=mya(b)+10&&mya(a)>=mya(b)*1.3};
  let lastK="";
  /* a line for these animals after n made: {kind, ids: as they stand at first, order: as they must be tapped, ask, ans}.
     size: shortest first; sized: longest first; age: the one that lived longest ago first. */
  function make(ids,n,only){
    const ds=ids.map(info).filter(d=>d&&len(d)>0&&mya(d)>0);let ks=only?[only]:kinds(n);if(!only&&ks.length>1){const c=ks.filter(k=>k!==lastK);ks=c;}
    // as many as his level says; fewer only when no such line turns up in thirty tries
    for(let want=Math.min(many(n),ds.length);want>=NEED;want--){
      for(let t=0;t<30;t++){
        const kind=K.pick(ks),far=kind==="age"?apart.age:apart.size;
        // a chain: sort a shuffled handful, keep those far enough from the one before
        const pool=Read.shuffle(ds.slice()).slice(0,24).sort((a,b)=>kind==="age"?mya(b)-mya(a):len(a)-len(b)),chain=[];
        pool.forEach(d=>{if(!chain.length||far(chain[chain.length-1],d))chain.push(d);});if(chain.length<want)continue;
        // not always the two ends: a run of `want` from somewhere in the chain, spread out
        const step=Math.max(1,Math.floor((chain.length-1)/(want-1))),from=Math.floor(Math.random()*(chain.length-step*(want-1))),run=[];for(let i=0;i<want;i++)run.push(chain[from+i*step]);
        const order=(kind==="sized"?run.slice().reverse():run).map(d=>d.id),mix=mixed(order);
        const top=kind==="age"?(Math.random()<.5?"first":"last"):(Math.random()<.5?"big":"small"),ans=kind==="age"?(top==="first"?order[0]:order[order.length-1]):(top==="big")===(kind==="sized")?order[0]:order[order.length-1];
        lastK=kind;return{kind,ids:mix,order,ask:top,ans};
      }
    }
    return null;
  }
  const mixed=a=>{for(let n=0;n<20;n++){const b=Read.shuffle(a.slice());if(b.some((x,i)=>x!==a[i]))return b;}return a.slice().reverse();};
  // what stands under an animal in the finished line (shown, never spoken)
  const tagOf=(d,kind)=>{if(kind!=="age"){const m=len(d);return (m<1?Math.round(m*100)+" cm":(m%1?m.toFixed(1):m)+" m");}const y=mya(d);return y>=1?Math.round(y)+" million years ago":Math.round(y*1000)+" thousand years ago";};
  const css=`
.dno{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(#bfe6f5 0,#e3f3dc 50%,#9fcf86 50%,#7fb56a 100%);overflow:hidden}
.dno-v{position:absolute;right:12px;top:8px;background:#fff;border:3px solid ${INK};border-radius:16px;padding:6px 12px;color:${INK};font:900 20px/1.2 ui-rounded,system-ui,sans-serif}
.dno-s{flex:none;align-self:center;margin:10px 70px 4px;background:#8a5a2b;border:4px solid ${INK};border-radius:14px;padding:6px 22px 8px;color:#fff6d8;box-shadow:0 5px 0 rgba(0,0,0,.3);text-align:center;font:900 clamp(28px,4.6vw,44px)/1.2 ui-rounded,system-ui,sans-serif}
.dno-s b{display:inline-block;border-radius:10px}.dno-s.lit b{background:#ffd23f;color:${INK};box-shadow:0 0 0 3px #ffd23f}
.dno-l,.dno-p{flex:1;min-height:0;display:flex;align-items:stretch;justify-content:center;gap:8px;padding:6px 10px}.dno-p{padding-bottom:max(12px,env(safe-area-inset-bottom))}
.dno-l i{flex:1;min-width:0;max-width:240px;border:4px dashed rgba(46,38,32,.45);border-radius:18px;display:grid;place-items:center;font-style:normal;color:rgba(46,38,32,.45);font:900 clamp(26px,4vw,40px)/1 ui-rounded,system-ui,sans-serif}.dno-l i.next{border-color:#e0a400;box-shadow:0 0 0 3px #ffd23f}
.dno-a{flex:1;min-width:0;max-width:240px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;border:4px solid ${INK};border-radius:18px;background:rgba(255,253,242,.92);padding:5px 5px 4px;box-shadow:0 5px 0 rgba(0,0,0,.3);touch-action:manipulation;color:${INK};font:900 clamp(13px,1.9vw,19px)/1.15 ui-rounded,system-ui,sans-serif;overflow:hidden}
.dno-a .dnimg{flex:1;min-height:0;width:100%;height:auto;object-fit:contain;object-position:center bottom;pointer-events:none;transform-origin:50% 100%}.dno-a span,.dno-a small{flex:none;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dno-a small{font-size:.85em;opacity:.8}
.dno-a.glow{box-shadow:0 0 0 6px #ffd23f;animation:dnglow 1.1s ease-in-out infinite alternate}.dno-a.bad{animation:dnono .4s}.dno-a.yes{background:#c9f2b8;box-shadow:0 0 0 6px #5fb35b}.dno-a.gone{visibility:hidden}.dno-l .dno-a{animation:dnoin .35s}
@keyframes dnono{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}@keyframes dnoin{0%{transform:translateY(40px);opacity:.3}100%{transform:none;opacity:1}}
.dno-p.q{flex:none;min-height:96px;align-items:center}.dno-p .go{align-self:center}
@media(orientation:portrait){.dno-l,.dno-p{flex-wrap:wrap;align-content:center}.dno-l>*,.dno-p>.dno-a{flex:1 1 30%;max-height:48%}.dno-l>i{min-height:110px}}`;
  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}},pic=id=>{try{return DinoArt.img(id,{size:240});}catch(e){return"";}};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),bare=w=>w.toLowerCase().replace(/[^a-z]/g,"");
  const words=t=>t.split(" ").map(w=>`<b data-s="${bare(w)}">${esc(w)}</b>`).join(" ");
  let st=null;
  function mount(b){
    if(!open()){Dino.go("map");return null;}
    b.innerHTML=`<div class="dno"><div class="dno-v"></div><div class="dno-s"></div><div class="dno-l"></div><div class="dno-p"></div></div>`;
    const sign=b.querySelector(".dno-s"),line=b.querySelector(".dno-l"),pool=b.querySelector(".dno-p"),timers=[];let dead=false;
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms)),T=DinoS().tut;
    const S=st={q:null,at:0,miss:0,lost:0,step:""};
    const count=()=>{b.querySelector(".dno-v").textContent="\u{1F4CF} "+sv().n;};
    const card=(id,extra)=>`<button class="dno-a" data-id="${id}" aria-label="${esc(info(id).short)}">${pic(id)}<span>${esc(info(id).short)}</span>${extra||""}</button>`;
    function ask(q){
      q=q||make(built(),sv().n);S.q=q;S.at=0;S.miss=0;S.lost=0;S.step="line";count();if(!q){sign.textContent="";line.innerHTML=pool.innerHTML="";return;}
      const five=q.ids.length>=5?" five":"";sign.className="dno-s";sign.innerHTML=words(LINES[q.kind]);line.className="dno-l"+five;pool.className="dno-p"+five;
      line.innerHTML=q.order.map((_,i)=>`<i>${i+1}</i>`).join("");pool.innerHTML=q.ids.map(id=>card(id)).join("");pool.dataset.ans=q.order[0];pool.dataset.order=q.order.join(",");mark();
      pool.querySelectorAll("[data-id]").forEach(e=>e.onclick=()=>tap(e));
      if(!T.line){T.line=1;save();K.say(LINES.hello);}else if(q.kind==="age"&&!(T.lineage>=2)){T.lineage=(+T.lineage||0)+1;save();K.say(LINES.agehelp);}
    }
    const mark=()=>{[].forEach.call(line.children,(e,i)=>{if(e.tagName==="I")e.classList.toggle("next",i===S.at);});};
    function tap(e){
      const q=S.q;if(dead||!q||S.step!=="line"||e.classList.contains("gone"))return;const id=e.dataset.id;
      if(id!==q.order[S.at]){S.miss++;S.lost++;Sound.sfx.nope();e.classList.add("bad");later(450,()=>e.classList.remove("bad"));
        if(S.miss<2)return K.say(LINES.wrong);sign.classList.add("lit");const x=pool.querySelector(`[data-id="${q.order[S.at]}"]`);if(x)x.classList.add("glow");return K.say(q.kind==="age"?LINES.agehelp:LINES[q.kind]);}
      Sound.sfx.pop();try{DinoSfx.voice(id,"happy");}catch(z){}e.classList.remove("glow");e.classList.add("gone");const slot=line.children[S.at],tmp=document.createElement("div");tmp.innerHTML=card(id);slot.replaceWith(tmp.firstChild);
      S.at++;S.miss=0;sign.classList.remove("lit");mark();if(S.at<q.order.length){pool.dataset.ans=q.order[S.at];return;}
      // the line is whole: each shows its size (drawn as big as it was, beside the others) or its time, and one more line to read
      S.step="ask";S.miss=0;delete pool.dataset.ans;delete pool.dataset.order;sfx("sparkle");
      const ds=q.order.map(info),top=Math.max.apply(null,ds.map(len));
      [].forEach.call(line.children,(c,i)=>{const d=ds[i],s=document.createElement("small");s.textContent=tagOf(d,q.kind);c.appendChild(s);if(q.kind!=="age"){const im=c.querySelector(".dnimg");if(im)im.style.transform="scale("+Math.max(.3,Math.min(1,Math.sqrt(len(d)/top))).toFixed(2)+")";}c.onclick=()=>pickOne(c);});
      pool.className="dno-p q";pool.innerHTML=`<div class="dno-s" data-q>${words(LINES[q.ask])}</div>`;line.dataset.ans=q.ans;
      const T2=DinoS().tut;if(!(T2.lineq>=2)){T2.lineq=(+T2.lineq||0)+1;save();later(500,()=>{if(S.q===q&&S.step==="ask"&&!S.miss)K.say(LINES[q.ask]);});}
    }
    function pickOne(c){
      const q=S.q;if(dead||!q||S.step!=="ask")return;const id=c.dataset.id,note=pool.querySelector("[data-q]");
      if(id!==q.ans){S.miss++;S.lost++;Sound.sfx.nope();c.classList.add("bad");later(450,()=>c.classList.remove("bad"));K.rec(bare(LINES[q.ask].split(" ").pop()),false,S.miss);
        if(S.miss>=2){note.classList.add("lit");const x=line.querySelector(`[data-id="${q.ans}"]`);if(x)x.classList.add("glow");}return K.say(S.miss<2?LINES.wrong:LINES[q.ask]);}
      S.step="done";delete line.dataset.ans;const x=sv();x.n++;save();K.rec(bare(LINES[q.ask].split(" ").pop()),true,S.lost);K.readOne(!S.lost,1);count();sfx("levelup");try{DinoSfx.voice(id,"happy");}catch(z){}
      line.querySelectorAll(".glow").forEach(g=>g.classList.remove("glow"));c.classList.add("yes");K.say(info(id).name);
      if([10,25,50,100].indexOf(x.n)>=0){try{confetti();}catch(z){}later(1500,()=>K.say(LINES.done));}
      pool.innerHTML=`<button class="dnbtn go" data-ok>\u{1F4CF} Next line</button>`;const o=pool.querySelector("[data-ok]");o.style.pointerEvents="none";later(450,()=>{o.style.pointerEvents="";});o.onclick=()=>{Sound.sfx.pop();ask();};
    }
    b.querySelector(".dno").addEventListener("click",e=>{const w=e.target.closest("[data-s]");if(w&&S.q&&S.lost&&S.step!=="done")K.sayWord(w.dataset.s);});
    const kd=e=>{if(Modes.top()!=="dino"||e.repeat)return;if(e.key==="Enter"||e.key===" "){const o=pool.querySelector("[data-ok]");if(o&&document.activeElement!==o&&o.style.pointerEvents!=="none"){e.preventDefault();o.click();}}};
    addEventListener("keydown",kd);
    S._ask=q=>ask(q);
    ask();try{DinoSfx.music("map");}catch(e){}
    return()=>{dead=true;timers.forEach(clearTimeout);removeEventListener("keydown",kd);st=null;try{DinoSfx.stop();}catch(e){}};
  }
  Dino.screens.line={title:"Line them up",up:"games",mount};
  DinoGames.add({id:"line",name:"Line them up",icon:"\u{1F4CF}",sub:"Small to big",order:4,open});
  const voiceLines=()=>Object.keys(LINES).map(k=>LINES[k]);
  return{css,voiceLines,open,sv,many,kinds,LINES,NEED,tagOf,_make:make,_S:()=>st};
})();
