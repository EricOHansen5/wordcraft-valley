/* ================================================================
   DINO KIT: what every Dino Island screen shares
   screens (Dino.go), a canvas loop that parks when he rests or a sheet covers it, pointers, particles,
   the reading question over a game (DinoKit.ask), talking and paying.
   ================================================================ */
const DinoKit=(()=>{
  const D=()=>WCV.dinos,dino=id=>D().list.find(d=>d.id===id);
  const loops=new Set();let armed=false;
  // a parked loop looks again whenever Rest wakes or what is open changes
  const arm=()=>{if(armed)return;armed=true;const go=()=>loops.forEach(l=>l.kick());Rest.onWake(go);document.addEventListener("visibilitychange",go);window.addEventListener("resize",()=>loops.forEach(l=>l.size()));
    // and now and then, for a wake that was missed, or a turn of the iPad whose resize came before the new layout did
    setInterval(()=>{if(loops.size&&!document.hidden){loops.forEach(l=>l.size());go();}},700);};
  const awake=()=>!Rest.quiet()&&Modes.top()==="dino"&&!!document.querySelector("#ovDino.on");
  const calm=()=>{try{return matchMedia("(prefers-reduced-motion:reduce)").matches;}catch(e){return false;}};
  // loop(canvas, fn(ctx,dt,t,W,H), {onSize(W,H), paused()}) -> {stop, kick, size, W, H, ctx}. W, H, and drawing are in CSS pixels;
  // dt is seconds (0.05 at most). It sizes the canvas to its CSS box. Stop it in your screen's unmount.
  function loop(canvas,fn,o){
    o=o||{};arm();const L={W:0,H:0,ctx:canvas.getContext("2d"),t:0};let raf=0,last=0,dead=false,shown=false;
    const draw=dt=>{L.t+=dt;L.ctx.setTransform(L.k,0,0,L.k,0,0);shown=true;
      try{fn(L.ctx,dt,L.t,L.W,L.H);}catch(e){console.error("dino loop:",e&&e.stack||e);L.stop();}};
    L.size=()=>{if(dead)return;const r=canvas.getBoundingClientRect(),k=Math.min(saverOn()?1.5:2,window.devicePixelRatio||1);
      const W=Math.max(1,Math.round(r.width)),H=Math.max(1,Math.round(r.height));if(W===L.W&&H===L.H&&k===L.k)return;
      L.W=W;L.H=H;L.k=k;canvas.width=Math.round(W*k);canvas.height=Math.round(H*k);if(o.onSize)o.onSize(W,H);
      if(shown&&!dead&&awake())draw(.001);};      // a new size empties the canvas: fill it now, not a blank frame later
    const frame=now=>{raf=0;if(dead)return;if(!canvas.isConnected){L.stop();return;}
      if(!awake()){return;}
      const dt=Math.min(.05,last?(now-last)/1000:.016);last=now;draw(dt);
      if(!dead)raf=requestAnimationFrame(frame);};
    L.kick=()=>{if(!dead&&!raf&&awake()){last=0;raf=requestAnimationFrame(frame);}};
    L.stop=()=>{dead=true;if(raf)cancelAnimationFrame(raf);raf=0;loops.delete(L);};
    loops.add(L);L.size();L.kick();return L;
  }
  // touch, pencil and mouse in one: ptr(canvas,{down(x,y,e),move(x,y,dx,dy,e),up(x,y,e)}) in CSS pixels; move only while down
  function ptr(el,h){
    let on=null,px=0,py=0;el.style.touchAction="none";
    const at=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top];};
    el.addEventListener("pointerdown",e=>{if(on!=null){if(!e.isPrimary||e.pointerId===on)return;on=null;h.up&&h.up(px,py,{type:"pointercancel"});}on=e.pointerId;try{el.setPointerCapture(on);}catch(x){}const p=at(e);px=p[0];py=p[1];e.preventDefault();h.down&&h.down(p[0],p[1],e);});
    el.addEventListener("pointermove",e=>{if(e.pointerId!==on)return;const p=at(e);h.move&&h.move(p[0],p[1],p[0]-px,p[1]-py,e);px=p[0];py=p[1];});
    // a cancelled touch (a system swipe, a call) can come without a place: it ends where it last was
    const up=e=>{if(e.pointerId!==on)return;on=null;const p=e.type==="pointercancel"?[px,py]:at(e);h.up&&h.up(p[0],p[1],e);};
    el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);
    // no click after a finger's tap: it would land on whatever the tap just opened over the canvas, and shut it at once
    el.addEventListener("touchend",e=>{if(e.cancelable)e.preventDefault();},{passive:false});
  }
  // off-screen canvases: cv(w,h) makes one (sizes in real pixels) and freeCv() gives them all back when the screen is left.
  // An iPad counts a canvas's memory until it is collected, which can be minutes later; at width 0 it is free at once.
  let cvs=[];const cv=(w,h)=>{const c=document.createElement("canvas");c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));cvs.push(c);return c;};
  const zero=c=>{c.width=c.height=0;},freeCv=()=>{cvs.forEach(zero);cvs=[];};
  /* slow(ctx): a pen that remembers what it is told to draw. A big picture is "drawn" with it in one go, then done in slices:
     run(ms) really draws for about that long and is true when all is on the canvas, so no frame waits for a whole picture. */
  function slow(ctx){
    const q=[],al=[1];let i=0;const pen={real:ctx,add(f){q.push(f);},run(ms){const t0=performance.now();while(i<q.length){for(let n=0;n<12&&i<q.length;n++)q[i++]();if(performance.now()-t0>=ms)break;}return i>=q.length;}};
    "beginPath closePath moveTo lineTo bezierCurveTo quadraticCurveTo arc arcTo ellipse rect fill stroke clip fillRect strokeRect clearRect translate rotate scale transform setTransform setLineDash drawImage fillText strokeText".split(" ")
      .forEach(k=>{pen[k]=(...a)=>{q.push(()=>ctx[k](...a));};});
    pen.save=()=>{al.push(al[al.length-1]);q.push(()=>ctx.save());};pen.restore=()=>{if(al.length>1)al.pop();q.push(()=>ctx.restore());};
    ["createLinearGradient","createRadialGradient"].forEach(k=>{pen[k]=(...a)=>ctx[k](...a);});
    "fillStyle strokeStyle lineWidth lineCap lineJoin globalCompositeOperation font textAlign textBaseline".split(" ").forEach(k=>Object.defineProperty(pen,k,{set(v){q.push(()=>{ctx[k]=v;});}}));
    Object.defineProperty(pen,"globalAlpha",{get:()=>al[al.length-1],set(v){al[al.length-1]=v;q.push(()=>{ctx.globalAlpha=v;});}});
    return pen;
  }
  // still(el): no page zoom from two busy hands (Safari pinches even with user-scalable=no) and no long-press menu on a picture
  function still(el){["gesturestart","gesturechange"].forEach(k=>el.addEventListener(k,e=>e.preventDefault(),{passive:false}));
    el.addEventListener("touchmove",e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault();},{passive:false});el.addEventListener("contextmenu",e=>e.preventDefault());}
  // particles: P=parts(200); P.add({x,y,vx,vy,g,life,size,color,shape:"dot"|"chip"|"star"|"heart"|"ring"|"text",text}); P.draw(ctx,dt)
  function parts(cap){
    const a=[];cap=cap||160;
    return{list:a,add(p){if(a.length>=cap)a.shift();a.push(Object.assign({vx:0,vy:0,g:0,life:.7,size:6,color:"#fff",shape:"dot",r:Math.random()*6,vr:(Math.random()-.5)*8,t:0},p));},
      burst(x,y,n,o){for(let i=0;i<n;i++){const s=(o&&o.speed||160)*(.4+Math.random()*.8),an=Math.random()*6.283;this.add(Object.assign({x,y,vx:Math.cos(an)*s,vy:Math.sin(an)*s-40,g:300},o||{},o&&o.colors?{color:o.colors[i%o.colors.length]}:{}));}},
      draw(c,dt){for(let i=a.length-1;i>=0;i--){const p=a[i];p.t+=dt;if(p.t>=p.life){a.splice(i,1);continue;}
        p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;const k=1-p.t/p.life,s=p.size;
        c.save();c.globalAlpha=Math.min(1,k*2);c.translate(p.x,p.y);c.fillStyle=c.strokeStyle=p.color;
        if(p.shape==="dot"){c.beginPath();c.arc(0,0,s*(.4+.6*k),0,6.3);c.fill();}
        else if(p.shape==="chip"){c.rotate(p.r);c.fillRect(-s/2,-s/3,s,s*.66);}
        else if(p.shape==="ring"){c.lineWidth=3;c.beginPath();c.arc(0,0,s*(1.6-k),0,6.3);c.stroke();}
        else if(p.shape==="star"){c.rotate(p.r);c.beginPath();for(let j=0;j<10;j++){const q=j*Math.PI/5,z=j%2?s*.45:s;c.lineTo(Math.sin(q)*z,-Math.cos(q)*z);}c.closePath();c.fill();}
        else if(p.shape==="heart"){c.scale(s/10,s/10);c.beginPath();c.moveTo(0,8);c.bezierCurveTo(-14,-3,-6,-12,0,-4);c.bezierCurveTo(6,-12,14,-3,0,8);c.fill();}
        else if(p.shape==="text"){c.font=`900 ${s}px ui-rounded,system-ui,sans-serif`;c.textAlign="center";c.lineWidth=5;c.strokeStyle="#2E2620";c.strokeText(p.text,0,0);c.fillText(p.text,0,0);}
        c.restore();}}};
  }
  // the animals with no bones inside: what the other screens say about bones, said of their pieces
  const SOFT={"Let's dig! Old bones are hiding in the rock.":"Let's dig! Strange old fossils are hiding in the rock.","You found a bone!":"You found a piece of it!","You found every bone! Now let's build it!":"You found every piece! Now let's build it!",
    "Tap the radar. It can find bones.":"Tap the radar. It can find fossils.","Careful! Bones are delicate. Use the brush.":"Careful! Fossils are delicate. Use the brush.","No bones here. Try another spot.":"Nothing here. Try another spot.",
    "Read the word. Then drag that bone to its place!":"Read the word. Then drag that piece to its place!","We need more bones first. Let's go dig!":"We need more pieces first. Let's go dig!","You did it! All the bones fit!":"You did it! All the pieces fit!","You read this one! Which bone is it?":"You read this one! Which piece is it?",
    "Who is this? Dig up its bones to find out!":"Who is this? Dig up its fossil to find out!","X-ray time! Slide the window, and tap the bones.":"X-ray time! Slide the window, and tap each piece.","You found all the bones! Great work!":"You found all the pieces! Great work!","Tap the X to see where its bones were found.":"Tap the X to see where its fossils were found.",
    "How big was it? Count the kids!":"How big was it? Look at the hand, and count the crayons!"};
  const soft=(d,t)=>d&&d.kind==="bug"&&SOFT[t]||t;
  const say=(t,rate)=>{try{return Sound.speak(t,rate||.95);}catch(e){return Promise.resolve();}};
  const sayWord=w=>{try{return Sound.say("word:"+w,w,.85);}catch(e){return Promise.resolve();}};
  // a word he read: his goal and quests count it; gems when it was right first time
  function readOne(first,gems){state.wordsRead++;if(first&&gems)pay(gems);try{Quests.hit("read");}catch(e){}save();}
  function pay(n,why){state.gems+=n;try{floater("+"+n+" \u{1F48E}","#FFE9A8");}catch(e){}renderHUD();Dino.bar();if(why)toast(why);save();}
  // a Skills record when the word is one of his; dino-only words keep no score of their own
  function rec(w,ok,miss,o){try{const x=allWords().find(y=>y.w===w);if(x)Skills.result(x,Object.assign({ok:ok&&!miss,help:miss>0},o||{}));}catch(e){}}
  const wordObj=w=>allWords().find(x=>x.w===w)||(D().words[w]?Object.assign({w},D().words[w]):null);
  /* ask(opts): a reading question over the game; resolves {ok:true,first} when he gets it (it never fails: a miss gives
     its kind help and he tries again). opts: kind "tag" (needs word: a bone's word, or one of his own in its place, spelled from its sounds; the bone's
     picture as html in opts.art; mix:false keeps it to the bone's word; q {w,bone,more} is the word itself, chosen by a game), "pic" "wordPick" "build" "sentence" (the shared Read engines, his level), or "any"; title: a short line. */
  function ask(o){
    o=o||{};return new Promise(res=>{
      const b=document.querySelector("#ovDino .dnbody");if(!b){res({ok:false});return;}
      const el=document.createElement("div");el.className="dnask overlay";el.id="ovDinoAsk";el.innerHTML=`<div class="sheet dnsheet">${o.title?`<h2>${esc(o.title)}</h2>`:""}<div class="dnq"></div></div>`;
      document.body.appendChild(el);still(el);el.classList.add("on");Modes.open("dinoread",el);
      const host=el.querySelector(".dnq");
      let over=false;const done=Read.once(first=>{if(over)return;asking=null;Modes.shut(el);el.remove();readOne(!!first,o.gems==null?1:o.gems);res({ok:true,first:!!first});});
      asking=()=>{over=true;asking=null;Modes.shut(el);el.remove();res({ok:false});};
      let k=o.kind||"any";if(k==="any")k=["pic","wordPick","build"].concat(currentTier()>=2?["sentence"]:[])[Math.floor(Math.random()*(currentTier()>=2?4:3))];
      if(k==="tag")spell(host,done,o.q?o.q:o.mix===false?{w:o.word,bone:true}:wordFor(o.word),o.art);else Read[k](host,done);
    });
  }
  const TAG="Spell the word for this bone!",MIX="Spell this word, and the bone is yours!";
  let asking=null;const cancelAsk=()=>{if(asking)asking();};
  /* THE WORDS HE SPELLS. Each bone asks for one word, spelled from its sounds. It is the bone's own word until he has spelled that
     one right, first try, twice running. After that the bone's word comes back one time in four, and the other times the word is one
     of five of his own words from the valley (DinoS().spell.mix). One of those leaves when he has spelled it right, first try, three
     times running, and a new one takes its place: one that practises his shakiest pattern when there is one. A word he gets wrong
     starts again from nothing, and comes up more often than the ones he knows.
     The save: spell {b: {bone word: times right running}, mix: [{w, s}], done: {word: 1}, last}. */
  const MIXN=5,OUT=3,BONE=2;
  function sp(){const S=DinoS();if(!S.spell||typeof S.spell!=="object"||Array.isArray(S.spell))S.spell={};const x=S.spell,ok=w=>typeof w==="string"&&!!mine(w);
    if(!x.b||typeof x.b!=="object"||Array.isArray(x.b))x.b={};if(!x.done||typeof x.done!=="object"||Array.isArray(x.done))x.done={};const seen={};
    x.mix=(Array.isArray(x.mix)?x.mix:[]).filter(m=>m&&ok(m.w)&&!seen[m.w]&&(seen[m.w]=1)).slice(0,MIXN).map(m=>({w:m.w,s:m.s>=0&&m.s<OUT?Math.floor(m.s):0}));if(typeof x.last!=="string")x.last="";return x;}
  // one of his own words that can be spelled here: a picture to show, not a tricky word, three to six sounds, at his level
  const fitsMix=(x,tier)=>!x.tricky&&!x.contr&&WORD_ART[x.w]&&x.p&&x.p.length>=3&&x.p.length<=6&&x.t<=tier&&!D().words[x.w];
  const mine=w=>{const x=allWords().find(y=>y.w===w);return x&&fitsMix(x,99)?x:null;};
  function fill(){const x=sp(),tier=currentTier(),has=w=>x.mix.some(m=>m.w===w);
    for(let n=0;n<40&&x.mix.length<MIXN;n++){let w=null;
      if(Math.random()<.6){try{const t=Skills.target(tier);if(t&&fitsMix(t.w,tier)&&!has(t.w.w)&&!x.done[t.w.w])w=t.w.w;}catch(e){}}
      if(!w){let pool=allWords().filter(y=>fitsMix(y,tier)&&y.t>=Math.max(1,tier-2)&&!has(y.w)&&!x.done[y.w]);if(!pool.length){x.done={};pool=allWords().filter(y=>fitsMix(y,tier)&&!has(y.w));}if(!pool.length)break;w=pick(pool).w;}
      x.mix.push({w,s:0});}
    return x;}
  // the word for this bone's question: {w: the word, bone: is it the bone's own}
  function wordFor(bone){
    const x=fill(),own=D().words[bone]?bone:null;if(own&&((x.b[own]|0)<BONE||!x.mix.length||Math.random()<.25))return{w:own,bone:true};
    if(!x.mix.length)return{w:bone,bone:true};
    // the less he knows a word, the more often it comes; not the same one twice running when there is another
    const c=x.mix.filter(m=>m.w!==x.last),from=c.length?c:x.mix,bag=[];from.forEach(m=>{for(let i=0;i<OUT-m.s;i++)bag.push(m.w);});return{w:pick(bag),bone:false};}
  // what he did with it: first is right at the first try
  function spelled(q,first){const x=sp();x.last=q.w;
    if(q.bone)x.b[q.w]=first?Math.min(OUT,(x.b[q.w]|0)+1):0;
    else{const m=x.mix.find(v=>v.w===q.w);if(m){m.s=first?m.s+1:0;if(m.s>=OUT){x.mix.splice(x.mix.indexOf(m),1);x.done[q.w]=1;fill();}}}
    save();}
  // the picture, a box for each sound, and the sounds to tap in order, with two (q.more) that do not belong. A wrong one says its sound and
  // costs nothing; after two wrong for the same box the right one glows.
  function spell(host,done,q,art){
    const w=q.obj||wordObj(q.w),p=w.p,own=!q.obj&&!!mine(q.w),t0=performance.now();let at=0,miss=0,lock=false;const sm={};
    const more=q.more||2;let extra=[];try{const d=distractors(p).filter((v,i,a)=>a.indexOf(v)===i);for(let n=0;n<60&&extra.length<more&&d.length;n++){const e=pick(d);if(extra.every(v=>tileText(v)!==tileText(e)))extra.push(e);}}catch(e){}
    const bank=Read.shuffle(p.concat(extra)),line=q.line||(q.bone?TAG:MIX),hear=()=>sayWord(q.w);
    host.innerHTML='<p class="wp">'+line+'</p><div class="wbig dnart">'+(q.bone||q.obj?art||"":drawWord(q.w,"q"))+'</div><div class="wslots">'+p.map(()=>'<div class="wslot"></div>').join("")+'</div>'+
      '<div class="wbank">'+bank.map((ph,i)=>'<button class="lt bank" data-i="'+i+'" data-ph="'+ph+'">'+tileText(ph)+'</button>').join("")+'</div><div class="mrow" style="justify-content:center;margin-top:8px"><button class="btn soft qhear">\u{1F442} Hear it</button></div>';
    host.dataset.ans=q.w;host.dataset.tiles=JSON.stringify(p);host.dataset.kind=q.obj?"word":q.bone?"bone":"mix";host.querySelector(".qhear").onclick=hear;
    const T=DinoS().tut,k=q.obj?"spell"+(q.key||"w"):q.bone?"spellb":"spellm";if(!(T[k]>=3)){T[k]=(+T[k]||0)+1;save();Promise.resolve(say(line)).then(()=>{if(host.isConnected&&!at&&!miss)hear();});}else setTimeout(()=>{if(host.isConnected)hear();},300);
    const sl=[].slice.call(host.querySelectorAll(".wslot")),tiles=()=>[].slice.call(host.querySelectorAll(".wbank .lt")),next=()=>{sl.forEach((x,i)=>x.classList.toggle("next",i===at));};next();
    tiles().forEach(t=>t.onclick=()=>{
      if(lock||t.classList.contains("used"))return;const ph=bank[+t.dataset.i];
      if(!sameTile(ph,p[at])){miss++;Sound.sfx.nope();t.classList.remove("bad");void t.offsetWidth;t.classList.add("bad");setTimeout(()=>t.classList.remove("bad"),500);try{Sound.say("sound:"+ph,ph);}catch(e){}
        if(own)try{Skills.result(w,{ok:false,wrongIdx:[at],placed:[ph]});}catch(e){}
        if((sm[at]=(sm[at]||0)+1)>=2){const f=tiles().find(b=>!b.classList.contains("used")&&sameTile(bank[+b.dataset.i],p[at]));if(f)f.classList.add("glow");}return;}
      t.classList.add("used");sl[at].textContent=tileText(ph);sl[at].classList.add("filled");try{Sound.say("sound:"+ph,ph);}catch(e){}tiles().forEach(b=>b.classList.remove("glow"));at++;next();if(at<p.length)return;
      lock=true;sl.forEach(x=>x.classList.add("good"));if(own)try{Skills.result(w,{ok:!miss,help:miss>0,ms:performance.now()-t0});}catch(e){}if(!q.obj)spelled(q,!miss);Sound.sfx.chime();setTimeout(hear,250);setTimeout(()=>done(!miss),1100);});
  }
  // a word of a game's own (a food), spelled the same way: obj {w, p: its sounds}, its picture as html, the line over it
  const spellWord=(host,done,obj,art,line,key)=>spell(host,done,{w:obj.w,obj,line,key},art);
  /* medals(key, fix): what the three-level modes of an island share (Deep Dig, Photo Safari). A mode opens on an island when its four
     animals are alive, and each level after the first waits for another day than the one before it was finished on.
     The save is DinoS()[key]: {<site>: {m: levels done 0-3, day: the last day one was finished, ...the mode's own, which fix(x,site) checks}} */
  const today=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();};
  function medals(key,fix){
    const sites=()=>D().sites;
    function sv(site){const S=DinoS();if(!S[key]||typeof S[key]!=="object"||Array.isArray(S[key]))S[key]={};let x=S[key][site];if(!x||typeof x!=="object"||Array.isArray(x))x=S[key][site]={};
      x.m=x.m>=0&&x.m<=3?Math.floor(x.m):0;if(typeof x.day!=="string")x.day="";if(fix)fix(x,site);return x;}
    const alive=site=>{const s=sites().find(s=>s.id===site);return!!s&&s.dinos.every(id=>DinoS().dinos[id].built);};
    // locked (not all four alive), dig (ready), wait (until another day), done
    const todo=site=>{if(!alive(site))return"locked";const x=sv(site);return x.m>=3?"done":x.m&&x.day===today()?"wait":"dig";};
    const open=()=>sites().some(s=>alive(s.id));
    // for the map's arrow, when nothing else is left: an animal of an island with a level ready, one he has begun first
    const aim=begun=>{const r=sites().filter(s=>todo(s.id)==="dig"),s=(begun&&r.find(s=>begun(sv(s.id))))||r[0];return s?s.dinos[0]:null;};
    // a level is his at once, so closing the game now loses nothing
    const finish=(site,lv)=>{const x=sv(site);if(x.m!==lv)return false;x.m=lv+1;x.day=today();save();return true;};
    return{sv,alive,todo,open,aim,finish};
  }
  // from level 8 the clue cards of the small games are written for 2nd grade: longer sentences, and words of two parts
  const hard=()=>{try{return currentTier()>=8;}catch(e){return false;}};
  const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,pick=a=>a[Math.floor(Math.random()*a.length)];
  const ease={out:k=>1-Math.pow(1-k,3),back:k=>{const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2);},inout:k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2};
  return{hard,medals,TAG,MIX,fillMix:fill,fitsMix,spellSave:sp,wordFor,spelled,spellWord,SOFT,soft,D,dino,loop,ptr,cv,freeCv,zero,still,slow,parts,say,sayWord,readOne,pay,rec,wordObj,ask,cancelAsk,calm,rnd,clamp,lerp,pick,ease};
})();
