/* ================================================================
   DINO NEST: the nests of Egg Mountain, a game that takes days
   It opens when all four animals of the site are alive. Each has a nest with one egg. Day 1: he reads three clues of two
   words ("red leaf") and gives the nest what each one says, then holds a finger on it until the egg is warm. The next day
   it hatches, and on that day and each of the next two the baby eats what three clues say and grows. Then it goes to live
   on his island and there is a new egg. Nothing here runs out or gets cold: a day he does not play is only a longer nap.
   The save is DinoS().nest: {<id>:{st: 0 a cold egg, 1 warm, 2-4 a baby; day: the last day a step was finished;
   c: clues read of this step; n: babies raised}}.
   ================================================================ */
const DinoNest=(()=>{
  const K=DinoKit,INK="#2e2620",NEED=3,GROWN=5,TAPS=3;
  const LINES={hello:"Four eggs! Read each clue, and find what the nest needs.",warm:"Read the clue. What does the nest need?",food:"The baby is hungry! Read the clue. What does it want?",hold:"Now hold your finger on the nest. Keep the egg warm!",
    cozy:"The egg is nice and warm. Come back tomorrow!",hatch:"Something is moving in there! Tap the egg!",born:"Crack! Here is your baby!",grew:"Look! It grew! Come back tomorrow, and it will be hungry again.",
    grown:"It is all grown up! Now it will live on your island.",sleep:"The egg is warm and cozy. It will hatch on another day.",full:"The baby is full. Come back tomorrow!",rest:"The nest is empty. A new egg will be here tomorrow!",again:"Read it again. Both words!"};
  // what we know of each one's nest: said when its egg is warm (egg) and when its baby has eaten for the first time (baby)
  const KNOW={maia:{egg:"Maiasaura put plants on its eggs. Rotting plants get warm!",baby:"A new Maiasaura could not walk far, so its mom and dad fed it in the nest."},
    oro:{egg:"Nobody has found the eggs of Orodromeus yet. We are guessing with this one!",baby:"Orodromeus ate small plants that grow close to the ground."},
    trood:{egg:"Troodon sat on its eggs to keep them warm, like a bird does.",baby:"We think a new Troodon could run around soon after it hatched."},
    eini:{egg:"Nobody has found the eggs of Einiosaurus yet. We are guessing with this one!",baby:"The horn of a young Einiosaurus was still small. It grew and bent down later."}};
  /* The two words. An adjective has another one its picture is easy to tell from (vs), and none is ever shown beside one it
     could be taken for. t is the level that reads it, as for the foods. */
  const ADJ={big:{t:2,vs:["small"]},wet:{t:2,vs:["dry"]},red:{t:2,vs:["tan","black","green"],col:"#e0392b"},tan:{t:2,vs:["red","black","green"],col:"#d9b27a"},black:{t:4,vs:["red","tan","pink","green"],col:"#33323a"},pink:{t:4,vs:["black","green"],col:"#ff86bd"},green:{t:7,vs:["red","tan","black","pink"],col:"#4fae3c"}};
  // look: things in the same group are never in one question
  const NOUN={mud:{t:2,g:"mud",mass:1},moss:{t:3,g:"moss",mass:1},stem:{t:4,g:"stem"},frond:{t:4,g:"fern"},fern:{t:6,g:"fern"},leaf:{t:7,g:"leaf"},bud:{t:2,g:"bud"},nut:{t:2,g:"nut"},cone:{t:5,g:"nut"},fish:{t:3,g:"fish"},bug:{t:2,g:"bug"},clam:{t:4,g:"clam"},shrimp:{t:4,g:"bug"},meat:{t:7,g:"meat",mass:1},log:{t:1,g:"log"},rock:{t:1,g:"rock"}};
  const COVER="mud moss stem frond fern leaf".split(" "),PLANT="bud nut moss stem frond fern leaf cone".split(" "),MEAT="bug fish clam shrimp meat".split(" ");
  const EGG={maia:["#cdbd86","#8f7d4c",.76],oro:["#bcd2ab","#7f9b72",.7],trood:["#efe6d2","#c9b998",.58],eini:["#dcb698","#a87a5c",.8]};
  const site=()=>WCV.dinos.sites.findIndex(s=>s.id==="eggmt"),ids=()=>WCV.dinos.sites[site()].dinos;
  const day=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();};
  function sv(){const s=DinoS();if(!s.nest||typeof s.nest!=="object"||Array.isArray(s.nest))s.nest={};const N=s.nest,ok=(v,m)=>v>=0&&v<=m?Math.floor(v):0;
    ids().forEach(id=>{let x=N[id];if(!x||typeof x!=="object"||Array.isArray(x))x=N[id]={};x.st=ok(x.st,GROWN-1);x.c=ok(x.c,NEED);x.n=ok(x.n,1e6);if(typeof x.day!=="string")x.day="";});return N;}
  const open=()=>ids().every(id=>DinoS().dinos[id].built);
  // what a nest waits for: warm, hatch, feed = something to do now; sleep, full, rest = tomorrow
  const todo=id=>{const x=sv()[id],now=x.day!==day();return x.st===0?(now?"warm":"rest"):x.st===1?(now?"hatch":"sleep"):now?"feed":"full";},BUSY={warm:1,hatch:1,feed:1};
  const ready=()=>open()?ids().filter(id=>BUSY[todo(id)]).length:0;

  // ---------- a clue: four things, two nouns in two kinds each, and only one is both words ----------
  const tier=()=>{try{return currentTier();}catch(e){return 6;}};
  const easy=(names,of)=>{const v=names.filter(n=>of[n].t<=tier()+1);return v.length>=4?v:names.slice().sort((a,b)=>of[a].t-of[b].t).slice(0,4);};
  const pool=(id,kind)=>easy(kind==="warm"?COVER:K.dino(id).diet==="plants"?PLANT:MEAT,NOUN);
  let was=[];
  function make(id,kind){
    const P=pool(id,kind),A=easy(Object.keys(ADJ),ADJ),new_=a=>{const v=a.filter(x=>was.indexOf(x)<0);return K.pick(v.length?v:a);};
    const n=new_(P),a=new_(NOUN[n].mass?A.filter(x=>x!=="big"):A),b=K.pick(ADJ[a].vs),m=K.pick(P.concat(["log","rock"]).filter(x=>NOUN[x].g!==NOUN[n].g));was=[n,a].concat(was).slice(0,4);
    return{ans:a+" "+n,a,n,all:Read.shuffle([[a,n],[b,n],[a,m],[b,m]].map(x=>x.join(" ")))};
  }
  // its picture: the thing in that color, size, or with water on it
  const PIC={};
  function pic(key){
    if(PIC[key])return PIC[key];const a=key.split(" ")[0],n=key.split(" ")[1],W=300,H=240,mk=()=>{const c=document.createElement("canvas");c.width=W;c.height=H;return c;},raw=document.createElement("canvas");raw.width=520;raw.height=300;const r=raw.getContext("2d");
    try{DinoScene.prop(r,n==="mud"?"mud":n,{x:260,y:230,h:n==="mud"?70:150,t:0});}catch(e){}
    let x0=520,x1=0,y0=300,y1=0;try{const d=r.getImageData(0,0,520,300).data;for(let y=0;y<300;y+=2)for(let x=0;x<520;x+=2)if(d[(y*520+x)*4+3]>90){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}catch(e){}
    if(x1<=x0){x0=y0=0;x1=520;y1=300;}const w=x1-x0+4,h=y1-y0+4,z=Math.min(W*.92/w,H*.9/h)*(a==="big"?1:a==="small"?.4:.78);
    const base=mk(),q=base.getContext("2d");q.drawImage(raw,x0-2,y0-2,w,h,W/2-w*z/2,H*.95-h*z,w*z,h*z);
    const out=mk(),c=out.getContext("2d"),col=(ADJ[a]||{}).col;c.drawImage(base,0,0);
    if(col){if(a!=="black"){c.globalCompositeOperation="color";c.fillStyle=col;c.fillRect(0,0,W,H);}c.globalCompositeOperation="source-atop";c.globalAlpha=a==="black"?.8:.5;c.fillStyle=col;c.fillRect(0,0,W,H);c.globalAlpha=1;c.globalCompositeOperation="destination-in";c.drawImage(base,0,0);c.globalCompositeOperation="source-over";}
    if(a==="wet"){c.fillStyle="rgba(70,160,230,.55)";c.globalCompositeOperation="destination-over";c.beginPath();c.ellipse(W/2,H*.92,W*.42,H*.075,0,0,6.3);c.fill();c.globalCompositeOperation="source-over";
      [[.22,.3],[.4,.12],[.62,.2],[.79,.38],[.34,.55],[.66,.6]].forEach((p,i)=>{const x=p[0]*W,y=p[1]*H,s=i%2?13:17;c.beginPath();c.moveTo(x,y-s*1.5);c.bezierCurveTo(x+s*.3,y-s*.7,x+s,y-s*.1,x+s*.8,y+s*.5);c.arc(x,y+s*.45,s*.82,.1,Math.PI-.1);c.bezierCurveTo(x-s,y-s*.1,x-s*.3,y-s*.7,x,y-s*1.5);c.fillStyle="#58b8f2";c.fill();c.lineWidth=3;c.strokeStyle="#1f5f94";c.stroke();c.fillStyle="#fff";c.beginPath();c.arc(x-s*.25,y+s*.15,s*.2,0,6.3);c.fill();});}
    const im=new Image();im.src=out.toDataURL();[raw,base,out].forEach(K.zero);return PIC[key]=im;
  }

  const css=`
.dnn{position:absolute;inset:0;display:flex;flex-direction:column;background:#a8946c}
.dnn-top{position:relative;flex:1;min-height:0;overflow:hidden}.dnn-top canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.dnn-x{position:absolute;left:12px;top:10px;z-index:2}
.dnn-q{flex:none;background:#3b2f25;border-top:4px solid ${INK};padding:10px 12px max(12px,env(safe-area-inset-bottom));color:#fff;text-align:center}.dnn-q:empty{display:none}
.dnn-c{display:flex;align-items:center;justify-content:center;gap:14px;margin-bottom:10px}.dnn-c b{background:#fffaf0;color:${INK};border:4px solid ${INK};border-radius:20px;padding:4px 26px 8px;font:900 clamp(38px,6vw,56px)/1.15 ui-rounded,system-ui,sans-serif;letter-spacing:.02em;word-spacing:.18em}
.dnn-c i{font-style:normal;display:flex;gap:6px}.dnn-c i u{width:18px;height:18px;border-radius:50%;background:#6d5b49;border:3px solid ${INK}}.dnn-c i u.on{background:#ffc53d}
.dnn-o{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;max-width:940px;margin:0 auto}
.dnn-o button{border:4px solid ${INK};border-radius:20px;background:#f3ead6;height:clamp(112px,17vh,150px);padding:6px;touch-action:manipulation;min-width:0}.dnn-o img{width:100%;height:100%;object-fit:contain;pointer-events:none}
.dnn-o button:active{transform:translateY(3px)}.dnn-o .cur{box-shadow:0 0 0 5px #fff}.dnn-o .no{animation:dnnn .4s;opacity:.55}@keyframes dnnn{25%{transform:translateX(-9px)}75%{transform:translateX(9px)}}
.dnn-o .hint{box-shadow:0 0 0 7px #ffc53d}.dnn-o .yes{background:#c9f0b4}
.dnn-m{font:900 clamp(22px,3.4vw,32px)/1.25 ui-rounded,system-ui,sans-serif;padding:6px 4px 10px}
.dnn-g{height:34px;max-width:520px;margin:0 auto 6px;border:4px solid ${INK};border-radius:20px;background:#6d5b49;overflow:hidden}.dnn-g i{display:block;height:100%;width:0;background:#ff8a3d}
@media(max-width:560px){.dnn-o{grid-template-columns:repeat(2,1fr)}}`;

  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}},voice=(id,m)=>{try{DinoSfx.voice(id,m);}catch(e){}};
  const asp=id=>{try{return DinoArt.aspect(id)||1.8;}catch(e){return 1.8;}};
  const TAG={warm:"\u{1F342} Warm me!",hatch:"\u{1F423} Tap me!",feed:"\u{1F33F} Hungry!",sleep:"\u{1F4A4} Tomorrow",full:"\u2714 Tomorrow",rest:"\u{1F95A} Tomorrow"};
  let st=null;
  function mount(b,args){
    if(!open()){Dino.go("map");return null;}
    b.innerHTML=`<div class="dnn"><div class="dnn-top"><canvas></canvas><button class="dnbtn dnn-x" aria-label="All the nests">\u25C0 \u{1F95A}</button></div><div class="dnn-q"></div></div>`;
    const cv=b.querySelector("canvas"),host=b.querySelector(".dnn-q"),x=b.querySelector(".dnn-x"),fx=K.parts(90),timers=[];let dead=false,busy=false;
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms));
    const S=st={id:null,q:null,miss:0,warm:0,held:false,taps:0,cov:[],fly:null,wob:0,sel:0,grow:1,pose:null,out:0,day:day(),todo,make,pic};
    const paint=(id,baby)=>{const q=DinoS().dinos[id].paint||{};return{c:((q.c|0)+(baby?3:0))%10,p:(q.p|0)%4};},rec=()=>sv()[S.id];
    // ---------- where things are ----------
    const L=K.loop(cv,frame,{});
    function box(id){const v=ids(),i=v.indexOf(id),W=L.W,H=L.H;if(S.id)return{x:W*.5,y:H*.86,w:Math.min(W*.34,H*.62,360)};
      return W>H?{x:W*(.14+.24*i),y:H*.8,w:Math.min(W*.17,H*.34)}:{x:W*(i%2?.73:.27),y:H*(i<2?.47:.86),w:Math.min(W*.3,H*.24)};}
    const sizeOf=n=>[0,0,.3,.42,.56,.8][n]||.3;
    function egg(c,id,x,y,h,rot){const e=EGG[id],w=h*e[2]/2;c.save();c.translate(x,y);c.rotate(rot||0);c.beginPath();c.moveTo(0,-h);c.bezierCurveTo(w*.95,-h,w*1.15,-h*.42,w,-h*.28);c.bezierCurveTo(w*.85,h*.06,-w*.85,h*.06,-w,-h*.28);c.bezierCurveTo(-w*1.15,-h*.42,-w*.95,-h,0,-h);c.closePath();
      c.fillStyle=e[0];c.fill();c.lineWidth=Math.max(5,h*.06);c.strokeStyle=INK;c.stroke();c.save();c.clip();c.fillStyle=e[1];[[-.5,-.7,.1],[.4,-.78,.07],[.1,-.5,.09],[-.6,-.3,.08],[.6,-.36,.1],[-.1,-.15,.07]].forEach(p=>{c.beginPath();c.arc(p[0]*w,p[1]*h,p[2]*h*.7,0,6.3);c.fill();});c.fillStyle="rgba(255,255,255,.45)";c.beginPath();c.ellipse(-w*.42,-h*.68,w*.2,h*.13,.4,0,6.3);c.fill();c.restore();
      c.lineWidth=Math.max(2.5,h*.03);if(S.id===id&&S.taps){c.beginPath();c.moveTo(-w*.7,-h*.55);[-.4,-.1,.2,.5,.8].slice(0,1+S.taps*2).forEach((k,i)=>c.lineTo(w*k,-h*(i%2?.6:.42)));c.stroke();}c.restore();}
    // the nest: the back of its rim, what lies in it, the front of its rim
    function nest(c,B,inside){const w=B.w/2,h=w*.34;c.lineWidth=Math.max(3,w*.03);c.strokeStyle=INK;c.fillStyle="#8a6240";c.beginPath();c.ellipse(B.x,B.y-h*.9,w,h,0,0,6.3);c.fill();c.stroke();c.fillStyle="#4e3524";c.beginPath();c.ellipse(B.x,B.y-h*.95,w*.8,h*.66,0,0,6.3);c.fill();
      inside();c.fillStyle="#a87c4e";c.beginPath();c.moveTo(B.x-w,B.y-h*.9);c.bezierCurveTo(B.x-w*.95,B.y+h*.75,B.x+w*.95,B.y+h*.75,B.x+w,B.y-h*.9);c.bezierCurveTo(B.x+w*.6,B.y-h*.1,B.x-w*.6,B.y-h*.1,B.x-w,B.y-h*.9);c.closePath();c.fill();c.stroke();
      c.lineWidth=Math.max(2,w*.022);for(let i=0;i<22;i++){const k=(i+.5)/22*2-1,y=B.y-h*.42+h*.72*(1-k*k)*((i*7%5)/5);c.strokeStyle=["#d9b27a","#6e4c32","#c79a62"][i%3];c.beginPath();c.moveTo(B.x+w*k*.94-w*.09,y+(i%2?3:-3));c.lineTo(B.x+w*k*.94+w*.09,y);c.stroke();}}
    function one(c,id,t){
      const B=box(id),r=sv()[id],me=S.id===id,T=todo(id),close=!!S.id,big=close?1:.8,ph=Math.min(B.w*1.02,L.H*(close?.5:.3),(close?L.W*.62:B.w*1.5)/asp(id))*big,px=B.x-B.w*(close?.62:.3),py=B.y-B.w*.2;
      const zz=T==="sleep"||T==="full"&&!me,sit=id==="trood"&&r.st<2&&(T==="sleep"||S.held&&me);
      if(!sit)DinoArt.draw(c,id,{x:px,y:py,h:ph,t:t+id.length,pose:me&&S.pose?S.pose:zz?"sleep":"idle",dir:1,paint:paint(id)});
      nest(c,B,()=>{
        if(T==="rest"&&!(me&&S.out))return;
        if(r.st<2&&!(me&&S.out)){const wob=T==="hatch"||me&&S.wob>0?Math.sin(t*(me?22:9))*.06*(me?1+S.taps*.5:Math.max(0,Math.sin(t*1.3))):0;egg(c,id,B.x,B.y-B.w*.08,B.w*(sit?.34:.46),wob);}
        if(sit)DinoArt.draw(c,id,{x:B.x-B.w*.04,y:B.y-B.w*.2,h:Math.min(ph,B.w*.62),t,pose:"sleep",dir:1,paint:paint(id)});});
      if(r.st>=2||me&&S.out){const g=me&&S.out?5:r.st,h=Math.min(B.w*1.15,L.H*.6)*sizeOf(g)*(me?S.grow:1),o=me?S.out:0;DinoArt.draw(c,id,{x:B.x+B.w*.06+o*L.W*.7,y:B.y-B.w*.05-Math.abs(Math.sin(o*18))*20,h:Math.min(h,B.w*.95/asp(id)*(g>4?1.5:1)),t:t+3,pose:o?"run":me&&S.eat>0?"eat":T==="full"?"sleep":me&&S.joy>0?"happy":"idle",dir:o?1:-1,paint:paint(id,1)});}
      // what he has put on the egg
      if(r.st===0){const n=T==="warm"?r.c:0;for(let i=0;i<n;i++){const im=pic(me&&S.cov[i]||["tan stem","green fern","tan leaf"][i]),q=B.w*.36;if(im.complete&&im.width)c.drawImage(im,B.x+(i-1)*B.w*.24-q/2,B.y-B.w*.08-q*.72-(i===1?B.w*.05:0),q,q*.8);}}
      if(r.st===1&&T==="sleep")for(let i=0;i<3;i++){const im=pic(me&&S.cov[i]||["tan stem","green fern","tan leaf"][i]),q=B.w*.36;if(id!=="trood"&&im.complete&&im.width)c.drawImage(im,B.x+(i-1)*B.w*.24-q/2,B.y-B.w*.08-q*.72,q,q*.8);}
      if(!close){const w=Math.min(B.w*1.05,190),y=B.y+B.w*.2,on=BUSY[T],bob=on?Math.sin(t*4+B.x)*3:0;c.fillStyle=INK;rr(c,B.x-w/2-3,y-3+bob,w+6,44,16);c.fill();c.fillStyle=on?"#ffc53d":"#d8ccb4";rr(c,B.x-w/2,y+bob,w,36,14);c.fill();c.fillStyle=INK;c.font=`900 ${Math.min(21,w*.125)}px ui-rounded,system-ui,sans-serif`;c.textAlign="center";c.textBaseline="middle";c.fillText(TAG[T],B.x,y+19+bob);
        if(S.key&&ids()[S.sel]===id){c.strokeStyle="#fff";c.lineWidth=5;rr(c,B.x-w/2-8,y-8+bob,w+16,54,20);c.stroke();}
        if(r.n){c.font="900 20px ui-rounded,system-ui,sans-serif";c.fillStyle="#fff";c.strokeStyle=INK;c.lineWidth=5;const s="\u2B50 "+r.n;c.strokeText(s,B.x+B.w*.42,B.y-B.w*.62);c.fillText(s,B.x+B.w*.42,B.y-B.w*.62);}}
    }
    function frame(c,dt,t,W,H){
      try{DinoScene.world(c,"eggmt",W,H,{t,cam:0,ground:H*(S.id?.7:W>H?.62:.4)});}catch(e){c.fillStyle="#a8b06a";c.fillRect(0,0,W,H);}
      ["eat","joy","wob"].forEach(k=>{if(S[k]>0)S[k]-=dt;});if(S.grow<1)S.grow=Math.min(1,S.grow+dt*.8);if(S.out)S.out+=dt*.42;
      if((S.dt=(S.dt||0)+dt)>1){S.dt=0;const d=day();if(d!==S.day){S.day=d;if(S.id&&!busy)step();}}
      if(S.id)one(c,S.id,t);else ids().forEach(id=>one(c,id,t));
      const B=S.id&&box(S.id);
      if(S.phase==="hold"&&S.held){S.warm=Math.min(1,S.warm+dt/2.6);if((S.hz=(S.hz||0)+dt)>.16){S.hz=0;fx.add({x:B.x+K.rnd(-.4,.4)*B.w,y:B.y-B.w*.3,vy:-60,life:1,size:K.rnd(8,14),shape:"heart",color:K.pick(["#ff8a3d","#ffc53d","#ff6b6b"])});}
        const g=host.querySelector(".dnn-g i");if(g)g.style.width=S.warm*100+"%";if(S.warm>=1)warmed();}
      if(S.phase==="hold"&&!S.held){c.save();c.globalAlpha=.75+.25*Math.sin(t*5);c.font=`${Math.round(B.w*.26)}px system-ui,sans-serif`;c.textAlign="center";c.fillText("\u{1F447}",B.x,B.y-B.w*.62+Math.sin(t*5)*8);c.restore();}
      if(S.fly){const f=S.fly;f.t+=dt/.55;const k=K.ease.inout(Math.min(1,f.t)),X=K.lerp(f.x,f.tx,k),Y=K.lerp(f.y,f.ty,k)-Math.sin(k*3.14)*H*.22,q=K.lerp(130,B.w*.36,k);if(f.im.complete&&f.im.width)c.drawImage(f.im,X-q/2,Y-q*.4,q,q*.8);if(f.t>=1){S.fly=null;f.then();}}
      fx.draw(c,dt);
    }
    const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();};
    // ---------- what happens ----------
    function all(){S.id=null;S.q=null;S.phase="all";S.taps=0;S.pose=null;S.out=0;S.held=false;host.innerHTML="";delete host.dataset.ans;x.style.display="none";L.size();}
    function enter(id){Sound.sfx.pop();S.id=id;S.cov=[];S.taps=0;S.warm=0;S.grow=1;S.out=0;S.pose=null;x.style.display="";step(true);voice(id,"happy");}
    const tell=(t,quiet)=>{host.innerHTML=`<div class="dnn-m">${t}</div>`;delete host.dataset.ans;if(!quiet)K.say(t);L.size();};
    // the next thing at this nest
    function step(first){
      if(!S.id)return;const r=rec(),T=todo(S.id);S.q=null;busy=false;S.phase=T;
      if(T==="warm"&&r.c>=NEED){S.phase="hold";S.warm=0;host.innerHTML=`<div class="dnn-m">\u270B ${LINES.hold}</div><div class="dnn-g"><i></i></div>`;delete host.dataset.ans;K.say(LINES.hold);L.size();return;}
      if(T==="warm"||T==="feed")return ask(first);
      if(T==="hatch"){S.taps=0;return tell(LINES.hatch);}tell(LINES[T]);
    }
    function ask(first){
      const r=rec(),kind=todo(S.id);S.q=make(S.id,kind);S.miss=0;S.t0=performance.now();S.sel=-1;host.dataset.ans=S.q.ans;
      host.innerHTML=`<div class="dnn-c"><b>${S.q.ans}</b><i>${[0,1,2].map(i=>`<u class="${i<r.c?"on":""}"></u>`).join("")}</i></div><div class="dnn-o">${S.q.all.map(k=>`<button data-w="${k}" aria-label="picture"><img alt="" draggable="false" src="${pic(k).src}"></button>`).join("")}</div>`;
      host.querySelectorAll("[data-w]").forEach(e=>e.onclick=()=>tap(e));L.size();if(first)K.say(LINES[kind==="warm"?"warm":"food"]);
    }
    const saw=k=>{const v=k.split(" ");Promise.resolve(K.sayWord(v[0])).then(()=>{if(!dead)K.sayWord(v[1]);});};
    function tap(e){
      if(busy||!S.q)return;const k=e.dataset.w,q=S.q,id=S.id;
      if(k!==q.ans){S.miss++;e.classList.remove("no");void e.offsetWidth;e.classList.add("no");Sound.sfx.nope();const w=k.split(" ");if(w[1]!==q.n)K.rec(q.n,false,S.miss,{confused:w[1]});
        // what he tapped is said when it has a name of its own; then the clue is there to read again
        if(ADJ[w[0]])saw(k);else K.say(LINES.again);if(S.miss>=2)host.querySelector(`[data-w="${q.ans}"]`).classList.add("hint");return;}
      busy=true;S.q=null;e.classList.add("yes");Sound.sfx.win();saw(k);K.rec(q.n,true,S.miss,{ms:performance.now()-S.t0});K.readOne(!S.miss,1);
      const B=box(id),o=cv.getBoundingClientRect(),p=e.getBoundingClientRect(),r=rec(),warm=r.st===0,i=r.c;
      S.fly={im:pic(k),x:p.left+p.width/2-o.left,y:p.top+p.height/2-o.top,tx:warm?B.x+(i-1)*B.w*.24:B.x-B.w*.2,ty:B.y-B.w*.3,t:0,then(){
        r.c=Math.min(NEED,r.c+1);S.cov[i]=k;save();fx.burst(B.x,B.y-B.w*.3,12,{size:7,speed:130,colors:warm?["#8fc25a","#d9b27a","#ffe08a"]:["#ffe08a","#fff","#ff8fa3"]});
        if(warm){sfx("step");S.wob=.5;later(900,step);}else{S.eat=1.5;voice(id,"eat");later(1700,r.c>=NEED?fed:step);}}};
    }
    // held long enough: the egg is warm until another day
    function warmed(){const r=rec(),id=S.id;S.phase="done";S.held=false;busy=true;r.st=1;r.c=0;r.day=day();save();sfx("sparkle");S.wob=1.4;const B=box(id);fx.burst(B.x,B.y-B.w*.4,24,{size:10,speed:200,shape:"heart",colors:["#ff8a3d","#ffc53d","#ff6b6b"]});
      host.innerHTML=`<div class="dnn-m">\u{1F4A4} ${LINES.cozy}</div>`;Promise.resolve(K.say(KNOW[id].egg)).then(()=>{if(!dead)K.say(LINES.cozy);});L.size();later(1500,()=>{busy=false;if(S.id===id)S.phase=todo(id);});}
    function knock(){
      if(busy)return;S.taps++;S.wob=.6;sfx("egg");const B=box(S.id),r=rec(),id=S.id;fx.burst(B.x,B.y-B.w*.35,8,{size:6,speed:110,colors:["#fff4d8",EGG[id][0]]});
      if(S.taps<TAPS)return;busy=true;later(450,()=>{r.st=2;r.c=0;save();S.taps=0;S.grow=.1;S.joy=3;fx.burst(B.x,B.y-B.w*.3,30,{size:10,speed:240,colors:["#fff4d8","#ffe08a","#ff8fa3",EGG[id][0]]});sfx("levelup");voice(id,"happy");try{confetti();}catch(e){}tell(LINES.born);later(3000,()=>{if(S.id===id)step(true);});});
    }
    // three clues eaten: it grows, and after the third day it is grown
    function fed(){
      const r=rec(),id=S.id,first=r.st===2,from=sizeOf(r.st);r.st++;r.c=0;r.day=day();const done=r.st>=GROWN,B=box(id);S.grow=from/sizeOf(r.st);S.joy=3;sfx("levelup");fx.burst(B.x,B.y-B.w*.4,24,{size:10,speed:220,shape:"star",colors:["#ffd23f","#fff3b0","#ff8fa3"]});voice(id,"happy");
      if(done){r.st=0;r.n++;S.out=.001;S.phase="done";save();K.pay(5);tell(LINES.grown);try{confetti();}catch(e){}later(3200,()=>{busy=false;S.out=0;if(S.id===id)all();});return;}
      save();host.innerHTML=`<div class="dnn-m">\u2B50 ${LINES.grew}</div>`;delete host.dataset.ans;L.size();
      if(first)Promise.resolve(K.say(KNOW[id].baby)).then(()=>{if(!dead)K.say(LINES.grew);});else K.say(LINES.grew);later(1500,()=>{busy=false;if(S.id===id)S.phase=todo(id);});
    }
    const pat=()=>{const B=box(S.id);S.joy=1.4;S.pose="happy";later(1300,()=>{S.pose=null;});for(let i=0;i<5;i++)fx.add({x:B.x+K.rnd(-.4,.4)*B.w,y:B.y-B.w*.4,vy:-70,life:1,size:12,shape:"heart",color:"#ff6b8a"});voice(S.id,"happy");};
    K.ptr(cv,{down(X,Y){if(!S.id){const v=ids().map(id=>{const B=box(id);return[Math.hypot((X-B.x)/1.1,(Y-B.y+B.w*.2)*.9)/B.w,id];}).sort((a,b)=>a[0]-b[0])[0];if(v[0]<1)enter(v[1]);return;}
      if(S.phase==="hold"){S.held=true;return;}if(S.phase==="hatch")return knock();if(!busy)pat();},up(){S.held=false;}});
    x.onclick=()=>{if(S.phase==="done"&&busy)return;Sound.sfx.soft();if(!busy)all();};
    const kd=e=>{if(Modes.top()!=="dino")return;const k=e.key,go=/^(ArrowRight|ArrowDown|d|s)$/i.test(k)?1:/^(ArrowLeft|ArrowUp|a|w)$/i.test(k)?-1:0,hit=k===" "||k==="Enter";if(!go&&!hit)return;e.preventDefault();
      if(!S.id){S.key=1;if(go)S.sel=(S.sel+go+4)%4;else if(!e.repeat)enter(ids()[Math.max(0,S.sel)]);return;}
      if(S.phase==="hold"){if(hit)S.held=true;return;}if(e.repeat&&hit)return;if(S.phase==="hatch"){if(hit)knock();return;}
      const o=[...host.querySelectorAll("[data-w]")];if(!o.length)return;if(go){S.sel=S.sel<0?(go>0?0:3):(S.sel+go+4)%4;o.forEach((e,i)=>e.classList.toggle("cur",i===S.sel));}else if(S.sel>=0)tap(o[S.sel]);};
    const ku=e=>{if(e.key===" "||e.key==="Enter")S.held=false;};addEventListener("keydown",kd);addEventListener("keyup",ku);
    all();S.sel=0;S._box=box;S._enter=enter;S._all=all;const T=DinoS().tut;
    if(args&&args.id&&ids().indexOf(args.id)>=0)enter(args.id);else if(!T.nest){T.nest=1;save();K.say(LINES.hello);}
    try{DinoSfx.music("map");}catch(e){}
    return()=>{dead=true;timers.forEach(clearTimeout);removeEventListener("keydown",kd);removeEventListener("keyup",ku);L.stop();st=null;try{DinoSfx.stop();}catch(e){}};
  }
  Dino.screens.nest={title:"The nests",mount};
  const voiceLines=()=>Object.keys(LINES).map(k=>LINES[k]).concat(...Object.keys(KNOW).map(k=>[KNOW[k].egg,KNOW[k].baby]),Object.keys(ADJ),Object.keys(NOUN),["small","dry","Your dinosaur eggs need you!"]);
  return{css,voiceLines,open,ready,todo,sv,ADJ,NOUN,_make:make,_S:()=>st};
})();
