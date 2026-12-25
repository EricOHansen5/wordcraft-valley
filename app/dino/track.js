/* ================================================================
   DINO TRACKS: Track Detective, a footprint mystery
   Someone walked over the mud. He slides a magnifying glass along the trail and each footprint shows. Three times the trail
   stops at a clue: a sentence he reads. Four suspects wait below, each with its own footprint, and every clue rules out exactly
   one, so the one left at the end made the tracks. It jumps out of the ferns, and its footprint goes in his collection.
   Phases: walk (follow) -> clue (read, tap the one that does not fit) -> walk ... -> out (it jumps out) -> won.
   ================================================================ */
const DinoTrack=(()=>{
  const K=DinoKit,INK="#2e2620",LEG=4,CLUES=3,PRINTS=LEG*(CLUES+1),GEMS=2;
  const LINES={hello:"Track Detective! Move the magnifying glass along the trail. Find every footprint!",clue:"A clue! Read it. Which one does not fit? Tap it!",
    fits:"That one fits the clue. Read it again!",last:"Only one is left! Follow the tracks to find it!",solved:"Case solved! You found who made the tracks!",
    all:"You have every footprint! You are a real track detective!",tip:"Real track scientists count the toes, just like you!"};
  /* What is true of each one: y ids it is true of, n ids it is false of; anyone in neither is never used with that clue (it is not
     sure, or not easy to see). yes / no are the two sentences, readable at level 6. */
  const list=()=>WCV.dinos.list.filter(d=>!d.kind),all=()=>list().map(d=>d.id),not=s=>all().filter(i=>s.split(" ").indexOf(i)<0).join(" ");
  const CLUE={
    legs:{y:"trex allo gorgo pachy raptor ovi theri strut micro sino yuty psit giga carno coelo oro trood leael austro",n:"niger argen amarga tri anky steg brachi diplo proto styra eini sceli",yes:"It ran on two legs.",no:"It went on four legs."},
    neck:{y:"brachi diplo theri argen amarga",n:"spino ouran giga carno trex tri anky pachy steg allo raptor proto para styra gorgo micro sino yuty psit maia oro trood eini sceli leael austro mutta",yes:"It had a long, long neck.",no:"It did not have a long neck."},
    horn:{y:"tri styra eini",n:"leael austro mutta sceli maia oro trood coelo spino niger ouran argen giga amarga trex pachy steg brachi diplo raptor theri ovi para strut micro sino yuty",yes:"It had a big horn.",no:"It had no horns."},
    plate:{y:"steg anky sceli",n:()=>not("steg anky sceli"),yes:"It had plates on its back.",no:"It had no plates on its back."},
    meat:{y:"austro trex allo raptor gorgo micro sino yuty giga carno spino coelo",n:"leael mutta sceli maia oro eini niger ouran argen amarga tri anky pachy steg brachi diplo proto theri para styra psit",yes:"It ate meat.",no:"It ate plants."},
    small:{y:"leael raptor ovi proto micro sino psit oro trood",n:"mutta austro maia spino niger ouran argen giga carno trex tri anky steg brachi allo diplo theri para gorgo yuty",yes:"It was not big at all.",no:"It was big, big, big!"},
    club:{y:"anky",n:()=>not("anky"),yes:"It had a club on its tail.",no:"It had no club on its tail."},
    spike:{y:"steg",n:()=>not("steg sceli"),yes:"It had spikes on its tail.",no:"It had no spikes on its tail."},
    dome:{y:"pachy",n:()=>not("pachy"),yes:"It had a dome of bone on top.",no:"It did not have a dome on top."},
    frill:{y:"tri proto styra eini",n:()=>not("tri proto styra eini"),yes:"It had a frill of bone.",no:"It had no frill."},
    crest:{y:"para",n:"leael austro sceli oro trood eini coelo niger argen giga carno trex tri anky pachy steg brachi allo diplo raptor proto theri styra gorgo strut micro sino psit",yes:"It had a long crest.",no:"It had no crest."},
    beak:{y:"tri anky pachy steg proto ovi para styra strut psit ouran maia oro eini leael mutta",n:"austro trood coelo spino niger argen giga carno amarga trex allo gorgo raptor brachi diplo micro sino yuty",yes:"It had a beak.",no:"It did not have a beak."},
    toes:{y:"trex allo gorgo ovi strut para sino yuty giga carno ouran coelo maia",n:"sceli trood eini spino niger argen amarga raptor micro brachi diplo theri tri styra",yes:"Its print has three toes.",no:"Its print does not have three toes."},
    two:{y:"raptor micro trood",n:"leael austro mutta sceli maia oro eini coelo spino niger ouran argen giga carno amarga sino yuty trex allo gorgo ovi strut para brachi diplo theri tri styra",yes:"Its print has just two toes.",no:"Its print has more than two toes."},
    wing:{y:"micro",n:()=>not("micro raptor ovi strut trood"),yes:"It had wings on its legs!",no:"It did not have wings."},
    sail:{y:"spino ouran",n:()=>not("spino ouran steg amarga styra eini"),yes:"It had a big fin on its back.",no:"It had no fin on its back."},
    spine:{y:"amarga",n:()=>not("amarga styra eini"),yes:"It had long spikes on its neck.",no:"It had no spikes on its neck."},
    ring:{y:"sino",n:"leael austro mutta sceli maia oro eini coelo spino niger ouran argen giga carno trex tri anky steg brachi allo diplo pachy yuty psit para styra gorgo",yes:"It had a tail with rings.",no:"It had no rings on its tail."}};
  const val=(k,id)=>{const q=CLUE[k],has=l=>(typeof l==="function"?l():l).split(" ").indexOf(id)>=0;return has(q.y)?1:has(q.n)?0:null;};
  const textOf=(k,id)=>CLUE[k][val(k,id)?"yes":"no"];
  // how many words of a clue are still hard for him: an easy clue is picked before a hard one
  const hard=(()=>{const m={};return t=>{const lv=(()=>{try{return currentTier();}catch(e){return 6;}})(),q=lv+t;if(m[q]==null){try{m[q]=Decode.check(t,lv).filter(x=>!x.ok).length;}catch(e){m[q]=0;}}return m[q];};})();
  /* a case: {id, sus:[4], clues:[{k,t,out}]}: each clue is true of the one who did it and of everyone still in, but one */
  let recent=[]; // the last two cases' clues: new ones come first
  function make(id,pool){
    const rest=pool.filter(x=>x!==id),found=[];
    for(let n=0;n<400&&found.length<14;n++){
      const three=Read.shuffle(rest.slice()).slice(0,CLUES);if(three.length<CLUES)return null;let left=three.slice();const clues=[],used={};
      while(left.length){const can=[];Object.keys(CLUE).forEach(k=>{if(used[k])return;const v=val(k,id);if(v==null||left.some(x=>val(k,x)==null))return;const out=left.filter(x=>val(k,x)!==v);if(out.length===1)can.push({k,t:textOf(k,id),out:out[0]});});
        if(!can.length)break;const c=can[Math.floor(Math.random()*can.length)];used[c.k]=1;clues.push(c);left=left.filter(x=>x!==c.out);}
      if(!left.length)found.push({id,sus:Read.shuffle([id].concat(three)),clues,z:clues.reduce((a,c)=>a+hard(c.t)+(recent.indexOf(c.k)>=0?.9:0),0)+Math.random()*.9});}
    return found.sort((a,b)=>a.z-b.z)[0]||null;
  }
  const got=()=>{const s=DinoS();if(!s.tracks||typeof s.tracks!=="object"||Array.isArray(s.tracks))s.tracks={};return s.tracks;};
  // the suspects: his own dinosaurs when he has six or more, else all of the open sites'
  function pool(){const ok=all(),b=Dino.built().filter(x=>ok.indexOf(x)>=0);if(b.length>=6)return b;const a=[];WCV.dinos.sites.forEach((x,i)=>{if(Dino.siteOpen(i))x.dinos.forEach(d=>{if(ok.indexOf(d)>=0)a.push(d);});});return a.concat(b.filter(x=>a.indexOf(x)<0));}
  function next(){
    const p=pool(),T=got(),b=Dino.built().filter(x=>p.indexOf(x)>=0),fresh=Read.shuffle(p.filter(x=>!T[x])),mine=fresh.filter(x=>b.indexOf(x)>=0),order=mine.concat(fresh,Read.shuffle(p.slice()));
    for(const id of order){const c=make(id,p);if(c){recent=c.clues.map(x=>x.k).concat(recent).slice(0,CLUES*2);return c;}}return null;}

  /* ---------- footprints, seen from above, toes up, about 100 tall: K the kind, S how big one is on the trail ---------- */
  const KIND={trex:"claw",allo:"claw",gorgo:"claw",pachy:"claw",ovi:"thin",strut:"thin",raptor:"two",theri:"four",para:"duck",tri:"hoof",styra:"hoof",proto:"hoof",anky:"stub",steg:"stub",brachi:"round",diplo:"round",micro:"two",sino:"thin",yuty:"claw",psit:"four",argen:"round",giga:"claw",carno:"claw",amarga:"round",spino:"four",niger:"round",ouran:"duck",coelo:"thin",maia:"duck",oro:"four",trood:"two",eini:"hoof",sceli:"stub",leael:"four",austro:"claw",mutta:"duck"};
  const SIZE={trex:104,allo:92,gorgo:92,theri:92,brachi:118,diplo:108,tri:88,para:90,steg:82,anky:78,styra:78,pachy:66,strut:70,proto:52,ovi:54,raptor:50,micro:44,sino:46,yuty:92,psit:56,argen:122,giga:106,carno:84,amarga:92,spino:104,niger:88,ouran:86,coelo:58,maia:90,oro:48,trood:50,eini:76,sceli:72,leael:46,austro:90,mutta:90};
  const toe=(c,x,y,a,len,w,sharp)=>{c.save();c.translate(x,y);c.rotate(a);c.moveTo(-w*.6,6);c.bezierCurveTo(-w*1.25,-len*.35,-w*.95,-len*.78,sharp?0:-w*.55,-len);if(!sharp)c.quadraticCurveTo(0,-len*1.12,w*.55,-len);c.bezierCurveTo(w*.95,-len*.78,w*1.25,-len*.35,w*.6,6);c.closePath();c.restore();};
  const oval=(c,x,y,a,b)=>{c.moveTo(x+a,y);c.ellipse(x,y,a,b,0,0,6.3);};
  const SHAPE={
    claw(c){toe(c,0,8,0,62,12,1);toe(c,-9,14,-.62,50,11,1);toe(c,9,14,.62,50,11,1);oval(c,0,24,15,20);},
    thin(c){toe(c,0,14,0,68,8,1);toe(c,-6,18,-.5,50,7,1);toe(c,6,18,.5,50,7,1);oval(c,0,24,9,13);},
    two(c){toe(c,-7,16,-.13,64,9,1);toe(c,9,16,.3,58,9,1);oval(c,1,24,12,16);oval(c,-19,12,5,6);},
    four(c){toe(c,-5,10,-.14,60,9,1);toe(c,8,10,.16,58,9,1);toe(c,-13,16,-.5,48,9,1);toe(c,17,16,.52,46,9,1);oval(c,1,26,19,17);},
    duck(c){toe(c,0,8,0,50,16,0);toe(c,-13,14,-.62,40,14,0);toe(c,13,14,.62,40,14,0);oval(c,0,24,23,20);},
    hoof(c){[[-24,-.5,24],[-9,-.16,31],[9,.16,31],[24,.5,24]].forEach(t=>toe(c,t[0]*.8,0,t[1],t[2],10,0));oval(c,0,16,31,27);},
    stub(c){[[-19,-.36,25],[0,0,31],[19,.36,25]].forEach(t=>toe(c,t[0]*.8,2,t[1],t[2],12,0));oval(c,0,16,29,26);},
    round(c){oval(c,0,0,35,43);[[-19,-34,-.45],[-6,-41,-.12],[9,-41,.16]].forEach(t=>toe(c,t[0],t[1]+8,t[2],15,8,0));}};
  const front=(c,k)=>{if(k==="round"){c.moveTo(-23,8);c.quadraticCurveTo(-26,-20,0,-22);c.quadraticCurveTo(26,-20,23,8);c.quadraticCurveTo(0,-8,-23,8);}else{[[-16,-.7],[-8,-.3],[0,0],[8,.3],[16,.7]].forEach(t=>toe(c,t[0]*.8,0,t[1],15,5,0));oval(c,0,6,18,13);}};
  // print(c,id,{x,y,h,rot,flip,col,alpha,front}): pressed into the ground: a light lip below, the hollow, and the shade inside it
  function print(c,id,o){
    const k=KIND[id]||"claw",z=(o.h||100)/100,col=o.col||["rgba(255,244,214,.75)","#6e5237","rgba(44,28,18,.45)"];
    c.save();c.translate(o.x,o.y);c.rotate(o.rot||0);c.scale(o.flip?-z:z,z);if(o.alpha!=null)c.globalAlpha*=o.alpha;
    const path=()=>{c.beginPath();if(o.front)front(c,k);else SHAPE[k](c);};
    if(!o.flat){c.save();c.translate(2.5,4);path();c.fillStyle=col[0];c.fill();c.restore();}path();c.fillStyle=col[1];c.fill();if(!o.flat){c.save();c.clip();c.translate(3,6);c.scale(.82,.82);path();c.fillStyle=col[2];c.fill();c.restore();}c.restore();}
  function pic(id,px,flat){const c=document.createElement("canvas");c.width=c.height=px*2;const g=c.getContext("2d");g.scale(2,2);print(g,id,{x:px/2,y:px*.56,h:px*.92,flat,col:flat?["",flat]:["rgba(255,255,255,.7)","#6e5237","rgba(44,28,18,.4)"]});const u=c.toDataURL();c.width=c.height=0;return`<img alt="" draggable="false" src="${u}">`;}
  const quad=id=>val("legs",id)===0||id==="para";

  const css=`
.dntk{position:absolute;inset:0;display:flex;flex-direction:column;background:#8a6a48}
.dntk-top{position:relative;flex:1;min-height:0;overflow:hidden;touch-action:none}.dntk-top canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.dntk-sus{flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:10px 12px max(12px,env(safe-area-inset-bottom));background:#3b2f25;border-top:4px solid ${INK}}
.dntk-s{position:relative;border:4px solid ${INK};border-radius:20px;background:#fbf6ec;color:${INK};font:900 17px/1.1 ui-rounded,system-ui,sans-serif;min-height:138px;padding:6px 6px 8px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:4px;overflow:hidden;transition:transform .35s,opacity .35s,filter .35s;touch-action:manipulation}
.dntk-s .big{flex:1;min-height:0;width:100%;display:flex;align-items:center;justify-content:center}.dntk-s .big img{width:100%;height:84px;object-fit:contain}
.dntk-s .pr{position:absolute;left:4px;top:4px;width:42px;height:42px;border-radius:12px;background:#ead9b8;border:2px solid ${INK};display:flex;align-items:center;justify-content:center}.dntk-s .pr img{width:34px;height:34px}
.dntk-s span.nm{max-width:100%;overflow:hidden;text-overflow:ellipsis;font-size:min(17px,2.05vw)}@media(max-width:800px){.dntk-s span.nm{font-size:min(14px,2.5vw)}}
.dntk.ask .dntk-s:not(.out){box-shadow:0 0 0 5px #ffc53d;animation:dntkg .8s ease-in-out infinite alternate}@keyframes dntkg{to{box-shadow:0 0 0 8px #ffe08a}}
.dntk-s.out{transform:rotate(-3deg) scale(.9);background:#b9ad9c}.dntk-s.out>*{opacity:.4;filter:grayscale(1)}.dntk-s.out::after{content:"\\2715";position:absolute;left:0;right:0;top:8px;font-size:78px;line-height:1;color:#d8402a;text-align:center}
.dntk-s.no{animation:dntkn .4s}@keyframes dntkn{25%{transform:translateX(-9px)}75%{transform:translateX(9px)}}.dntk.ask .dntk-s.hint{box-shadow:0 0 0 9px #ff7a3d}
.dntk-clue{position:absolute;left:50%;top:50%;width:min(700px,92%);transform:translate(-50%,-50%);z-index:2;background:#fffaf0;border:5px solid ${INK};border-radius:28px;padding:14px 18px 18px;text-align:center;color:${INK};box-shadow:0 10px 0 rgba(0,0,0,.3);animation:dntkp .3s cubic-bezier(.2,1.5,.5,1)}
@keyframes dntkp{from{transform:translate(-50%,-50%) scale(.7);opacity:0}}
.dntk-clue .h{font-weight:900;font-size:19px;opacity:.75}.dntk-clue .t{font:900 clamp(28px,4.4vw,42px)/1.25 ui-rounded,system-ui,sans-serif;margin:8px 0 10px}.dntk-clue .do{font-weight:900;font-size:20px;color:#b4452a}
.dntk-clue .ear{position:absolute;right:12px;top:10px;min-width:56px;min-height:52px;padding:4px 10px}
.dntk-n{position:absolute;left:12px;top:10px;z-index:1;background:rgba(255,250,240,.94);border:3px solid ${INK};border-radius:999px;padding:6px 16px;font-weight:900;font-size:20px;color:${INK};pointer-events:none}
.dntk-won{max-width:720px}.dntk-won .bk{display:grid;grid-template-columns:repeat(8,1fr);gap:6px;margin:10px 0 14px}.dntk-won .bk i{aspect-ratio:1;border:3px solid ${INK};border-radius:14px;background:#d9cdb8;display:flex;align-items:center;justify-content:center;overflow:hidden}
.dntk-won .bk i img{width:84%;height:84%;object-fit:contain}.dntk-won .bk i.on{background:#ffe6a6}.dntk-won .bk i.new{background:#ffc53d;animation:dntkg .5s 6 alternate}.dntk-won .bt{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}`;

  const snd=(...n)=>{for(const x of n){try{DinoSfx.play(x);return;}catch(e){}}};
  let st=null;
  function mount(b){
    const c0=next();if(!c0){Dino.go("map");return null;}
    b.innerHTML=`<div class="dntk"><div class="dntk-top"><canvas></canvas><div class="dntk-n"></div></div><div class="dntk-sus"></div></div>`;
    const root=b.querySelector(".dntk"),top=root.querySelector(".dntk-top"),cv=top.querySelector("canvas"),row=root.querySelector(".dntk-sus"),num=root.querySelector(".dntk-n"),fx=K.parts(120),keys={};let dead=false,timers=[],ground=null;
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms));
    const S=st={case:c0,phase:"walk",n:0,clue:0,cam:0,lens:{x:0,y:0},miss:0,idle:0,shown:{},jump:0,tip:false};
    const paintOf=id=>{const x=DinoS().dinos[id];return x&&x.built?x.paint:undefined;};
    const stop=()=>Math.min(PRINTS,LEG*(S.clue+1));   // the trail is open up to here
    // where footprint i lies: x along the trail, y a slow wave, left and right feet by turns
    const step=()=>K.clamp(L.W*.17,104,190),at=i=>{const s=step(),x=L.W*.24+i*s,w=v=>L.H*(.52+.17*Math.sin(v/L.W*2.6+S.seed)),y=w(x),a=Math.atan2(w(x+20)-y,20);return{x:x-Math.sin(a)*(i%2?16:-16),y:y+(i%2?19:-19),a:a+1.571};};
    function deal(cs){
      Object.assign(S,{case:cs,phase:"walk",n:0,clue:0,cam:0,miss:0,idle:0,jump:0,seed:Math.random()*6});S.lens={x:L.W*.12,y:L.H*.5};root.classList.remove("ask");const w=b.querySelector(".dncards");if(w)w.remove();
      row.innerHTML=cs.sus.map(id=>{const d=K.dino(id);let im="";try{im=DinoArt.img(id,{size:200,paint:paintOf(id)});}catch(e){}return`<button class="dntk-s" data-s="${id}" aria-label="${d.name}"><span class="big">${im}</span><span class="pr">${pic(id,42)}</span><span class="nm">${d.short}</span></button>`;}).join("");
      row.querySelectorAll("[data-s]").forEach(x=>x.onclick=()=>pick(x.dataset.s,x));count();}
    const count=()=>{num.textContent=`\u{1F43E} ${S.n} / ${PRINTS}`;};
    function find(i){
      S.n=i+1;S.idle=0;const p=at(i),big=SIZE[S.case.id]>80;snd(big?"bigstep":"step","step");fx.add({x:p.x,y:p.y,shape:"ring",size:44,color:"#fff6d0",life:.5});fx.burst(p.x,p.y,6,{speed:90,size:5,g:60,colors:["#c9a677","#f1dcb2"]});count();
      if(S.n<stop())return;
      if(S.clue<CLUES){S.phase="stop";later(520,ask);}else{S.phase="stop";later(420,out);}}
    function ask(){
      const c=S.case.clues[S.clue];S.phase="clue";S.miss=0;root.classList.add("ask");snd("chime","sparkle");
      const el=document.createElement("div");el.className="dntk-clue";el.dataset.ans=c.out;el.innerHTML=`<div class="h">\u{1F50E} Clue ${S.clue+1}</div><button class="dnbtn ear" aria-label="Hear it">\u{1F50A}</button><div class="t">${esc(c.t)}</div><div class="do">Tap the one that does <u>not</u> fit!</div>`;
      top.appendChild(el);S.t0=S.t;el.querySelector(".ear").onclick=()=>{S.heard=1;K.say(c.t);};S.heard=0;
      const T=DinoS().tut;if(!(T.track_clue>=3)){T.track_clue=(+T.track_clue||0)+1;save();K.say(LINES.clue);}}
    function pick(id,el){
      if(S.phase!=="clue"){if(S.phase!=="won"&&!el.classList.contains("out")){Sound.sfx.pop();try{DinoSfx.voice(id,"happy");}catch(e){}}return;}
      if(el.classList.contains("out"))return;const c=S.case.clues[S.clue];
      if(id!==c.out){S.miss++;Sound.sfx.nope();el.classList.remove("no");void el.offsetWidth;el.classList.add("no");K.say(S.miss===1?LINES.fits:c.t);
        if(S.miss>=2){const r=row.querySelector(`[data-s="${c.out}"]`);if(r)r.classList.add("hint");}return;}
      S.phase="stop";root.classList.remove("ask");row.querySelectorAll(".hint").forEach(x=>x.classList.remove("hint"));el.classList.add("out");Sound.sfx.win();K.readOne(!S.miss&&!S.heard,1);
      const p=top.querySelector(".dntk-clue");K.say(c.t);S.clue++;
      later(1100,()=>{if(p)p.remove();S.phase="walk";S.idle=0;if(S.clue===CLUES)K.say(LINES.last);});}
    // the one who did it jumps out of the ferns
    function out(){const id=S.case.id;S.phase="out";S.jump=.001;snd("whoosh");later(620,()=>{snd("land");try{DinoSfx.voice(id,"roar");}catch(e){}const p=bush();fx.burst(p.x,p.y-40,26,{speed:320,size:11,g:420,life:1.1,shape:"chip",colors:["#6fae4a","#8fce62","#ffc53d"]});});later(2500,won);}
    const bush=()=>{const p=at(PRINTS-1);return{x:p.x+step()*1.15,y:Math.min(L.H*.86,p.y+L.H*.16)};};
    function won(){
      S.phase="won";const id=S.case.id,d=K.dino(id),T=got(),isNew=!T[id];T[id]=(+T[id]||0)+1;K.pay(GEMS);save();try{confetti();}catch(e){}snd("levelup");
      const have=list().filter(x=>T[x.id]).length,full=have===list().length&&isNew,el=document.createElement("div");el.className="dncards";
      el.innerHTML=`<div class="in dntk-won"><h2>Case solved!</h2><p class="pl">It was ${/^[AEIO]/.test(d.short)?"an":"a"} ${esc(d.short)}! \u00B7 ${have} of ${list().length} footprints</p><div class="bk">${list().map(x=>`<i data-p="${x.id}" class="${T[x.id]?"on":""}${x.id===id&&isNew?" new":""}">${pic(x.id,56,T[x.id]?"":"#c4b69c")}</i>`).join("")}</div>
        <div class="bt"><button class="dnbtn go" data-n>\u{1F50E} Next case</button><button class="dnbtn" data-m>\u{1F5FA} Map</button></div></div>`;
      b.appendChild(el);el.querySelectorAll("[data-p].on").forEach(x=>x.onclick=()=>{Sound.sfx.pop();K.say(K.dino(x.dataset.p).name);});
      el.querySelector("[data-n]").onclick=()=>{Sound.sfx.pop();const c=next();if(c)deal(c);};el.querySelector("[data-m]").onclick=()=>{Sound.sfx.soft();Dino.go("map");};
      const n=S.wins=(S.wins||0)+1;K.say(full?LINES.all:n===2?LINES.tip:LINES.solved);}

    /* ---------- drawing ---------- */
    // the mud: one tile as wide as the screen, drawn once per size and slid along
    function paint(W,H){
      if(ground)K.zero(ground);const k=1.25;ground=K.cv(W*k,H*k);const c=ground.getContext("2d");c.scale(k,k);let a=77;const r=()=>(a=a*16807%2147483647)/2147483647;
      const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#b08d62");g.addColorStop(.5,"#c7a577");g.addColorStop(1,"#a37e54");c.fillStyle=g;c.fillRect(0,0,W,H);
      const wrap=(x,w,f)=>[-W,0,W].forEach(d=>{if(x+d+w<0||x+d-w>W)return;c.save();c.translate(x+d,0);f();c.restore();}),el=(x,y,w,h,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,6.3);c.fill();};
      for(let i=0;i<70;i++){const x=r()*W,y=r()*H,w=30+r()*90,l=i%2;wrap(x,w,()=>el(0,y,w,w*.3,l?"rgba(255,236,196,.13)":"rgba(90,60,34,.1)"));}
      for(let i=0;i<5;i++){const x=(i+.5+r()*.4)/5*W,y=H*(i%2?.14:.9),w=50+r()*60;wrap(x,w*1.2,()=>{el(0,y+3,w*1.1,w*.3,"rgba(80,54,32,.45)");el(0,y,w,w*.26,"#7fb7bd");el(-w*.2,y-w*.06,w*.5,w*.08,"rgba(255,255,255,.45)");});}
      for(let i=0;i<150;i++){const x=r()*W,y=r()*H,z=1.6+r()*r()*8,q=["#d9c39c","#8b7355","#a9977c"][i%3];wrap(x,z*2,()=>{el(1.5,y+z*.4,z*1.1,z*.8,"rgba(60,40,24,.35)");el(0,y,z,z*.75,q);});}
      for(let i=0;i<9;i++){const x=(i+r())/9*W,h=44+r()*36,n=["fern","horsetail","bush"][i%3];wrap(x,h,()=>{try{DinoScene.prop(c,n,{x:0,y:i%2?H+12:38,h,t:0,flip:i%4>1});}catch(e){}});}}
    const drawPrint=(c,i,a)=>{const id=S.case.id,p=at(i),z=SIZE[id]*K.clamp(L.H/520,.62,1.15);if(quad(id)){const u=p.a-1.571,f=z*.74;print(c,id,{x:p.x+Math.cos(u)*f,y:p.y+Math.sin(u)*f,h:z*.72,rot:p.a,flip:i%2,alpha:a,front:1});}print(c,id,{x:p.x,y:p.y,h:z,rot:p.a,flip:i%2,alpha:a});};
    const lensR=()=>K.clamp(Math.min(L.W,L.H)*.19,72,112);
    const L=K.loop(cv,(c,dt,t,W,H)=>{
      S.t=t;const R=lensR(),P=Math.max(0,S.n-1),want=Math.max(0,(S.phase==="out"||S.phase==="won"?bush().x-W*.62:at(P).x-W*.34));S.cam+=(want-S.cam)*Math.min(1,dt*2.6);
      const dx=(keys.r||0)-(keys.l||0),dy=(keys.d||0)-(keys.u||0);if(S.phase==="walk"){S.lens.x=K.clamp(S.lens.x+dx*dt*420,20,W-20);S.lens.y=K.clamp(S.lens.y+dy*dt*420,20,H-20);}
      const lx=S.lens.x+S.cam,ly=S.lens.y;
      if(S.phase==="walk"){S.idle+=dt;for(let i=S.n;i<Math.min(stop(),S.n+2);i++){const p=at(i);if(Math.hypot(p.x-lx,p.y-ly)<R*.8){while(S.phase==="walk"&&S.n<=i)find(S.n);break;}}}
      const off=((S.cam%W)+W)%W;c.drawImage(ground,-off,0,W,H);c.drawImage(ground,W-off,0,W,H);
      c.save();c.translate(-S.cam,0);
      for(let i=0;i<S.n;i++){const x=at(i).x;if(x>S.cam-140&&x<S.cam+W+140)drawPrint(c,i,1);}
      // what the glass shows: the next prints, plain as day; without it only a hint of a shadow
      const upto=Math.min(PRINTS,S.n+3);for(let i=S.n;i<upto;i++)drawPrint(c,i,.13);
      if(S.phase==="walk"||S.phase==="stop"){c.save();c.beginPath();c.arc(lx,ly,R,0,6.3);c.clip();c.fillStyle="rgba(255,250,225,.24)";c.fillRect(lx-R,ly-R,R*2,R*2);for(let i=S.n;i<upto;i++)drawPrint(c,i,1);c.restore();}
      if(S.phase==="walk"&&S.idle>4&&S.n<stop()){const p=at(S.n),q=.5+.5*Math.sin(t*5);c.strokeStyle=`rgba(255,240,150,${.5+.5*q})`;c.lineWidth=6;c.beginPath();c.arc(p.x,p.y,SIZE[S.case.id]*.55+q*10,0,6.3);c.stroke();}
      // the ferns at the end of the trail, and who was in them
      const e=bush();if(e.x<S.cam+W+260){const near=S.n>=PRINTS-2,wob=S.phase==="out"?0:near?Math.sin(t*22)*5:Math.sin(t*2)*1.5,id=S.case.id;
        // behind the ferns at first, then over them
        const who=()=>{const k=Math.min(1,S.jump/.6),a=(()=>{try{return DinoArt.aspect(id);}catch(x){return 2;}})(),h=Math.min(H*.6,W*.62/a),y=e.y-Math.sin(k*3.14)*H*.24;
          c.fillStyle="rgba(50,30,18,.28)";c.beginPath();c.ellipse(e.x-20,e.y+4,h*a*.4*k,h*.07,0,0,6.3);c.fill();try{DinoArt.draw(c,id,{x:e.x-20,y,h:h*(.5+.5*k),t,dir:-1,paint:paintOf(id),pose:k<1?"jump":S.jump<2?"roar":"happy"});}catch(x){}};if(S.phase==="out"||S.phase==="won")S.jump=Math.min(3,S.jump+dt);if(S.jump&&S.jump<.24)who();
        const h=H*.3,s=S.phase==="out"||S.phase==="won"?Math.min(1,S.jump*2):0;["fern","bush","fern","horsetail"].forEach((n,i)=>{try{DinoScene.prop(c,n,{x:e.x+(i-1.5)*h*.42*(1+s*1.1)+wob*(i%2?1:-1),y:e.y+14+i%2*8,h:h*(i%2?.8:1),t:t+i});}catch(x){}});if(S.jump>=.24)who();}
      fx.draw(c,dt);c.restore();
      if(S.phase==="walk"||S.phase==="stop"){const x=S.lens.x,y=S.lens.y;c.lineCap="round";[[INK,26],["#b5713c",17]].forEach(q=>{c.strokeStyle=q[0];c.lineWidth=q[1];c.beginPath();c.moveTo(x+R*.78,y+R*.78);c.lineTo(x+R*1.35,y+R*1.35);c.stroke();});
        [[INK,16],["#ffc53d",9]].forEach(q=>{c.strokeStyle=q[0];c.lineWidth=q[1];c.beginPath();c.arc(x,y,R,0,6.3);c.stroke();});c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=6;c.beginPath();c.arc(x,y,R*.8,3.5,4.4);c.stroke();}
    },{onSize(W,H){paint(W,H);S.lens.x=K.clamp(S.lens.x,20,W-20);S.lens.y=K.clamp(S.lens.y,20,H-20);}});
    // the glass goes where his finger is, a little above it, so his hand does not hide the trail
    const move=(x,y,e)=>{if(S.phase!=="walk"&&S.phase!=="stop")return;const up=e&&e.pointerType==="touch"?lensR()*.55:0;S.lens.x=K.clamp(x,20,L.W-20);S.lens.y=K.clamp(y-up,20,L.H-20);};
    K.ptr(cv,{down:move,move:(x,y,a,z,e)=>move(x,y,e)});
    const MAP={ArrowLeft:"l",a:"l",A:"l",ArrowRight:"r",d:"r",D:"r",ArrowUp:"u",w:"u",W:"u",ArrowDown:"d",s:"d",S:"d"};
    const kd=e=>{if(Modes.top()!=="dino")return;const k=MAP[e.key];if(k){keys[k]=1;e.preventDefault();}else if(/^[1-4]$/.test(e.key)&&!e.repeat){const x=row.children[e.key-1];if(x)x.click();}},ku=e=>{const k=MAP[e.key];if(k)keys[k]=0;};
    window.addEventListener("keydown",kd);window.addEventListener("keyup",ku);
    S.find=()=>{if(S.phase==="walk")find(S.n);};S.deal=deal;S._at=i=>{const p=at(i);return{x:p.x-S.cam,y:p.y};};
    deal(c0);try{DinoSfx.music("map");}catch(e){}
    const T=DinoS().tut;if(!T.track){T.track=1;save();K.say(LINES.hello);}
    return()=>{dead=true;timers.forEach(clearTimeout);L.stop();window.removeEventListener("keydown",kd);window.removeEventListener("keyup",ku);st=null;try{DinoSfx.stop();}catch(e){}};
  }
  Dino.screens.track={title:"Track Detective",mount};
  const voiceLines=()=>Object.keys(LINES).map(k=>LINES[k]).concat(...Object.keys(CLUE).map(k=>[CLUE[k].yes,CLUE[k].no]));
  return{css,voiceLines,print,CLUE,_make:make,_val:val,_S:()=>st};
})();
