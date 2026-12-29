/* ================================================================
   DINO RADIO: Ranger Radio, a reading-speed game in the games hut (screen "radio")
   Each island has a ranger's report (content/radio.js). He reads it aloud three times. A signal runs along the wire to the
   tower while he reads, as slowly as his own best time for that report, and he tries to be done before it gets there.
   He races only himself: a slow go costs nothing and no one else's time is ever shown. After the third go there is one
   question about the report. That fills a bar of the report's signal, one bar a day, three bars in all.
   Reading the same short text aloud a few times is the best-tried way to make reading quick and smooth (repeated reading:
   Samuels 1979; National Reading Panel 2000).
   He can hear the report first, and tap a word to hear it, before or while he reads.
   A go does not count when it is faster than anyone reads aloud (he only tapped), or when the game was put away in the middle.
   The save is DinoS().radio: {r: {<site>: {n: bars 0-3, day, best: ms}}, log: the last 40 times through, {d, s: site, w: words a
   minute in each go, h: words he tapped to hear}}. The log is for the grown-up's report.
   ================================================================ */
const DinoRadio=(()=>{
  const K=DinoKit,INK="#2e2620",GOES=3,BARS=3,FAST=230,LONG=300000,LOG=40;
  const LINES={hello:"Ranger Radio! Read the report out loud. Tap Start when you are ready!",go:"Read it out loud. Tap Done when you get to the end!",
    first:"Good reading! Now read it again. Can you beat the signal?",beat:"You beat the signal! That was your best time!",good:"Good reading! The more you read it, the smoother it gets.",
    fast:"That was too quick for me! Read every word out loud.",ask:"Now show what you know about the report.",again:"Look at the report again.",
    bar:"Message sent! The signal got stronger.",full:"Message sent! This report has a full signal!",sent:"Message sent! Great reading."};
  const all=()=>WCV.radio,rep=id=>all().find(r=>r.site===id),site=id=>WCV.dinos.sites.find(s=>s.id===id);
  const text=r=>r.s.join(" "),count=r=>text(r).split(" ").length,wpm=(r,ms)=>Math.round(count(r)*60000/ms);
  const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();};
  function sv(){
    const S=DinoS(),ob=x=>x&&typeof x==="object"&&!Array.isArray(x);if(!ob(S.radio))S.radio={};const x=S.radio;if(!ob(x.r))x.r={};
    Object.keys(x.r).forEach(k=>{const v=x.r[k];if(!rep(k)||!ob(v)){delete x.r[k];return;}v.n=v.n>=0&&v.n<=BARS?Math.floor(v.n):0;v.best=v.best>0&&v.best<LONG?Math.round(v.best):0;if(typeof v.day!=="string")v.day="";});
    x.log=(Array.isArray(x.log)?x.log:[]).filter(v=>ob(v)&&rep(v.s)&&Array.isArray(v.w)&&v.w.length&&v.w.every(n=>n>0&&n<1000)).slice(-LOG);return x;}
  const one=id=>{const x=sv();return x.r[id]||(x.r[id]={n:0,day:"",best:0});};
  // a report comes with the first animal of its island, when it is not above his level (the easiest are always his)
  const has=r=>site(r.site).dinos.some(id=>DinoS().dinos[id].built),fits=r=>r.l<=Math.max(8,currentTier()),list=()=>all().filter(r=>has(r)&&fits(r)),open=()=>list().length>0;
  const secs=ms=>Math.max(1,Math.round(ms/1000))+" seconds";
  const css=`
.drd{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 14px max(12px,env(safe-area-inset-bottom));box-sizing:border-box;overflow:auto;-webkit-overflow-scrolling:touch;background:linear-gradient(#27335c 0,#4d5f95 60%,#50704a 60%,#3b5637 100%);color:${INK};font-family:ui-rounded,system-ui,sans-serif}
.drd-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;width:100%;max-width:1040px}
.drd-c{display:flex;flex-direction:column;align-items:center;gap:3px;border:4px solid ${INK};border-radius:20px;background:#fffaf0;padding:8px;color:${INK};box-shadow:0 5px 0 rgba(0,0,0,.3);touch-action:manipulation;font:900 clamp(17px,2.4vw,22px)/1.15 ui-rounded,system-ui,sans-serif}
.drd-c .dnimg{height:84px;width:100%;object-fit:contain}.drd-c small{font-size:.75em;opacity:.75}
.drd-b{display:inline-flex;gap:4px;align-items:flex-end;height:26px}.drd-b i{width:9px;height:10px;border:2px solid ${INK};border-radius:3px;background:#fff}.drd-b i:nth-child(2){height:17px}.drd-b i:nth-child(3){height:24px}.drd-b i.on{background:#5fb35b}
.drd-w{flex:none;position:relative;width:100%;max-width:900px;height:58px}
.drd-w u{position:absolute;left:44px;right:52px;top:34px;height:5px;border-radius:3px;background:rgba(255,255,255,.35)}
.drd-w b{position:absolute;font-weight:400;font-size:40px;line-height:1;top:8px}.drd-w b:first-child{left:0}.drd-w b:last-of-type{right:0}
.drd-w s{position:absolute;left:44px;right:76px;top:24px;text-decoration:none;pointer-events:none}.drd-w s i{position:absolute;left:0;width:24px;height:24px;border-radius:50%;background:#ffd23f;border:3px solid ${INK};box-sizing:border-box;box-shadow:0 0 0 6px rgba(255,210,63,.3)}
.drd-p{flex:none;width:100%;max-width:900px;box-sizing:border-box;border:5px solid ${INK};border-radius:22px;background:#fffdf2;padding:12px 18px 14px;box-shadow:0 6px 0 rgba(0,0,0,.3)}
.drd-p h3{margin:0 0 6px;display:flex;justify-content:space-between;gap:10px;align-items:center;font:900 clamp(20px,2.8vw,28px)/1.15 ui-rounded,system-ui,sans-serif}
.drd-t{margin:0;font:700 clamp(23px,3.35vw,34px)/1.42 ui-rounded,system-ui,sans-serif}.drd-t span{border-radius:8px}.drd-t span.lit{background:#ffe99a}.drd-t b{font-weight:inherit;border-radius:6px}.drd-t b.tap{background:#cfeaff}
.drd-m{flex:none;min-height:1.3em;color:#fff;text-align:center;font:900 clamp(20px,3vw,28px)/1.25 ui-rounded,system-ui,sans-serif}
.drd-k{flex:none;display:flex;flex-wrap:wrap;gap:12px;justify-content:center;max-width:900px}.drd-k .dnbtn{min-height:64px;font-size:clamp(21px,3vw,28px)}
.drd-k .bad{animation:drdno .4s}.drd-k .glow{box-shadow:0 0 0 6px #ffd23f}@keyframes drdno{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.drd-a{flex:1 1 0;min-height:0;width:100%;max-width:520px;position:relative;pointer-events:none}.drd-a .dnimg{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;object-position:center bottom}
.drd-h{color:#fff;margin:2px 0;font:900 clamp(22px,3.4vw,32px)/1.15 ui-rounded,system-ui,sans-serif}`;
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),bare=w=>w.toLowerCase().replace(/[^a-z]/g,"");
  const pic=id=>{try{return DinoArt.img(id,{size:200});}catch(e){return"";}},bars=n=>`<span class="drd-b" aria-label="signal ${n} of ${BARS}">${[0,1,2].map(i=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;
  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}};
  let st=null;
  // ---------- the reports ----------
  function pickOne(b){
    b.innerHTML=`<div class="drd"><div class="drd-h">Pick a report to read</div><div class="drd-g">${list().map(r=>`<button class="drd-c" data-r="${r.site}">${pic(r.who)}<span>${esc(r.t)}</span><small>${esc(site(r.site).name)}</small>${bars(one(r.site).n)}</button>`).join("")}</div></div>`;
    b.querySelectorAll("[data-r]").forEach(e=>e.onclick=()=>{Sound.sfx.pop();Dino.go("radio",{site:e.dataset.r});});
    const T=DinoS().tut;if(!T.radio){T.radio=1;save();K.say(LINES.hello);}
    return null;
  }
  // ---------- one report ----------
  function read(b,r){
    const x=one(r.site),timers=[],S=st={r,go:0,on:false,t0:0,w:[],help:0,miss:0,phase:"ready"};let dead=false,run=0,raf=0;
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms));
    b.innerHTML=`<div class="drd"><div class="drd-w"><b>\u{1F3D5}\uFE0F</b><u></u><s><i></i></s><b>\u{1F4E1}</b></div>
      <div class="drd-p"><h3><span>${esc(r.t)}</span>${bars(x.n)}</h3><p class="drd-t">${r.s.map((s,i)=>`<span data-i="${i}">${s.split(" ").map(w=>`<b data-s="${bare(w)}">${esc(w)}</b>`).join(" ")}</span>`).join(" ")}</p></div>
      <div class="drd-m" role="status"></div><div class="drd-k"></div><div class="drd-a">${pic(r.who)}</div></div>`;
    const msg=b.querySelector(".drd-m"),keys=b.querySelector(".drd-k"),dot=b.querySelector(".drd-w i"),wire=b.querySelector(".drd-w s"),body=b.querySelector(".drd-t");
    const light=i=>body.querySelectorAll("span").forEach((e,j)=>e.classList.toggle("lit",j===i));
    const hush=()=>{run++;light(-1);try{VoicePack.stop();}catch(e){}try{Sound.stopVoice();}catch(e){}};
    const move=k=>{dot.style.transform=`translateX(${Math.round(k*Math.max(0,wire.clientWidth))}px)`;};
    // the buttons under the page: [[id, words, class], ...]
    const buttons=l=>{keys.innerHTML=l.map(k=>`<button class="dnbtn${k[2]?" "+k[2]:""}" data-k="${k[0]}">${k[1]}</button>`).join("");keys.querySelectorAll("[data-k]").forEach(e=>e.onclick=()=>act[e.dataset.k](e));};
    function ready(say){
      S.phase="ready";S.on=false;move(0);
      buttons([["start","\u25B6 Start","go"],["hear","\u{1F442} Hear it"]]);
      msg.textContent=`Go ${S.go+1} of ${GOES}`+(x.best?` \u00B7 Your best: ${secs(x.best)}`:"");if(say)K.say(say);
    }
    // the signal takes as long as his best go; before he has one it just waits at the camp
    function tick(){raf=0;if(dead||!S.on)return;const ms=performance.now()-S.t0;if(ms>LONG){stopGo();return;}move(x.best?Math.min(1,ms/x.best):0);raf=requestAnimationFrame(tick);}
    function stopGo(){if(!S.on)return;S.on=false;if(raf)cancelAnimationFrame(raf);raf=0;ready();}
    const act={
      hear(){hush();const me=run;(async()=>{for(let i=0;i<r.s.length;i++){if(dead||me!==run)return;light(i);await K.say(r.s[i],.92);}if(!dead&&me===run)light(-1);})();},
      start(){hush();Sound.sfx.pop();S.on=true;S.phase="read";S.t0=performance.now();buttons([["done","\u2705 Done!","go"]]);msg.textContent=S.go?"Read it out loud. Beat the signal!":"Read it out loud.";tick();},
      done(){
        if(!S.on)return;const ms=performance.now()-S.t0,w=wpm(r,ms);hush();S.on=false;if(raf)cancelAnimationFrame(raf);raf=0;
        if(w>FAST){Sound.sfx.soft();ready(LINES.fast);msg.textContent="Read every word out loud.";return;}
        const old=x.best,beat=old>0&&ms<old;S.w.push(w);S.go++;if(!old||beat)x.best=Math.round(ms);save();
        S.phase="told";msg.textContent=(beat?"\u2B50 New best! ":"")+`You read it in ${secs(ms)}!`;
        if(beat){Sound.sfx.win();sfx("sparkle");}else Sound.sfx.chime();
        const line=beat?LINES.beat:S.go===1&&!old?LINES.first:LINES.good;Promise.resolve(K.say(line));
        // a double tap on Done must not start the next go
        buttons([S.go<GOES?["next","\u{1F501} Read it again","go"]:["quiz","\u2753 One question","go"]]);const g=keys.firstChild;g.style.pointerEvents="none";later(500,()=>{g.style.pointerEvents="";});
      },
      next(){hush();Sound.sfx.pop();ready();},
      quiz(){hush();Sound.sfx.pop();S.phase="quiz";msg.innerHTML=r.q.split(" ").map(w=>`<b data-s="${bare(w)}">${esc(w)}</b>`).join(" ");
        const a=Read.shuffle(r.a.slice());buttons(a.map(t=>["a",esc(t)]));[].forEach.call(keys.children,(e,i)=>{e.dataset.a=a[i];});keys.dataset.ans=r.a[0];K.say(LINES.ask);},
      a(e){if(S.phase!=="quiz")return;
        if(e.dataset.a!==r.a[0]){S.miss++;Sound.sfx.nope();e.classList.add("bad");later(450,()=>e.classList.remove("bad"));K.say(LINES.again);
          if(S.miss>=2)[].forEach.call(keys.children,k=>k.classList.toggle("glow",k.dataset.a===r.a[0]));return;}
        S.phase="end";delete keys.dataset.ans;const more=x.n<BARS&&x.day!==today();if(more){x.n++;x.day=today();}
        const L=sv().log;L.push({d:today(),s:r.site,w:S.w.slice(),h:S.help});if(L.length>LOG)L.shift();save();K.readOne(!S.miss,more?3:1);
        b.querySelector(".drd-p .drd-b").outerHTML=bars(x.n);Sound.sfx.win();sfx("fanfare");try{confetti();}catch(z){}
        msg.textContent=`\u{1F4E1} Message sent! Your best: ${secs(x.best)}`;K.say(more?(x.n>=BARS?LINES.full:LINES.bar):LINES.sent);
        buttons([["more","\u{1F4FB} More reports","go"]]);}
      ,more(){Sound.sfx.pop();Dino.go("radio",{});}
    };
    // a word he taps is said: before he starts, while he reads and in the question
    b.querySelector(".drd").addEventListener("click",e=>{const w=e.target.closest("[data-s]");if(!w||!w.dataset.s)return;if(S.on)S.help++;else hush();w.classList.add("tap");later(700,()=>w.classList.remove("tap"));K.sayWord(w.dataset.s);});
    // put away in the middle of a go: that go does not count
    const vis=()=>{if(document.hidden)stopGo();},kd=e=>{if(Modes.top()!=="dino"||e.repeat||(e.key!=="Enter"&&e.key!==" "))return;const g=keys.querySelector(".go");if(g&&document.activeElement!==g&&g.style.pointerEvents!=="none"){e.preventDefault();g.click();}};
    document.addEventListener("visibilitychange",vis);addEventListener("keydown",kd);
    ready(LINES.go);S._back=ms=>{S.t0-=ms;};
    return()=>{dead=true;run++;S.on=false;if(raf)cancelAnimationFrame(raf);timers.forEach(clearTimeout);document.removeEventListener("visibilitychange",vis);removeEventListener("keydown",kd);st=null;};
  }
  function mount(b,args){
    if(!open()){Dino.go("map");return null;}
    const r=args&&args.site&&list().find(v=>v.site===args.site);return r?read(b,r):pickOne(b);
  }
  Dino.screens.radio={title:"Ranger Radio",up:a=>a&&a.site?["radio",{}]:"games",mount};
  DinoGames.add({id:"radio",name:"Ranger Radio",icon:"\u{1F4FB}",sub:"Read it fast and smooth",order:5,open});
  /* for the grown-up's report: his first and latest times through a report, in words a minute. "" when he has not played */
  function report(){
    const L=sv().log;if(!L.length)return"";const last=L[L.length-1],avg=l=>Math.round(l.reduce((a,v)=>a+v,0)/l.length),firsts=L.map(v=>v.w[0]);
    const n=Math.min(5,Math.floor(firsts.length/2)),trend=n>=2?` His first goes went from about ${avg(firsts.slice(0,n))} to about ${avg(firsts.slice(-n))} words a minute.`:"";
    return`<p class="rnote">\u{1F4FB} <b>Ranger Radio</b> (Dino Island): ${L.length} report${L.length>1?"s":""} read three times each. The latest, \u201C${esc(rep(last.s).t)}\u201D, went ${last.w.join(", then ")} words a minute.${trend} He starts and stops the clock himself and no one checks the words, so this shows practice, not a score to compare with the norms.</p>`;
  }
  const voiceLines=()=>{const l=Object.keys(LINES).map(k=>LINES[k]),w={};all().forEach(r=>{l.push(...r.s);(text(r)+" "+r.q).split(" ").forEach(v=>{w[bare(v)]=1;});});return l.concat(Object.keys(w).filter(Boolean));};
  return{css,LINES,GOES,BARS,FAST,open,list,sv,count,wpm,report,voiceLines,_S:()=>st};
})();
