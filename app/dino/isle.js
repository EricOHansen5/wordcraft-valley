/* ================================================================
   DINO ISLE: what the special word games of the islands share
   A game is one DinoIsle.add({id, site, title, icon, sub, order, lines, items, css, panel, draw, ...}) in its own file. It opens
   when the four animals of its island are alive, from the island's card and from the games hut. This part does the rest:
   the screen (a scene on top, a card with the question below), which question comes next (the ones he missed come back
   sooner), wrong and right, the help after two misses, three right ones for a find, eight finds, the find book, the keyboard.
     items()          every question: {k: a key of its own, ...}
     panel(q,ui)      puts the question in ui.note and the choices in ui.tray (or ui.over, on the scene); each choice is a
                      button with data-v; ui.ans(v) says which one is right
     draw(c,dt,t,W,H,S,ui)   the scene. S: {q, prog: 0 to 3, won: seconds since the right answer or -1, bad: the same for a wrong one, who}
     right(q,ui)      after the right answer: show it whole, and return the words to say
     step(q,ui,e)     (a question of many taps) after each right tap: set the next ui.ans and return true, or false at the last one
     help(q)          what is said after the second miss (or nothing)
   The save is DinoS().isle[id]: {n: finds, c: right ones towards the next, w: {key: how well he knows it, -2 to 3}}.
   ================================================================ */
const DinoIsle=(()=>{
  const K=DinoKit,INK="#2e2620",NEED=3,all=[];
  const LINES={again:"Not that one. Try again!",find:"You found something! Look!",book:"Here is everything you found on this island.",full:"You found all eight! You can keep playing as long as you like."};
  const get=id=>all.find(g=>g.id===id),site=g=>WCV.dinos.sites.find(s=>s.id===g.site);
  const open=g=>{try{return site(g).dinos.every(id=>DinoS().dinos[id].built);}catch(e){return false;}};
  const finds=g=>((WCV.wordwork||{}).finds||{})[g.id]||[];
  const num=(v,hi)=>v>=0&&v<1e6?Math.min(hi,Math.floor(v)):0;
  function sv(id){
    const s=DinoS(),o=v=>v&&typeof v==="object"&&!Array.isArray(v);if(!o(s.isle))s.isle={};if(!o(s.isle[id]))s.isle[id]={};const x=s.isle[id];
    x.n=num(x.n,1e6);x.c=num(x.c,NEED-1);if(!o(x.w))x.w={};return x;
  }
  // the next question: the ones he knows least first, and never one of the last four
  function next(g,was){
    const w=sv(g.id).w,sc=q=>{const v=w[q.k];return typeof v==="number"&&v>=-2&&v<=3?v:0;},L=g.items(),A=L.filter(q=>(was||[]).indexOf(q.k)<0),from=A.length?A:L,low=Math.min.apply(null,from.map(sc));
    return K.pick(from.filter(q=>sc(q)===low));
  }
  const css=`
.dis{position:absolute;inset:0;display:flex;flex-direction:column;background:#26343a}
.dis-top{position:relative;flex:1;min-height:0;overflow:hidden}.dis-top canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.dis-over{position:absolute;inset:0;pointer-events:none}.dis-over>*{pointer-events:auto}
.dis-book{position:absolute;right:12px;top:10px;z-index:3}.dis-hear{position:absolute;left:12px;top:10px;z-index:3}
.dis-q{flex:none;background:#fff6dc;border-top:4px solid ${INK};padding:12px 12px max(14px,env(safe-area-inset-bottom));text-align:center;color:${INK}}
.dis-n{font:900 clamp(26px,4vw,40px)/1.3 ui-rounded,system-ui,sans-serif;min-height:1.3em}.dis-n small{display:block;font-size:.66em;opacity:.8}
.dis-n u{text-decoration:none;display:inline-block;min-width:2.6em;border-bottom:5px solid ${INK};line-height:1.1}.dis-n u.on{border-color:#4d9b48;color:#2f7a2b}
.dis-t{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:12px;margin-top:10px;min-height:76px}
.dis-c{border:4px solid ${INK};border-radius:18px;background:#fff;color:${INK};min-width:110px;min-height:68px;padding:6px 20px 8px;font:900 clamp(26px,3.9vw,38px)/1.1 ui-rounded,system-ui,sans-serif;box-shadow:0 5px 0 rgba(0,0,0,.35);touch-action:manipulation}
.dis [data-v].glow{box-shadow:0 0 0 6px #ffd23f;animation:dnglow 1.1s ease-in-out infinite alternate}.dis [data-v].sel{outline:5px solid #2b8fd0;outline-offset:3px}.dis-c.bad{animation:disno .4s}.dis-c.off{opacity:.35}
@keyframes disno{25%{transform:translateX(-8px)}75%{transform:translateX(8px)}}
.dis-o{position:absolute;inset:0;z-index:5;background:rgba(20,26,30,.8);display:flex;align-items:center;justify-content:center;padding:12px}
.dis-b{background:#fffaf0;border:5px solid ${INK};border-radius:28px;padding:16px 22px 20px;text-align:center;max-width:min(620px,96%);max-height:96%;overflow:auto;color:${INK};box-sizing:border-box}
.dis-b i{font-style:normal;display:block;font-size:clamp(90px,17vw,150px);line-height:1.15}.dis-b h2{margin:4px 0;font:900 clamp(28px,4.6vw,42px)/1.15 ui-rounded,system-ui,sans-serif}.dis-b p{margin:4px 0 14px;min-height:2.7em;font:700 clamp(20px,2.9vw,26px)/1.35 ui-rounded,system-ui,sans-serif}
.dis-g{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:8px 0 14px}.dis-g button{border:4px solid ${INK};border-radius:16px;background:#d8d2c4;min-width:0;min-height:88px;padding:4px;font:900 clamp(38px,7vw,58px)/1.1 ui-rounded,system-ui,sans-serif;color:#8d8574;touch-action:manipulation}.dis-g .on{background:#e9f6dd}.dis-g .cur{box-shadow:0 0 0 5px #ffc53d}`;
  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}},voice=(id,m)=>{try{DinoSfx.voice(id,m);}catch(e){}};
  let st=null;
  function mount(g,b){
    if(!open(g)){Dino.go("map");return null;}
    b.innerHTML=`<div class="dis dis-${g.id}"><div class="dis-top"><canvas></canvas><div class="dis-over"></div><button class="dnbtn dis-hear" aria-label="Hear it">\u{1F50A}</button><button class="dnbtn dis-book" aria-label="What you found"></button></div><div class="dis-q"><div class="dis-n"></div><div class="dis-t"></div></div></div>`;
    const root=b.querySelector(".dis"),host=b.querySelector(".dis-q"),bookB=b.querySelector(".dis-book"),timers=[],was=[],ids=site(g).dinos,F=finds(g);let dead=false,busy=false,card=null,shut=null;
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms));
    const S=st={q:null,prog:0,won:-1,bad:-1,miss:0,who:"",m:{}},ui={note:b.querySelector(".dis-n"),tray:b.querySelector(".dis-t"),over:b.querySelector(".dis-over"),fx:K.parts(90),later,S,
      ans(v){host.dataset.ans=v;},buttons:()=>[...root.querySelectorAll("[data-v]")]};
    const L=K.loop(b.querySelector("canvas"),(c,dt,t,W,H)=>{if(S.won>=0)S.won+=dt;if(S.bad>=0){S.bad+=dt;if(S.bad>1)S.bad=-1;}g.draw(c,dt,t,W,H,S,ui);ui.fx.draw(c,dt);});ui.L=L;
    const top=()=>{bookB.innerHTML=`${g.icon} <span>${sv(g.id).c} / ${NEED}</span>`;};
    const actor=()=>{const L=(g.who||ids).filter(i=>i!==S.who);S.who=K.pick(L.length?L:ids);};
    function ask(q){
      const x=sv(g.id);if(!x.c||!S.who)actor();q=q||next(g,was);was.push(q.k);if(was.length>4)was.shift();
      S.q=q;S.prog=x.c;S.won=S.bad=-1;S.miss=S.slips=0;S.sel=-1;S.m={};S.t0=performance.now();ui.note.innerHTML=ui.tray.innerHTML=ui.over.innerHTML="";g.panel(q,ui);busy=false;top();wire();
    }
    const wire=()=>ui.buttons().forEach(e=>e.onclick=()=>choose(e));
    function choose(e){
      if(busy||card||!S.q||S.won>=0)return;const q=S.q,v=e.dataset.v,x=sv(g.id);ui.buttons().forEach(o=>o.classList.remove("sel"));
      if(v!==host.dataset.ans){
        S.miss++;S.bad=0;Sound.sfx.nope();e.classList.add("bad");later(450,()=>e.classList.remove("bad"));if(g.wrong)g.wrong(q,ui,e);if(q.rec)K.rec(q.rec,false,S.miss);
        if(S.miss<2){K.say(LINES.again);return;}
        ui.buttons().forEach(o=>o.classList.toggle("glow",o.dataset.v===host.dataset.ans));K.say(g.help&&g.help(q)||LINES.again);return;
      }
      if(g.step&&g.step(q,ui,e)){S.slips+=S.miss;S.miss=0;Sound.sfx.pop();ui.buttons().forEach(o=>o.classList.remove("glow"));return;}
      S.miss+=S.slips;busy=true;delete host.dataset.ans;S.won=0;S.prog=x.c+1;x.w[q.k]=K.clamp((x.w[q.k]|0)+(S.miss?-1:1),-2,3);if(q.rec)K.rec(q.rec,true,S.miss,{ms:performance.now()-S.t0});
      x.c++;const whole=x.c>=NEED,i=x.n;if(whole){x.c=0;x.n++;}save();K.readOne(!S.miss,1);
      ui.buttons().forEach(o=>{o.classList.remove("glow");if(o!==e)o.classList.add("off");});sfx("sparkle");voice(S.who,"happy");
      const say=g.right(q,ui,e);bookB.querySelector("span").textContent=(whole?NEED:x.c)+" / "+NEED;
      // on when the word has been said (and the scene has played), but never later than a few seconds
      let on=false;const go=()=>{if(on||dead)return;on=true;if(whole)found(i);else ask();},t0=performance.now();
      Promise.resolve(say).then(()=>later(Math.max(500,(whole?2600:2000)-(performance.now()-t0)),go));later(6500,go);
    }
    const over=h=>{if(card)card.remove();card=document.createElement("div");card.className="dis-o";card.innerHTML=`<div class="dis-b">${h}</div>`;root.appendChild(card);},close=()=>{if(card){card.remove();card=null;}const f=shut;shut=null;if(f)f();};
    function found(i){
      if(i>=F.length){try{confetti();}catch(e){}K.pay(2);ask();return;}   // the book is full: a little party every third one
      const f=F[i];K.pay(2);sfx("levelup");over(`<i>${f[0]}</i><h2>${f[1]}</h2><p>${f[2]}</p><button class="dnbtn go" data-ok>\u{1F4D6} Look at the book</button>`);shut=()=>ask();
      const T=DinoS().tut;let first=null;if(!T.isfind){T.isfind=1;save();first=K.say(LINES.find);}Promise.resolve(first).then(()=>{if(!dead&&card)K.say(f[2]);});
      card.querySelector("[data-ok]").onclick=()=>{Sound.sfx.pop();book(i);if(i===F.length-1){K.say(LINES.full);try{confetti();}catch(e){}}};
    }
    function book(i){
      const n=Math.min(F.length,sv(g.id).n);over(`<h2>\u{1F4D6} ${site(g).name}</h2><div class="dis-g">${F.map((f,j)=>`<button data-f="${j}" class="${j<n?"on":""}${j===i?" cur":""}" aria-label="${j<n?f[1]:"not found yet"}">${j<n?f[0]:"?"}</button>`).join("")}</div><p>${i==null?"":F[i][2]}</p><button class="dnbtn go" data-ok>${g.icon} Play</button>`);
      const w=card.querySelector("p");card.querySelectorAll("[data-f]").forEach(e=>e.onclick=()=>{const j=+e.dataset.f;if(j>=n){Sound.sfx.soft();return;}Sound.sfx.pop();card.querySelectorAll(".cur").forEach(v=>v.classList.remove("cur"));e.classList.add("cur");w.textContent=F[j][2];K.say(F[j][2]);});
      card.querySelector("[data-ok]").onclick=()=>{Sound.sfx.pop();close();};
    }
    bookB.onclick=()=>{if(card||busy)return;Sound.sfx.pop();book();const T=DinoS().tut;if(!T.isbook){T.isbook=1;save();K.say(LINES.book);}};
    b.querySelector(".dis-hear").onclick=()=>{if(card||!S.q)return;Sound.sfx.pop();if(g.hear&&!busy)g.hear(S.q);else K.say(g.lines.hello);};
    const kd=e=>{if(Modes.top()!=="dino")return;const k=e.key,go=/^(ArrowRight|ArrowDown|d|s)$/i.test(k)?1:/^(ArrowLeft|ArrowUp|a|w)$/i.test(k)?-1:0,hit=k===" "||k==="Enter";if(!go&&!hit)return;e.preventDefault();if(e.repeat&&hit)return;
      if(card){if(hit)card.querySelector("[data-ok]").click();return;}if(busy)return;const B=ui.buttons();if(go){S.sel=S.sel<0?(go>0?0:B.length-1):(S.sel+go+B.length)%B.length;B.forEach((o,i)=>o.classList.toggle("sel",i===S.sel));}else if(B[S.sel])choose(B[S.sel]);};
    addEventListener("keydown",kd);
    S._ask=k=>ask(g.items().find(q=>q.k===k));S._busy=()=>busy;
    ask();const T=DinoS().tut;if(!T["is_"+g.id]){T["is_"+g.id]=1;save();K.say(g.lines.hello);}
    try{DinoSfx.music("map");}catch(e){}
    return()=>{dead=true;timers.forEach(clearTimeout);removeEventListener("keydown",kd);L.stop();st=null;try{DinoSfx.stop();}catch(e){}};
  }
  function add(g){
    all.push(g);all.sort((a,b)=>a.order-b.order);Dino.screens[g.id]={title:g.title,mount:b=>mount(g,b)};
    DinoGames.add({id:g.id,name:g.title,icon:g.icon,sub:g.sub,order:20+g.order,open:()=>open(g),screen:g.id});
  }
  const gap=(s,w)=>s.replace("___",`<u${w?' class="on"':""}>${w||"&nbsp;"}</u>`),card=(v,h)=>`<button class="dis-c" data-v="${v}">${h==null?v:h}</button>`;
  const at=siteId=>all.filter(g=>g.site===siteId);
  // the first one that has opened and has not said so yet
  const news=()=>{const T=DinoS().tut,g=all.find(x=>open(x)&&!T["iso_"+x.id]);if(!g)return false;T["iso_"+g.id]=1;save();K.say(g.lines.open);return true;};
  const voiceLines=()=>Object.keys(LINES).map(k=>LINES[k]).concat(...all.map(g=>[g.lines.hello,g.lines.open,g.lines.locked].concat(finds(g).map(f=>f[2]),g.voice?g.voice():[])));
  return{get css(){return css+all.map(g=>g.css||"").join("");},add,all,get,at,open,news,sv,next,finds,NEED,gap,card,voiceLines,_S:()=>st};
})();
