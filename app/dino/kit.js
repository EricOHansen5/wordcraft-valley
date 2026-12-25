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
     its kind help and he tries again). opts: kind "tag" (needs word: a bone's word among look-alikes, picture as html in
     opts.art), "pic" "wordPick" "build" "sentence" (the shared Read engines, his level), or "any"; title: a short line. */
  function ask(o){
    o=o||{};return new Promise(res=>{
      const b=document.querySelector("#ovDino .dnbody");if(!b){res({ok:false});return;}
      const el=document.createElement("div");el.className="dnask overlay";el.id="ovDinoAsk";el.innerHTML=`<div class="sheet dnsheet">${o.title?`<h2>${esc(o.title)}</h2>`:""}<div class="dnq"></div></div>`;
      document.body.appendChild(el);still(el);el.classList.add("on");Modes.open("dinoread",el);
      const host=el.querySelector(".dnq");
      let over=false;const done=Read.once(first=>{if(over)return;asking=null;Modes.shut(el);el.remove();readOne(!!first,o.gems==null?1:o.gems);res({ok:true,first:!!first});});
      asking=()=>{over=true;asking=null;Modes.shut(el);el.remove();res({ok:false});};
      let k=o.kind||"any";if(k==="any")k=["pic","wordPick","build"].concat(currentTier()>=2?["sentence"]:[])[Math.floor(Math.random()*(currentTier()>=2?4:3))];
      if(k==="tag")tag(host,done,o.word,o.art);else Read[k](host,done);
    });
  }
  const TAG="Which word goes on this bone?";
  let asking=null;const cancelAsk=()=>{if(asking)asking();};
  // the bone's picture, and its word among two look-alikes. A wrong tap says that word and he tries again.
  function tag(host,done,w,art){
    const W=D().words[w],opts=Read.shuffle([w].concat(W.look));let miss=0,fin=false;const t0=performance.now();
    host.innerHTML=`<p class="wp">${TAG}</p><div class="wbig dnart">${art||""}</div>
      <div class="wopts">${opts.map(x=>`<button class="wwopt" data-w="${x}">${x}</button>`).join("")}</div>`;host.dataset.ans=w;
    const T=DinoS().tut;if(!(T.tag>=3)){T.tag=(+T.tag||0)+1;save();say(TAG);}  // asked aloud the first few times: he can't read the question yet
    host.querySelectorAll("[data-w]").forEach(b=>b.onclick=()=>{if(fin)return;const ok=b.dataset.w===w;
      if(ok){fin=true;rec(w,true,miss,{ms:performance.now()-t0});b.classList.add("right");Sound.sfx.win();sayWord(w);setTimeout(()=>done(!miss),900);}
      else{miss++;rec(w,false,miss,{confused:b.dataset.w});b.classList.add("wrong");Sound.sfx.nope();sayWord(b.dataset.w);setTimeout(()=>b.classList.remove("wrong"),500);
        if(miss>=2)host.querySelector(`[data-w="${w}"]`).classList.add("hint");}});
  }
  const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,pick=a=>a[Math.floor(Math.random()*a.length)];
  const ease={out:k=>1-Math.pow(1-k,3),back:k=>{const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2);},inout:k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2};
  return{TAG,SOFT,soft,D,dino,loop,ptr,cv,freeCv,zero,still,slow,parts,say,sayWord,readOne,pay,rec,wordObj,ask,cancelAsk,calm,rnd,clamp,lerp,pick,ease};
})();
