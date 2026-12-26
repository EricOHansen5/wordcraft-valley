/* ================================================================
   DINO HALL: his own museum
   It opens with eight of the twelve stars of Whale Valley. A room has six stands. He taps a stand and picks one of the animals he
   has built: its skeleton goes on show. Every skeleton needs a label, and he makes it: the animal's own line to read, cut into
   pieces, which he taps in the right order (two pieces at first, up to five). Then visitors come, one at a time, each with a
   question he reads himself ("Which one ate plants?"), and he taps the skeleton that fits. A wrong tap costs nothing.
   A full room opens the next one: there is room for every animal.
   The save is DinoS().hall: {on: the animals on show, in order, v: visitors answered}.
   ================================================================ */
const DinoHall=(()=>{
  const K=DinoKit,INK="#2e2620",PER=6,NEED=8,FACES=["\u{1F467}","\u{1F466}","\u{1F475}","\u{1F474}","\u{1F469}","\u{1F468}"];
  const LINES={hello:"Welcome to your museum! Tap a stand, and put a skeleton on show.",pick:"Which skeleton goes on the stand?",label:"Every skeleton needs a label. Tap the words in the right order.",
    notyet:"Not that one yet! Read them again.",visitor:"A visitor has a question! Read it, then tap the right skeleton.",wrong:"Not that one! Read it again.",
    full:"This room is full! A new room is open.",more:"Put more skeletons on show, and more visitors will come.",hit:"So many visitors! Your museum is a hit!",where:"Where is the"};
  const D=()=>WCV.dinos,site=()=>D().sites.findIndex(s=>s.id==="whale"),open=()=>Dino.siteStars(site())>=NEED;
  const built=id=>{const x=DinoS().dinos[id];return !!(x&&x.built);},info=id=>D().list.find(d=>d.id===id),fact=id=>D().facts[id]||{};
  function sv(){const s=DinoS();if(!s.hall||typeof s.hall!=="object"||Array.isArray(s.hall))s.hall={};const x=s.hall,seen={};
    x.on=(Array.isArray(x.on)?x.on:[]).filter(id=>typeof id==="string"&&info(id)&&built(id)&&!seen[id]&&(seen[id]=1));x.v=x.v>=0&&x.v<1e6?Math.floor(x.v):0;return x;}
  const rooms=()=>Math.min(Math.ceil(D().list.length/PER),Math.floor(sv().on.length/PER)+1);

  // ---------- the label: the animal's line, in pieces ----------
  const pieces=n=>n<4?2:n<10?3:n<20?4:5;
  function cut(text,k){const w=text.split(" "),n=Math.max(1,Math.min(k,w.length)),out=[];let at=0;for(let i=0;i<n;i++){const len=Math.round((w.length-at)/(n-i));out.push(w.slice(at,at+len).join(" "));at+=len;}return out;}
  const mixed=a=>{if(a.length<2)return a.slice();for(let n=0;n<20;n++){const b=Read.shuffle(a.slice());if(b.some((x,i)=>x!==a[i]))return b;}return a.slice().reverse();};

  // ---------- what a visitor asks ----------
  /* Each kind of question has its words and what fits. Every word he reads is at reading level 6 or below; an animal's name is on
     its label. Two things at once come only after fifteen visitors. */
  const plants=d=>d.diet!=="meat",swam=d=>!!d.swim,bus=d=>{const m=fact(d.id).lengthM;return m>=9&&m<=15;},cat=d=>fact(d.id).lengthM<=1;
  const ASK=[{k:"plants",from:0,t:"Which one ate plants?",f:plants},{k:"noplants",from:0,t:"Which one ate no plants?",f:d=>!plants(d)},
    {k:"swam",from:6,t:"Which one swam?",f:swam},{k:"noswim",from:6,t:"Which one did not swim?",f:d=>!swam(d)},{k:"fish",from:6,t:"Which one is a fish?",f:d=>d.kind==="fish"},
    {k:"bus",from:6,t:"Which one is as long as a bus?",f:bus},{k:"cat",from:6,t:"Which one is as small as a cat?",f:cat},
    {k:"swamnoplants",from:15,t:"Which one swam, and ate no plants?",f:d=>swam(d)&&!plants(d)},
    {k:"plantsnoswim",from:15,t:"Which one ate plants, and did not swim?",f:d=>plants(d)&&!swam(d)},{k:"busplants",from:15,t:"Which one is as long as a bus, and ate plants?",f:d=>bus(d)&&plants(d)}];
  let last="";
  // a question for these animals: some fit, and some do not. null when there is none to ask
  function make(ids,v,only){
    const ds=ids.map(info),pool=[];
    ASK.forEach(a=>{if(a.from>v&&!only)return;const fit=ds.filter(a.f);if(fit.length&&fit.length<ds.length)pool.push({k:a.k,text:a.t,fit:fit.map(d=>d.id)});});
    if(ds.length>1)ds.forEach(d=>pool.push({k:"name",text:LINES.where+" "+d.short+"?",fit:[d.id],name:d.short}));
    let c=pool.filter(q=>(!only||q.k===only)&&q.text!==last);if(!c.length)c=pool.filter(q=>!only||q.k===only);if(!c.length)return null;
    // a name is one kind among the others, not one for each animal
    const kinds=c.map(q=>q.k).filter((k,i,a)=>a.indexOf(k)===i),k=K.pick(kinds),q=K.pick(c.filter(x=>x.k===k));last=q.text;return q;
  }

  const css=`
.dnh{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(#efe3c8 0,#e6d6b4 62%,#8a6a48 62%,#6f5236 100%)}
.dnh-top{flex:none;display:flex;align-items:center;justify-content:center;gap:14px;padding:8px 12px 2px}.dnh-top h3{margin:0;min-width:5.4em;text-align:center;color:${INK};font:900 clamp(22px,3.4vw,30px)/1 ui-rounded,system-ui,sans-serif}
.dnh-top .dnbtn{min-height:52px;min-width:56px;padding:4px 12px;font-size:24px}.dnh-top .dnbtn[disabled]{opacity:.3}.dnh-v{position:absolute;right:12px;top:8px;background:#fff;border:3px solid ${INK};border-radius:16px;padding:6px 12px;color:${INK};font:900 20px/1.2 ui-rounded,system-ui,sans-serif}
.dnh-g{flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(2,1fr);gap:10px;padding:8px 12px}
@media(orientation:portrait){.dnh-g{grid-template-columns:repeat(2,1fr);grid-template-rows:repeat(3,1fr)}}
.dnh-s{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:0;min-height:0;border:4px solid ${INK};border-radius:18px;background:#fbf4e2;padding:6px 6px 4px;box-shadow:0 5px 0 rgba(0,0,0,.3);touch-action:manipulation;color:${INK};font:900 clamp(15px,2.2vw,21px)/1.15 ui-rounded,system-ui,sans-serif;overflow:hidden}
.dnh-s .dnimg{flex:1;min-height:0;width:100%;height:auto;object-fit:contain;pointer-events:none}.dnh-s span{flex:none;margin-top:3px;background:#3b2f25;color:#ffe9a8;border-radius:8px;padding:3px 10px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dnh-s.no{border-style:dashed;background:rgba(255,255,255,.35);box-shadow:none;justify-content:center;font-size:54px;color:#8a6a48}.dnh-s.glow{box-shadow:0 0 0 6px #ffd23f;animation:dnglow 1.1s ease-in-out infinite alternate}.dnh-s.bad{animation:dnhno .4s}
@keyframes dnhno{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.dnh-q{flex:none;display:flex;align-items:center;justify-content:center;gap:10px;background:#4a3a2c;border-top:4px solid ${INK};padding:10px 12px max(12px,env(safe-area-inset-bottom));min-height:86px}
.dnh-f{flex:none;font-size:52px;line-height:1}.dnh-n{position:relative;max-width:calc(100% - 80px);box-sizing:border-box;background:#fff;border:4px solid ${INK};border-radius:20px;padding:6px 18px 8px;color:${INK};font:900 clamp(24px,3.8vw,38px)/1.25 ui-rounded,system-ui,sans-serif}
.dnh-n b{display:inline-block;border-radius:10px}.dnh-n.lit b{background:#ffd23f;box-shadow:0 0 0 3px #ffd23f}.dnh-n.quiet{background:transparent;border-color:transparent;color:#f3e6c8;font-size:clamp(19px,2.8vw,26px)}
.dnh-o{position:absolute;inset:0;z-index:5;background:rgba(40,28,18,.82);display:flex;align-items:center;justify-content:center;padding:12px}
.dnh-c{background:#fffaf0;border:5px solid ${INK};border-radius:28px;padding:14px 18px 18px;text-align:center;width:min(720px,100%);max-height:100%;overflow:auto;color:${INK};box-sizing:border-box}
.dnh-c h3{margin:2px 0 8px;font:900 clamp(24px,4vw,34px)/1.15 ui-rounded,system-ui,sans-serif}.dnh-c>.dnimg{width:min(360px,70%);height:auto;max-height:30vh;object-fit:contain}
.dnh-c{position:relative}.dnh-x{position:absolute;right:8px;top:8px;min-height:48px;min-width:48px;padding:0;font-size:22px}.dnh-x+h3{padding:0 52px}
.dnh-p{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.dnh-p button{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;min-width:0;border:3px solid ${INK};border-radius:14px;background:#fbf4e2;padding:5px;color:${INK};font:900 15px/1.15 ui-rounded,system-ui,sans-serif;touch-action:manipulation}.dnh-p .dnimg{width:100%;height:64px;object-fit:contain;pointer-events:none}.dnh-p span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media(orientation:portrait){.dnh-p{grid-template-columns:repeat(3,1fr)}}
.dnh-l{min-height:2.7em;margin:8px 0;border:4px solid ${INK};border-radius:14px;background:#3b2f25;color:#ffe9a8;padding:8px 12px;font:900 clamp(22px,3.4vw,32px)/1.3 ui-rounded,system-ui,sans-serif}
.dnh-t{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;min-height:64px;margin:10px 0 4px}.dnh-t button{border:4px solid ${INK};border-radius:16px;background:#fff;padding:8px 14px;min-height:60px;color:${INK};font:900 clamp(22px,3.4vw,32px)/1.2 ui-rounded,system-ui,sans-serif;box-shadow:0 4px 0 rgba(0,0,0,.3);touch-action:manipulation}
.dnh-t button.hint{background:#ffd23f}.dnh-t button.bad{animation:dnhno .4s}.dnh-c .go{margin-top:8px}`;

  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}},pic=(id,z)=>{try{return DinoArt.img(id,{skeleton:true,size:z||220});}catch(e){return"";}};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),bare=w=>w.toLowerCase().replace(/[^a-z]/g,"");
  let st=null;
  function mount(b){
    if(!open()){Dino.go("map");return null;}
    b.innerHTML=`<div class="dnh"><div class="dnh-top"><button class="dnbtn" data-r="-1" aria-label="The room before">\u25C0</button><h3></h3><button class="dnbtn" data-r="1" aria-label="The next room">\u25B6</button><div class="dnh-v"></div></div><div class="dnh-g"></div><div class="dnh-q"><div class="dnh-f"></div><div class="dnh-n"></div></div></div>`;
    const root=b.querySelector(".dnh"),grid=b.querySelector(".dnh-g"),host=b.querySelector(".dnh-q"),note=b.querySelector(".dnh-n"),face=b.querySelector(".dnh-f"),timers=[];let dead=false,card=null;
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms)),T=DinoS().tut;
    const S=st={room:Math.max(0,rooms()-1),q:null,miss:0,t0:0,face:0};
    const here=()=>sv().on.slice(S.room*PER,S.room*PER+PER);
    // a card over the hall. For a moment it takes no taps: his finger is often still down from the tap that brought it up
    const over=h=>{if(card)card.remove();card=document.createElement("div");card.className="dnh-o";card.innerHTML=`<div class="dnh-c">${h}</div>`;root.appendChild(card);const me=card;me.style.pointerEvents="none";later(350,()=>{me.style.pointerEvents="";});return card;};
    const shut=()=>{if(card){card.remove();card=null;}};
    function draw(){
      const on=here(),n=rooms();b.querySelector("h3").textContent="Room "+(S.room+1);b.querySelector('[data-r="-1"]').disabled=S.room<=0;b.querySelector('[data-r="1"]').disabled=S.room>=n-1;b.querySelector(".dnh-v").textContent="\u{1F465} "+sv().v;
      let h="";for(let i=0;i<PER;i++){const id=on[i];if(id)h+=`<button class="dnh-s" data-id="${id}" aria-label="${esc(info(id).short)}">${pic(id)}<span>${esc(info(id).short)}</span></button>`;
        else if(S.room*PER+i<D().list.length)h+=`<button class="dnh-s no" data-add aria-label="Put a skeleton on show">+</button>`;else h+="<i></i>";}
      grid.innerHTML=h;grid.querySelectorAll("[data-id]").forEach(e=>e.onclick=()=>tap(e));grid.querySelectorAll("[data-add]").forEach(e=>e.onclick=()=>{if(card)return;Sound.sfx.pop();choose();});
    }
    // ---------- visitors ----------
    function ask(only){
      const q=make(here(),sv().v,only);S.q=q;S.miss=0;S.t0=performance.now();note.classList.remove("lit");grid.querySelectorAll(".glow").forEach(e=>e.classList.remove("glow"));
      if(!q){delete host.dataset.ans;face.textContent="";note.className="dnh-n quiet";note.textContent=sv().on.length?LINES.more:LINES.hello;return;}
      S.face=(S.face+1)%FACES.length;face.textContent=FACES[S.face];note.className="dnh-n";note.innerHTML=q.text.split(" ").map(w=>`<b data-s="${bare(w)}">${esc(w)}</b>`).join(" ");host.dataset.ans=q.fit.join(",");
      if(!T.hallq){T.hallq=1;save();K.say(LINES.visitor);}
    }
    function tap(e){
      if(card||dead)return;const id=e.dataset.id,q=S.q;if(!q){Sound.sfx.pop();show(id);return;}
      if(q.fit.indexOf(id)>=0){const s=sv();s.v++;save();K.rec(q.name?"where":bare(q.text.split(" ").pop()),true,S.miss,{ms:performance.now()-S.t0});K.readOne(!S.miss,1);sfx("sparkle");try{DinoSfx.voice(id,"happy");}catch(x){}
        delete host.dataset.ans;S.q=null;draw();if([10,25,50,100].indexOf(s.v)>=0){K.say(LINES.hit);try{confetti();}catch(x){}}show(id,1);return;}
      S.miss++;Sound.sfx.nope();e.classList.add("bad");later(450,()=>e.classList.remove("bad"));
      if(S.miss<2)return K.say(LINES.wrong);
      // the second time: the question is lit and read to him, and what fits glows
      note.classList.add("lit");q.fit.forEach(f=>{const x=grid.querySelector(`[data-id="${f}"]`);if(x)x.classList.add("glow");});K.say(q.text);
    }
    // an animal's label, as he made it. After a visitor's question it is the answer, and the next visitor waits behind it
    function show(id,next){
      const d=info(id);over(`${pic(id,360)}<h3>${esc(d.short)}</h3><div class="dnh-l">${esc(fact(id).read||"")}</div><button class="dnbtn go" data-ok>${next?"\u{1F465} Next visitor":"\u2713 OK"}</button>`);K.say(fact(id).read||d.short);
      card.querySelector("[data-ok]").onclick=()=>{Sound.sfx.pop();shut();if(next)ask();};
    }
    // ---------- a new skeleton ----------
    function choose(){
      const on=sv().on,free=D().list.filter(d=>built(d.id)&&on.indexOf(d.id)<0);
      over(`<button class="dnbtn dnh-x" data-x aria-label="Close">\u2715</button><h3>${esc(LINES.pick)}</h3><div class="dnh-p">${free.map(d=>`<button data-id="${d.id}">${pic(d.id,140)}<span>${esc(d.short)}</span></button>`).join("")}</div>`);
      if(!T.hallp){T.hallp=1;save();K.say(LINES.pick);}
      card.querySelectorAll("[data-id]").forEach(e=>e.onclick=()=>{Sound.sfx.pop();label(e.dataset.id);});card.querySelector("[data-x]").onclick=()=>{Sound.sfx.soft();shut();};
    }
    function label(id){
      const d=info(id),text=fact(id).read||d.short,parts=cut(text,pieces(sv().on.length)),t0=performance.now();let at=0,miss=0,lost=0;
      over(`${pic(id,360)}<h3>${esc(d.short)}</h3><div class="dnh-l"></div><div class="dnh-t">${mixed(parts).map(p=>`<button data-t="${esc(p)}">${esc(p)}</button>`).join("")}</div>`);
      const box=card.querySelector(".dnh-t"),line=card.querySelector(".dnh-l");box.dataset.tiles=parts.join("|");box.dataset.ans=parts.join("|");
      if(!T.halll){T.halll=1;save();K.say(LINES.label);}
      box.querySelectorAll("[data-t]").forEach(e=>e.onclick=()=>{
        if(e.dataset.t!==parts[at]){miss++;lost++;Sound.sfx.nope();e.classList.add("bad");later(450,()=>e.classList.remove("bad"));K.rec(bare(parts[at].split(" ")[0]),false,miss);
          if(miss<2)return K.say(LINES.notyet);const x=[].slice.call(box.querySelectorAll("[data-t]")).find(v=>v.dataset.t===parts[at]);if(x)x.classList.add("hint");return K.say(parts[at]);}
        Sound.sfx.pop();e.remove();at++;miss=0;line.textContent=parts.slice(0,at).join(" ");box.dataset.ans=parts.slice(at).join("|");if(at<parts.length)return;
        // the label is made: the skeleton goes on show
        const s=sv(),was=rooms();s.on.push(id);save();K.rec(bare(text.split(" ").pop()),true,lost,{ms:performance.now()-t0});K.readOne(!lost,1);sfx("levelup");S.room=Math.floor((s.on.length-1)/PER);draw();
        const a=K.say(text),whole=s.on.length%PER===0&&rooms()>was;box.innerHTML=`<button class="dnbtn go" data-ok>\u2713 On show!</button>`;
        box.querySelector("[data-ok]").onclick=()=>{Sound.sfx.pop();shut();if(whole){try{confetti();}catch(x){}K.say(LINES.full);}ask();};
        Promise.resolve(a).then(()=>{});
      });
    }
    b.querySelectorAll("[data-r]").forEach(e=>e.onclick=()=>{if(card)return;const r=S.room+(+e.dataset.r);if(r<0||r>=rooms())return;Sound.sfx.pop();S.room=r;draw();ask();});
    note.onclick=e=>{const w=e.target.closest("[data-s]");if(w&&S.q&&S.miss)K.sayWord(w.dataset.s);};
    const kd=e=>{if(Modes.top()!=="dino"||!card)return;if(e.key==="Enter"||e.key===" "){const o=card.querySelector("[data-ok]");if(o&&document.activeElement!==o&&!e.repeat){e.preventDefault();o.click();}}else if(e.key==="Escape"){const x=card.querySelector("[data-x]");if(x)x.click();}};
    addEventListener("keydown",kd);
    S._ask=k=>ask(k);S._label=id=>label(id);S._card=()=>!!card;
    draw();ask();if(!T.hall){T.hall=1;save();K.say(LINES.hello);}
    try{DinoSfx.music("map");}catch(e){}
    return()=>{dead=true;timers.forEach(clearTimeout);removeEventListener("keydown",kd);st=null;try{DinoSfx.stop();}catch(e){}};
  }
  Dino.screens.hall={title:"Your museum",mount};
  const voiceLines=()=>Object.keys(LINES).map(k=>LINES[k]).concat(ASK.map(a=>a.t));
  return{css,voiceLines,open,sv,rooms,PER,NEED,ASK,cut,pieces,_make:make,_S:()=>st};
})();
