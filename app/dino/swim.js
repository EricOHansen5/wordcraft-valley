/* ================================================================
   DINO SWIM: swim as a whale in the warm sea of Whale Valley
   It opens when all four whales of Whale Valley are alive. He swims where he likes: the whale's nose follows his finger, and it grabs only what the finger is on. A line
   of words says what to do, and he does it: first one thing ("Hide in the kelp."), then a fish told by two words ("Grab the big
   pink fish."), then two things in order ("Swim up to the top, then get the shell."), and at last with a "not" or three things.
   Three done turn a page of the whale book: twelve pages that he reads himself, three for each whale, on how whales went from
   the land into the sea. He swims as the whale the next page is about. A wrong thing costs nothing.
   The save is DinoS().sea: {n: pages turned, c: things done towards the next one}.
   ================================================================ */
const DinoSwim=(()=>{
  const K=DinoKit,INK="#2e2620",NEED=3,IDS=["paki","ambulo","doru","basilo"],BIG={paki:.62,ambulo:.9,doru:.86,basilo:1.3};
  const LINES={hello:"Swim like a whale! Put your finger in the water, and your whale will swim to it.",read:"Read what to do, then do it!",again:"Not that one! Read it again.",order:"Read it again. What comes first?",
    page:"A new page for your whale book! Read it, then tap the button.",book:"This is your whale book! Tap a page to hear it.",all:"Your whale book is full! Now you know how whales went into the sea!"};
  // the whale book: he reads these himself, so every word is at reading level 6 or below
  const PAGES=["At first, a small whale ran on land.","It went into a pond to get fish.","It had legs, but it was a whale.",
    "Then came a whale with big back legs.","It swam well, and it hid to hunt.","It still went up on land to rest.",
    "Next, whales swam far from land.","Its front legs had the shape of fins.","The back legs got small.",
    "One whale got as long as a bus.","It was the king of the whales.","Whales still swim up to the top, just like you did."];
  const site=()=>WCV.dinos.sites.findIndex(s=>s.id==="whale"),open=()=>WCV.dinos.sites[site()].dinos.every(id=>DinoS().dinos[id].built);
  function sv(){const s=DinoS();if(!s.sea||typeof s.sea!=="object"||Array.isArray(s.sea))s.sea={};const x=s.sea;x.n=x.n>=0&&x.n<1e6?Math.floor(x.n):0;x.c=x.c>=0&&x.c<NEED?Math.floor(x.c):0;return x;}
  const who=n=>IDS[Math.floor(n%PAGES.length/3)];

  // ---------- what to do ----------
  /* A step is a fish to grab (big and pink: 1, 0, or null for any), a thing on the sand to get, or a place to swim to. t is its
     words, w the word that counts. */
  const fish=(big,pink,neg)=>({t:"fish",big,pink,w:neg||(pink!=null&&big==null?(pink?"pink":"blue"):big!=null&&pink==null?(big?"big":"small"):""),
    say:neg?"grab a fish that is not "+neg:big==null?"grab a "+(pink?"pink":"blue")+" fish":pink==null?"grab a "+(big?"big":"small")+" fish":"grab the "+(big?"big":"small")+" "+(pink?"pink":"blue")+" fish"});
  const THING={crab:{t:"obj",k:"crab",w:"crab",say:"grab the crab"},shell:{t:"obj",k:"shell",w:"shell",say:"get the shell"},
    kelp:{t:"place",k:"kelp",w:"kelp",say:"hide in the kelp"},cave:{t:"place",k:"cave",w:"cave",say:"swim to the cave"},top:{t:"place",k:"top",w:"top",say:"swim up to the top"},sand:{t:"place",k:"sand",w:"sand",say:"rest on the sand"}};
  const one=()=>K.pick([()=>THING[K.pick(Object.keys(THING))],()=>THING[K.pick(Object.keys(THING))],()=>Math.random()<.5?fish(null,+(Math.random()<.5)):fish(+(Math.random()<.5),null)])();
  const two=()=>fish(+(Math.random()<.5),+(Math.random()<.5)),not=()=>Math.random()<.5?fish(null,0,"pink"):fish(0,null,"big");
  const fits=(s,e)=>s.t===e.t&&(s.t==="fish"?(s.big==null||s.big===e.big)&&(s.pink==null||s.pink===e.pink):s.k===e.k),same=(a,b)=>a.say===b.say;
  const formOf=n=>n>=PAGES.length?K.pick(["one","two","then","not"]):n<3&&!K.hard()?"one":n<6&&!K.hard()?"two":n<9?"then":"not";
  let last="";
  function make(form){
    let st=null;
    for(let n=0;n<40;n++){
      st=form==="one"?[one()]:form==="two"?[two()]:form==="then"?[Math.random()<.4?two():one(),one()]:Math.random()<.5?[not(),THING[K.pick(Object.keys(THING))]]:[one(),one(),one()];
      // no step twice, and no two fish in one line: the second would be hard to tell from the first
      if(st.every((a,i)=>st.every((b,j)=>i===j||(!same(a,b)&&!(a.t==="fish"&&b.t==="fish"))))&&st.map(s=>s.say).join()!==last)break;
    }
    last=st.map(s=>s.say).join();
    // from level 8 the line can tell the second thing first ("Before you rest on the sand, get the shell."). i is the step each part tells
    if(K.hard()&&st.length>1){const a=st[0].say,b=st[1].say,up=s=>s.charAt(0).toUpperCase()+s.slice(1);
      const h=st.length>2?[["First, "+a+".",0],["Next, "+b+".",1],["Last of all, "+st[2].say+".",2]]:K.pick([[["Before you "+b+",",1],[a+".",0]],[[up(b)+",",1],["but first, "+a+".",0]],[["After you "+a+",",0],[b+".",1]],[["First, "+a+".",0],["After that, "+b+".",1]]]);
      return{form,st,parts:h.map(x=>x[0]),i:h.map(x=>x[1]),text:h.map(x=>x[0]).join(" ")};}
    const parts=st.map((s,i)=>(i?"then "+s.say:s.say.charAt(0).toUpperCase()+s.say.slice(1))+(i<st.length-1?",":"."));
    return{form,st,parts,text:parts.join(" ")};
  }
  // the fish a step wants: its own kind, or the first kind that fits
  const KINDS=[[1,1],[0,1],[1,0],[0,0]],keyOf=s=>s.t==="fish"?"f"+KINDS.find(k=>fits(s,{t:"fish",big:k[0],pink:k[1]})).join(""):s.k;
  const bare=w=>w.toLowerCase().replace(/[^a-z]/g,""),html=q=>q.parts.map((p,i)=>`<s data-i="${q.i?q.i[i]:i}">${p.split(" ").map(w=>`<b data-s="${bare(w)}">${w}</b>`).join(" ")}</s>`).join(" ");

  const css=`
.dnw{position:absolute;inset:0;display:flex;flex-direction:column;background:#1d6f93}
.dnw-top{position:relative;flex:1;min-height:0;overflow:hidden}.dnw-top canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.dnw-book{position:absolute;right:12px;top:10px;z-index:2}
.dnw-q{flex:none;background:#12506c;border-top:4px solid ${INK};padding:12px 12px max(14px,env(safe-area-inset-bottom));text-align:center}
.dnw-n{display:inline-block;max-width:98%;box-sizing:border-box;background:#fff;border:4px solid ${INK};border-radius:20px;padding:6px 20px 10px;color:${INK};font:900 clamp(27px,4.1vw,42px)/1.3 ui-rounded,system-ui,sans-serif;min-height:1.3em}
.dnw-n s{text-decoration:none;display:inline-block;margin:0 .12em;border-radius:12px;padding:0 .08em}.dnw-n s.lit{background:#ffd23f;box-shadow:0 0 0 4px #ffd23f}.dnw-n s.done{color:#2f8a4c}.dnw-n b{display:inline-block}
.dnw-o{position:absolute;inset:0;z-index:5;background:rgba(8,40,60,.8);display:flex;align-items:center;justify-content:center;padding:12px}
.dnw-c{background:#fffaf0;border:5px solid ${INK};border-radius:28px;padding:16px 22px 20px;text-align:center;max-width:min(640px,96%);max-height:96%;overflow:auto;color:${INK};box-sizing:border-box}
.dnw-c>img{width:min(380px,66vw);height:auto;max-height:40vh;object-fit:contain}.dnw-c h2{margin:6px 0 14px;font:900 clamp(28px,4.6vw,42px)/1.25 ui-rounded,system-ui,sans-serif}.dnw-c h3{margin:2px 0 6px;font:900 clamp(24px,4vw,34px)/1.15 ui-rounded,system-ui,sans-serif}.dnw-c p{margin:4px 0 14px;font:800 clamp(21px,3vw,28px)/1.35 ui-rounded,system-ui,sans-serif}
.dnw-g{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;margin:8px 0 12px}.dnw-g button{position:relative;border:4px solid ${INK};border-radius:14px;background:#2a6f8f;padding:4px;min-width:0;min-height:62px;font:900 30px/1 ui-rounded,system-ui,sans-serif;color:#9fd0e6;touch-action:manipulation}.dnw-g img{width:100%;height:auto;display:block;pointer-events:none}.dnw-g .on{background:#f3ead6}.dnw-g .cur{box-shadow:0 0 0 5px #ffc53d}
.dnw-w{min-height:2.7em}
@media(orientation:portrait){.dnw-g{grid-template-columns:repeat(4,1fr)}}`;

  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}},voice=(id,m)=>{try{DinoSfx.voice(id,m);}catch(e){}},asp=id=>{try{return DinoArt.aspect(id)||3;}catch(e){return 3;}};
  const paint=id=>{const q=(DinoS().dinos[id]||{}).paint;return q&&typeof q==="object"?q:undefined;};
  const INKS=(c,w)=>{c.strokeStyle=INK;c.lineWidth=w||3;c.lineJoin=c.lineCap="round";};
  // a fish that looks to the right, about 2z long, around 0,0
  function drawFish(c,z,pink,t){INKS(c,Math.max(2,z*.09));const a=pink?"#ff8fb0":"#4f9fe6",b=pink?"#ffd3df":"#cfe6fb",w=Math.sin(t*9)*z*.14;
    c.fillStyle=a;c.beginPath();c.moveTo(-z*.7,0);c.lineTo(-z*1.2,-z*.42+w);c.lineTo(-z*1.05,w*.5);c.lineTo(-z*1.2,z*.42+w);c.closePath();c.fill();c.stroke();
    c.beginPath();c.ellipse(0,0,z*.8,z*.46,0,0,6.2832);c.fill();c.stroke();c.fillStyle=b;c.beginPath();c.ellipse(z*.05,z*.16,z*.56,z*.22,0,0,6.2832);c.fill();
    c.fillStyle=a;c.beginPath();c.moveTo(-z*.1,-z*.42);c.lineTo(-z*.36,-z*.74);c.lineTo(z*.26,-z*.4);c.closePath();c.fill();c.stroke();
    c.fillStyle="#fff";c.beginPath();c.arc(z*.44,-z*.1,z*.15,0,6.2832);c.fill();c.stroke();c.fillStyle=INK;c.beginPath();c.arc(z*.48,-z*.1,z*.07,0,6.2832);c.fill();}
  function drawCrab(c,z,t){INKS(c,Math.max(2,z*.09));const k=Math.sin(t*5)*.25;c.strokeStyle=INK;[-1,1].forEach(d=>{for(let i=0;i<3;i++){c.beginPath();c.moveTo(d*z*.45,z*.1);c.lineTo(d*z*(.8+i*.12),z*(.3+i*.1)+Math.sin(t*8+i)*z*.05);c.stroke();}
      c.save();c.translate(d*z*.7,-z*.38);c.rotate(d*k);c.fillStyle="#e8553a";c.beginPath();c.ellipse(0,0,z*.3,z*.22,0,0,6.2832);c.fill();c.stroke();c.fillStyle="#fffaf0";c.beginPath();c.moveTo(d*z*.3,0);c.lineTo(0,-z*.06);c.lineTo(0,z*.06);c.closePath();c.fill();c.restore();});
    c.fillStyle="#e8553a";c.beginPath();c.ellipse(0,0,z*.66,z*.42,0,0,6.2832);c.fill();c.stroke();[-1,1].forEach(d=>{c.fillStyle="#fff";c.beginPath();c.arc(d*z*.2,-z*.42,z*.13,0,6.2832);c.fill();c.stroke();c.fillStyle=INK;c.beginPath();c.arc(d*z*.2,-z*.44,z*.06,0,6.2832);c.fill();});}
  function drawShell(c,z){INKS(c,Math.max(2,z*.09));c.fillStyle="#f6c9a0";c.beginPath();c.moveTo(-z*.2,z*.5);c.lineTo(-z*.8,-z*.05);c.bezierCurveTo(-z*.7,-z*.75,z*.7,-z*.75,z*.8,-z*.05);c.lineTo(z*.2,z*.5);c.closePath();c.fill();c.stroke();c.lineWidth=Math.max(1.5,z*.06);[-.55,-.28,0,.28,.55].forEach(x=>{c.beginPath();c.moveTo(x*z*.3,z*.45);c.lineTo(x*z*1.2,-z*(.5-Math.abs(x)*.5));c.stroke();});}
  // a picture of a whale for its pages
  const PIC={};
  function pic(id){if(PIC[id])return PIC[id];const W=380,H=220,o=document.createElement("canvas");o.width=W;o.height=H;const c=o.getContext("2d"),land=id==="paki"||id==="ambulo";
    const edge=()=>{c.beginPath();c.moveTo(30,8);c.lineTo(W-30,8);c.quadraticCurveTo(W-8,8,W-8,30);c.lineTo(W-8,H-30);c.quadraticCurveTo(W-8,H-8,W-30,H-8);c.lineTo(30,H-8);c.quadraticCurveTo(8,H-8,8,H-30);c.lineTo(8,30);c.quadraticCurveTo(8,8,30,8);c.closePath();};
    edge();c.save();c.clip();const g=c.createLinearGradient(0,0,0,H);if(land){g.addColorStop(0,"#bfe7f5");g.addColorStop(.62,"#f6ecc4");g.addColorStop(.63,"#d9b36a");g.addColorStop(1,"#c49a52");}else{g.addColorStop(0,"#9be0ea");g.addColorStop(1,"#2f86ab");}c.fillStyle=g;c.fillRect(0,0,W,H);
    if(land){c.fillStyle="#6fb6d6";c.beginPath();c.ellipse(W*.78,H*.9,W*.34,H*.12,0,0,6.2832);c.fill();}
    const a=asp(id),h=Math.min(H*.6,(W-50)/a);try{DinoArt.draw(c,id,{x:W/2,y:land?H*.82:H*.5+h*.5,h,t:.4,pose:"idle",dir:1,paint:paint(id)});}catch(e){}
    c.restore();INKS(c,7);edge();c.stroke();const im=new Image();im.src=o.toDataURL();K.zero(o);return PIC[id]=im;}

  let st=null;
  function mount(b){
    if(!open()){Dino.go("map");return null;}
    b.innerHTML=`<div class="dnw"><div class="dnw-top"><canvas></canvas><button class="dnbtn dnw-book" aria-label="The whale book"></button></div><div class="dnw-q"><div class="dnw-n"></div></div></div>`;
    const root=b.querySelector(".dnw"),cv=b.querySelector("canvas"),host=b.querySelector(".dnw-q"),note=b.querySelector(".dnw-n"),bookB=b.querySelector(".dnw-book"),fx=K.parts(140),timers=[],keys={};let dead=false,busy=true,card=null,shut=null,back=null;
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms));
    const S=st={q:null,i:0,miss:0,hint:0,id:who(sv().n),p:{x:0,y:0},lt:{x:0,y:0},dir:1,sp:0,F:[],O:{},In:{},tap:0};
    const L=K.loop(cv,frame,{onSize(){back=null;}});
    const at=()=>({W:L.W||cv.clientWidth||800,H:L.H||cv.clientHeight||600}),unit=()=>{const {W,H}=at();return Math.min(W,H);},TOP=.13,SAND=.9;
    // ---------- where things are ----------
    const zone={kelp:()=>{const {W,H}=at();return{x:W*.13,y:H*.66,rx:Math.max(60,W*.1),ry:H*.2};},cave:()=>{const {W,H}=at();return{x:W*.86,y:H*.8,rx:Math.max(56,W*.085),ry:H*.1};},
      top:()=>{const {W,H}=at();return{x:W*.5,y:H*TOP,rx:W,ry:H*.05};},sand:()=>{const {W,H}=at();return{x:W*.5,y:H*(SAND-.01),rx:W*.2,ry:H*.045};}};
    const inZone=(k,p)=>{const z=zone[k]();return k==="top"?p.y<z.y+z.ry:k==="sand"?p.y>z.y-z.ry&&Math.abs(p.x-z.x)<z.rx:Math.pow((p.x-z.x)/z.rx,2)+Math.pow((p.y-z.y)/z.ry,2)<1;};
    const fz=f=>unit()*(f.big?.058:.036),fishAt=f=>{const {W,H}=at();return{x:f.x*W,y:f.y*H};},objAt=k=>{const {W,H}=at();return{x:S.O[k].x*W,y:H*(SAND-.035)};};
    function fresh(f,edge){f.gone=0;f.dir=Math.random()<.5?1:-1;f.x=edge?(f.dir>0?-.08:1.08):K.rnd(.3,.72);f.v=K.rnd(.05,.09)*(f.big?.8:1.15);f.ph=Math.random()*6;}
    function stock(){const rows=Read.shuffle([.3,.43,.56,.69]);S.F=KINDS.map((k,i)=>{const f={big:k[0],pink:k[1],y:rows[i]};fresh(f);return f;});const xs=Read.shuffle([.36,.5,.64]);S.O={crab:{x:xs[0],gone:0},shell:{x:xs[1],gone:0}};}
    const size=()=>{const {W,H}=at(),w=Math.min(W*.34,H*.5)*BIG[S.id];return{w,h:w/asp(S.id)};};
    function build(W,H){
      const q=Math.min(2,window.devicePixelRatio||1);back=back||document.createElement("canvas");back.width=Math.round(W*q);back.height=Math.round(H*q);back.W=W;back.H=H;back.id=S.id;const c=back.getContext("2d");c.setTransform(q,0,0,q,0,0);
      const sy=H*TOP,fl=H*SAND,P=(n,p)=>{try{DinoScene.prop(c,n,p);}catch(e){}},pond=S.id==="paki"||S.id==="ambulo";
      let g=c.createLinearGradient(0,0,0,sy);g.addColorStop(0,"#bfe7f5");g.addColorStop(1,"#eaf7f2");c.fillStyle=g;c.fillRect(0,0,W,sy+2);c.fillStyle="#fff3b8";c.beginPath();c.arc(W*.16,sy*.45,sy*.26,0,6.2832);c.fill();
      // the first two whales lived by rivers and the shore: there is land behind their water
      if(pond){c.fillStyle="#d9b36a";c.beginPath();c.moveTo(0,sy);c.quadraticCurveTo(W*.3,sy*.3,W*.62,sy*.82);c.lineTo(W*.62,sy+2);c.lineTo(0,sy+2);c.fill();c.fillStyle="#6fae5e";[[.08,.5],[.2,.34],[.33,.44],[.46,.6]].forEach(p=>{c.beginPath();c.arc(W*p[0],sy*(p[1]+.3),sy*.2,Math.PI,0);c.fill();});}
      g=c.createLinearGradient(0,sy,0,fl);g.addColorStop(0,pond?"#8fdcc8":"#7fd8e6");g.addColorStop(.5,pond?"#4fae9c":"#3fa6c8");g.addColorStop(1,pond?"#2f7f7a":"#256f96");c.fillStyle=g;c.fillRect(0,sy,W,H-sy);
      c.fillStyle="rgba(255,255,255,.07)";for(let i=0;i<5;i++){const x=W*(.1+i*.2);c.beginPath();c.moveTo(x,sy);c.lineTo(x+W*.07,sy);c.lineTo(x+W*.02,fl);c.lineTo(x-W*.12,fl);c.closePath();c.fill();}
      g=c.createLinearGradient(0,fl-10,0,H);g.addColorStop(0,"#e6cf96");g.addColorStop(1,"#c9a868");c.fillStyle=g;c.beginPath();c.moveTo(0,fl);for(let x=0;x<=W;x+=40)c.lineTo(x,fl+Math.sin(x*.021)*5);c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();
      c.strokeStyle="rgba(140,105,50,.35)";c.lineWidth=2;c.lineCap="round";for(let i=0;i<14;i++){const x=(i*W*.083+20)%W,y=fl+12+(i%3)*((H-fl-16)/3);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+14,y-4,x+30,y);c.stroke();}
      // the cave: a rock arch on the sand
      {const z=zone.cave(),r=z.rx*1.25,by=fl+8;INKS(c,4);c.fillStyle="#8b8f96";c.beginPath();c.moveTo(z.x-r*1.15,by);c.bezierCurveTo(z.x-r*1.2,by-r*1.5,z.x-r*.4,by-r*1.95,z.x+r*.1,by-r*1.8);c.bezierCurveTo(z.x+r*.9,by-r*1.7,z.x+r*1.2,by-r*.9,z.x+r*1.15,by);c.closePath();c.fill();c.stroke();
        c.fillStyle="#1d2c3a";c.beginPath();c.moveTo(z.x-r*.66,by);c.bezierCurveTo(z.x-r*.7,by-r*1.1,z.x+r*.7,by-r*1.1,z.x+r*.66,by);c.closePath();c.fill();c.stroke();c.fillStyle="rgba(255,255,255,.22)";c.beginPath();c.ellipse(z.x-r*.5,by-r*1.4,r*.3,r*.12,-.5,0,6.2832);c.fill();}
      {const z=zone.kelp();[-.7,-.25,.2,.65].forEach((d,i)=>P("weed",{x:z.x+d*z.rx,y:fl+10,h:H*(.42+(i%2)*.1)}));}
      [[.3,"sponge",.07],[.7,"clam",.05],[.56,"sponge",.05]].forEach(p=>P(p[1],{x:W*p[0],y:H-6,h:H*p[2]}));
    }
    const ring=(c,x,y,r,t)=>{c.save();c.strokeStyle="#ffd23f";c.lineWidth=6;c.globalAlpha=.6+.4*Math.sin(t*7);c.beginPath();c.arc(x,y,r*(1+.08*Math.sin(t*7)),0,6.2832);c.stroke();c.restore();};
    function frame(c,dt,t,W,H){
      if(!back||back.W!==W||back.H!==H||back.id!==S.id)build(W,H);c.drawImage(back,0,0,W,H);
      const sy=H*TOP,fl=H*SAND,p=S.p,sz=size(),cur=S.q&&S.q.st[S.i],glow=S.hint&&cur&&!busy;
      // the keys move the place he swims to
      {const v=unit()*.9*dt,kx=(keys.r?1:0)-(keys.l?1:0),ky=(keys.d?1:0)-(keys.u?1:0);if((kx||ky)&&!card){S.lt.x=K.clamp(p.x+kx*v*6,10,W-10);S.lt.y=K.clamp(p.y+ky*v*6,sy,fl);}}
      {const dx=S.lt.x-p.x,dy=K.clamp(S.lt.y,sy-2,fl)-p.y,d=Math.hypot(dx,dy),max=unit()*1.15*dt,k=d>max?max/d:1;p.x+=dx*k;p.y+=dy*k;S.go=d>3||S.down;S.sp+=((d>3?1:0)-S.sp)*Math.min(1,dt*6);if(Math.abs(dx)>6)S.dir=dx>0?1:-1;}
      // he grabs only what he swims at: a fish that crosses his way to somewhere else swims on
      // and only while he swims: a fish that bumps into a whale at rest, while he reads, is not his answer
      const aim=(q,z)=>S.go&&Math.hypot(S.lt.x-q.x,S.lt.y-q.y)<z*2.6+sz.h*.3;
      // and when the fish he is asked for is right there too, a wrong one beside it slips away
      const shy=f=>cur&&cur.t==="fish"&&!fits(cur,{t:"fish",big:f.big,pink:f.pink})&&S.F.some(g=>!(g.gone>0)&&fits(cur,{t:"fish",big:g.big,pink:g.pink})&&aim(fishAt(g),fz(g)));
      // fish swim to and fro; one he grabbed comes back from the side
      S.F.forEach(f=>{if(f.gone>0){f.gone-=dt;if(f.gone<=0)fresh(f,1);return;}f.x+=f.dir*f.v*dt;if(f.x>.94&&f.dir>0)f.dir=-1;if(f.x<.06&&f.dir<0)f.dir=1;const q=fishAt(f),z=fz(f);q.y+=Math.sin(t*1.7+f.ph)*H*.012;
        c.save();c.translate(q.x,q.y);c.scale(f.dir,1);drawFish(c,z,f.pink,t+f.ph);c.restore();if(glow&&cur.t==="fish"&&fits(cur,{t:"fish",big:f.big,pink:f.pink}))ring(c,q.x,q.y,z*1.6,t);
        if(!busy&&!card&&Math.hypot(p.x-q.x,p.y-q.y)<z*1.05+sz.h*.2&&aim(q,z)&&!shy(f)){f.gone=1.6;sfx("munch");fx.burst(q.x,q.y,8,{size:6,speed:120,colors:["#ffffff","#cfefff"]});act({t:"fish",big:f.big,pink:f.pink});}});
      ["crab","shell"].forEach(k=>{const o=S.O[k];if(!o)return;if(o.gone>0){o.gone-=dt;if(o.gone<=0)o.x=K.rnd(.3,.7);return;}const q=objAt(k),z=unit()*.045;c.save();c.translate(q.x,q.y);if(k==="crab")drawCrab(c,z,t);else drawShell(c,z);c.restore();
        if(glow&&cur.t==="obj"&&cur.k===k)ring(c,q.x,q.y,z*1.7,t);if(!busy&&!card&&Math.hypot(p.x-q.x,p.y-q.y)<z*1.1+sz.h*.2&&aim(q,z)){o.gone=1.8;sfx("pop");fx.burst(q.x,q.y,8,{size:7,speed:130,shape:"star",colors:["#ffd23f","#ffffff"]});act({t:"obj",k});}});
      // a place counts when he has been in it for a moment, and once each time he comes
      Object.keys(zone).forEach(k=>{const z=zone[k]();if(glow&&cur.t==="place"&&cur.k===k){if(k==="top"){c.save();c.strokeStyle="#ffd23f";c.lineWidth=8;c.globalAlpha=.6+.4*Math.sin(t*7);c.beginPath();c.moveTo(0,sy+4);c.lineTo(W,sy+4);c.stroke();c.restore();}else ring(c,z.x,z.y,Math.max(z.rx*.8,z.ry),t);}
        if(busy||card){return;}if(inZone(k,p)){S.In[k]=(S.In[k]||0)+dt;if(S.In[k]>=.45&&S.In[k]-dt<.45){if(k==="top"){sfx("splash");fx.burst(p.x,sy,12,{size:6,speed:220,g:500,colors:["#ffffff","#d8f3fb"]});}act({t:"place",k});}}else S.In[k]=0;});
      // the whale: its nose is where he swims
      {const hid=inZone("cave",p)&&S.In.cave>.2,o={x:p.x-S.dir*sz.w*.42,y:p.y+sz.h*.5+Math.sin(t*2)*3,h:sz.h,t,pose:S.sp>.3?"run":"idle",speed:.8,dir:S.dir,paint:paint(S.id)};if(hid)c.globalAlpha=.55;try{DinoArt.draw(c,S.id,o);}catch(e){}c.globalAlpha=1;
        if(Math.random()<dt*(2+S.sp*5))fx.add({x:p.x-S.dir*sz.w*.1,y:p.y-sz.h*.3,vx:K.rnd(-10,10),vy:K.rnd(-70,-40),g:-20,life:1.1,size:K.rnd(3,7),color:"rgba(255,255,255,.55)"});}
      // the kelp in front of him when he hides, and the top of the water
      {const z=zone.kelp();if(inZone("kelp",p))[-.45,.4].forEach((d,i)=>{try{DinoScene.prop(c,"weed",{x:z.x+d*z.rx,y:fl+14,h:H*(.5+i*.06)});}catch(e){}});}
      c.strokeStyle="rgba(255,255,255,.8)";c.lineWidth=3;c.beginPath();for(let x=0;x<=W+16;x+=16)c[x?"lineTo":"moveTo"](x,sy+Math.sin(x*.03+t*2)*3);c.stroke();
      fx.draw(c,dt);
    }
    // ---------- what happens ----------
    function top(){bookB.innerHTML=`\u{1F433} <span>${sv().c} / ${NEED}</span>`;}
    const marks=()=>note.querySelectorAll("s").forEach(e=>{e.classList.toggle("done",+e.dataset.i<S.i);});
    function put(q){S.q=q;S.i=0;S.miss=0;S.hint=0;S.t0=performance.now();S.In={};Object.keys(zone).forEach(k=>{if(inZone(k,S.p))S.In[k]=9;});host.dataset.ans=q.st.map(keyOf).join(",");note.innerHTML=html(q);}
    function ask(){S.id=who(sv().n);put(make(formOf(sv().n)));top();}
    function act(e){
      if(busy||!S.q)return;const q=S.q,cur=q.st[S.i];
      if(fits(cur,e)){S.i++;S.hint=0;note.querySelectorAll(".lit").forEach(x=>x.classList.remove("lit"));marks();if(S.i<q.st.length){Sound.sfx.pop();host.dataset.ans=q.st.slice(S.i).map(keyOf).join(",");return;}return won();}
      // only what could have been the answer is a miss: the wrong fish, the wrong place, or a later step too soon
      const soon=q.st.slice(S.i+1).some(s=>fits(s,e));if(e.t!==cur.t&&!soon)return;
      S.miss++;Sound.sfx.nope();const w=soon&&e.t!==cur.t?"then":cur.w||(cur.pink!==e.pink?(cur.pink?"pink":"blue"):(cur.big?"big":"small"));K.rec(w,false,S.miss);
      if(S.miss<2)return K.say(soon?LINES.order:LINES.again);note.querySelectorAll("s").forEach(x=>x.classList.toggle("lit",+x.dataset.i===S.i));S.hint=1;K.sayWord(w==="then"?cur.w||"fish":w);
    }
    function won(){
      const s=sv(),q=S.q,i=s.n%PAGES.length;busy=true;delete host.dataset.ans;K.rec(q.st[q.st.length-1].w||"fish",true,S.miss,{ms:performance.now()-S.t0});K.readOne(!S.miss,1);
      s.c++;const whole=s.c>=NEED;if(whole){s.c=0;s.n++;}save();sfx("sparkle");voice(S.id,"happy");top();fx.burst(S.p.x,S.p.y,22,{size:9,speed:200,shape:"star",colors:["#ffd23f","#fff3b0","#ffffff"]});
      later(1300,()=>{if(whole)page(i);else{ask();busy=false;}});
    }
    const over=h=>{if(card)card.remove();card=document.createElement("div");card.className="dnw-o";card.innerHTML=`<div class="dnw-c">${h}</div>`;root.appendChild(card);
      // his finger is often down in the water when a card comes up: for a moment it takes no taps, so he does not press a button he has not seen
      const me=card;me.style.pointerEvents="none";later(450,()=>{me.style.pointerEvents="";});},close=()=>{if(card){card.remove();card=null;}const f=shut;shut=null;if(f)f();};
    // a page of the whale book: he reads it, then it is read back to him
    function page(i){
      const id=IDS[Math.floor(i/3)],n=sv().n,T=DinoS().tut;sfx("levelup");
      over(`<img alt="" src="${pic(id).src}"><h2>${PAGES[i]}</h2><button class="dnbtn go" data-ok>\u2713 I read it!</button>`);if(!T.wpage){T.wpage=1;save();K.say(LINES.page);}
      card.querySelector("[data-ok]").onclick=()=>{Sound.sfx.pop();K.pay(2);gallery(i);const a=K.say(PAGES[i]);if(n===PAGES.length)Promise.resolve(a).then(()=>{if(!dead){K.say(LINES.all);try{confetti();}catch(e){}}});};
    }
    function gallery(i){
      const n=Math.min(sv().n,PAGES.length);over(`<h3>\u{1F433} The whale book</h3><div class="dnw-g">${PAGES.map((t,j)=>`<button data-f="${j}" class="${j<n?"on":""}${j===i?" cur":""}" aria-label="${j<n?"page "+(j+1):"not yet"}">${j<n?`<img alt="" src="${pic(IDS[Math.floor(j/3)]).src}">`:"?"}</button>`).join("")}</div><p class="dnw-w">${i==null?"":PAGES[i]}</p><button class="dnbtn go" data-ok>\u{1F30A} Back to the sea</button>`);
      const w=card.querySelector(".dnw-w");card.querySelectorAll("[data-f]").forEach(e=>e.onclick=()=>{const j=+e.dataset.f;if(j>=n){Sound.sfx.soft();return;}Sound.sfx.pop();card.querySelectorAll(".cur").forEach(v=>v.classList.remove("cur"));e.classList.add("cur");w.textContent=PAGES[j];K.say(PAGES[j]);});
      card.querySelector("[data-ok]").onclick=()=>{Sound.sfx.pop();close();};if(busy)shut=()=>{ask();busy=false;};
    }
    bookB.onclick=()=>{if(card||busy)return;Sound.sfx.pop();gallery();const T=DinoS().tut;if(!T.wbook){T.wbook=1;save();K.say(LINES.book);}};
    note.onclick=e=>{const w=e.target.closest("[data-s]");if(w&&S.q&&S.miss)K.sayWord(w.dataset.s);};
    K.ptr(cv,{down(X,Y){if(card)return;S.down=1;S.lt.x=X;S.lt.y=Y;},move(X,Y){if(card)return;S.lt.x=X;S.lt.y=Y;},up(){S.down=0;}});
    const KEY={ArrowLeft:"l",a:"l",A:"l",ArrowRight:"r",d:"r",D:"r",ArrowUp:"u",w:"u",W:"u",ArrowDown:"d",s:"d",S:"d"};
    const kd=e=>{if(Modes.top()!=="dino")return;const k=KEY[e.key],hit=e.key===" "||e.key==="Enter";if(!k&&!hit)return;e.preventDefault();if(card){if(hit&&!e.repeat)card.querySelector("[data-ok]").click();return;}if(k)keys[k]=1;},ku=e=>{const k=KEY[e.key];if(k)keys[k]=0;};
    addEventListener("keydown",kd);addEventListener("keyup",ku);
    S._spot=key=>{if(key.charAt(0)==="f"&&key.length===3){const f=S.F.find(x=>x.big===+key.charAt(1)&&x.pink===+key.charAt(2));return f&&!(f.gone>0)?fishAt(f):null;}if(S.O[key])return S.O[key].gone>0?null:objAt(key);const z=zone[key]();return{x:key==="top"?S.p.x:z.x,y:key==="top"?z.y-2:z.y};};
    S._ask=f=>{put(make(f));};S._busy=()=>busy;S._put=st=>{const parts=st.map((s,i)=>(i?"then "+s.say:s.say.charAt(0).toUpperCase()+s.say.slice(1))+(i<st.length-1?",":"."));put({form:"x",st,parts,text:parts.join(" ")});};
    {const q=at();S.p.x=S.lt.x=q.W*.5;S.p.y=S.lt.y=q.H*.5;}stock();ask();busy=false;L.size();const T=DinoS().tut;if(!T.swim){T.swim=1;save();Promise.resolve(K.say(LINES.hello)).then(()=>{if(!dead&&S.q&&!S.miss&&!card)K.say(LINES.read);});}else K.say(LINES.read);
    try{DinoSfx.music("map");}catch(e){}
    return()=>{dead=true;timers.forEach(clearTimeout);removeEventListener("keydown",kd);removeEventListener("keyup",ku);L.stop();if(back)try{K.zero(back);}catch(e){}st=null;try{DinoSfx.stop();}catch(e){}};
  }
  Dino.screens.swim={title:"The warm sea",mount};
  const voiceLines=()=>Object.keys(LINES).map(k=>LINES[k]).concat(PAGES,["pink","blue","big","small","crab","shell","kelp","cave","top","sand","fish","then"]);
  return{css,voiceLines,open,sv,IDS,PAGES,NEED,THING,fish,fits,keyOf,who,_make:make,_form:formOf,_pic:pic,_S:()=>st};
})();
