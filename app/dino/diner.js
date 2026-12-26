/* ================================================================
   DINO DINER
   A game in the games hut. One of his animals comes to the counter, hungry. On the menu are three pictures of food: one that
   this animal ate, and two it never would (a meat eater is shown plants, a plant eater meat and fish). He taps the food that
   fits, then writes the order: he spells the food's word from its sounds (DinoKit's spelling, as for a bone). The dish comes,
   the animal eats, and the next one walks in. Five make a shift.
   A wrong food costs nothing: the animal shakes its head; after two the right one glows and he is told what it ate.
   The save is DinoS().diner: {n: served, s: shifts, f: {food word: times}}.
   ================================================================ */
const DinoDiner=(()=>{
  const K=DinoKit,INK="#2e2620",SHIFT=5,NEED=3;
  const LINES={hello:"Welcome to the Dino Diner! Tap the food this animal eats.",order:"Now write the order. Spell the word!",plants:"This one eats plants.",meat:"This one eats meat.",yum:"Yum! Thank you!",done:"The diner is closed for now. Great work, chef!"};
  const D=()=>WCV.dinos,info=id=>D().list.find(d=>d.id===id),fact=id=>D().facts[id]||{},built=()=>Dino.built();
  // who can come: the ones that ate plants or meat, not both (their menu has no wrong dish)
  const guests=ids=>ids.map(info).filter(d=>d&&(d.diet==="plants"||d.diet==="meat")),open=()=>guests(built()).length>=NEED;
  function sv(){const s=DinoS();if(!s.diner||typeof s.diner!=="object"||Array.isArray(s.diner))s.diner={};const x=s.diner;["n","s"].forEach(k=>{x[k]=x[k]>=0&&x[k]<1e6?Math.floor(x[k]):0;});
    if(!x.f||typeof x.f!=="object"||Array.isArray(x.f))x.f={};Object.keys(x.f).forEach(k=>{if(!food(k)||!(x.f[k]>0))delete x.f[k];else x.f[k]=Math.floor(x.f[k]);});return x;}
  const foods=()=>(D().foods||[]).filter(f=>f&&f.w&&Array.isArray(f.p)),food=w=>foods().find(f=>f.w===w);
  // what it ate, from its own page; where the page names none of our foods, plain food of its kind (the sea's for a swimmer)
  function menu(d){
    const all=foods().filter(f=>f.kind===d.diet),own=(fact(d.id).food||[]).map(w=>all.find(f=>f.w===w)).filter(Boolean);if(own.length)return own;
    if(d.diet==="plants")return all.filter(f=>["fern","leaf","stem","frond"].indexOf(f.w)>=0);return all.filter(f=>f.w===(d.swim||d.kind==="fish"?"fish":"meat"));
  }
  let last="";
  // the next guest: {id, want: the food's word, dishes: [three words]}; the food he has spelled least comes first
  function next(ids){
    const g=guests(ids);if(g.length<1)return null;const x=sv(),c=g.filter(d=>d.id!==last),d=K.pick(c.length?c:g);last=d.id;
    const m=menu(d),low=Math.min.apply(null,m.map(f=>x.f[f.w]|0)),want=K.pick(m.filter(f=>(x.f[f.w]|0)===low));
    const no=Read.shuffle(foods().filter(f=>f.kind!==d.diet)).slice(0,2);return{id:d.id,want:want.w,dishes:Read.shuffle([want].concat(no)).map(f=>f.w)};
  }
  const css=`
.dnf{position:absolute;inset:0;display:flex;flex-direction:column;background:linear-gradient(#ffe2b8 0,#ffd09a 56%,#b5651d 56%,#8e4c12 60%,#c98a4b 60%,#b87a3d 100%);overflow:hidden}
.dnf-top{flex:none;display:flex;align-items:center;justify-content:center;gap:8px;padding:8px 12px 0;min-height:40px}.dnf-top i{font-style:normal;font-size:30px;line-height:1;opacity:.28;filter:grayscale(1)}.dnf-top i.on{opacity:1;filter:none}
.dnf-top b{position:absolute;right:12px;top:8px;background:#fff;border:3px solid ${INK};border-radius:16px;padding:6px 12px;color:${INK};font:900 20px/1.2 ui-rounded,system-ui,sans-serif}
.dnf-g{flex:1;min-height:0;display:flex;align-items:flex-end;justify-content:center;padding:0 12px;position:relative}
.dnf-g .dnimg{max-width:min(86%,520px);max-height:100%;width:auto;height:auto;object-fit:contain;transition:transform .5s}.dnf-g.in .dnimg{animation:dnfin .6s}.dnf-g.no .dnimg{animation:dnfno .5s}.dnf-g.eat .dnimg{animation:dnfeat .5s 3}
@keyframes dnfin{0%{transform:translateX(-70vw)}100%{transform:none}}@keyframes dnfno{20%{transform:rotate(-5deg)}60%{transform:rotate(5deg)}}@keyframes dnfeat{50%{transform:translateY(8px) scale(1.04,.96)}}
.dnf-b{position:absolute;right:max(4%,12px);top:6px;background:#fff;border:4px solid ${INK};border-radius:22px;padding:6px 14px;color:${INK};font:900 clamp(22px,3.4vw,32px)/1.2 ui-rounded,system-ui,sans-serif;display:flex;align-items:center;gap:6px}.dnf-b:empty{display:none}
.dnf-m{flex:none;display:flex;justify-content:center;gap:12px;padding:10px 12px max(14px,env(safe-area-inset-bottom));min-height:150px;box-sizing:border-box;align-items:center}
.dnf-d{width:min(30%,190px);aspect-ratio:1;display:grid;place-items:center;border:4px solid ${INK};border-radius:50%;background:radial-gradient(#fff 58%,#e9e2d2 60%,#fff 72%);box-shadow:0 6px 0 rgba(0,0,0,.35);padding:0;touch-action:manipulation}
.dnf-d .dnpic{width:64%;height:64%;pointer-events:none}.dnf-d.glow{box-shadow:0 0 0 6px #ffd23f;animation:dnglow 1.1s ease-in-out infinite alternate}.dnf-d.bad{animation:dnfno .45s}.dnf-d.off{opacity:.3}
.dnf-o{position:absolute;inset:0;z-index:5;background:rgba(40,28,18,.8);display:flex;align-items:center;justify-content:center;padding:10px}
.dnf-o .dnq{background:#fffdf2;border:5px solid ${INK};border-radius:26px;padding:10px 14px 14px;text-align:center;width:min(760px,100%);max-height:100%;overflow:auto;box-sizing:border-box}.dnf-o .wp{font-size:22px;font-weight:800;margin:4px 0}`;
  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}},pic=id=>{try{return DinoArt.img(id,{size:420});}catch(e){return"";}},dish=(w,z)=>{try{return DinoScene.html(w,z||110)||DinoScene.html(food(w).art,z||110);}catch(e){return"";}};
  let st=null;
  function mount(b){
    if(!open()){Dino.go("map");return null;}
    b.innerHTML=`<div class="dnf"><div class="dnf-top"></div><div class="dnf-g"></div><div class="dnf-m"></div></div>`;
    const root=b.querySelector(".dnf"),top=b.querySelector(".dnf-top"),stage=b.querySelector(".dnf-g"),menuEl=b.querySelector(".dnf-m"),timers=[];let dead=false,pad=null;
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms)),T=DinoS().tut;
    const S=st={q:null,miss:0,step:""};
    const stamps=()=>{const x=sv(),k=x.n%SHIFT;top.innerHTML=Array.apply(null,Array(SHIFT)).map((_,i)=>`<i class="${i<k?"on":""}">\u{1F37D}\uFE0F</i>`).join("")+`<b>\u{1F468}\u200D\u{1F373} ${x.s}</b>`;};
    const anim=c=>{stage.classList.remove("in","no","eat");void stage.offsetWidth;stage.classList.add(c);};
    function ask(q){
      q=q||next(built());S.q=q;S.miss=0;S.step="pick";stamps();if(pad){pad.remove();pad=null;}if(!q)return;
      stage.innerHTML=pic(q.id)+`<div class="dnf-b"></div>`;anim("in");try{DinoSfx.voice(q.id,"happy");}catch(e){}
      menuEl.dataset.ans=q.want;menuEl.innerHTML=q.dishes.map(w=>`<button class="dnf-d" data-w="${w}" aria-label="A dish">${dish(w)}</button>`).join("");
      menuEl.querySelectorAll("[data-w]").forEach(e=>e.onclick=()=>pickDish(e));
      if(!T.diner){T.diner=1;save();K.say(LINES.hello);}
    }
    function pickDish(e){
      const q=S.q;if(dead||!q||S.step!=="pick")return;const w=e.dataset.w,d=info(q.id);
      if(w!==q.want){S.miss++;Sound.sfx.nope();e.classList.add("bad");later(450,()=>e.classList.remove("bad"));anim("no");try{DinoSfx.voice(q.id,"sad");}catch(z){}
        if(S.miss>=2){const x=menuEl.querySelector(`[data-w="${q.want}"]`);if(x)x.classList.add("glow");K.say(d.diet==="plants"?LINES.plants:LINES.meat);}return;}
      S.step="spell";Sound.sfx.pop();menuEl.querySelectorAll("[data-w]").forEach(a=>{a.classList.remove("glow");if(a!==e)a.classList.add("off");});delete menuEl.dataset.ans;
      stage.querySelector(".dnf-b").innerHTML=dish(w,56)+"?";
      later(500,()=>{if(S.q===q)order(q);});
    }
    // the order pad: the food's word, spelled
    function order(q){
      pad=document.createElement("div");pad.className="dnf-o";pad.innerHTML=`<div class="dnq"></div>`;root.appendChild(pad);const f=food(q.want);
      K.spellWord(pad.firstChild,first=>{if(dead||S.q!==q)return;served(q,first);},{w:f.w,p:f.p,t:f.t},dish(q.want,150),LINES.order,"d");
    }
    function served(q,first){
      if(pad){pad.remove();pad=null;}S.step="eat";const x=sv();x.n++;x.f[q.want]=(x.f[q.want]|0)+1;const whole=x.n%SHIFT===0;if(whole)x.s++;save();K.readOne(first&&!S.miss,1);stamps();if(whole)top.querySelectorAll("i").forEach(i=>i.classList.add("on"));
      stage.querySelector(".dnf-b").innerHTML=dish(q.want,56)+" \u2665";anim("eat");sfx("munch");later(700,()=>{sfx("sparkle");try{DinoSfx.voice(q.id,"happy");}catch(z){}});
      menuEl.innerHTML=`<button class="dnbtn go" data-ok>${whole?"\u{1F468}\u200D\u{1F373} New shift":"\u{1F37D}\uFE0F Next"}</button>`;const o=menuEl.querySelector("[data-ok]");o.style.pointerEvents="none";later(900,()=>{o.style.pointerEvents="";});o.onclick=()=>{Sound.sfx.pop();ask();};
      if(whole){try{confetti();}catch(z){}later(900,()=>K.say(LINES.done));}else if(!T.dinery){T.dinery=1;save();later(900,()=>K.say(LINES.yum));}
    }
    const kd=e=>{if(Modes.top()!=="dino"||e.repeat)return;if(e.key==="Enter"||e.key===" "){const o=menuEl.querySelector("[data-ok]");if(o&&document.activeElement!==o&&o.style.pointerEvents!=="none"){e.preventDefault();o.click();}}};
    addEventListener("keydown",kd);
    S._ask=q=>ask(q);
    ask();try{DinoSfx.music("map");}catch(e){}
    return()=>{dead=true;timers.forEach(clearTimeout);removeEventListener("keydown",kd);st=null;try{DinoSfx.stop();}catch(e){}};
  }
  Dino.screens.diner={title:"Dino Diner",up:"games",mount};
  DinoGames.add({id:"diner",name:"Dino Diner",icon:"\u{1F37D}\uFE0F",sub:"Feed them right",order:3,open});
  const voiceLines=()=>Object.keys(LINES).map(k=>LINES[k]);
  return{css,voiceLines,open,sv,menu,guests,SHIFT,NEED,_next:next,_S:()=>st};
})();
