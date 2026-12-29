/* ================================================================
   DINO RACE: the Big Race on every island (screen "race", args {site, won}; {site, id, run} is the race itself)
   It opens on an island when its four animals are alive. He picks one of the four and runs against the other three. Six times
   they slow down and he reads: a picture asks for its word, or a word asks for its picture. Right at the first try is a boost,
   and he passes the others with boosts, not with speed. A wrong one is only no boost this time, and he is shown the right one.
   He waits as long as he needs, always reaches the end, and can race again at once. Between the questions a log lies in his
   lane, and a tap jumps it.
   Bronze asks for words up to his level, silver for words of his level, gold for words one level above. First place wins the
   medal; the next one waits for another day. Each race he does not win, one boost less is needed for the next (never below two).
   The save is DinoS().race: {<site>: {m: medals 0-3, day, low: how many boosts fewer he needs now}}.
   ================================================================ */
const DinoRace=(()=>{
  const K=DinoKit,INK="#2e2620",NAMES=["Bronze","Silver","Gold"],MEDAL=["\u{1F949}","\u{1F948}","\u{1F947}"],GATES=6,NEED=4,LEG=3.4,SEA=["kansas","ohio","burgess","lyme","whale"];
  const LINES={hello:"The Big Race! Pick who you want to be, and race the other three.",go:"Ready, set, go! Tap to jump over the logs!",pic:"Look at the picture. Which word is it?",word:"Read the word. Which picture is it?",
    no:"No boost this time. This is the right one.",won0:"First place! You won the bronze medal!",won1:"First place! You won the silver medal!",won2:"First place! You won the gold medal! You are the champion!",first:"First place! You are so fast!",
    second:"Second place! That was so close. Read them all, and you can win!",end:"What a race! You made it to the end. Let's race again!",wait:"You won a medal today! Come back tomorrow for the next big race.",
    locked:"Bring all four animals of this island to life first. Then they can race!",open:"Something new! There is a Big Race on every island now. Tap an island, then tap Race!",all:"Bronze, silver and gold! You are the champion of this island!"};
  const siteOf=id=>WCV.dinos.sites.find(s=>s.id===id)||WCV.dinos.sites[0],sea=id=>SEA.indexOf(id)>=0;
  const M=K.medals("race",x=>{x.low=x.low>=0&&x.low<=NEED-2?Math.floor(x.low):0;}),sv=M.sv,todo=M.todo;

  // ---------- the questions ----------
  const can=x=>!x.tricky&&!x.contr&&WORD_ART[x.w]&&!/[^a-z]/.test(x.w),near=(a,b)=>DinoRun._near(a,b)||WORD_ART[a]===WORD_ART[b];
  // how much two words look alike: the same start, the same end, the same letters
  const alike=(a,b)=>{let i=0,j=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;while(j<a.length-i&&j<b.length-i&&a[a.length-1-j]===b[b.length-1-j])j++;let n=0;a.split("").forEach(c=>{if(b.indexOf(c)>=0)n++;});return i*2+j*1.6+n/a.length-Math.abs(a.length-b.length)*.4;};
  /* the n-th question (0-5) of a race of this level: {kind, ans, opts}; used: the words that were asked before in this race */
  function question(lv,n,used){
    const tier=currentTier(),free=x=>can(x)&&used.indexOf(x.w)<0,all=allWords().filter(can);let top=lv===2?tier+1:tier,l=[];
    if(lv===0)l=all.filter(x=>free(x)&&x.t<=top&&x.t>=top-3);
    for(let t=top;t>=1&&!l.length;t--)l=all.filter(x=>free(x)&&x.t===t);if(!l.length)l=all;
    const ans=K.pick(l).w,opts=[ans],kind=n%2?"word":"pic",N=lv===0?3:4;
    // the others look like it, so the whole word has to be read
    all.filter(x=>x.w!==ans&&x.t<=top+1&&!near(x.w,ans)).map(x=>[alike(ans,x.w)+Math.random()*1.5,x.w]).sort((a,b)=>b[0]-a[0]).forEach(q=>{if(opts.length<N&&!opts.some(o=>near(o,q[1])))opts.push(q[1]);});
    return{kind,ans,opts:Read.shuffle(opts)};
  }

  const css=`
.dnr{position:absolute;inset:0;display:flex;flex-direction:column;background:#1c3b3a}
.dnr-top{position:relative;flex:1;min-height:0;overflow:hidden}.dnr-top>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.dnr-w{position:absolute;left:14px;right:14px;top:10px;height:34px;pointer-events:none}.dnr-w::before{content:"";position:absolute;left:0;right:0;top:12px;height:10px;border:3px solid ${INK};border-radius:9px;background:rgba(255,250,240,.8)}
.dnr-w i{position:absolute;top:4px;width:22px;height:22px;margin-left:-14px;border:3px solid ${INK};border-radius:50%;background:#fff}.dnr-w i.on{background:#ffc53d}.dnr-w i.no{background:#cfd6d2}.dnr-w b{position:absolute;top:-5px;margin-left:-30px;transition:left .5s}.dnr-w b canvas{display:block;width:60px;height:44px}
.dnr-b{position:absolute;left:50%;top:54px;transform:translateX(-50%);min-width:150px;min-height:120px;box-sizing:border-box;border:5px solid ${INK};border-radius:30px;background:#fffaf0;color:${INK};display:flex;align-items:center;justify-content:center;padding:8px 22px;font:900 clamp(44px,7vw,70px)/1.1 ui-rounded,system-ui,sans-serif;box-shadow:0 8px 0 rgba(0,0,0,.3);animation:dnrcin .3s cubic-bezier(.2,1.5,.5,1)}
.dnr-b svg,.dnr-b img{width:132px;height:132px;object-fit:contain;pointer-events:none}@keyframes dnrcin{from{transform:translateX(-50%) scale(.3);opacity:0}}
.dnr-q{flex:none;height:158px;box-sizing:border-box;background:#24504d;border-top:4px solid ${INK};padding:12px 12px max(12px,env(safe-area-inset-bottom));display:flex;align-items:stretch;justify-content:center;gap:12px}
.dnr-q button{flex:1;min-width:0;max-width:250px;border:4px solid ${INK};border-radius:22px;background:#fff;color:${INK};padding:4px;font:900 clamp(24px,3.9vw,40px)/1.1 ui-rounded,system-ui,sans-serif;box-shadow:0 6px 0 rgba(0,0,0,.4);touch-action:manipulation;display:flex;align-items:center;justify-content:center}
.dnr-q button svg,.dnr-q button img{width:auto;height:104px;max-width:100%;object-fit:contain;pointer-events:none}.dnr-q button.sel{box-shadow:0 0 0 6px #ffd23f}.dnr-q button.yes{background:#b9ec9f;border-color:#2f7d32}.dnr-q button.no{opacity:.35}
.dnr-t{align-self:center;color:#fff3d0;font:900 clamp(26px,4vw,38px)/1.2 ui-rounded,system-ui,sans-serif;text-align:center}
.dn-race{background:#23423a}
.drs{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(10px,2.4vh,22px);padding:12px;overflow:auto;background:radial-gradient(circle at 50% 30%,#4d8a5c,#21453a)}
.drs h3{margin:0;color:#fff;font:900 clamp(26px,4.4vw,42px)/1.1 ui-rounded,system-ui,sans-serif;text-align:center;text-shadow:0 3px 0 rgba(0,0,0,.45)}.drs h3 small{display:block;font-size:.62em;color:#fff3d0;margin-top:6px}
.drs-m{display:flex;gap:12px}.drs-m span{display:block;min-width:96px;border:4px solid ${INK};border-radius:18px;background:rgba(255,250,240,.35);padding:4px 10px 6px;text-align:center;color:${INK};font:900 18px/1.2 ui-rounded,system-ui,sans-serif}.drs-m b{display:block;font-size:40px;line-height:1.15;filter:grayscale(1) opacity(.35)}.drs-m .on{background:#fffaf0}.drs-m .on b{filter:none}.drs-m .new b{animation:dnpop .6s cubic-bezier(.2,1.8,.5,1)}
.drs-r{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;width:100%;max-width:980px}.drs-r button{min-width:0;border:5px solid ${INK};border-radius:24px;background:#cfeafd;color:${INK};padding:8px 6px 12px;box-shadow:0 7px 0 rgba(0,0,0,.4);font:900 clamp(15px,2vw,21px)/1.15 ui-rounded,system-ui,sans-serif;touch-action:manipulation}.drs-r canvas{display:block;width:100%;height:auto;pointer-events:none}
.drs-e{position:absolute;inset:0;z-index:4;background:rgba(14,30,26,.72);display:flex;align-items:center;justify-content:center;padding:12px}.drs-e>div{background:#fffaf0;border:5px solid ${INK};border-radius:30px;padding:14px 24px 20px;text-align:center;color:${INK};max-width:min(640px,96%)}.drs-e canvas{display:block;width:min(560px,82vw);height:auto;max-height:46vh;object-fit:contain;margin:0 auto}.drs-e h2{margin:4px 0 12px;font:900 clamp(30px,5vw,46px)/1.1 ui-rounded,system-ui,sans-serif}.drs-e .dnbtn{margin:0 6px}
@media(orientation:portrait){.drs-r{grid-template-columns:1fr 1fr;max-width:560px}}
@media(max-height:500px){.dnr-q{height:112px}.dnr-q button svg,.dnr-q button img{height:64px}.dnr-b{min-height:70px;top:44px}.dnr-b svg,.dnr-b img{width:76px;height:76px}.drs-m b{font-size:26px}}
@media(prefers-reduced-motion:reduce){.dnr-b,.drs-m .new b{animation:none}}`;
  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}},voice=(id,m)=>{try{DinoSfx.voice(id,m);}catch(e){}},paint=id=>{const q=(DinoS().dinos[id]||{}).paint;return q&&typeof q==="object"?q:undefined;};
  const box=(id,w,h)=>{let a=2;try{a=DinoArt.aspect(id)||2;}catch(e){}const H=Math.min(h,w/a);return{h:H,w:H*a};};
  let st=null;

  // ---------- the start: who will he be ----------
  function start(b,args){
    const s=siteOf(args.site),x=sv(s.id),day=todo(s.id),won=args.won>=0&&args.won<x.m?args.won:-1;
    b.innerHTML=`<div class="drs"><h3>\u{1F3C1} The Big Race<small>${esc(s.name)}</small></h3><div class="drs-m">${MEDAL.map((m,i)=>`<span class="${i<x.m?"on":""}${i===won?" new":""}"><b>${m}</b>${i<x.m?NAMES[i]:i===x.m?day==="wait"?"\u{1F319} Tomorrow":NAMES[i]:"\u{1F512}"}</span>`).join("")}</div>
      <div class="drs-r">${s.dinos.map(id=>`<button data-id="${id}" aria-label="Race as ${esc(K.dino(id).short)}"><canvas width="360" height="240"></canvas>${esc(K.dino(id).short)}</button>`).join("")}</div></div>`;
    b.querySelectorAll("[data-id]").forEach(e=>{const id=e.dataset.id,q=box(id,320,205);try{DinoArt.draw(e.querySelector("canvas").getContext("2d"),id,{x:180,y:225,h:q.h,t:0,pose:"idle",dir:1,paint:paint(id)});}catch(er){}e.onclick=()=>{Sound.sfx.pop();Dino.go("race",{site:s.id,id,run:1});};});
    if(won>=0)K.say(x.m>=3?LINES.all:LINES.wait);else if(!DinoS().tut.race){DinoS().tut.race=1;save();K.say(LINES.hello);}
    try{DinoSfx.music("map");}catch(e){}
    return()=>{try{DinoSfx.stop();}catch(e){}};
  }

  // ---------- the race ----------
  function race(b,args){
    // with no medal to win today he still races, at the level he won last
    const s=siteOf(args.site),x=sv(s.id),real=todo(s.id)==="dig",lv=real?x.m:Math.max(0,x.m-1),me=s.dinos.indexOf(args.id)>=0?args.id:s.dinos[0],wet=sea(s.id),need=NEED-(real?x.low:0),timers=[];let dead=false;
    b.innerHTML=`<div class="dnr"><div class="dnr-top"><canvas></canvas><div class="dnr-w">${Array.from({length:GATES},(q,i)=>`<i style="left:${(i+1)/(GATES+1)*100}%"></i>`).join("")}<b style="left:0"><canvas width="120" height="88"></canvas></b></div></div><div class="dnr-q"></div></div>`;
    const cv=b.querySelector(".dnr-top>canvas"),top=b.querySelector(".dnr-top"),host=b.querySelector(".dnr-q"),dots=[...b.querySelectorAll(".dnr-w i")],man=b.querySelector(".dnr-w b"),fx=K.parts(120);let bub=null;
    {const z=box(me,112,80);try{DinoArt.draw(man.firstChild.getContext("2d"),me,{x:60,y:85,h:z.h,t:.2,pose:"run",dir:1,paint:paint(me)});}catch(e){}}
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms));
    // rivals: the first to be passed needs the fewest boosts; off is how far ahead of him one runs, in widths of the screen
    const S=st={site:s.id,lv,need,real,me,phase:"ready",t:0,legT:0,gate:0,score:0,first:[],used:[],q:null,v:0,dist:0,boost:0,jump:0,vy:0,wob:0,log:null,sel:-1,rivals:Read.shuffle(s.dinos.filter(d=>d!==me)).map((id,i)=>({id,need:need-2+i,off:0,ph:Math.random()*5,hop:0}))};
    const L=K.loop(cv,frame),aim=r=>K.clamp(((r.need-.5)*S.gate/GATES-S.score)*.2,-.62,.4);
    const place=()=>1+S.rivals.filter(r=>S.score<r.need).length;
    const say2=(k,l)=>{const T=DinoS().tut;if(!(T[k]>=2)){T[k]=(+T[k]||0)+1;save();K.say(l);}};
    function frame(c,dt,t,W,H){
      S.t+=dt;const go=S.phase==="run"||S.phase==="home",want=S.phase==="ready"?0:S.phase==="ask"?.12:S.phase==="over"?.2:1+(S.boost>0?.9:0);S.v+=(want-S.v)*Math.min(1,dt*3.2);S.boost=Math.max(0,S.boost-dt);S.dist+=S.v*W*.5*dt;S.wob=Math.max(0,S.wob-dt);
      const g=H*(W>H?.34:.46),room=H-g,hgt=Math.min(room*.36,W*.2),lane=i=>g+room*(.27+i*.225);
      try{DinoScene.world(c,s.id,W,H,{t,cam:S.dist,ground:g,time:.35});}catch(e){c.fillStyle="#8fc6b0";c.fillRect(0,0,W,H);}
      // the track: four lanes
      c.fillStyle=wet?"rgba(255,246,214,.34)":s.id==="polar"?"rgba(170,200,255,.16)":"rgba(255,244,205,.36)";c.fillRect(0,lane(0)-room*.12,W,room*.9);c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=4;c.setLineDash([34,26]);c.lineDashOffset=S.dist%60;for(let i=1;i<4;i++){c.beginPath();c.moveTo(0,lane(i)-room*.1);c.lineTo(W,lane(i)-room*.1);c.stroke();}c.setLineDash([]);
      const X0=W*.42;
      // the start line, and the tape at the end
      const post=(x,txt)=>{if(x<-120||x>W+160)return;c.save();c.lineJoin="round";c.fillStyle="#fff";c.fillRect(x-9,lane(0)-room*.12,18,room*.9);c.fillStyle=INK;for(let y=0,k=0;y<room*.9;y+=9,k++)c.fillRect(x-9+(k%2)*9,lane(0)-room*.12+y,9,9);
        c.strokeStyle=INK;c.lineWidth=5;c.fillStyle="#d9483b";c.beginPath();c.rect(x-5,lane(0)-room*.12-88,10,88);c.fill();c.stroke();c.beginPath();c.rect(x-62,lane(0)-room*.12-122,124,44);c.fill();c.stroke();c.fillStyle="#fff";c.font="900 26px ui-rounded,system-ui,sans-serif";c.textAlign="center";c.fillText(txt,x,lane(0)-room*.12-91);c.restore();};
      post(X0+W*.16-S.dist,"START");if(S.end!=null)post(X0+W*.16+S.end-S.dist,"FINISH");
      // the log in his lane
      if(S.phase==="run"&&S.log){const lx=X0+S.log.at-S.dist;try{DinoScene.prop(c,wet?"rock":"log",{x:lx,y:lane(3)+4,h:hgt*.3});}catch(e){}
        if(!S.log.done&&lx<X0+W*.05){S.log.done=1;if(S.jump>hgt*.08){sfx("sparkle");fx.burst(X0,lane(3)-hgt*.7,12,{size:8,speed:170,shape:"star",colors:["#ffd23f","#ffffff"]});}else{S.wob=.5;sfx("bonk");}}}
      if(S.jump>0||S.vy>0){S.vy-=hgt*9*dt;S.jump=Math.max(0,S.jump+S.vy*dt);if(!S.jump){S.vy=0;sfx("land");}}
      const pose=go||S.v>.5?"run":S.v>.06?"walk":"idle",one=(id,x,y,up,ph,o)=>{const q=box(id,W*.23,hgt),swim=wet&&K.dino(id).swim;c.fillStyle="rgba(20,24,20,.25)";c.beginPath();c.ellipse(x,y,q.w*.38,6,0,0,6.3);c.fill();const Y=y-up-(swim?hgt*.06+Math.sin(t*2+ph)*4:0);try{DinoArt.draw(c,id,{x:x+(o||0),y:Y,h:q.h,t:t*(id===S.me&&S.boost>0?1.5:1)+ph,pose:up>2?"jump":S.phase==="over"&&(id===S.me)?"happy":pose,dir:1,paint:paint(id)});}catch(e){}return{x,y:Y,w:q.w,h:q.h};};
      S.rivals.forEach((r,i)=>{r.off+=((S.phase==="ready"?0:aim(r))-r.off)*Math.min(1,dt*1.5);const x=X0+r.off*W+Math.sin(t*.9+r.ph)*W*.012*S.v;if(go){r.hop-=dt;if(r.hop<-2.2-r.ph*.2)r.hop=.45;}one(r.id,x,lane(i),r.hop>0?Math.sin(r.hop/.45*Math.PI)*hgt*.3:0,r.ph);});
      const y=lane(3);if(S.boost>0){c.save();c.lineCap="round";for(let i=0;i<9;i++){const k=(t*3.2+i*.37)%1;c.globalAlpha=(1-k)*.9;c.strokeStyle=i%2?"#ffffff":"#ffd23f";c.lineWidth=6;const Y=y-hgt*(.08+i*.1),X=X0-W*(.08+k*.3);c.beginPath();c.moveTo(X,Y);c.lineTo(X-W*.07,Y);c.stroke();}c.restore();}
      const m=S.at=one(S.me,X0,y,S.jump,0,S.wob>0?Math.sin(t*46)*6:0);
      // an arrow over his own animal
      c.save();c.translate(m.x,m.y-m.h-16+Math.sin(t*5)*4);c.fillStyle="#ffd23f";c.strokeStyle=INK;c.lineWidth=4;c.lineJoin="round";c.beginPath();c.moveTo(-15,-16);c.lineTo(15,-16);c.lineTo(0,4);c.closePath();c.fill();c.stroke();c.restore();
      fx.draw(c,dt);
      if(go){S.legT+=dt;man.style.left=Math.min(100,(S.gate+Math.min(1,S.legT/LEG))/(GATES+1)*100)+"%";if(S.legT>=LEG){if(S.phase==="run")ask();else over();}}
    }
    // ---------- one leg after another ----------
    const tip=h=>{host.innerHTML=`<div class="dnr-t">${h}</div>`;};
    // the log comes to him in the middle of the leg
    function leg(){S.phase=S.gate<GATES?"run":"home";S.legT=0;const W=L.W||cv.clientWidth||800;S.log=S.gate<GATES?{at:S.dist+W*(.95+Math.random()*.35),done:0}:null;if(S.phase==="home")S.end=S.dist+W*1.5;tip(S.phase==="home"?"\u{1F3C1} Run!":"\u{1F446} Tap to jump!");}
    function ask(f){
      const q=S.q=f||question(lv,S.gate,S.used);S.phase="ask";S.log=null;S.used.push(q.ans);S.sel=-1;S.t0=performance.now();if(bub)bub.remove();bub=document.createElement("div");bub.className="dnr-b";bub.innerHTML=q.kind==="pic"?drawWord(q.ans,"q"):q.ans;top.appendChild(bub);
      host.innerHTML=q.opts.map((w,i)=>`<button data-w="${w}"${q.kind==="word"?` aria-label="picture ${i+1}"`:""}>${q.kind==="pic"?w:drawWord(w,"q")}</button>`).join("");host.dataset.ans=q.ans;host.querySelectorAll("button").forEach(e=>e.onclick=()=>pick(e.dataset.w));say2(q.kind==="pic"?"racep":"racew",LINES[q.kind]);
    }
    function pick(w){
      const q=S.q;if(S.phase!=="ask"||!q)return;const ok=w===q.ans;S.q=null;delete host.dataset.ans;K.rec(q.ans,ok,ok?0:1,{ms:performance.now()-S.t0});if(ok)K.readOne(true,1);
      host.querySelectorAll("button").forEach(e=>{e.disabled=true;e.classList.remove("sel");e.classList.add(e.dataset.w===q.ans?"yes":"no");});dots[S.gate].className=ok?"on":"no";S.gate++;if(ok)S.score++;S.first.push(ok);
      if(ok){Sound.sfx.chime();K.sayWord(q.ans);later(650,()=>{S.boost=2.2;sfx("whoosh");const m=S.at;if(m)fx.burst(m.x,m.y-m.h*.5,20,{size:9,speed:220,shape:"star",colors:["#ffd23f","#fff3b0","#ffffff"]});});}
      else{Sound.sfx.soft();Promise.resolve(K.say(LINES.no)).then(()=>{if(!dead)K.sayWord(q.ans);});}
      later(ok?700:3300,()=>{if(bub){bub.remove();bub=null;}leg();});
    }
    function over(){
      S.phase="over";const p=place(),win=p===1;tip("");S.end=S.dist;
      if(real){if(win){x.low=0;M.finish(s.id,lv);K.pay(3);}else{x.low=Math.min(NEED-2,x.low+1);save();}}
      if(win){try{confetti();}catch(e){}sfx("fanfare");voice(me,"happy");}else sfx("levelup");
      later(900,()=>{const e=document.createElement("div");e.className="drs-e";e.innerHTML=`<div><canvas width="1000" height="520"></canvas><h2>${win?real?MEDAL[lv]+" First place!":"\u{1F3C6} First place!":["","Second","Third","Fourth"][p-1]+" place!"}</h2><button class="dnbtn${win&&real?"":" go"}" data-again>\u{1F501} Race again</button><button class="dnbtn${win&&real?" go":""}" data-done>\u2705 Done</button></div>`;
        podium(e.querySelector("canvas"),p);b.querySelector(".dnr").appendChild(e);e.querySelector("[data-again]").onclick=()=>{Sound.sfx.pop();Dino.go("race",{site:s.id,id:me,run:1});};e.querySelector("[data-done]").onclick=()=>{Sound.sfx.pop();Dino.go("race",win&&real?{site:s.id,won:lv}:{site:s.id});};
        K.say(win?real?LINES["won"+lv]:LINES.first:p===2?LINES.second:LINES.end);});
    }
    // the first three on their steps, the fourth beside them
    function podium(v,p){const c=v.getContext("2d"),l=S.rivals.slice().sort((a,b)=>b.need-a.need).map(r=>r.id);l.splice(p-1,0,me);[[500,210,"#f5b81e"],[250,130,"#b4c0cc"],[750,90,"#c9783c"],[935,0,""]].forEach((q,i)=>{const z=i===3?box(l[i],120,110):box(l[i],230,q[1]>200?260:300);if(q[1]){c.fillStyle=q[2];c.strokeStyle=INK;c.lineWidth=6;c.beginPath();c.rect(q[0]-118,512-q[1],236,q[1]+20);c.fill();c.stroke();c.fillStyle="#fff";c.font="900 64px ui-rounded,system-ui,sans-serif";c.textAlign="center";c.strokeText(String(i+1),q[0],512-q[1]+68);c.fillText(String(i+1),q[0],512-q[1]+68);}
      try{DinoArt.draw(c,l[i],{x:q[0],y:510-q[1],h:z.h,t:.4,pose:i?"idle":"happy",dir:1,paint:paint(l[i])});}catch(e){}if(l[i]===me){const Y=510-q[1]-z.h-14;c.fillStyle="#ffd23f";c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.moveTo(q[0]-18,Y-20);c.lineTo(q[0]+18,Y-20);c.lineTo(q[0],Y+4);c.closePath();c.fill();c.stroke();}});}
    function hop(){if((S.phase!=="run"&&S.phase!=="home")||S.jump>0)return;const h=(L.H||600)*.3;S.vy=h*3.1*.62;S.jump=.1;sfx("jump");}
    K.ptr(cv,{down:hop});
    const kd=e=>{if(Modes.top()!=="dino")return;const k=e.key,go=/^(ArrowRight|d)$/i.test(k)?1:/^(ArrowLeft|a)$/i.test(k)?-1:0,hit=k===" "||k==="Enter"||/^(ArrowUp|w)$/i.test(k);if(!go&&!hit)return;e.preventDefault();if(e.repeat&&hit)return;
      if(S.phase==="ask"){const l=[...host.querySelectorAll("button")];if(go){S.sel=S.sel<0?(go>0?0:l.length-1):(S.sel+go+l.length)%l.length;l.forEach((v,i)=>v.classList.toggle("sel",i===S.sel));}else if(S.sel>=0)pick(l[S.sel].dataset.w);}else if(hit)hop();};
    addEventListener("keydown",kd);
    S._skip=()=>{S.legT=LEG;};S._ask=q=>ask(q);S._place=place;S._hop=hop;
    tip("Ready?");K.say(LINES.go);later(1500,leg);
    try{DinoSfx.music("run");}catch(e){}
    return()=>{dead=true;timers.forEach(clearTimeout);removeEventListener("keydown",kd);L.stop();st=null;try{DinoSfx.stop();}catch(e){}};
  }
  function mount(b,args){const s=siteOf(args.site);if(todo(s.id)==="locked"){K.say(LINES.locked);Dino.go("map");return null;}return args.run?race(b,args):start(b,args);}
  Dino.screens.race={title:"Big Race",up:a=>a.run?["race",{site:a.site}]:"map",mount};
  return{css,LINES,GATES,NEED,sv,todo,open:M.open,aim:()=>M.aim(x=>x.low),question,_S:()=>st,voiceLines:()=>Object.keys(LINES).map(k=>LINES[k])};
})();
