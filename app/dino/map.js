/* ================================================================
   DINO MAP: the first screen of Dino Island, and the styles of all of them
   A big picture map: the dig sites on their own land, a path between them, his finished dinosaurs standing on
   theirs. A site opens when two dinosaurs of the one before are built. A tap on a site opens its four digs; a tap on a
   dinosaur goes where it is up to: dig, lab, or (built) a run. The buddy's arrow shows the next thing to do.
   ================================================================ */
const DinoMap=(()=>{
  const K=DinoKit,S=()=>DinoS().dinos;
  const css=`
#ovDino{z-index:45;padding:0;background:#1d3b36;flex-direction:column;align-items:stretch;justify-content:flex-start;backdrop-filter:none;-webkit-backdrop-filter:none;user-select:none;-webkit-user-select:none}
#ovDinoAsk{z-index:50}.dnsheet{max-width:760px;text-align:center}.dnsheet .wp{font-size:22px;font-weight:800}.dnart svg,.dnart img{max-width:220px;max-height:150px;width:auto;height:auto}
.dnbar{display:flex;align-items:center;gap:10px;padding:8px 12px;padding-top:max(8px,env(safe-area-inset-top));color:#fff;flex:none;z-index:3}
.dnbar .dntitle{flex:1;text-align:center;font-size:22px;font-weight:900;text-shadow:0 2px 0 rgba(0,0,0,.35)}
.dnbar .hpill{color:#2e2620}.dnback{min-width:56px;min-height:52px;font-size:24px}
.dnbody{position:relative;flex:1;min-height:0;overflow:hidden}.dnbody canvas.dnfill{position:absolute;inset:0;width:100%;height:100%;display:block}
.dnbtn{border:3px solid #2e2620;border-radius:20px;background:#fffaf0;color:#2e2620;font-weight:900;font-size:22px;min-height:60px;min-width:60px;padding:8px 18px;box-shadow:0 5px 0 rgba(0,0,0,.35);touch-action:manipulation}
.dnbtn:active{transform:translateY(4px);box-shadow:0 1px 0 rgba(0,0,0,.35)}.dnbtn.go{background:#ffc53d}
.dnmapfoot{position:absolute;left:0;right:0;bottom:0;display:flex;gap:12px;justify-content:center;flex-wrap:wrap;padding:10px 12px max(14px,env(safe-area-inset-bottom));z-index:2}
@media(orientation:landscape){.dnmapfoot.six{gap:8px}.dnmapfoot.six .dnbtn{font-size:19px;padding:8px 12px}.dnmapfoot.seven{gap:6px}.dnmapfoot.seven .dnbtn{font-size:17px;padding:8px 9px}.dnmapfoot.eight{gap:5px}.dnmapfoot.eight .dnbtn{font-size:16px;padding:8px 7px}.dnmapfoot.nine{gap:4px}.dnmapfoot.nine .dnbtn{font-size:15px;padding:8px 5px}.dnmapfoot.ten{gap:3px;padding-left:4px;padding-right:4px}.dnmapfoot.ten .dnbtn{font-size:14px;padding:8px 4px}}
@media(orientation:portrait){.dnmapfoot.nine{gap:6px;padding-left:6px;padding-right:6px}.dnmapfoot.nine .dnbtn{font-size:17px;padding:8px 8px}}
.dnmus{position:absolute;z-index:2;left:12px;top:10px;min-height:52px;font-size:19px;padding:6px 12px;background:#ffe9a8}
.dnturn{position:absolute;z-index:2;top:21%;width:84px;height:84px;font-size:40px;padding:0;border-radius:50%}.dnturn.r{right:14px}.dnturn.l{left:14px}.dnturn.now{background:#ffc53d;animation:dnglow 1.1s ease-in-out infinite alternate}@media(orientation:portrait){.dnturn.r{top:3%}.dnturn.l{top:44%}}
.dncards{position:absolute;inset:0;z-index:3;background:rgba(16,30,28,.62);display:flex;align-items:center;justify-content:center;padding:12px}
.dncards .in{background:#fbf6ec;border:4px solid #2e2620;border-radius:28px;padding:14px 16px;max-width:760px;width:100%;max-height:100%;overflow:auto;text-align:center;animation:dnpop .28s cubic-bezier(.2,1.5,.5,1)}
@keyframes dnpop{from{transform:scale(.8);opacity:0}}
.dncards h2{margin:0;font-size:28px}.dncards .pl{margin:2px 0 10px;font-weight:800;opacity:.7;font-size:17px}
.dngrid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}@media(max-width:700px){.dngrid{grid-template-columns:repeat(2,1fr)}}
.dncard{position:relative;border:3px solid #2e2620;border-radius:20px;background:#e9f3e0;padding:8px 6px 10px;min-height:170px;font-weight:900;font-size:17px;color:#2e2620;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;box-shadow:0 5px 0 rgba(0,0,0,.25);overflow:hidden}
.dncard:active{transform:translateY(3px)}.dncard img{width:100%;height:96px;object-fit:contain}
.dncard.done{background:#cfeaff}.dncard.next{animation:dnglow 1.1s ease-in-out infinite alternate}@keyframes dnglow{to{box-shadow:0 5px 0 rgba(0,0,0,.25),0 0 0 7px #ffc53d}}
.dncard .st{background:#2e2620;color:#fff;border-radius:12px;padding:5px 12px;font-size:16px}.dncard.next .st{background:#e2572b}
.dndots{display:flex;gap:5px}.dndots i{width:12px;height:12px;border-radius:50%;border:2px solid #2e2620;background:#fff}.dndots i.on{background:#ffc53d}
.dncell{display:flex;flex-direction:column;gap:6px;min-width:0}.dncell .dncard{flex:1;width:100%}
.dnthree{display:flex;gap:5px}.dnthree button{flex:1;min-width:0;min-height:54px;padding:2px 0;border:3px solid #2e2620;border-radius:14px;background:#fffaf0;color:#cdc3b0;font-size:19px;line-height:1.1;font-weight:900;touch-action:manipulation}
.dnthree b{display:block;font-size:20px;-webkit-text-stroke:1px #2e2620}.dnthree .on{background:#fff0bd}.dnthree .on b{color:#ffb400}
.dnbtn.now{animation:dnglow 1.1s ease-in-out infinite alternate}
.dnstar{position:absolute;left:50%;top:calc(74px + env(safe-area-inset-top));transform:translateX(-50%);z-index:9;pointer-events:none;display:flex;align-items:center;gap:8px;padding:6px 18px;border-radius:26px;border:4px solid #2e2620;background:#fffaf0;color:#2e2620;animation:dnstin 2.9s both}
.dnstar.gold{background:#ffd95e}.dnstar span{position:relative;display:block;text-align:center}.dnstar b{display:block;font-size:46px;line-height:1;color:#ddd3c0;-webkit-text-stroke:2px #2e2620}.dnstar .on b{color:#ffb400}.dnstar i{font-style:normal;font-size:18px}.dnstar em{font-style:normal;font-weight:900;font-size:24px;white-space:nowrap}
.dnstar .new b{animation:dnstnew .7s .45s cubic-bezier(.2,1.6,.5,1) both}@keyframes dnstnew{from{transform:scale(3.4) rotate(-70deg);opacity:0}}
@keyframes dnstin{0%{opacity:0;margin-top:-50px}10%,86%{opacity:1;margin-top:0}100%{opacity:0;margin-top:-20px}}@media(prefers-reduced-motion:reduce){.dnstar .new b{animation:none}}`;
  let st=null;
  // inset came with Safari 14.1: an older iPad gets the four sides written out, in every screen's styles
  const long=s=>s.replace(/([;{\s])inset:([^;}]+)/g,(m,a,v)=>{const p=v.trim().split(/\s+/);return`${a}top:${p[0]};right:${p[1]||p[0]};bottom:${p[2]||p[0]};left:${p[3]||p[1]||p[0]}`;});
  function styles(){
    if(document.getElementById("dnCss"))return;const el=document.createElement("style");el.id="dnCss";
    el.textContent=long([css].concat([()=>DinoDig,()=>DinoLab,()=>DinoRun,()=>DinoPark,()=>DinoBook,()=>DinoTrack,()=>DinoNest,()=>DinoBeach,()=>DinoTrek,()=>DinoNight,()=>DinoSwim,()=>DinoHall,()=>DinoGames,()=>DinoClue,()=>DinoName,()=>DinoDiner,()=>DinoLine,()=>DinoDeep,()=>DinoSafari,()=>DinoRace,()=>DinoRadio,()=>DinoIsle].map(f=>{try{return f().css||"";}catch(e){return"";}})).join("\n"));
    document.head.appendChild(el);
  }
  const doing=d=>{const s=S()[d.id];return s.built?(s.runs>0&&!s.book?"book":"run"):s.bones.length>=d.bones.length?"lab":"dig";};
  // the next thing to do: a dinosaur he has begun, else the first not built in an open site
  function next(){const open=[];WCV.dinos.sites.forEach((x,i)=>{if(Dino.siteOpen(i))x.dinos.forEach(id=>{if(!S()[id].built)open.push(id);});});
    const fresh=WCV.dinos.sites.find((x,i)=>i&&Dino.siteOpen(i)&&!x.dinos.some(id=>S()[id].built));  // a site that has just opened comes first
    return open.find(id=>S()[id].bones.length)||(fresh?fresh.dinos[0]:open[0])||null;}
  // when there is nothing left to dig: the first animal that still has a star to win
  function want(){for(let i=0;i<WCV.dinos.sites.length;i++)if(Dino.siteOpen(i)){const id=WCV.dinos.sites[i].dinos.find(id=>S()[id].built&&Dino.starsOf(id).indexOf(false)>=0);if(id)return id;}return null;}
  // and when every star is won too: an island with a Deep Dig, a Photo Safari or a Big Race ready
  const aim=()=>next()||want()||DinoDeep.aim()||DinoSafari.aim()||DinoRace.aim();
  // where the sites sit, as shares of the picture (landscape, portrait)
  // five sites to a page, an arrow between the pages; how many stand on a page picks its picture
  const PER=5,AT={1:{land:[[.5,.5]],port:[[.5,.46]]},2:{land:[[.3,.6],[.7,.38]],port:[[.34,.64],[.66,.32]]},3:{land:[[.2,.62],[.5,.35],[.8,.62]],port:[[.3,.73],[.7,.48],[.3,.23]]},
    4:{land:[[.18,.64],[.4,.31],[.62,.64],[.83,.31]],port:[[.28,.735],[.72,.56],[.28,.38],[.72,.19]]},5:{land:[[.17,.65],[.335,.29],[.5,.65],[.665,.29],[.83,.65]],port:[[.28,.735],[.72,.6],[.28,.45],[.72,.305],[.3,.155]]}},
    RAD=(W,H)=>W>H?Math.min(W*.135,H*.215):Math.min(W*.165,H*.135);
  const pages=()=>Math.ceil(WCV.dinos.sites.length/PER),pageOf=i=>Math.floor(i/PER);let pg=0;
  // what stands on each land: [prop, right, down, height], in shares of its size
  const DECO={whale:[["palm",-.96,.06,.5],["boulder",.96,.08,.34],["clam",.04,.54,.13],["puddle",-.5,.48,.16],["tent",.56,-.18,.36]],polar:[["arau",-.92,.02,.5],["ginkgo",.94,-.08,.44],["fern",.08,.52,.2],["fern",-.66,.5,.16],["tent",.5,-.2,.36]],yukon:[["boulder",-1,.08,.34],["ice",.04,.52,.2],["ice",-.72,.5,.14],["conifer",.98,-.02,.5],["conifer",-.84,-.2,.4],["tent",.62,-.18,.36]],lyme:[["boulder",-1,.1,.4],["boulder",-.78,-.14,.5],["clam",.02,.56,.13],["sage",.74,.46,.14],["boulder",1,.06,.34],["tent",.62,-.18,.36]],eggmt:[["conifer",-.98,.06,.6],["conifer",-.72,-.12,.5],["nest",.34,.52,.17],["nest",-.36,.54,.15],["conifer",.98,.12,.54],["tent",.56,-.18,.36]],hell:[["fern",-1.08,.16,.24],["jeep",.72,-.2,.32],["tent",-.8,-.2,.34]],morrison:[["conifer",-.95,.1,.75],["conifer",-.68,-.12,.6],["cycad",.92,.2,.4],["tent",.62,-.15,.38]],gobi:[["boulder",-.9,.22,.34],["nest",.85,.3,.28],["tent",.6,-.12,.38]],
    alberta:[["conifer",-.95,.12,.62],["palm",.98,.16,.55],["horsetail",.72,.4,.26],["tent",-.66,-.14,.38]],kansas:[["sage",-1.02,.2,.22],["clam",-.3,.58,.16],["sage",.7,.46,.16],["tent",-.68,-.12,.38]],tar:[["conifer",-.98,.1,.62],["mud",.72,.42,.13],["bush",1.02,.12,.26],["tent",.66,-.14,.36]],
    pond:[["horsetail",-1,.16,.5],["horsetail",-.78,-.06,.36],["puddle",.66,.44,.15],["treefern",1,.14,.62],["tent",.58,-.18,.36]],ohio:[["broad",-.98,.08,.6],["broad",.98,.1,.5],["coil",-.32,.58,.17],["puddle",.6,.46,.15],["tent",.62,-.16,.36]],cerre:[["palm",-.98,.04,.62],["broad",-.72,-.14,.56],["palm",.98,.12,.54],["puddle",.4,.5,.18],["fern",-.42,.5,.2],["tent",.56,-.18,.36]],ghost:[["butte",-.98,-.02,.36],["conifer",-.7,-.14,.5],["conifer",.98,.12,.5],["cycad",.3,.52,.2],["horsetail",-.42,.5,.22],["tent",.56,-.18,.36]],joggins:[["scaletree",-.98,.08,.8],["scaletree",-.7,-.14,.66],["treefern",.96,.12,.42],["stump",.3,.5,.16],["horsetail",-.42,.5,.24],["tent",.56,-.18,.36]],burgess:[["conifer",-.98,.06,.62],["conifer",-.72,-.12,.5],["conifer",.98,.1,.56],["puddle",.5,.46,.15],["wiwax",-.3,.56,.17],["tent",.56,-.18,.36]],sahara:[["palm",-.96,.06,.6],["palm",.96,.1,.5],["puddle",-.34,.5,.17],["puddle",.6,.44,.15],["horsetail",-.7,-.06,.3],["tent",.56,-.18,.36]],patag:[["arau",-.96,.04,.66],["arau",.96,.1,.52],["cycad",-.7,-.1,.26],["tent",.56,-.18,.36]],china:[["ginkgo",-.98,.06,.66],["conifer",-.72,-.12,.6],["conifer",.98,.1,.6],["tent",.56,-.18,.36]]};
  const LAND=[["#c9b48a","#a08a63"],["#7fae5e","#5b8747"],["#e08a4a","#b9622e"],["#b9bf9c","#86906f"],["#ece2c4","#c2b184"],["#c9bd72","#94864a"],["#c4714e","#8f452e"],["#8f9a8c","#5f6660"],["#a3b57c","#72824f"],["#d08c5c","#a05f3a"],["#e8c07a","#b98a4a"],["#7f8f9a","#525f6b"],["#6f8f4e","#4c5b3a"],["#cc7a55","#93492f"],["#5f9a55","#3f6b3e"],["#b5b276","#837d4c"],["#d9c79a","#8b8f8c"],["#eef4f8","#9fb6c6"],["#6f9a86","#3c6266"],["#e3c98f","#b98f52"]];
  function mount(b){
    b.innerHTML=`<canvas class="dnfill"></canvas><button class="dnbtn dnturn l" aria-label="Back to the first islands">\u25C0</button><button class="dnbtn dnturn r" aria-label="More islands">\u25B6</button>${DinoHall.open()?`<button class="dnbtn dnmus" data-hall>\u{1F3DB}\uFE0F Museum</button>`:""}${DinoGames.open()?`<button class="dnbtn dngam${DinoHall.open()?"":" solo"}" data-games>\u{1F3B2} Games</button>`:""}<div class="dnmapfoot"></div>`;
    {const m=b.querySelector("[data-hall]");if(m)m.onclick=()=>{Sound.sfx.pop();Dino.go("hall",{});};const g=b.querySelector("[data-games]");if(g)g.onclick=()=>{Sound.sfx.pop();Dino.go("games",{});};}
    const cv=b.querySelector("canvas"),foot=b.querySelector(".dnmapfoot"),fx=K.parts(60);let back=null,cards=null,shake=null;
    const has=Dino.built().length;
    foot.innerHTML=(has?`<button class="dnbtn" data-go="park">\u{1F334} Island</button><button class="dnbtn" data-go="run">\u{1F3C3} Run</button>`:"")+(has>1?`<button class="dnbtn" data-go="track">\u{1F50E} Tracks</button>`:"")+(DinoNest.open()?`<button class="dnbtn${DinoNest.ready()?" now":""}" data-go="nest">\u{1F95A} Nests</button>`:"")+(DinoBeach.open()?`<button class="dnbtn" data-go="beach">\u{1F41A} Beach</button>`:"")+(DinoTrek.open()?`<button class="dnbtn" data-go="trek">\u{1F525} Herd</button>`:"")+(DinoNight.open()?`<button class="dnbtn" data-go="night">\u{1F526} Night</button>`:"")+(DinoSwim.open()?`<button class="dnbtn" data-go="swim">\u{1F433} Swim</button>`:"")+
      `<button class="dnbtn" data-go="book">\u{1F4D6} Field guide</button><button class="dnbtn" data-go="fib">\u2753 Fact or Fib</button>`;
    if(foot.children.length>5)foot.classList.add("six");if(foot.children.length>6)foot.classList.add("seven");if(foot.children.length>7)foot.classList.add("eight");if(foot.children.length>8)foot.classList.add("nine");if(foot.children.length>9)foot.classList.add("ten");
    foot.querySelectorAll("[data-go]").forEach(x=>x.onclick=()=>{Sound.sfx.pop();Dino.go(x.dataset.go,{});});
    const here=()=>WCV.dinos.sites.slice(pg*PER,pg*PER+PER),pos=(W,H)=>{const a=AT[here().length];return(W>H?a.land:a.port).map(p=>[p[0]*W,p[1]*H]);};
    // a site that has all its stars turns gold, once, and a gold baby sets off for his island
    const G=DinoS().gold,won=[];WCV.dinos.sites.forEach((s,i)=>{if(Dino.gold(i)&&!G[s.id]){G[s.id]=1;won.push(i);}});if(won.length)save();
    if(Object.keys(G).some(k=>G[k]===1)){const q=foot.querySelector('[data-go="park"]');if(q)q.classList.add("now");}
    {const i=won.length?won[0]:WCV.dinos.sites.findIndex(x=>x.dinos.indexOf(aim())>=0);pg=K.clamp(i>=0?pageOf(i):pg,0,pages()-1);}
    // the other page slides in from the arrow's side
    let slide=null;const turns=b.querySelectorAll(".dnturn");
    function arrows(){const i=WCV.dinos.sites.findIndex(x=>x.dinos.indexOf(aim())>=0),to=i>=0?pageOf(i):pg;turns[0].style.display=pg>0?"":"none";turns[1].style.display=pg<pages()-1?"":"none";turns[0].classList.toggle("now",to<pg);turns[1].classList.toggle("now",to>pg);}
    function turnTo(n){n=K.clamp(n,0,pages()-1);if(n===pg)return;const d=n>pg?1:-1;if(slide&&slide.old)K.zero(slide.old);slide=K.calm()?null:{d,k:0,old:back};if(slide)back=null;pg=n;shake=null;paint(L.W,L.H);arrows();}
    turns.forEach((x,i)=>x.onclick=()=>{Sound.sfx.pop();try{DinoSfx.play("whoosh");}catch(e){}turnTo(pg+(i?1:-1));});arrows();
    // the sea, the lands and the path: drawn once per size
    function paint(W,H){
      if(back)K.zero(back);const k=1.5;back=K.cv(W*k,H*k);const c=back.getContext("2d");c.scale(k,k);
      const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#5cc4d8");g.addColorStop(1,"#1f7f9c");c.fillStyle=g;c.fillRect(0,0,W,H);
      const P=pos(W,H),R=RAD(W,H),rn=mul(7+pg*30),a0=pg*PER;
      const blob=(x,y,r,col,sq,seed)=>{const q=mul(seed);c.fillStyle=col;c.beginPath();const pts=[];for(let i=0;i<14;i++){const a=i/14*6.283,z=r*(.88+q()*.24);pts.push([x+Math.cos(a)*z*1.25,y+Math.sin(a)*z*sq]);}
        for(let i=0;i<14;i++){const p=pts[i],n=pts[(i+1)%14],m=[(p[0]+n[0])/2,(p[1]+n[1])/2];if(!i){const l=pts[13];c.moveTo((l[0]+p[0])/2,(l[1]+p[1])/2);}c.quadraticCurveTo(p[0],p[1],m[0],m[1]);}c.closePath();c.fill();};
      for(let i=0;i<70;i++){c.strokeStyle="rgba(255,255,255,.22)";c.lineWidth=2.5;const x=rn()*W,y=rn()*H,w=10+rn()*18;c.beginPath();c.moveTo(x-w,y);c.quadraticCurveTo(x-w/2,y-6,x,y);c.quadraticCurveTo(x+w/2,y-6,x+w,y);c.stroke();}
      P.forEach((p,i)=>{blob(p[0],p[1]+R*.1,R*1.16,"rgba(255,255,255,.35)",.7,i+3);if(Dino.gold(a0+i)){blob(p[0],p[1]+R*.1,R*1.19,"#fff0a8",.7,i+3);blob(p[0],p[1]+R*.1,R*1.14,"#f2b01e",.7,i+3);}blob(p[0],p[1]+R*.1,R*1.07,"#3b3024",.7,i+3);blob(p[0],p[1]+R*.06,R*1.03,LAND[a0+i][1],.7,i+3);blob(p[0],p[1],R*1.0,LAND[a0+i][0],.66,i+3);});
      // footprints from site to site
      for(let i=0;i<P.length-1;i++){const a=P[i],z=P[i+1];for(let j=0;j<6;j++){const q=.3+j*.08,x=K.lerp(a[0],z[0],q),y=K.lerp(a[1],z[1],q)+Math.sin(q*3.14)*-R*.35,an=Math.atan2(z[1]-a[1],z[0]-a[0]);
        c.save();c.translate(x,y);c.rotate(an+1.57);c.translate(j%2?8:-8,0);c.fillStyle="rgba(255,250,240,.8)";for(const t of[-.5,0,.5]){c.save();c.rotate(t);c.beginPath();c.ellipse(0,-7,3.2,8,0,0,6.3);c.fill();c.restore();}c.beginPath();c.arc(0,2,5,0,6.3);c.fill();c.restore();}}
      const pr=(n,x,y,h)=>{try{DinoScene.prop(c,n,{x,y,h,t:0});}catch(e){}};
      P.forEach((p,i)=>(DECO[WCV.dinos.sites[a0+i].id]||[]).forEach(d=>pr(d[0],p[0]+d[1]*R,p[1]+d[2]*R,d[3]*R)));
    }
    const mul=s=>{let a=s;return()=>{a=(a*16807)%2147483647;return a/2147483647;};};
    // each finished animal has a small canvas, painted again in turn, three a frame: two dozen drawn every frame is too much for an old iPad
    const pics={};let turn=[];
    function pic(id,h){let p=pics[id];if(!p||Math.abs(p.h-h)>.5){const w=h*DinoArt.aspect(id)*1.5+20,H=h*1.9;if(p)K.zero(p.cv);p=pics[id]={h,w,H,cv:K.cv(w*2,H*2),n:turn.length*1.3,at:-1};}return p;}
    function repaint(t){turn.sort((a,b)=>a[1].at-b[1].at);turn.slice(0,3).forEach(x=>{const p=x[1],c=p.cv.getContext("2d");c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,p.cv.width,p.cv.height);c.setTransform(2,0,0,2,0,0);DinoArt.draw(c,x[0],{x:p.w/2,y:p.H-p.h*.2,h:p.h,t:t+p.n,pose:"idle",dir:x[2],paint:S()[x[0]].paint});p.at=t;});}
    const L=K.loop(cv,(c,dt,t,W,H)=>{
      c.save();if(slide){slide.k+=dt/.38;const u=K.ease.out(Math.min(1,slide.k));if(slide.k>=1){K.zero(slide.old);slide=null;}else{c.drawImage(slide.old,-slide.d*u*W,0,W,H);c.translate(slide.d*(1-u)*W,0);}}
      c.drawImage(back,0,0,W,H);const a0=pg*PER,P=pos(W,H),R=RAD(W,H),nx=aim();try{repaint(t);}catch(e){}turn=[];
      here().forEach((s,i)=>{const [x,y]=P[i],o=Dino.siteOpen(a0+i),won=Dino.siteStars(a0+i),all=Dino.siteAll(a0+i),au=won>=all;
        s.dinos.forEach((id,j)=>{const px=x+[-.66,-.24,.26,.7][j]*R,py=y+R*(j%2?.5:.16),hh=R*.42,asp=(()=>{try{return DinoArt.aspect(id);}catch(e){return 2;}})(),h=Math.min(hh,R*.72/asp);
          try{if(S()[id].built){const p=pic(id,h),dir=j<2?1:-1;turn.push([id,p,dir]);if(p.at>=0)c.drawImage(p.cv,px-p.w/2,py-p.H+p.h*.2,p.w,p.H);}
            else if(o)DinoArt.silhouette(c,id,{x:px,y:py,h:h*.9,dir:j<2?1:-1,color:"rgba(59,48,36,.28)"});}catch(e){}});
        const by=y-R*.62+(o&&nx&&s.dinos.includes(nx)?Math.sin(t*4)*5:0),sk=shake&&shake.i===a0+i?Math.sin(t*50)*6*Math.max(0,shake.t-=dt*2.5):0;
        // the site's sign
        c.font=`900 ${Math.round(K.clamp(R*.15,17,26))}px ui-rounded,system-ui,sans-serif`;c.textAlign="center";c.textBaseline="middle";
        const label=(o?au?"\u{1F3C6} ":"":"\u{1F512} ")+s.name,w=c.measureText(label).width+30,h=K.clamp(R*.28,38,54);
        c.fillStyle="#3b3024";rr(c,x-w/2-3+sk,by-h/2-3,w+6,h+9,16);c.fill();c.fillStyle=o?"#ffc53d":"#b9b2a4";rr(c,x-w/2+sk,by-h/2,w,h,14);c.fill();c.fillStyle="#2e2620";c.fillText(label,x+sk,by+1);
        // its stars: a bar that fills up
        if(o){const bw=104,bh=24,bx=x-bw/2+sk,yy=by+h/2+6;c.fillStyle="#3b3024";rr(c,bx-3,yy-3,bw+6,bh+6,15);c.fill();c.fillStyle="#fffaf0";rr(c,bx,yy,bw,bh,12);c.fill();if(won){c.fillStyle="#ffc53d";rr(c,bx,yy,Math.max(bh,bw*won/all),bh,12);c.fill();}
          c.fillStyle="#2e2620";c.font="900 17px ui-rounded,system-ui,sans-serif";c.fillText("\u2605 "+won+" / "+all,x+sk,yy+bh/2+1);}
        if(au&&Math.random()<dt*2.2)fx.add({x:x+(Math.random()-.5)*R*2.2,y:y+(Math.random()-.5)*R*1.1,vy:-14,life:1.1,size:9,shape:"star",color:"#fff3b0"});
        if(o&&nx&&s.dinos.includes(nx)&&!cards){const ay=by-h/2-26+Math.sin(t*6)*8;c.fillStyle="#e2572b";c.strokeStyle="#3b3024";c.lineWidth=4;c.beginPath();c.moveTo(x-17,ay-16);c.lineTo(x+17,ay-16);c.lineTo(x,ay+10);c.closePath();c.stroke();c.fill();}
      });c.restore();fx.draw(c,dt);
    },{onSize:paint});
    const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();};
    K.ptr(cv,{down(x,y){const P=pos(L.W,L.H),R=RAD(L.W,L.H);let i=0,best=1e9;P.forEach((p,j)=>{const d=Math.hypot((x-p[0])/1.25,(y-p[1])/.95);if(d<best){best=d;i=j;}});
      if(best>R*1.05){fx.add({x,y,shape:"ring",size:22,color:"#fff",life:.6});try{DinoSfx.play("splash");}catch(e){}return;}site(pg*PER+i);}});
    function site(i){
      const s=WCV.dinos.sites[i];if(cards){cards.remove();cards=null;}if(pageOf(i)!==pg)turnTo(pageOf(i));
      if(!Dino.siteOpen(i)){shake={i,t:1};Sound.sfx.soft();line(s.stars?"site_stars":"site_locked");return;}
      Sound.sfx.pop();const nx=next()||want(),dp=DinoDeep.todo(s.id),dm=DinoDeep.sv(s.id).m,sp=DinoSafari.todo(s.id),sm=DinoSafari.sv(s.id).m,rp=DinoRace.todo(s.id),rm=DinoRace.sv(s.id).m;cards=document.createElement("div");cards.className="dncards";
      cards.innerHTML=`<div class="in"><h2>${s.name}</h2><p class="pl">${s.place} \u00B7 ${s.ago||s.mya+" million years ago"}</p><div class="dngrid">${s.dinos.map(id=>{const d=K.dino(id),x=S()[id],w=doing(d);
        let img="";try{img=DinoArt.img(id,x.built?{paint:x.paint,size:220}:{silhouette:true,size:220});}catch(e){}
        return`<div class="dncell"><button class="dncard${x.built?" done":""}${id===nx?" next":""}" data-d="${id}" aria-label="${d.name}">${String(img).charAt(0)==="<"?img:`<img alt="" src="${img}">`}<span>${d.short}</span>
          ${x.built?"":`<span class="dndots">${d.bones.map((_,k)=>`<i class="${k<x.bones.length?"on":""}"></i>`).join("")}</span>`}<span class="st">${{dig:"\u26CF Dig!",lab:"\u{1F9B4} Build!",run:d.swim?"\u{1F30A} Swim!":"\u{1F3C3} Run!",book:"\u{1F4D6} Read!"}[w]}</span></button>${x.built?`<div class="dnthree">${Dino.starsOf(id).map((on,k)=>`<button class="${on?"on":""}" data-star="${["lab","run","book"][k]}" data-id="${id}" aria-label="${["Paint","Run","Read"][k]} ${d.short}${on?", star won":""}"><b>\u2605</b>${["\u{1F3A8}",d.swim?"\u{1F30A}":"\u{1F3C3}","\u{1F4D6}"][k]}</button>`).join("")}</div>`:""}</div>`;}).join("")}</div>
        <button class="dnbtn${dp==="dig"?nx?" go":" go now":""}" data-deep style="margin:14px 10px 0 0">${dp==="locked"?"\u{1F512} ":dp==="wait"?"\u{1F319} ":""}\u26CF\uFE0F Deep Dig${dm?" "+["\u{1F949}","\u{1F948}","\u{1F947}"].slice(0,dm).join(""):""}</button><button class="dnbtn${sp==="dig"?nx||dp==="dig"?" go":" go now":""}" data-safari style="margin:14px 10px 0 0">${sp==="locked"?"\u{1F512} ":sp==="wait"?"\u{1F319} ":""}\u{1F4F7} Safari${sm?" "+["\u{1F949}","\u{1F948}","\u{1F947}"].slice(0,sm).join(""):""}</button><button class="dnbtn${rp==="dig"?nx||dp==="dig"||sp==="dig"?" go":" go now":""}" data-race style="margin:14px 10px 0 0">${rp==="locked"?"\u{1F512} ":rp==="wait"?"\u{1F319} ":""}\u{1F3C1} Race${rm?" "+["\u{1F949}","\u{1F948}","\u{1F947}"].slice(0,rm).join(""):""}</button>${DinoIsle.at(s.id).map(g=>`<button class="dnbtn${DinoIsle.open(g)?" go":""}" data-isle="${g.id}" style="margin:14px 10px 0 0">${DinoIsle.open(g)?"":"\u{1F512} "}${g.icon} ${g.title}</button>`).join("")}${s.id==="eggmt"?`<button class="dnbtn${DinoNest.open()?" go":""}" data-nest style="margin:14px 10px 0 0">${DinoNest.open()?"":"\u{1F512} "}\u{1F95A} Nests</button>`:""}${s.id==="lyme"?`<button class="dnbtn${DinoBeach.open()?" go":""}" data-beach style="margin:14px 10px 0 0">${DinoBeach.open()?"":"\u{1F512} "}\u{1F41A} Beach</button>`:""}${s.id==="yukon"?`<button class="dnbtn${DinoTrek.open()?" go":""}" data-trek style="margin:14px 10px 0 0">${DinoTrek.open()?"":"\u{1F512} "}\u{1F525} Herd</button>`:""}${s.id==="polar"?`<button class="dnbtn${DinoNight.open()?" go":""}" data-night style="margin:14px 10px 0 0">${DinoNight.open()?"":"\u{1F512} "}\u{1F526} Night</button>`:""}${s.id==="whale"?`<button class="dnbtn${DinoSwim.open()?" go":""}" data-swim style="margin:14px 10px 0 0">${DinoSwim.open()?"":"\u{1F512} "}\u{1F433} Swim</button>`:""}<button class="dnbtn" data-x style="margin-top:14px">\u2715 Close</button></div>`;
      b.appendChild(cards);line("tell_"+s.id);
      const shut=()=>{if(cards){cards.remove();cards=null;}};
      cards.onclick=e=>{if(e.target===cards)shut();};cards.querySelector("[data-x]").onclick=()=>{Sound.sfx.soft();shut();};
      cards.querySelector("[data-safari]").onclick=()=>{if(sp==="locked"){Sound.sfx.soft();K.say(DinoSafari.LINES.locked);}else{Sound.sfx.pop();Dino.go("safari",{site:s.id});}};
      cards.querySelector("[data-race]").onclick=()=>{if(rp==="locked"){Sound.sfx.soft();K.say(DinoRace.LINES.locked);}else{Sound.sfx.pop();Dino.go("race",{site:s.id});}};
      cards.querySelector("[data-deep]").onclick=()=>{if(dp==="locked"){Sound.sfx.soft();K.say(DinoDeep.LINES.locked);}else{Sound.sfx.pop();Dino.go("deep",{site:s.id});}};
      cards.querySelectorAll("[data-isle]").forEach(e=>e.onclick=()=>{const g=DinoIsle.get(e.dataset.isle);if(DinoIsle.open(g)){Sound.sfx.pop();Dino.go(g.id,{});}else{Sound.sfx.soft();K.say(g.lines.locked);}});
      const ne=cards.querySelector("[data-nest]");if(ne)ne.onclick=()=>{if(DinoNest.open()){Sound.sfx.pop();Dino.go("nest",{});}else{Sound.sfx.soft();line("nest_locked");}};
      const sw=cards.querySelector("[data-swim]");if(sw)sw.onclick=()=>{if(DinoSwim.open()){Sound.sfx.pop();Dino.go("swim",{});}else{Sound.sfx.soft();line("swim_locked");}};
      const ni=cards.querySelector("[data-night]");if(ni)ni.onclick=()=>{if(DinoNight.open()){Sound.sfx.pop();Dino.go("night",{});}else{Sound.sfx.soft();line("night_locked");}};
      const tr=cards.querySelector("[data-trek]");if(tr)tr.onclick=()=>{if(DinoTrek.open()){Sound.sfx.pop();Dino.go("trek",{});}else{Sound.sfx.soft();line("trek_locked");}};
      const be=cards.querySelector("[data-beach]");if(be)be.onclick=()=>{if(DinoBeach.open()){Sound.sfx.pop();Dino.go("beach",{});}else{Sound.sfx.soft();line("beach_locked");}};
      cards.querySelectorAll("[data-d]").forEach(x=>x.onclick=()=>{Sound.sfx.pop();Dino.go(doing(K.dino(x.dataset.d)),{id:x.dataset.d});});
      cards.querySelectorAll("[data-star]").forEach(x=>x.onclick=()=>{Sound.sfx.pop();Dino.go(x.dataset.star,{id:x.dataset.id});});
    }
    const T=DinoS().tut;if(!T.map){T.map=1;save();line("map_hello");}
    // how the stars work, the first time there is one to win
    if(has&&!T.stars){T.stars=1;save();if(!won.length)line("stars_hello");}
    // a site that has just opened says so, once
    WCV.dinos.sites.forEach((s,i)=>{if(i&&Dino.siteOpen(i)&&!T["site_"+s.id]){T["site_"+s.id]=1;save();line("new_site");try{confetti();}catch(e){}}});
    // and the day the last one is built
    if(has===WCV.dinos.list.length&&T.all!==has){T.all=has;save();line("all_done");try{confetti();}catch(e){}}
    // the last of the four of Egg Mountain is alive: the nests open, once
    if(DinoNest.open()&&!T.nests){T.nests=1;save();line("nest_open");try{confetti();}catch(e){}}
    // and the last of the four of the Jurassic Coast: Mary's beach
    if(DinoBeach.open()&&!T.beaches){T.beaches=1;save();line("beach_open");try{confetti();}catch(e){}}
    // the last of the four of the Frozen North: the mammoths can set out
    if(DinoTrek.open()&&!T.treks){T.treks=1;save();line("trek_open");try{confetti();}catch(e){}}
    // the last of the four of the Polar Night: out into the dark with a lamp
    else if(DinoNight.open()&&!T.nights){T.nights=1;save();line("night_open");try{confetti();}catch(e){}}
    // the last of the four whales: into the warm sea
    else if(DinoSwim.open()&&!T.swims){T.swims=1;save();line("swim_open");try{confetti();}catch(e){}}
    // eight stars in Whale Valley: his own museum
    else if(DinoHall.open()&&!T.halls){T.halls=1;save();line("hall_open");try{confetti();}catch(e){}}
    // the first island whose four are all alive: there is more under it
    else if(DinoDeep.open()&&!T.deeps){T.deeps=1;save();K.say(DinoDeep.LINES.open);}
    else if(DinoSafari.open()&&!T.safaris){T.safaris=1;save();K.say(DinoSafari.LINES.open);}
    else if(DinoRace.open()&&!T.races){T.races=1;save();K.say(DinoRace.LINES.open);}
    // the last of the four of an island with a word game of its own
    else DinoIsle.news();
    if(won.length){line("gold_site");try{confetti();DinoSfx.play("fanfare");}catch(e){}}
    try{DinoSfx.music("map");}catch(e){}
    st={site,next,page:()=>pg,turn:turnTo,at:i=>{const p=pos(L.W,L.H)[i-pg*PER];return p||null;},close:()=>{if(cards){cards.remove();cards=null;return true;}return false;}};
    return()=>{L.stop();st=null;back=slide=null;try{DinoSfx.stop();}catch(e){}};
  }
  const line=k=>{const t=(WCV.dinos.lines||{})[k];if(t)K.say(t);};
  Dino.screens.map={title:"Dino Island",mount};
  // every fixed line Dino Island speaks (tools/voice/extract.js): the data's, then each screen's own
  function voiceLines(){
    const out=[K.TAG,K.MIX].concat(Object.keys(K.SOFT).map(k=>K.SOFT[k])),D=WCV.dinos,add=x=>{if(typeof x==="string"&&x.trim()&&out.indexOf(x)<0)out.push(x);};
    Object.keys(D.lines).forEach(k=>add(D.lines[k]));Object.keys(D.facts).forEach(k=>{const f=D.facts[k];add(f.read);add(f.tell);(f.more||[]).forEach(add);add(f.alive);});
    D.fibs.forEach(f=>{add(f.say);add(f.why);});D.list.forEach(d=>add(d.name));Object.keys(D.words).forEach(w=>{add(w);D.words[w].look.forEach(add);});
    D.foods.forEach(f=>{add(f.w);(f.look||[]).forEach(add);});
    [()=>DinoDig,()=>DinoLab,()=>DinoRun,()=>DinoPark,()=>DinoBook,()=>DinoTrack,()=>DinoNest,()=>DinoBeach,()=>DinoTrek,()=>DinoNight,()=>DinoSwim,()=>DinoHall,()=>DinoGames,()=>DinoClue,()=>DinoName,()=>DinoDiner,()=>DinoLine,()=>DinoDeep,()=>DinoSafari,()=>DinoRace,()=>DinoRadio,()=>DinoIsle].forEach(g=>{let v=[];try{v=g().voiceLines||[];}catch(e){}(typeof v==="function"?v():v).forEach(add);});
    return out;
  }
  return{styles,css,voiceLines,next,want,_S:()=>st};
})();
