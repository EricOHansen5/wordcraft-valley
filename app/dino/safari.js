/* ================================================================
   DINO SAFARI: Photo Safari, a reading game on every island (screen "safari", args {site, won}; {site, play} takes the pictures)
   It opens on an island when its four animals are alive. Six animals of the island stand about in its old world, each in a
   colour, big or small, asleep, jumping, roaring or still, by some rocks, a log or a tree. A card says which one to snap
   ("Snap the huge red one that is not by the rocks."). Only one fits, and no part of the card can be left out: for each part
   there is one animal that fits all the others but not that one. Bronze has one thing to match, silver two, gold three, and
   one of those is often a "not". Five pictures fill a page of the album; the next page waits for another day.
   A wrong tap costs nothing: the camera clicks, and he reads the card again.
   The save is DinoS().safari: {<site>: {m: pages full 0-3, day, pics: a list for each page of "animal|colour|size|act|place"}}.
   ================================================================ */
const DinoSafari=(()=>{
  const K=DinoKit,INK="#2e2620",NAMES=["Bronze","Silver","Gold"],NEED=5,N=6,SEA=["kansas","ohio","burgess","lyme","whale"];
  const LINES={hello:"Photo Safari! Take pictures of the animals and fill your album.",read:"Read the card. Then tap that animal to take its picture!",again:"Nice try! Read the card again, and look at them all.",
    won0:"Five great pictures! Your bronze page is full.",won1:"Five more pictures! Your silver page is full.",won2:"Your gold page is full! You are a real safari star!",
    wait:"The animals are resting now. Come back tomorrow for the next page!",locked:"Bring all four animals of this island to life first. Then you can take their pictures!",
    open:"Something new! You can go on a Photo Safari on the islands now. Tap an island, then tap Safari!",all:"Your album for this island is full! Tap a page to look at your pictures."};
  const siteOf=id=>WCV.dinos.sites.find(s=>s.id===id)||WCV.dinos.sites[0],sea=id=>SEA.indexOf(id)>=0;

  // ---------- what can be true of an animal, and the words for it ----------
  const VAL={size:["big","small"],col:["red","green","blue","purple"],act:["sleep","jump","roar","still"],place:["rock","log","tree"]};
  const PAINT={red:3,green:0,blue:4,purple:5},THING={rock:"rocks",log:"log",tree:"tree",weed:"weeds",clam:"clam"},NEAR=["by","near","beside"];
  const WORDS={big:["huge","giant","large"],small:["tiny","little","small"],red:["red"],green:["green"],blue:["blue"],purple:["purple"],sleep:["sleeping","snoozing"],jump:["jumping","leaping"],roar:["roaring","shouting"]};
  const LEAD=["Snap the","Find the","Take a picture of the"],vals=(a,site)=>a==="place"&&sea(site)?["rock","weed","clam"]:VAL[a];
  const okPic=(p,site)=>{const q=typeof p==="string"?p.split("|"):[];return q.length===5&&siteOf(site).dinos.indexOf(q[0])>=0&&["col","size","act","place"].every((a,i)=>vals(a,site).indexOf(q[i+1])>=0);};
  const M=K.medals("safari",(x,site)=>{const p=Array.isArray(x.pics)?x.pics:[];x.pics=[0,1,2].map(i=>i<=x.m&&Array.isArray(p[i])?p[i].filter(q=>okPic(q,site)).slice(0,NEED):[]);});
  const sv=M.sv,todo=M.todo;

  // ---------- a card and its six animals ----------
  const fits=(c,an)=>c.every(q=>(an[q.a]===q.v)!==!!q.neg);
  let last="";
  /* form: for tests, the clues themselves: [{a,v,neg}] */
  function make(site,lv,form){
    const any=(a,no)=>K.pick(vals(a,site).filter(v=>v!==no));let c=form;
    for(let n=0;!c||(!form&&n<20&&c.map(q=>q.a+q.v).join()===last);n++){
      c=Read.shuffle(["size","col","act","place"]).slice(0,lv+1).map(a=>({a,v:any(a,"still"),neg:false}));if(lv===2&&Math.random()<.65)K.pick(c).neg=true;}
    last=c.map(q=>q.a+q.v).join();
    const yes=(q,an)=>{an[q.a]=q.neg?any(q.a,q.v):q.v;},no=(q,an)=>{an[q.a]=q.neg?q.v:any(q.a,q.v);};
    // the one, then for each part of the card one that fits all of it but that part, then any that do not fit
    const one=miss=>{const an={id:K.pick(siteOf(site).dinos)};Object.keys(VAL).forEach(a=>{an[a]=any(a);});if(miss>=-1)c.forEach((q,i)=>(i===miss?no:yes)(q,an));return an;};
    const A=[one(-1)].concat(c.map((q,i)=>one(i)));while(A.length<N){const an=one(-2);if(!fits(c,an))A.push(an);}
    const ans=A[0],mix=Read.shuffle(A),p=write(c);return{lv,c,A:mix,ans:mix.indexOf(ans),segs:p,text:p.map(s=>s.t).join(" ")};
  }
  // the card in pieces: {t: its words, k: the thing they tell}
  function write(c){
    const at=a=>c.find(q=>q.a===a&&!q.neg),say=q=>q.a==="place"?K.pick(NEAR)+" the "+THING[q.v]:K.pick(WORDS[q.v]),out=[{t:K.pick(LEAD)}],neg=c.find(q=>q.neg);
    ["size","col"].forEach(a=>{const q=at(a);if(q)out.push({k:a,t:say(q)});});out.push({t:K.pick(["one","animal"])});
    const act=at("act"),place=at("place");if(act)out.push({t:"that is"},{k:"act",t:say(act)});if(place)out.push({k:"place",t:say(place)});
    if(neg)out.push({t:act?"but":"that is"},{k:neg.a,t:"not "+say(neg)});
    out[out.length-1].t+=".";return out;
  }
  const bare=w=>w.toLowerCase().replace(/[^a-z]/g,""),html=q=>q.segs.map(s=>`<s${s.k?` data-k="${s.k}"`:""}>${s.t.split(" ").map(w=>`<b data-s="${bare(w)}">${w}</b>`).join(" ")}</s>`).join(" ");
  const allWordsSaid=()=>{const l=LEAD.concat(NEAR,"one animal that is but not".split(" "));Object.keys(WORDS).forEach(k=>l.push(...WORDS[k]));Object.keys(THING).forEach(k=>l.push(THING[k]));return l.join(" ").split(" ").map(bare).filter((w,i,a)=>a.indexOf(w)===i);};

  // ---------- drawing one animal with its thing beside it, in a box that stands on x,y ----------
  const PROP={rock:["rock",.34],log:["log",.3],tree:["conifer",1.05],weed:["weed",.72],clam:["clam",.4]};
  const TREE={joggins:"scaletree",gobi:"palm",sahara:"palm",tar:"broad",cerre:"palm",china:"ginkgo",polar:"arau",pond:"treefern"};
  function thing(c,site,place,x,y,h,t){const p=PROP[place],n=place==="tree"&&TREE[site]||p[0];try{DinoScene.prop(c,n,{x,y,h:h*p[1],t});if(place==="rock")DinoScene.prop(c,"rock",{x:x+h*.24,y:y+h*.04,h:h*.22,flip:true});}catch(e){}}
  // how big it is in a box of w by h: all the big ones fill it, all the small ones are less than half of that
  const sizeOf=(id,size,w,h)=>{let a=2;try{a=DinoArt.aspect(id)||2;}catch(e){}const H=Math.min(h,w/a)*(size==="big"?1:.42);return{h:H,w:H*a};};
  function animal(c,an,x,y,w,h,dir,t,o){
    const z=sizeOf(an.id,an.size,w,h),swim=o.sea&&K.dino(an.id).swim,hop=an.act==="jump"?Math.abs(Math.sin(t*4.2))*Math.max(z.h*.42,h*.16):0,up=(swim?h*.06+Math.sin(t*1.4)*4:0)+hop;
    c.fillStyle="rgba(20,24,20,.25)";c.beginPath();c.ellipse(x,y,z.w*.38*(1-hop/h*.5),Math.max(4,z.h*.06),0,0,6.3);c.fill();
    const d={x:x+(o.shake||0),y:y-up,h:z.h,t,dir,pose:an.act==="sleep"?"sleep":an.act==="jump"?"jump":an.act==="roar"?"roar":"idle",paint:{c:PAINT[an.col],p:0}};
    try{DinoArt.draw(c,an.id,d);}catch(e){}
    let e=null;if(an.act==="sleep"||an.act==="roar"){try{e=DinoArt.eye(an.id,d);}catch(q){}if(!e)e={x:x+dir*z.w*.38,y:y-up-z.h*.7};}
    const u=Math.max(13,h*.12);c.lineJoin=c.lineCap="round";
    if(an.act==="sleep")for(let i=0;i<3;i++){const k=(t*.4+i/3)%1;c.save();c.globalAlpha=Math.min(1,(1-k)*2.2);c.font=`900 ${Math.round(u*(.8+k*.9))}px ui-rounded,system-ui,sans-serif`;c.textAlign="center";c.lineWidth=5;c.strokeStyle=INK;c.fillStyle="#fff";const X=e.x+dir*(u*.3+k*u*1.3),Y=e.y-u*.5-k*u*2.4;c.strokeText("Z",X,Y);c.fillText("Z",X,Y);c.restore();}
    if(an.act==="roar"){const a=dir>0?-.15:Math.PI+.15;for(let i=0;i<3;i++){const k=(t*1.3+i/3)%1,r=u*(1+k*1.6);c.save();c.globalAlpha=1-k;[[INK,8],["#fff",4]].forEach(s=>{c.strokeStyle=s[0];c.lineWidth=s[1];c.beginPath();c.arc(e.x+dir*z.w*.1,e.y+z.h*.08,r,a-.55,a+.55);c.stroke();});c.restore();}}
    return{x,y:y-up-z.h*.5,w:z.w,h:z.h};
  }
  // a picture for the album: bg is the island's old world, painted once for all of them
  function photo(cv,pic,bg,site){const q=pic.split("|"),an={id:q[0],col:q[1],size:q[2],act:q[3],place:q[4]},c=cv.getContext("2d"),W=cv.width,H=cv.height;c.clearRect(0,0,W,H);c.fillStyle="#bfe3ea";c.fillRect(0,0,W,H);if(bg)c.drawImage(bg,0,0,W,H);
    thing(c,site,an.place,W*.17,H*.86,H*.62,1);animal(c,an,W*.56,H*.92,W*.62,H*.68,1,an.act==="jump"?.3:.9,{sea:sea(site)});}

  const css=`
.dsf{position:absolute;inset:0;display:flex;flex-direction:column;background:#1c3b3a}
.dsf-top{position:relative;flex:1;min-height:0;overflow:hidden}.dsf-top>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.dsf-s{position:absolute;left:50%;top:8px;transform:translateX(-50%);display:flex;gap:7px;pointer-events:none}.dsf-s i{display:block;width:64px;height:48px;border:3px solid ${INK};border-radius:9px;background:rgba(255,250,240,.6);overflow:hidden}.dsf-s i.on{background:#fff}.dsf-s canvas{display:block;width:100%;height:100%}
.dsf-q{flex:none;background:#24504d;border-top:4px solid ${INK};padding:12px 12px max(14px,env(safe-area-inset-bottom));text-align:center}
.dsf-n{display:inline-block;max-width:98%;box-sizing:border-box;background:#fff;border:4px solid ${INK};border-radius:20px;padding:6px 20px 10px;color:${INK};font:900 clamp(27px,4vw,41px)/1.3 ui-rounded,system-ui,sans-serif;min-height:1.3em}
.dsf-n s{text-decoration:none;border-radius:8px}.dsf-n s.lit{background:#ffd23f;box-shadow:0 0 0 4px #ffd23f}.dsf-n b{display:inline-block}
.dsf-p{position:absolute;left:50%;top:50%;z-index:3;width:min(340px,58vw);background:#fff;border:4px solid ${INK};border-radius:12px;padding:10px 10px 8px;text-align:center;color:${INK};font:900 clamp(20px,3vw,28px)/1.2 ui-rounded,system-ui,sans-serif;box-shadow:0 10px 0 rgba(0,0,0,.3);pointer-events:none;transform:translate(-50%,-50%) rotate(-4deg);animation:dsfin .35s cubic-bezier(.2,1.5,.5,1)}
.dsf-p canvas{display:block;width:100%;height:auto;margin-bottom:6px;border-radius:5px}@keyframes dsfin{from{transform:translate(-50%,-50%) scale(.3) rotate(12deg);opacity:0}}
.dn-safari{background:#3b2c22}
.dsa{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,2vh,18px);padding:12px;overflow:auto;background:radial-gradient(circle at 50% 40%,#6b5040,#33251c)}
.dsa h3{margin:0;color:#fff3d0;font:900 clamp(24px,4vw,38px)/1.1 ui-rounded,system-ui,sans-serif;text-align:center;text-shadow:0 3px 0 rgba(0,0,0,.5)}
.dsa-r{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;width:100%;max-width:980px}
.dsa-f{min-width:0;border:5px solid ${INK};border-radius:20px;padding:10px;background:#f4ead2;color:${INK};box-shadow:0 7px 0 rgba(0,0,0,.45);font:900 clamp(17px,2.5vw,24px)/1.15 ui-rounded,system-ui,sans-serif;touch-action:manipulation}
.dsa-f.b0{border-color:#c9783c}.dsa-f.b1{border-color:#9fadba}.dsa-f.b2{border-color:#f5b81e}.dsa-f.next{animation:dnglow 1.1s ease-in-out infinite alternate}
.dsa-g{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin-bottom:8px;pointer-events:none}.dsa-g i{display:block;position:relative;grid-column:span 3;padding-top:75%;background:#dccfae;border-radius:6px;overflow:hidden}.dsa-g i:first-child{grid-column:span 6}.dsa-g canvas{position:absolute;left:0;top:0;width:100%;height:100%}
.dsa-f small{display:block;font-size:.76em;font-weight:800;opacity:.8}.dsa-go{min-height:78px;font-size:30px;padding:8px 34px}.dsa-w{color:#fff3d0;font:900 clamp(20px,3vw,28px)/1.2 ui-rounded,system-ui,sans-serif;text-align:center}
.dsa-o{position:absolute;inset:0;z-index:5;background:rgba(20,12,8,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:12px}.dsa-o .dsf-p{position:static;transform:none;width:min(560px,88vw,80vh);animation:none;pointer-events:auto}.dsa-o div.mrow{display:flex;gap:14px}
@media(orientation:portrait){.dsa-r{grid-template-columns:1fr;max-width:520px;gap:10px}.dsa-g{grid-template-columns:repeat(5,1fr)}.dsa-g i,.dsa-g i:first-child{grid-column:span 1}}
@media(max-height:500px){.dsa-g{grid-template-columns:repeat(5,1fr)}.dsa-g i,.dsa-g i:first-child{grid-column:span 1}.dsa-go{min-height:58px;font-size:24px}.dsf-s i{width:44px;height:33px}}
@media(prefers-reduced-motion:reduce){.dsa-f.next,.dsf-p{animation:none}}`;
  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}},voice=(id,m)=>{try{DinoSfx.voice(id,m);}catch(e){}};
  // paints the island's old world for the pictures, a bit at a time, then calls f(canvas); returns a stop
  function backdrop(site,f){const bg=K.cv(480,360),c=bg.getContext("2d");let n=0,h=0;const go=()=>{let ok=true;try{ok=DinoScene.world(c,site,480,360,{t:1,cam:0,ground:262,time:.35});}catch(e){}if(ok!==false||++n>160)f(bg);else h=setTimeout(go,30);};h=setTimeout(go,0);return()=>clearTimeout(h);}

  // ---------- the album ----------
  let st=null;
  function album(b,args){
    const s=siteOf(args.site),x=sv(s.id),day=todo(s.id),won=args.won>=0&&args.won<x.m?args.won:-1;let bg=null,over=null,tell=0;
    b.innerHTML=`<div class="dsa"><h3>\u{1F4F7} ${esc(s.name)}</h3><div class="dsa-r">${[0,1,2].map(i=>{const on=i<x.m,nx=i===x.m;
      return`<button class="dsa-f b${i}${on?" on":""}${nx&&day==="dig"?" next":""}" data-f="${i}" aria-label="${NAMES[i]} page"><span class="dsa-g">${Array.from({length:NEED},(q,j)=>`<i>${x.pics[i][j]?`<canvas width="240" height="180" data-p="${i},${j}"></canvas>`:""}</i>`).join("")}</span>${NAMES[i]}<small>${on?"\u2B50":nx?day==="wait"?"\u{1F319} Tomorrow":x.pics[i].length+" / "+NEED:"\u{1F512}"}</small></button>`;}).join("")}</div>
      ${day==="dig"?`<button class="dnbtn go dsa-go" data-go>\u{1F4F7} Go!</button>`:`<div class="dsa-w">${day==="done"?"\u{1F3C6} The album is full!":"\u{1F319} Come back tomorrow!"}</div>`}</div>`;
    const root=b.querySelector(".dsa"),paint=()=>root.querySelectorAll("canvas[data-p]").forEach(cv=>{const p=cv.dataset.p.split(",");photo(cv,x.pics[p[0]][p[1]],bg,s.id);});paint();
    const stop=backdrop(s.id,v=>{bg=v;if(b.isConnected)paint();}),play=()=>{Sound.sfx.pop();Dino.go("safari",{site:s.id,play:1});};
    // one picture, big, with a fact about the animal; the button turns to the next one
    function show(i,j){const l=x.pics[i],id=l[j].split("|")[0],m=(WCV.dinos.facts[id]||{}).more||[];if(over)over.remove();over=document.createElement("div");over.className="dsa-o";
      over.innerHTML=`<div class="dsf-p"><canvas width="640" height="480"></canvas>${esc(K.dino(id).short)}</div><div class="mrow"><button class="dnbtn" data-x>\u2705 Done</button><button class="dnbtn go" data-n>Next \u27A1\uFE0F</button></div>`;root.appendChild(over);photo(over.querySelector("canvas"),l[j],bg,s.id);
      voice(id,"happy");if(m.length)K.say(m[tell++%m.length]);over.querySelector("[data-x]").onclick=()=>{Sound.sfx.soft();over.remove();over=null;};over.querySelector("[data-n]").onclick=()=>{Sound.sfx.pop();show(i,(j+1)%l.length);};}
    const g=b.querySelector("[data-go]");if(g)g.onclick=play;
    b.querySelectorAll("[data-f]").forEach(e=>e.onclick=()=>{const i=+e.dataset.f;if(i<x.m){Sound.sfx.pop();show(i,0);}else if(i===x.m&&day==="dig")play();else{Sound.sfx.soft();if(day==="wait")K.say(LINES.wait);}});
    if(won>=0){try{confetti();}catch(e){}sfx("fanfare");Promise.resolve(K.say(LINES["won"+won])).then(()=>{if(b.isConnected&&Dino.cur()==="safari"&&!over)K.say(x.m>=3?LINES.all:LINES.wait);});}
    else if(!DinoS().tut.safari){DinoS().tut.safari=1;save();K.say(LINES.hello);}else if(day==="wait")K.say(LINES.wait);
    try{DinoSfx.music("map");}catch(e){}
    return()=>{stop();try{DinoSfx.stop();}catch(e){}};
  }

  // ---------- out with the camera ----------
  function shoot(b,args){
    const site=siteOf(args.site).id,x=sv(site),lv=x.m,wet=sea(site),timers=[];let dead=false,busy=true,bg=null;
    b.innerHTML=`<div class="dsf"><div class="dsf-top"><canvas></canvas><div class="dsf-s">${"<i></i>".repeat(NEED)}</div></div><div class="dsf-q"><div class="dsf-n"></div></div></div>`;
    const cv=b.querySelector("canvas"),top=b.querySelector(".dsf-top"),host=b.querySelector(".dsf-q"),note=b.querySelector(".dsf-n"),slots=[...b.querySelectorAll(".dsf-s i")],fx=K.parts(80);
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms));
    const S=st={q:null,A:[],miss:0,sel:-1,snap:null,flash:0,hint:0,site,lv},L=K.loop(cv,frame);
    // six places, three by two, or two by three on a tall screen
    function cell(i){const W=L.W||cv.clientWidth||800,H=L.H||cv.clientHeight||600,cols=W>H?3:2,rows=N/cols,g=H*(cols===3?.3:.24),c=i%cols,r=Math.floor(i/cols),rh=(H-g)/rows,w=W/cols;return{x:w*(c+.5),y:g+rh*(r+.93),w,h:rh*.98,g};}
    function frame(c,dt,t,W,H){
      const g=cell(0).g+10;try{DinoScene.world(c,site,W,H,{t,cam:0,ground:g,time:.35});}catch(e){c.fillStyle="#8fc6b0";c.fillRect(0,0,W,H);}
      S.A.forEach((a,i)=>{const q=cell(i),d=a.dir,h=Math.min(q.h*.8,q.w*.62),z=sizeOf(a.id,a.size,q.w*.56,h),tx=q.x-q.w*.3,bx=tx+q.w*.15+z.w*.5;
        // its thing is always on its left, close by, and one patch of ground holds the two: "by the rocks" means its own rocks
        c.fillStyle=wet?"rgba(255,246,214,.3)":site==="polar"?"rgba(170,200,255,.16)":"rgba(255,250,215,.3)";c.beginPath();c.ellipse((tx-q.w*.13+bx+z.w*.5)/2,q.y-q.h*.03,(bx+z.w*.5-tx+q.w*.17)/2,q.h*.1,0,0,6.3);c.fill();if(a.sh>0)a.sh-=dt;
        if(S.hint&&S.q&&i===S.q.ans&&!S.snap){c.save();c.globalAlpha=.55+.3*Math.sin(t*6);c.fillStyle="#ffd23f";c.beginPath();c.ellipse(bx,q.y,q.w*.36,q.h*.1,0,0,6.3);c.fill();c.restore();}
        thing(c,site,a.place,tx,q.y-q.h*.05,h,t);a.r=animal(c,a,bx,q.y-q.h*.02,q.w*.56,h,d,t+a.ph,{sea:wet,shake:a.sh>0?Math.sin(t*46)*5:0});
        if(S.key&&S.sel===i&&!S.snap)frameIt(c,a.r,1.12,"#ffd23f");});
      if(S.snap){S.snap.t+=dt;const k=Math.min(1,S.snap.t/.28);frameIt(c,S.snap.a.r,1.9-.75*K.ease.out(k),"#fff");}
      if(S.flash>0){c.fillStyle=`rgba(255,255,255,${Math.min(1,S.flash*3)})`;c.fillRect(0,0,W,H);S.flash-=dt;}
      fx.draw(c,dt);
    }
    // the corners of a camera's window round an animal
    function frameIt(c,r,k,col){const w=Math.max(50,r.w*.5+12)*k,h=Math.max(44,r.h*.5+12)*k,e=Math.min(w,h)*.45;c.lineCap=c.lineJoin="round";[[INK,11],[col,6]].forEach(s=>{c.strokeStyle=s[0];c.lineWidth=s[1];c.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(p=>{const X=r.x+p[0]*w,Y=r.y+p[1]*h;c.moveTo(X,Y-p[1]*e);c.lineTo(X,Y);c.lineTo(X-p[0]*e,Y);});c.stroke();});}
    function strip(){x.pics[lv].forEach((p,i)=>{const e=slots[i];if(!e||e.dataset.p===p&&e.dataset.bg===String(!!bg))return;e.dataset.p=p;e.dataset.bg=String(!!bg);e.className="on";e.innerHTML='<canvas width="160" height="120"></canvas>';photo(e.firstChild,p,bg,site);});}
    function put(q){S.q=q;S.A=q.A.map(a=>Object.assign(a,{dir:Math.random()<.5?1:-1,ph:Math.random()*5,sh:0}));S.miss=0;S.hint=0;S.sel=-1;S.snap=null;S.t0=performance.now();note.innerHTML=html(q);host.dataset.ans=q.ans;busy=false;L.size();}
    const ask=()=>put(make(site,lv));
    function choose(i){
      if(busy||!S.q||!S.A[i])return;busy=true;const a=S.A[i],q=S.q;S.snap={a,t:0};sfx("pop");
      later(300,()=>{S.flash=.33;sfx("click");
        if(i!==q.ans){S.snap=null;S.miss++;busy=false;a.sh=.4;Sound.sfx.nope();const c=q.c.find(k=>(a[k.a]===k.v)===!!k.neg)||q.c[0],e=[...note.querySelectorAll(`s[data-k="${c.a}"]`)],w=e.length?bare(e[0].textContent.trim().split(" ").pop()):"";
          if(w)K.rec(w,false,S.miss);if(S.miss<2)return K.say(LINES.again);
          // the second time the part that rules this one out lights up and is said, and the right one stands on a golden spot
          note.querySelectorAll("s").forEach(v=>v.classList.toggle("lit",v.dataset.k===c.a));S.hint=1;if(w)K.sayWord(w);return;}
        won(a,q);});
    }
    function won(a,q){
      delete host.dataset.ans;q.segs.filter(s=>s.k).forEach(s=>K.rec(bare(s.t.split(" ").pop()),true,S.miss,{ms:performance.now()-S.t0}));K.readOne(!S.miss,1);
      const p=[a.id,a.col,a.size,a.act,a.place].join("|");x.pics[lv].push(p);const full=x.pics[lv].length>=NEED;if(full){M.finish(site,lv);K.pay(3);}else save();
      voice(a.id,"happy");fx.burst(a.r.x,a.r.y,18,{size:9,speed:190,shape:"star",colors:["#ffd23f","#fff3b0","#ffffff"]});
      const e=document.createElement("div");e.className="dsf-p";e.innerHTML=`<canvas width="480" height="360"></canvas>${esc(K.dino(a.id).short)}`;photo(e.firstChild,p,bg,site);later(260,()=>top.appendChild(e));
      later(2300,()=>{e.remove();strip();if(full)Dino.go("safari",{site,won:lv});else ask();});
    }
    note.onclick=e=>{const w=e.target.closest("[data-s]");if(w&&S.q&&S.miss)K.sayWord(w.dataset.s);};
    const under=(X,Y)=>S.A.map((a,i)=>[i,a.r&&Math.abs(X-a.r.x)<Math.max(56,a.r.w*.5+14)&&Math.abs(Y-a.r.y)<Math.max(56,a.r.h*.5+18)?Math.hypot(X-a.r.x,Y-a.r.y):1e9]).sort((p,q)=>p[1]-q[1])[0];
    K.ptr(cv,{down(X,Y){S.key=0;const u=under(X,Y);if(u&&u[1]<1e9)choose(u[0]);}});
    const kd=e=>{if(Modes.top()!=="dino")return;const k=e.key,go=/^(ArrowRight|ArrowDown|d|s)$/i.test(k)?1:/^(ArrowLeft|ArrowUp|a|w)$/i.test(k)?-1:0,hit=k===" "||k==="Enter";if(!go&&!hit)return;e.preventDefault();if(busy||e.repeat&&hit)return;S.key=1;
      if(go)S.sel=S.sel<0?(go>0?0:N-1):(S.sel+go+N)%N;else if(S.sel>=0)choose(S.sel);};
    addEventListener("keydown",kd);
    S._at=i=>{const a=S.A[i];return a&&a.r?{x:a.r.x,y:a.r.y}:null;};S._put=(l,f)=>put(make(site,l,f));S._busy=()=>busy;
    const stop=backdrop(site,v=>{bg=v;if(!dead)strip();});strip();ask();K.say(LINES.read);
    try{DinoSfx.music("map");}catch(e){}
    return()=>{dead=true;stop();timers.forEach(clearTimeout);removeEventListener("keydown",kd);L.stop();st=null;try{DinoSfx.stop();}catch(e){}};
  }
  function mount(b,args){const s=siteOf(args.site),d=todo(s.id);if(d==="locked"){K.say(LINES.locked);Dino.go("map");return null;}return args.play&&d==="dig"?shoot(b,args):album(b,args);}
  Dino.screens.safari={title:"Photo Safari",up:a=>a.play?["safari",{site:a.site}]:"map",mount};
  return{css,LINES,NEED,sv,todo,open:M.open,aim:()=>M.aim(x=>x.pics[x.m]&&x.pics[x.m].length),make,fits,write,VAL,vals,_S:()=>st,voiceLines:()=>Object.keys(LINES).map(k=>LINES[k]).concat(allWordsSaid())};
})();
