/* ================================================================
   DINO FIELD GUIDE: screens "book" and "fib"
   book: a grid of every one (dark shapes until he has built them), and a page for each dinosaur he has. The top of a
   page is one live picture (the stage) with five looks: alive, X-ray, how big, when, where. Under it: the name in parts
   to tap, a sentence to READ, and three sealed secrets that open once he has read it.
   fib: Fact or Fib?, a game show. The card says something; he throws it in the volcano (fib) or the museum (fact).
   A wrong throw is spat back out and lands where it belongs, so the picture itself shows the answer.
   ================================================================ */
const DinoBook=(()=>{
  const K=DinoKit,INK="#2e2620",F="ui-rounded,system-ui,sans-serif";
  const V={hello:"This is your field guide! Tap a dinosaur to see its page.",locked:"Who is this? Dig up its bones to find out!",
    xray:"X-ray time! Slide the window, and tap the bones.",bones:"You found all the bones! Great work!",
    size:"How big was it? Count the kids!",time:"Hop in the time machine! Slide it to find when this dinosaur lived.",time2:"Hop in the time machine! Slide it to find when it lived.",
    devo:"The Devonian. The sea was full of fish, and the first forests grew on land.",carb:"The Carboniferous. Hot, wet forests grew here, full of giant bugs!",
    perm:"The Permian. No dinosaurs yet! Bugs like giant dragonflies flew over the ponds.",
    ice:"The Ice Age! Mammoths and people lived at the same time. It was almost today!",
    tria:"The Triassic. The first dinosaurs lived here, and most were small.",jura:"The Jurassic. Giant plant eaters with long necks walked the land.",
    cret:"The Cretaceous. The first flowers bloomed, and T. rex came near the end.",rock:"A giant space rock hit the Earth. The big dinosaurs died out, but some birds lived on!",
    fur:"The big dinosaurs are gone. Now furry animals can grow big.",now:"This is now! Birds are the dinosaurs that are still with us.",
    found:"You found it! This is when it lived.",place:"Tap the X to see where its bones were found.",
    hell:"This is Montana, in the United States. People still dig up dinosaur bones here.",morrison:"This is Colorado, in the United States. Its red rocks are full of dinosaur bones.",
    gobi:"This is the Gobi Desert, in Mongolia. The red sand hides bones, nests and eggs.",
    alberta:"This is Alberta, in Canada. The river cuts into the hills, and old bones come out.",
    kansas:"This is Kansas, in the United States. Long ago it was under a warm sea!",
    pond:"This is Oklahoma, in the United States. Its red rocks were once red mud.",
    ohio:"This is Ohio, in the United States. Its dark rocks were once mud under a deep sea.",
    china:"This is Liaoning, in China. Fossils here are so good that you can see the feathers.",
    patag:"This is Patagonia, in Argentina. The wind and the rain wash giant bones out of the red rock.",
    sahara:"This is the Sahara, in Africa. The wind moves the sand, and old bones come out of the rock.",
    burgess:"This is a mountain in Canada. Its dark rock was once mud at the bottom of the sea.",
    joggins:"These are the cliffs of Nova Scotia, in Canada. The sea washes old tree stumps out of the rock.",
    eggmt:"This is Montana. A little hill here was full of dinosaur eggs, so people named it Egg Mountain!",
    whale:"This is a desert in Egypt. Whale bones lie in the sand here, far from any sea!",
    polar:"This is Dinosaur Cove, in Australia. The rock is so hard that the diggers cut tunnels into the cliff!",
    yukon:"This is the Yukon, in Canada. People looking for gold here found Ice Age animals in the frozen ground!",
    lyme:"This is England. More than two hundred years ago, a girl named Mary Anning found sea reptiles in these cliffs!",
    cerre:"This is a coal mine in Colombia. Long ago it was a hot, wet jungle full of giants!",kelen_at:"This is Argentina. The wind and rain wash old bones out of the rock here.",parac_at:"This is Pakistan. Bones of the giant came out of its dry hills.",
    ghost:"This is Ghost Ranch, in New Mexico. The red and yellow cliffs are full of very old bones!",
    megan_at:"This is France. People dug for coal here, and they found a giant bug!",pulmo_at:"This is Scotland. An old stone quarry was full of tiny and strange animals.",
    camb:"The Cambrian. Nobody lived on the land yet. The sea was full of strange new animals!",ordo:"The Ordovician. Cousins of the squid lived here, in long, straight shells.",silu:"The Silurian. The first tiny plants with stems stood up on the land.",
    tar:"This is Los Angeles, in California. Sticky tar still bubbles up here today!",
    read:"Your turn to read! Then tap the green button.",open:"You opened the secrets! Tap one.",
    fib:"Fact or fib? Throw a fact to the museum. Throw a fib in the volcano!",tricky:"Tricky one!",
    yes1:"Yes! You got it!",yes2:"You know your dinosaurs!",yes3:"Wow! Right again!",end:"What a show! Now you know even more about dinosaurs."};
  const css=`
.dn-book{background:#17342f}.dnbk{position:absolute;inset:0;perspective:1900px;overflow:hidden}
.dnbkgrid{position:absolute;inset:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:4px 14px 18px}
.dnbkhead{display:flex;align-items:center;justify-content:center;gap:14px;margin:2px auto 10px;color:#fff;font-weight:900;font-size:22px}
.dnbkhead .bar{width:220px;height:20px;border-radius:12px;border:3px solid ${INK};background:#0d211d;overflow:hidden}.dnbkhead .bar i{display:block;height:100%;background:linear-gradient(#ffe08a,#ffb71f)}
.dnbkcards{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;max-width:1120px;margin:0 auto}
@media(max-width:820px){.dnbkcards{grid-template-columns:repeat(3,1fr)}}@media(max-width:520px){.dnbkcards{grid-template-columns:repeat(2,1fr)}}
.dnbkcard{position:relative;padding:0;border:4px solid ${INK};border-radius:22px;overflow:hidden;background:#fbf6ec;color:${INK};font:900 18px/1.1 ${F};box-shadow:0 6px 0 rgba(0,0,0,.35);touch-action:manipulation;display:flex;flex-direction:column}
.dnbkcard:active{transform:translateY(4px);box-shadow:0 2px 0 rgba(0,0,0,.35)}.dnbkcard canvas{display:block;width:100%;height:142px}
.dnbkcard .nm{padding:9px 6px 10px;width:100%;text-align:center;min-height:38px}.dnbkcard .no{position:absolute;left:8px;top:8px;background:${INK};color:#fff;border-radius:10px;padding:3px 9px;font-size:15px}
.dnbkcard.dark{background:#24443e;color:#a9c9c0}.dnbkcard.wig{animation:dnbkwig .45s}@keyframes dnbkwig{25%{transform:rotate(-3deg)}75%{transform:rotate(3deg)}}
.dnbkcard .star{position:absolute;right:7px;top:5px;font-size:26px}
.dnbkcard.new{animation:dnbkglow 1s ease-in-out infinite alternate}@keyframes dnbkglow{to{box-shadow:0 6px 0 rgba(0,0,0,.35),0 0 0 6px #ffc53d}}
.dnbkpage{position:absolute;inset:2px 12px 12px;border:4px solid ${INK};border-radius:26px;background:#fbf3df;display:grid;grid-template-columns:78px 1fr;grid-template-rows:1fr auto;overflow:hidden;box-shadow:5px 5px 0 #e4d5b4,9px 9px 0 ${INK};transform-origin:0 50%}
.dnbkpage.dnbkleaf{z-index:6;pointer-events:none;transition:transform .62s cubic-bezier(.45,.05,.55,.95),filter .62s;backface-visibility:hidden;-webkit-backface-visibility:hidden}.dnbkpage.dnbkleaf.r{transform-origin:100% 50%}
.dnbkpage.dnbkleaf canvas{width:100%;height:100%}
.dnbkrail{display:flex;flex-direction:column;justify-content:center;gap:9px;padding:8px;background:#e9d9b4;border-right:4px solid ${INK}}
.dnbkrail button{width:60px;height:60px;padding:8px;border:3px solid ${INK};border-radius:18px;background:#fffaf0;box-shadow:0 4px 0 rgba(0,0,0,.3);touch-action:manipulation;flex:none}
.dnbkrail button svg{width:100%;height:100%;display:block}.dnbkrail button:active{transform:translateY(3px)}.dnbkrail button.on{background:#ffc53d;transform:scale(1.08)}
.dnbkstage{position:relative;min-height:0;min-width:0;overflow:hidden;background:#9fd3e6}.dnbkstage>canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.dnbkflip{position:absolute;top:50%;margin-top:-34px;width:58px;height:68px;border:3px solid ${INK};border-radius:20px;background:rgba(255,250,240,.92);font:900 28px ${F};color:${INK};z-index:2;padding:0}.dnbkflip.l{left:8px}.dnbkflip.r{right:8px}
.dnbkfood{position:absolute;right:10px;top:10px;display:flex;align-items:center;gap:6px;background:#fffaf0;border:3px solid ${INK};border-radius:18px;padding:4px 14px 4px 6px;font:900 21px ${F};min-height:56px;z-index:2;color:${INK}}
.dnbkfood img{width:44px;height:44px;object-fit:contain}
.dnbkbones{position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;gap:8px;z-index:2;pointer-events:none}
.dnbkbones span{border:3px solid #6fd6ff;color:#bdeeff;background:rgba(5,28,48,.86);border-radius:14px;padding:6px 14px;font:800 22px ${F}}.dnbkbones span.on{background:#ffc53d;color:${INK};border-color:${INK}}
.dnbkword{position:absolute;left:50%;top:14px;transform:translateX(-50%);background:#fffaf0;border:4px solid ${INK};border-radius:24px;padding:6px 26px 8px;z-index:3;text-align:center;font:900 52px/1.1 ${F};color:${INK};pointer-events:none;animation:dnbkpop .32s cubic-bezier(.2,1.6,.5,1)}
@keyframes dnbkpop{from{transform:translateX(-50%) scale(.3)}}
.dnbkpan{grid-column:1/3;border-top:4px solid ${INK};padding:10px 16px 12px;display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:6px 20px;align-items:center;background:#fbf3df}
.dnbkname{text-align:center}.dnbkname h2{margin:0 0 8px;font:900 25px/1.1 ${F}}.dnbksyl{display:flex;flex-wrap:wrap;justify-content:center;gap:7px}
.dnbksyl button{min-width:56px;min-height:56px;padding:4px 10px;border:3px solid ${INK};border-radius:16px;background:#fff;font:900 20px ${F};color:${INK};box-shadow:0 4px 0 rgba(0,0,0,.25);touch-action:manipulation}
.dnbksyl button.nx{background:#ffe9a8;animation:dnbkhop .7s ease-in-out infinite alternate}@keyframes dnbkhop{to{transform:translateY(-6px)}}.dnbksyl button.did{background:#8fd694}
.dnbkread{text-align:center}.dnbkread .btext{font-size:31px;line-height:1.25;margin:0 0 9px}.dnbkread .btext.sm{font-size:27px}.dnbkrow{display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap}
.dnbkgo{position:relative;overflow:hidden;border:3px solid ${INK};border-radius:20px;background:#5fb35b;color:#fff;font:900 23px ${F};min-height:62px;padding:8px 20px;box-shadow:0 5px 0 rgba(0,0,0,.3);touch-action:manipulation}
.dnbkgo[disabled]{background:#a9bfa1}.dnbkgo i{position:absolute;left:0;top:0;bottom:0;width:0;background:#5fb35b}.dnbkgo b{position:relative}.dnbkgo.hear{background:#3fa3d9}
.dnbkseal{width:66px;height:66px;border-radius:50%;border:3px solid ${INK};padding:11px;background:radial-gradient(circle at 35% 30%,#d8d0c0,#a79c88);box-shadow:0 4px 0 rgba(0,0,0,.3);touch-action:manipulation}
.dnbkseal svg{width:100%;height:100%;display:block}.dnbkseal.ok{background:radial-gradient(circle at 35% 30%,#ff9a7a,#d2452f);animation:dnbkhop .8s ease-in-out infinite alternate}.dnbkseal.did{background:radial-gradient(circle at 35% 30%,#ffe9a8,#ffb71f);animation:none}
.dnbkseal.talk{animation:dnbktalk .3s ease-in-out infinite alternate}@keyframes dnbktalk{to{transform:scale(1.13)}}.dnbkseal.wig{animation:dnbkwig .45s}
@media(max-aspect-ratio:1/1){.dnbkpage{grid-template-columns:1fr;grid-template-rows:1fr auto auto}.dnbkrail{flex-direction:row;border-right:0;border-top:4px solid ${INK};order:2;gap:12px}.dnbkstage{order:1}.dnbkpan{grid-column:1;order:3;grid-template-columns:1fr;gap:12px;padding:12px 14px 16px}}
@media(max-width:520px){.dnbkrail{gap:5px;padding:6px}.dnbkrail button{width:56px;height:56px}.dnbkrail button:first-child{display:none}.dnbkpage{inset:2px 6px 8px}.dnbkread .btext{font-size:25px}.dnbkname h2{font-size:21px}.dnbkbones span{font-size:17px;padding:4px 8px}.dnbkword{font-size:40px}.dnbkrow{gap:7px}.dnbkgo{font-size:18px;padding:6px 10px}.dnbkseal{width:57px;height:57px;padding:9px}}
.dnbkwho{position:absolute;inset:0;z-index:5;background:rgba(10,24,22,.72);display:flex;align-items:center;justify-content:center;padding:14px}
.dnbkwho .in{background:#24443e;border:4px solid ${INK};border-radius:30px;padding:16px 26px 22px;text-align:center;color:#fff;font:900 30px ${F};animation:dnpop .28s cubic-bezier(.2,1.5,.5,1)}.dnbkwho canvas{display:block;width:min(70vw,420px);height:230px;margin:0 auto 10px;border-radius:18px}
.dn-fib{background:#1c1440}.dnfb{position:absolute;inset:0}.dnfb canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.dnfbbtn{position:absolute;bottom:18px;min-width:150px;min-height:78px;border:4px solid ${INK};border-radius:26px;font:900 38px ${F};color:#fff;box-shadow:0 7px 0 rgba(0,0,0,.45);touch-action:manipulation;z-index:2;padding:4px 24px 8px}
.dnfbbtn:active{transform:translateY(5px);box-shadow:0 2px 0 rgba(0,0,0,.45)}.dnfbbtn.fib{left:3%;background:#e2572b}.dnfbbtn.fact{right:3%;background:#2f8fd0}.dnfbbtn[disabled]{opacity:.4}
.dnfbmid{position:absolute;bottom:22px;left:50%;transform:translateX(-50%);width:76px;height:70px;border:4px solid ${INK};border-radius:24px;background:#fffaf0;padding:10px;z-index:2;box-shadow:0 6px 0 rgba(0,0,0,.45);touch-action:manipulation}.dnfbmid svg{width:100%;height:100%;display:block}.dnfbmid.nx{background:#ffc53d}
@media(max-width:520px){.dnfbbtn{min-width:112px;min-height:66px;font-size:28px;padding:2px 12px 6px}}
.dnfbend{position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(18,10,48,.6)}
.dnfbend .in{background:#fbf3df;border:5px solid ${INK};border-radius:34px;padding:14px 34px 24px;text-align:center;color:${INK};animation:dnpop .4s cubic-bezier(.2,1.5,.5,1);max-width:560px;width:100%}
.dnfbend svg{width:190px;height:200px;display:block;margin:0 auto}.dnfbend h2{margin:0 0 4px;font:900 34px ${F}}.dnfbend p{margin:4px 0 16px;font:900 24px ${F}}.dnfbend .big{font-size:44px;color:#d2452f}
`;
  const svg=(b)=>`<svg viewBox="0 0 48 48" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
  const foot=(f)=>`<path fill="${f}" d="M24 44L17 35 5 15 19 25 24 4 29 25 43 15 31 35z"/>`;
  const I={grid:svg('<rect x="6" y="6" width="14" height="14" rx="4" fill="#8fd694"/><rect x="28" y="6" width="14" height="14" rx="4" fill="#ffc53d"/><rect x="6" y="28" width="14" height="14" rx="4" fill="#ff9a7a"/><rect x="28" y="28" width="14" height="14" rx="4" fill="#8fd0f0"/>'),
    live:svg(foot("#8fd694")),xray:svg('<rect x="4" y="5" width="40" height="38" rx="8" fill="#143a5a"/><path stroke="#bdeeff" stroke-width="5" d="M16 32l16-16"/><g fill="#bdeeff" stroke="none"><circle cx="13" cy="30" r="4.5"/><circle cx="18" cy="35" r="4.5"/><circle cx="30" cy="13" r="4.5"/><circle cx="35" cy="18" r="4.5"/></g>'),
    size:svg('<rect x="3" y="15" width="42" height="18" rx="4" fill="#ffc53d"/><path d="M11 15v8M18 15v6M25 15v8M32 15v6M39 15v8"/>'),
    time:svg('<circle cx="24" cy="24" r="19" fill="#d9c8ff"/><path d="M24 12v13l8 5"/>'),
    place:svg('<circle cx="24" cy="24" r="19" fill="#8fd0f0"/><path fill="#8fd694" d="M10 14c5-6 12-5 13-2s-5 4-4 8-5 6-9 4M27 27c4-4 11-2 12 1s-5 10-9 9-5-7-3-10z"/>'),
    ear:svg('<path fill="#8fd0f0" d="M6 18v12h8l11 9V9l-11 9z"/><path d="M32 17c4 4 4 10 0 14M38 11c7 8 7 18 0 26"/>'),next:svg('<path fill="#fff" d="M12 8l26 16-26 16z"/>'),
    lock:svg('<rect x="10" y="21" width="28" height="21" rx="5" fill="#ffc53d"/><path d="M16 21v-6c0-11 16-11 16 0v6M24 29v5"/>'),
    s0:svg(foot("#fff")),s1:svg('<path fill="#fff" d="M24 5c9 0 15 14 15 23s-6 15-15 15S9 37 9 28 15 5 24 5z"/><path d="M10 27l7-5 6 6 6-6 9 6"/>'),
    s2:svg('<path fill="#fff" d="M12 42C6 24 16 8 38 6 28 14 26 26 26 42z"/><path d="M12 34h14"/>')};
  // ---------- small helpers: another file's part may be missing, so every call falls back to something plain ----------
  const facts=id=>(WCV.dinos.facts||{})[id]||{},rec=id=>DinoS().dinos[id],siteOf=id=>WCV.dinos.sites.find(s=>s.dinos.indexOf(id)>=0);
  const LEN={trex:12,tri:8.5,anky:7,pachy:4.5,steg:8,brachi:22,allo:9,diplo:26,raptor:2,proto:2,theri:10,ovi:2,para:9,styra:5.5,gorgo:8.6,strut:4,tylo:13,elasmo:10.3,arche:4.6,ptera:2.6,mam:5.6,saber:2.1,wolf:1.5,sloth:3,dime:3.2,eryo:2.2,boom:1,coty:3.6,dunk:4,titan:5,clado:1.8,cten:1.7,micro:.8,sino:1,yuty:8,psit:1.8,argen:33,giga:13,carno:8,amarga:10,spino:14,sarco:9.5,niger:9,ouran:7,anoma:.38,trilo:.09,opab:.07,hallu:.05,arthro:2.3,megan:.45,pulmo:.7,hylo:.22,coelo:3,posto:5,desma:4.8,drepa:.5,boa:12.8,carbo:2.4,kelen:2.2,parac:7.4,maia:9,oro:2.5,trood:2,eini:4.5,ichthy:3,plesi:3.5,dimor:1,sceli:4,woolly:4.5,rhino:3.6,clion:2.1,steppe:3,leael:1,austro:6,mutta:7,koola:3,paki:1.75,ambulo:4,doru:4.5,basilo:18};
  // how tall it stood, in metres, as it is drawn (top of the head, back or plates)
  const TALL={trex:4.6,tri:3,anky:1.8,pachy:1.8,steg:4,brachi:12,allo:3.4,diplo:5,raptor:.8,proto:.9,theri:4.8,ovi:1.1,para:4,styra:2.4,gorgo:3.4,strut:2.3,tylo:2.9,elasmo:4.2,arche:2.7,ptera:2.6,mam:4,saber:1.1,wolf:1,sloth:1.7,dime:1.6,eryo:.6,boom:.35,coty:1.4,dunk:1.5,titan:1.3,clado:.6,cten:.6,micro:.35,sino:.4,yuty:3,psit:.9,argen:14,giga:4.4,carno:3.2,amarga:4,spino:4.6,sarco:1.5,niger:3,ouran:3.4,anoma:.12,trilo:.03,opab:.025,hallu:.03,arthro:.35,megan:.3,pulmo:.35,hylo:.06,coelo:1.2,posto:2.1,desma:1.5,drepa:.25,boa:2.4,carbo:1.2,kelen:3,parac:5.6,maia:4,oro:1,trood:1.1,eini:2.2,ichthy:1.1,plesi:1.6,dimor:.6,sceli:1.7,woolly:3.3,rhino:1.8,clion:1.2,steppe:2,leael:.5,austro:2.2,mutta:3,koola:.5,paki:.6,ambulo:.8,doru:1,basilo:2};
  const len=id=>+facts(id).lengthM||LEN[id]||6,mya=id=>{const m=+facts(id).mya||siteOf(id).mya;return m<1?2:m<70&&m>63?68.5:m;};// (the last ones lived 68 to 66 million years ago: a little before the rock; the Ice Age ones stand just before now)
  const asp=id=>{try{return DinoArt.aspect(id)||2;}catch(e){return 2;}};
  const blob=(c,o,id,col)=>{const w=asp(id)*o.h;c.fillStyle=col;c.beginPath();c.ellipse(o.x,o.y-o.h*.5,w*.42,o.h*.42,0,0,6.3);c.fill();};
  const drawD=(c,id,o)=>{c.save();try{DinoArt.draw(c,id,o);}catch(e){c.restore();c.save();blob(c,o,id,"#79b36a");}c.restore();};
  const shade=(c,id,o)=>{c.save();try{DinoArt.silhouette(c,id,o);}catch(e){c.restore();c.save();blob(c,o,id,o.color);}c.restore();};
  const prop=(c,n,x,y,h,t)=>{c.save();try{DinoScene.prop(c,n,{x,y,h,t:t||0});}catch(e){}c.restore();};
  const snd=(n,alt)=>{try{DinoSfx.play(n);}catch(e){try{Sound.sfx[alt||"pop"]();}catch(x){}}};
  const voice=(id,m)=>{try{DinoSfx.voice(id,m||"roar");}catch(e){try{Sound.sfx.cry("roar");}catch(x){}}};
  const music=n=>{try{DinoSfx.music(n);}catch(e){}},hush=()=>{try{DinoSfx.stop();}catch(e){}};
  const html=(h,s)=>{h=String(h||"");return !h?"":h.charAt(0)==="<"?h:`<img alt="" src="${h}"${s?` width="${s}"`:""}>`;};
  const rr=(c,x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();};
  const box=(c,x,y,w,h,r,f,l)=>{rr(c,x,y,w,h,r);c.fillStyle=f;c.fill();if(l){c.strokeStyle=INK;c.lineWidth=l;c.stroke();}};
  const text=(c,s,x,y,z,col,edge)=>{c.font=`900 ${Math.round(z)}px ${F}`;c.textAlign="center";c.textBaseline="middle";c.lineJoin="round";if(edge){c.strokeStyle=edge;c.lineWidth=Math.max(4,z*.22);c.strokeText(s,x,y);}c.fillStyle=col;c.fillText(s,x,y);};
  const paintOf=id=>rec(id).paint||{c:0,p:0};
  function style(){if(document.getElementById("dnCss")||document.getElementById("dnBookCss"))return;const e=document.createElement("style");e.id="dnBookCss";e.textContent=css;document.head.appendChild(e);}
  // an explorer kid, h px tall with the feet on (x,y): for true scale, so no big hat
  function kid(c,x,y,h,wave,n){
    const u=h/24,S=["#e2572b","#2f8fd0","#5fb35b","#d14c8e","#7b5be0"][(n||0)%5];c.save();c.translate(x,y);c.scale(u,u);c.lineCap="round";
    c.strokeStyle="#3a4a7a";c.lineWidth=3;c.beginPath();c.moveTo(-1.8,-8);c.lineTo(-2,-1.4);c.moveTo(1.8,-8);c.lineTo(2,-1.4);c.stroke();
    c.strokeStyle="#c98a5e";c.lineWidth=2.2;c.beginPath();c.moveTo(-3,-13.5);c.lineTo(-5,-9);c.moveTo(3,-13.5);if(wave)c.lineTo(6,-17-Math.sin(wave*9)*1.6);else c.lineTo(5,-9);c.stroke();
    box(c,-3.6,-15.4,7.2,8.4,2.4,S);c.fillStyle="#e0a578";c.beginPath();c.arc(0,-19.2,4,0,6.3);c.fill();
    c.fillStyle="#4a2f1c";c.beginPath();c.arc(0,-20,4.2,3.14,6.29);c.fill();c.fillStyle=INK;c.beginPath();c.arc(-1.4,-18.8,.6,0,6.3);c.arc(1.6,-18.8,.6,0,6.3);c.fill();c.restore();}
  // a school bus: 11 m long, 3.1 m tall; s = px in a metre
  function bus(c,x,y,s,roll){
    c.save();c.translate(x,y);c.scale(s,s);box(c,0,-3.1,9.3,2.6,.35,"#ffbe1f");box(c,9,-2.1,2,1.6,.3,"#ffbe1f");c.fillStyle="#2e2620";c.fillRect(.1,-1.35,10.7,.13);
    for(let i=0;i<6;i++)box(c,.5+i*1.25,-2.7,1,.9,.12,"#bfe8f7");box(c,8.1,-2.75,1,1.9,.12,"#bfe8f7");c.fillStyle="#e2572b";c.fillRect(10.8,-1.2,.2,.35);
    for(const w of[2,9.2]){c.save();c.translate(w,-.5);c.rotate(roll||0);c.fillStyle="#2b2b33";c.beginPath();c.arc(0,0,.55,0,6.3);c.fill();c.fillStyle="#c9ccd6";c.beginPath();c.arc(0,0,.26,0,6.3);c.fill();c.fillStyle="#2b2b33";c.fillRect(-.05,-.26,.1,.52);c.restore();}
    c.restore();}
  // ---------- the world in blocks: rough coastlines (degrees east, north), filled in squares once ----------
  const LAND=[[-168,66,-160,70,-140,70,-125,70,-110,73,-95,73,-82,73,-80,66,-94,60,-92,57,-82,55,-80,51,-78,56,-77,62,-68,60,-62,57,-56,52,-66,49,-60,46,-70,43,-75,38,-81,31,-80,25,-83,29,-90,30,-97,27,-97,22,-91,18,-87,21,-88,16,-83,10,-78,8,-82,8,-92,14,-105,20,-110,24,-114,31,-118,34,-124,40,-124,48,-133,56,-145,60,-158,56,-165,60],
    [-55,82,-30,83,-20,76,-22,70,-42,60,-52,66,-58,75],[-78,8,-72,12,-60,9,-50,1,-35,-6,-39,-15,-48,-26,-57,-36,-65,-42,-69,-52,-74,-52,-72,-35,-70,-18,-81,-5],
    [-6,35,10,37,20,32,32,31,43,12,51,12,40,-4,40,-15,33,-27,20,-35,15,-26,12,-14,9,0,8,5,-8,5,-17,14,-16,24],
    [-9,37,-9,43,-1,44,-4,48,3,51,9,54,10,58,5,60,14,68,28,71,45,67,70,73,100,77,135,73,180,70,180,66,163,60,157,51,155,59,140,59,135,54,141,47,130,42,127,35,121,39,122,30,117,23,108,21,109,12,103,10,100,14,104,1,98,9,94,17,88,22,80,15,77,8,73,18,67,25,57,26,50,30,59,23,52,16,43,13,35,29,36,36,27,37,23,37,19,42,17,39,9,44,3,43,-1,37],
    [-6,50,2,51,-1,59,-7,58,-5,54],[114,-22,122,-17,131,-12,137,-15,142,-11,146,-19,153,-27,150,-37,140,-38,131,-32,115,-34],[130,31,140,35,145,44,139,42],[109,1,117,7,118,-3,111,-4],[95,6,106,-5,102,-6],
    [131,-1,141,-2,150,-10,139,-9],[43,-16,50,-14,48,-25,44,-25],[172,-34,179,-38,171,-47,166,-46],[-24,66,-14,66,-15,63,-23,63]];
  const SPOT={hell:[-107,47],morrison:[-107,39],gobi:[103,43],alberta:[-111,51],kansas:[-100,39],tar:[-118,34],pond:[-97,35],ohio:[-82,41],china:[121,42],patag:[-69,-39],sahara:[9,17],burgess:[-117,52],joggins:[-64,46],ghost:[-106,36],cerre:[-73,11],eggmt:[-113,48],lyme:[-3,51],yukon:[-139,64],polar:[143.4,-38.8],whale:[30,29.3]};let cells=null;
  const inside=(P,x,y)=>{let r=false;for(let i=0,j=P.length-2;i<P.length;j=i,i+=2){if((P[i+1]>y)!==(P[j+1]>y)&&x<(P[j]-P[i])*(y-P[i+1])/(P[j+1]-P[i+1])+P[i])r=!r;}return r;};
  function land(){if(!cells){cells=[];for(let r=0;r<35;r++)for(let q=0;q<90;q++){const x=-178+q*4,y=82-r*4;if(LAND.some(P=>inside(P,x,y)))cells.push([q,r,(q*7+r*13)%5]);}}return cells;}
  /* ================= THE BOOK ================= */
  let G=null;
  function mount(body,args){
    style();const T=new Set(),fx=K.parts(120);let dead=false,L=null,busy=false;
    const later=(f,ms)=>{const h=setTimeout(()=>{T.delete(h);if(!dead)f();},ms);T.add(h);return h;};
    const root=document.createElement("div");root.className="dnbk";body.appendChild(root);
    const S=G={screen:"book",view:"grid",id:null,mode:"live",found:[],syl:0,scan:null,T:398,drag:null,kids:0,zoom:0,hit:null};
    const built=()=>Dino.built(),tip=(k,force)=>{const t=DinoS().tut;if(t["book_"+k]&&!force)return;t["book_"+k]=1;save();K.say(K.soft(K.dino(S.id),V[k]));};
    // ---------- the grid ----------
    function grid(){
      if(L){L.stop();L=null;}S.view="grid";S.id=null;const have=built(),list=WCV.dinos.list;
      root.innerHTML=`<div class="dnbkgrid"><div class="dnbkhead"><span>${have.length} of ${list.length}</span><span class="bar"><i style="width:${have.length/list.length*100}%"></i></span></div>
        <div class="dnbkcards">${list.map((d,i)=>{const b=rec(d.id).built;return`<button class="dnbkcard${b?"":" dark"}${b&&!rec(d.id).book?" new":""}" data-d="${d.id}" aria-label="${b?d.name:"Not found yet"}"><canvas></canvas><span class="no">${i+1}</span>${rec(d.id).book?'<span class="star">\u2B50</span>':""}<span class="nm">${b?d.short:"? ? ?"}</span></button>`;}).join("")}</div></div>`;
      root.querySelectorAll(".dnbkcard").forEach(x=>{const id=x.dataset.d,b=rec(id).built;face(x.querySelector("canvas"),id,b);
        x.onclick=()=>{if(b){snd("pop","pop");page(id);}else{x.classList.remove("wig");void x.offsetWidth;x.classList.add("wig");who(id);}};});
      tip("hello");
    }
    const SKY={hell:["#ffe3ac","#8ccf9c"],morrison:["#c9ecff","#9ed27e"],gobi:["#ffd9b8","#f0a06a"],alberta:["#cdeef0","#7fbf95"],kansas:["#a9e4f0","#4aa9c8"],tar:["#dcebf2","#c9b566"],pond:["#f6dcb8","#c4714e"],ohio:["#a9e6de","#3f8f9c"],china:["#d6e9ee","#8fae76"],patag:["#ffe2b8","#c9854f"],sahara:["#ffe9bf","#dba95e"],burgess:["#a6dcea","#4d8ea6"],joggins:["#dceccb","#7d9a62"],ghost:["#fbe3c2","#c9794f"],cerre:["#d8f0d0","#5d8f58"],eggmt:["#dcebf0","#a9a468"],lyme:["#cfe9ee","#4f9fb4"],yukon:["#d3e4f2","#f1f6fa"],polar:["#3c4f86","#7fb9a4"],whale:["#a9e4f0","#e3c98f"]};
    function face(cv,id,b){
      const r=cv.getBoundingClientRect(),W=r.width||200,H=r.height||140,c=cv.getContext("2d");cv.width=W*2;cv.height=H*2;c.scale(2,2);
      const s=b?SKY[siteOf(id).id]:["#35635a","#24443e"],g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,s[0]);g.addColorStop(1,s[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
      const h=Math.min(H*.74,W*.84/asp(id)),o={x:W/2,y:H*.92,h,t:.4,pose:"idle",dir:1};c.fillStyle="rgba(30,30,20,.2)";c.beginPath();c.ellipse(W/2,H*.92,W*.36,6,0,0,6.3);c.fill();
      if(b)drawD(c,id,Object.assign(o,{paint:paintOf(id)}));else{shade(c,id,Object.assign(o,{color:"#0c1f1b"}));text(c,"?",W/2,H*.52,54,"#ffc53d",INK);}
    }
    // a dark card: who is it? One tap goes to its dig (when its site is open)
    function who(id){
      snd("ping","soft");const open=Dino.siteOpen(WCV.dinos.sites.indexOf(siteOf(id))),el=document.createElement("div");el.className="dnbkwho";
      el.innerHTML=`<div class="in"><canvas></canvas><div class="dnbkrow">${open?`<button class="dnbtn go" data-dig>\u26CF Dig!</button>`:""}<button class="dnbtn" data-x aria-label="Close">\u2715</button></div></div>`;
      root.appendChild(el);face(el.querySelector("canvas"),id,false);K.say(open?K.soft(K.dino(id),V.locked):(WCV.dinos.lines||{}).site_locked||V.locked);
      el.onclick=e=>{if(e.target===el||e.target.closest("[data-x]")){Sound.sfx.soft();el.remove();}else if(e.target.closest("[data-dig]"))Dino.go("dig",{id});};
    }
    // ---------- one dinosaur's page ----------
    const TABS=["live","xray","size","time","place"],NAMES={live:"See it",xray:"X-ray",size:"How big",time:"When",place:"Where"};
    function page(id){
      if(L){L.stop();L=null;}talkN++;S.talk=false;try{VoicePack.stop();}catch(e){}const d=K.dino(id),f=facts(id),have=built();
      Object.assign(S,{view:"page",id,mode:"live",found:[],syl:0,scan:null,T:old(id)-2,drag:null,kids:0,zoom:0,hit:null,act:null,inT:0,won:false,era:null});
      root.querySelectorAll(".dnbkpage:not(.dnbkleaf),.dnbkgrid,.dnbkwho").forEach(x=>x.remove());
      const el=document.createElement("div");el.className="dnbkpage";const sea=d.kind==="reptile"||d.kind==="fish"||d.kind==="bug"&&d.swim,eat=d.kind?[(f.food||[])[0]||"fish"]:{meat:["meat"],plants:["fern"],both:d.id==="trood"?["meat","berry"]:["fern","egg"]}[d.diet]||["fern"];
      let pics="";eat.forEach(n=>{try{pics+=html(DinoScene.html(n,44));}catch(e){}});
      const read=f.read||"It is big and it can run.";
      el.innerHTML=`<div class="dnbkrail"><button data-grid aria-label="All dinosaurs">${I.grid}</button>${TABS.map(m=>`<button data-m="${m}" aria-label="${NAMES[m]}">${I[m]}</button>`).join("")}</div>
        <div class="dnbkstage"><canvas></canvas>${have.length>1?`<button class="dnbkflip l" aria-label="Page back">\u25C0</button><button class="dnbkflip r" aria-label="Next page">\u25B6</button>`:""}
          <div class="dnbkfood">${pics}${d.diet==="both"?d.id==="trood"?"meat, plants":"plants, eggs":sea?eat[0]:d.diet}</div><div class="dnbkover"></div></div>
        <div class="dnbkpan"><div class="dnbkname"><h2>${esc(d.name)}</h2><div class="dnbksyl">${DinoLab.chunks(d).map((s,i)=>`<button data-s="${i}">${esc(s)}</button>`).join("")}</div></div>
          <div class="dnbkread"><div class="btext${read.length>40?" sm":""}">${read.split(" ").map(w=>`<span class="bw">${esc(w)}</span>`).join(" ")}</div><div class="dnbkrow" data-row></div></div></div>`;
      root.insertBefore(el,root.firstChild);try{Books.wireWords(el.querySelector(".btext"));}catch(e){}
      el.querySelector("[data-grid]").onclick=()=>{Sound.sfx.soft();grid();};
      el.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>look(b.dataset.m));
      el.querySelectorAll(".dnbkflip").forEach(b=>b.onclick=()=>flip(b.classList.contains("r")?1:-1));
      el.querySelectorAll("[data-s]").forEach(b=>b.onclick=()=>syl(+b.dataset.s));
      // a sideways swipe on the paper turns the page too
      let sx=null;const pan=el.querySelector(".dnbkpan");pan.addEventListener("pointerdown",e=>{sx=[e.clientX,e.clientY];});
      pan.addEventListener("pointerup",e=>{if(!sx)return;const dx=e.clientX-sx[0],dy=e.clientY-sx[1];sx=null;if(Math.abs(dx)>90&&Math.abs(dx)>Math.abs(dy)*2)flip(dx<0?1:-1);});
      sylPaint();row(true);stage(el.querySelector("canvas"));look("live",true);
    }
    const q=s=>root.querySelector(".dnbkpage:not(.dnbkleaf) "+s),qa=s=>root.querySelectorAll(".dnbkpage:not(.dnbkleaf) "+s);
    // turn the page: a copy of the old page swings away over the new one
    function flip(dir){
      const l=built();if(busy||S.view!=="page"||l.length<2)return;busy=true;const nx=l[(l.indexOf(S.id)+dir+l.length)%l.length],old=q("").parentNode?root.querySelector(".dnbkpage:not(.dnbkleaf)"):null;
      if(!old){busy=false;return;}
      const leaf=old.cloneNode(true),a=old.querySelector("canvas"),b=leaf.querySelector("canvas");b.width=a.width;b.height=a.height;b.getContext("2d").drawImage(a,0,0);
      leaf.classList.add("dnbkleaf");if(dir<0)leaf.classList.add("r");leaf.style.transform=old.style.transform;root.appendChild(leaf);snd("whoosh","pop");page(nx);
      // the old page stays put until the new one has painted itself once (a new place takes a moment), then it swings
      later(()=>{S.inT=0;leaf.style.transform=`rotateY(${dir>0?-100:100}deg)`;later(()=>{leaf.remove();busy=false;},660);},90);
    }
    // ---------- the name in parts ----------
    function sylPaint(){qa("[data-s]").forEach(b=>{const i=+b.dataset.s;b.className=i<S.syl?"did":i===S.syl?"nx":"";});}
    function syl(i){
      const d=K.dino(S.id),sy=DinoLab.says(d),n=sy.length;if(S.syl>=n)S.syl=0;K.say(sy[i],.85);
      if(i!==S.syl){Sound.sfx.soft();sylPaint();return;}
      S.syl++;snd("pop","pop");sylPaint();
      if(S.syl===n){const id=S.id;later(()=>{if(S.id!==id)return;K.say(d.name);act("happy",1.6);sparkle();snd("sparkle","win");},700);}
    }
    // ---------- the sentence he reads, and the three secrets ----------
    function row(fresh){
      const el=q("[data-row]"),x=rec(S.id),done=x.book;if(!Array.isArray(x.sec))x.sec=[];
      el.innerHTML=(done?`<button class="dnbkgo hear" data-hear aria-label="Hear about it" style="padding:6px 16px"><span style="display:block;width:44px;height:44px">${I.ear}</span></button>`:`<button class="dnbkgo" data-read disabled><i></i><b>\u2713 I read it!</b></button>`)+
        [0,1,2].map(i=>`<button class="dnbkseal${done?x.sec.indexOf(i)>=0?" did":" ok":""}" data-k="${i}" aria-label="Secret ${i+1}">${done?I["s"+i]:I.lock}</button>`).join("");
      el.querySelectorAll("[data-k]").forEach(b=>b.onclick=()=>secret(+b.dataset.k,b));
      const h=el.querySelector("[data-hear]");if(h)h.onclick=()=>tell(facts(S.id).tell);
      const r=el.querySelector("[data-read]");if(r){const ms=Math.max(1200,q(".btext").textContent.split(" ").length*300),i=r.querySelector("i");
        later(()=>{i.style.transition=`width ${ms}ms linear`;i.style.width="100%";},30);later(()=>{if(r.isConnected)r.disabled=false;},ms);r.onclick=didRead;}
      if(fresh&&!done){const id=S.id;later(()=>{if(S.view==="page"&&S.id===id&&S.mode==="live"&&!rec(id).book)tip("read");},1500);};
    }
    function didRead(){
      const id=S.id,x=rec(id);if(x.book)return;x.book=true;K.readOne(true,2);if(x.built)Dino.star(id,2);snd("levelup","fanfare");row();sparkle();act("happy",1.8);
      const m=S.mode,t=facts(id).tell;(t?tell(t):Promise.resolve()).then(()=>{if(!dead&&S.id===id&&!S.said&&S.mode===m)K.say(V.open);});S.said=false;
    }
    let talkN=0;
    function tell(t){if(!t)return Promise.resolve();const n=++talkN;S.talk=true;return Promise.resolve(K.say(t)).then(()=>{if(n===talkN)S.talk=false;});}
    function secret(i,b){
      const x=rec(S.id);if(!x.book){b.classList.remove("wig");void b.offsetWidth;b.classList.add("wig");Sound.sfx.soft();tip("read",true);return;}
      S.said=true;const nw=x.sec.indexOf(i)<0;if(nw){x.sec.push(i);save();snd("snap","chime");b.classList.remove("ok");b.classList.add("did");const p=center(b);fx.burst(p[0],p[1],14,{colors:["#ffc53d","#ff9a7a","#fff"],shape:"star",size:9});}
      qa(".dnbkseal").forEach(y=>y.classList.remove("talk"));b.classList.add("talk");
      tell((facts(S.id).more||[])[i]).then(()=>b.classList.remove("talk"));act("happy",1.2);
    }
    // where a button is, on the stage's canvas (sparks start at its foot)
    const center=b=>{const r=b.getBoundingClientRect(),s=q("canvas").getBoundingClientRect();return[r.left+r.width/2-s.left,Math.min(s.height-12,r.top-s.top)];};
    const sparkle=()=>{if(L)for(let i=0;i<34;i++)fx.add({x:K.rnd(0,L.W),y:-10,vx:K.rnd(-30,30),vy:K.rnd(80,220),g:90,life:1.7,size:K.rnd(6,11),shape:"star",color:K.pick(["#ffc53d","#ff9a7a","#8fd694","#8fd0f0","#fff"])});};
    const act=(p,s)=>{S.act={pose:p,left:s,len:s};};
    // ---------- the stage: one canvas, five looks ----------
    function look(m,quiet){
      if(S.mode==="time"&&m!=="time")S.era=null;S.mode=m;S.t0=L?L.t:0;S.drag=null;qa("[data-m]").forEach(b=>b.classList.toggle("on",b.dataset.m===m));over("");
      qa(".dnbkfood").forEach(e=>e.style.display=m==="live"?"":"none");qa(".dnbkflip").forEach(e=>e.style.display=m==="live"||m==="size"?"":"none");if(quiet)return;Sound.sfx.pop();
      if(m==="xray"){S.scan=null;S.auto=true;bonesRow();tip("xray");}
      else if(m==="size"){S.kids=0;S.kidT=.9;S.bus={x:-12,go:1};tip("size");}
      else if(m==="time"){S.T=S.goal=old(S.id)-2;S.won=false;tip(K.dino(S.id).kind?"time2":"time");}
      else if(m==="place"){S.zoom=0;S.zoomTo=0;tip("place");}
    }
    const over=h=>{const e=q(".dnbkover");if(e)e.innerHTML=h;};
    const bonesRow=w=>over((w?`<div class="dnbkword" style="left:${S.scan>L.W/2?24:76}%">${esc(w)}</div>`:"")+`<div class="dnbkbones">${K.dino(S.id).bones.map(b=>`<span class="${S.found.indexOf(b)>=0?"on":""}">${b}</span>`).join("")}</div>`);
    const geo=(W,H)=>{const h=Math.min(H*.62,W*.74/asp(S.id));return{x:W/2,y:H*.86,h,w:h*asp(S.id)};};
    function stage(cv){
      const id=S.id,site=siteOf(id).id;S.inT=0;
      L=K.loop(cv,(c,dt,t,W,H)=>{S.inT+=dt;if(S.act&&(S.act.left-=dt)<=0)S.act=null;
        ({live,xray,size,time,place})[S.mode](c,dt,t,W,H,id,site);fx.draw(c,dt);});
      S.t0=0;let st=null;
      K.ptr(cv,{down(x,y){st={x,y,t:L.t,mv:0};press(x,y);},move(x,y,dx,dy){if(!st)return;st.mv+=Math.abs(dx)+Math.abs(dy);dragTo(x,y,dx);
          if(S.mode==="live"||S.mode==="size"){const p=root.querySelector(".dnbkpage:not(.dnbkleaf)");if(p&&built().length>1&&!S.drag)p.style.transform=`rotateY(${K.clamp((x-st.x)*.045,-13,13)}deg)`;}},
        up(x,y){if(!st)return;const dx=x-st.x,tap=st.mv<14,sw=!S.drag&&(S.mode==="live"||S.mode==="size")&&Math.abs(dx)>W0()*.13;const p=root.querySelector(".dnbkpage:not(.dnbkleaf)");st=null;if(S.drag==="pod"&&!S.won&&Math.abs(S.goal-mya(S.id))<8)S.goal=mya(S.id);S.drag=null;
          if(sw&&built().length>1)flip(dx<0?1:-1);else if(tap)poke(x,y);if(p&&p.isConnected){p.style.transition="transform .25s";p.style.transform="";setTimeout(()=>{p.style.transition="";},260);}}});
    }
    const W0=()=>L?L.W:600;
    function world(c,W,H,site,t){c.save();try{DinoScene.world(c,(site==="kansas"||site==="lyme"||site==="whale")&&!K.dino(S.id).swim?(site==="lyme"?"isle":site==="whale"?"sahara":"shore"):site,W,H,{t,cam:t*0,ground:H*.8,time:.35});}catch(e){c.restore();c.save();const s=SKY[site],g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,s[0]);g.addColorStop(.8,"#fff3d2");g.addColorStop(.8,s[1]);g.addColorStop(1,"#6fa35c");c.fillStyle=g;c.fillRect(0,0,W,H);}c.restore();}
    const shadow=(c,x,y,w)=>{c.fillStyle="rgba(20,30,20,.25)";c.beginPath();c.ellipse(x,y,w,Math.max(4,w*.06),0,0,6.3);c.fill();};
    // alive: it walks in, then stands there; a tap gets a roar, then other poses
    const POSES=["roar","happy","power","jump","eat"];
    function live(c,dt,t,W,H,id,site){
      world(c,W,H,site,t);const g=geo(W,H),k=Math.min(1,S.inT/1.3),x=K.lerp(-g.w*.6,g.x,K.ease.out(k)),a=S.act;
      const sh=a&&a.pose==="roar"&&!K.calm()?Math.sin(t*70)*3*(a.left/a.len):0;c.save();c.translate(sh,0);shadow(c,x,g.y,g.w*.4);
      const o={x,y:g.y,h:g.h,t,pose:k<1?"walk":a?a.pose:"idle",dir:1,paint:paintOf(id)};drawD(c,id,o);c.restore();
      if(a&&a.pose==="roar"||S.talk){let m=null;try{m=DinoArt.mouth(id,o);}catch(e){}m=m||{x:x+g.w*.4,y:g.y-g.h*.8};
        for(let i=0;i<3;i++){const z=((t*1.6+i/3)%1);c.strokeStyle=`rgba(255,255,255,${.85*(1-z)})`;c.lineWidth=S.talk?4:7;c.lineCap="round";c.beginPath();c.arc(m.x,m.y,(S.talk?.12:.22)*g.h*(.4+z*1.8),-.6,.6);c.stroke();}}
      // the first time: a ring where to tap
      if(!S.act&&k>=1&&!DinoS().tut.book_roar){const z=(t*1.1)%1;c.strokeStyle=`rgba(255,255,255,${1-z})`;c.lineWidth=6;c.beginPath();c.arc(g.x,g.y-g.h*.5,18+z*46,0,6.3);c.stroke();}
    }
    // X-ray: the window he drags shows the bones in the same place as the living animal
    function scanBox(W,H){const w=K.clamp(W*.3,150,270),h=H*.8;return{x:S.scan-w/2,y:H*.07,w,h};}
    function xray(c,dt,t,W,H,id,site){
      world(c,W,H,site,t);const g=geo(W,H),o={x:g.x,y:g.y-H*.05,h:g.h,t:.4,pose:"idle",dir:1,paint:paintOf(id)};shadow(c,g.x,o.y,g.w*.4);drawD(c,id,o);
      if(S.auto)S.scan=K.lerp(g.x-g.w*.5,g.x+g.w*.5,.5-.5*Math.cos((L.t-S.t0)*1.1));if(S.scan==null)S.scan=W/2;
      const b=scanBox(W,H);c.save();rr(c,b.x,b.y,b.w,b.h,24);c.clip();c.fillStyle="#06263f";c.fillRect(b.x,b.y,b.w,b.h);
      c.strokeStyle="rgba(111,214,255,.16)";c.lineWidth=1;c.beginPath();for(let x=0;x<W;x+=26){c.moveTo(x,b.y);c.lineTo(x,b.y+b.h);}for(let y=b.y;y<b.y+b.h;y+=26){c.moveTo(b.x,y);c.lineTo(b.x+b.w,y);}c.stroke();
      shade(c,id,Object.assign({},o,{color:"rgba(90,190,235,.26)"}));const words=K.dino(id).bones;
      c.save();try{DinoArt.skeleton(c,id,Object.assign({},o,{have:words,ghost:false,paint:null}));}catch(e){}c.restore();
      words.forEach((w,i)=>{const p=bone(id,w,o,i);if(S.found.indexOf(w)<0){c.strokeStyle=`rgba(255,226,130,${.55+.4*Math.sin(t*4+i)})`;c.lineWidth=4;c.beginPath();c.arc(p.x,p.y,20+Math.sin(t*4+i)*3,0,6.3);c.stroke();}
        else{c.fillStyle="#ffc53d";c.beginPath();c.arc(p.x,p.y,8,0,6.3);c.fill();}});
      if(S.hit){const p=bone(id,S.hit.w,o,0);S.hit.t+=dt;const z=Math.min(1,S.hit.t/.5);c.strokeStyle=`rgba(255,197,61,${1-z})`;c.lineWidth=9;c.beginPath();c.arc(p.x,p.y,20+z*70,0,6.3);c.stroke();}
      const ly=b.y+((t*.45)%1)*b.h;c.fillStyle="rgba(140,235,255,.35)";c.fillRect(b.x,ly,b.w,5);c.restore();
      c.strokeStyle=INK;c.lineWidth=13;rr(c,b.x,b.y,b.w,b.h,24);c.stroke();c.strokeStyle="#6fd6ff";c.lineWidth=6;c.stroke();
      // the grip, so a finger knows where to hold it
      for(const x of[b.x,b.x+b.w]){box(c,x-12,b.y+b.h/2-34,24,68,12,"#ffc53d",4);c.fillStyle=INK;for(let i=-1;i<2;i++)c.fillRect(x-5,b.y+b.h/2+i*13-2,10,4);}
    }
    function bone(id,w,o,i){let p=null;try{p=DinoArt.bonePos(id,w,o);}catch(e){}return p&&isFinite(p.x)?p:{x:o.x+(i-2)*o.h*.3,y:o.y-o.h*.5,size:50};}
    // how big: everything at one scale; kids climb up on each other beside it, and a school bus drives in below
    function scale(W,H,id){const a=asp(id),m=len(id),k=K.clamp(TALL[id]/(m/a),.6,1.2),tall=m/a*k,s=Math.min(W*.8/Math.max(m+1.6,11.4),H*.84/(Math.max(tall,2.4)+4.8)),h=m/a*s,w=m*s,x0=(W-Math.max(w+1.6*s,11.2*s))/2;return{s,h,w,x0,y:H*.93-3.9*s,y2:H*.95,kid:1.2*s,n:Math.max(1,Math.round(tall/1.2)),k};}
    const tiny=id=>len(id)<.75,CRAYON=.09;
    function crayon(c,x,y,w,col){const h=w*.115;c.lineJoin="round";c.strokeStyle=INK;c.lineWidth=Math.max(2.5,w*.018);c.fillStyle=col;c.beginPath();c.moveTo(x+w*.98,y-h*.22);c.lineTo(x+w*.98,y+h*.22);c.lineTo(x+w*.84,y+h*.5);c.lineTo(x+w*.84,y-h*.5);c.closePath();c.fill();c.stroke();rr(c,x+w*.02,y-h/2,w*.82,h,h*.16);c.fill();c.stroke();c.fillStyle="rgba(255,255,255,.38)";c.fillRect(x+w*.1,y-h*.28,w*.66,h*.18);c.fillStyle=INK;c.globalAlpha*=.55;c.fillRect(x+w*.12,y-h/2,w*.018,h);c.fillRect(x+w*.75,y-h/2,w*.018,h);c.globalAlpha/=.55;}
    // a child's hand, h px from the wrist to the tip of the middle finger, held up
    function palm(c,x,y,h){const u=h/100;c.save();c.translate(x,y);c.scale(u,u);c.lineJoin=c.lineCap="round";const F1=[[-21,-52,-29,-80],[-8,-56,-10,-95],[6,-56,8,-92],[19,-50,25,-78]],go=(w,k)=>{c.strokeStyle=k;c.lineWidth=w;F1.forEach(f=>{c.beginPath();c.moveTo(f[0],f[1]+10);c.lineTo(f[2],f[3]);c.stroke();});c.beginPath();c.moveTo(-22,-22);c.quadraticCurveTo(-38,-34,-44,-52);c.stroke();};
      go(17,INK);c.fillStyle="#e0a578";c.strokeStyle=INK;c.lineWidth=4;rr(c,-26,-60,52,60,20);c.fill();c.stroke();go(12.5,"#e0a578");c.strokeStyle="rgba(140,80,50,.45)";c.lineWidth=2;c.beginPath();c.moveTo(-14,-38);c.quadraticCurveTo(2,-46,19,-40);c.moveTo(-16,-28);c.quadraticCurveTo(-4,-30,4,-14);c.stroke();rr(c,-24,-7,48,16,5);c.fillStyle="#e2572b";c.fill();c.strokeStyle=INK;c.lineWidth=4;c.stroke();c.restore();}
    function scaleT(W,H,id){const m=len(id),a=asp(id),n=Math.ceil(m/CRAYON-.15),w0=Math.max(m,n*CRAYON),s=Math.min(W*.86/(w0+.13),H*.42/Math.max(m/a,.13)),x0=(W-(w0+.13)*s)/2;return{s,n,w:m*s,h:m/a*s,x0,xh:x0+(w0+.075)*s,y:H*.6,yc:H*.6+Math.max(26,CRAYON*s*.11),y2:H*.95,bs:s*.0095};}
    function sizeT(c,dt,t,W,H,id){
      const z=scaleT(W,H,id);c.fillStyle="#e9c48f";c.fillRect(0,0,W,H);c.strokeStyle="rgba(150,95,45,.28)";c.lineWidth=3;for(let i=0;i<7;i++){c.beginPath();c.moveTo(0,H*(i+.5)/7);c.bezierCurveTo(W*.3,H*(i+.5)/7+10,W*.6,H*(i+.5)/7-12,W,H*(i+.5)/7+4);c.stroke();}
      box(c,W*.03,H*.05,W*.94,z.yc+H*.07-H*.05,14,"#fffdf4",4);c.strokeStyle="rgba(47,143,208,.2)";c.lineWidth=1.5;c.beginPath();const gs=z.s*.01*(z.s<700?5:1);for(let x=z.x0-Math.floor((z.x0-W*.04)/gs)*gs;x<W*.96;x+=gs){c.moveTo(x,H*.06);c.lineTo(x,z.yc+H*.06);}for(let y=z.y;y>H*.06;y-=gs){c.moveTo(W*.04,y);c.lineTo(W*.96,y);}c.stroke();
      shadow(c,z.x0+z.w/2,z.y,z.w*.42);drawD(c,id,{x:z.x0+z.w/2,y:z.y,h:z.h,t,pose:S.act?S.act.pose:"idle",dir:1,paint:paintOf(id)});palm(c,z.xh,z.y+6,z.s*.13);
      if(S.kids<z.n){S.kidT-=dt;if(S.kidT<=0){S.kids++;S.kidT=.45;S.pop=1;snd("pop","pop");if(S.kids===z.n)later(()=>snd("sparkle","chime"),150);}}
      S.pop=Math.max(0,(S.pop||0)-dt*5);for(let i=0;i<S.kids;i++)crayon(c,z.x0+i*CRAYON*z.s,z.yc-(i===S.kids-1?S.pop*14:0),CRAYON*z.s,["#e2572b","#2f8fd0","#5fb35b","#d14c8e","#7b5be0"][i%5]);
      if(S.kids)text(c,S.kids+(S.kids===1?" crayon":" crayons"),K.clamp(z.x0+S.kids*CRAYON*z.s/2,80,W-90),z.yc+Math.max(26,CRAYON*z.s*.06)+16,28+S.pop*8,"#fff",INK);
      const B=S.bus;if(B.go){B.x+=dt*(B.x<0?Math.max(2,-B.x*2.4):B.go>1?9+B.x*.6:0);if(B.go===1&&B.x>=-.05){B.x=0;B.go=0;}if(B.go>1&&B.x*z.bs>W){B.x=-13;B.go=1;}}bus(c,z.x0+B.x*z.bs,z.y2,z.bs,B.x*1.8);
      const n=Math.round(len(id)*39.37);text(c,n+(n===1?" inch":" inches"),W/2,H*.05+26,24,"#ffe08a",INK);
    }
    function size(c,dt,t,W,H,id){
      if(tiny(id))return sizeT(c,dt,t,W,H,id);
      const z=scale(W,H,id);const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,"#bfe6f7");g.addColorStop(1,"#eef9e4");c.fillStyle=g;c.fillRect(0,0,W,H);
      c.strokeStyle="rgba(47,143,208,.17)";c.lineWidth=1.5;c.beginPath();for(let x=z.x0%z.s;x<W;x+=z.s){c.moveTo(x,0);c.lineTo(x,H);}for(let y=z.y%z.s;y<H;y+=z.s){c.moveTo(0,y);c.lineTo(W,y);}c.stroke();
      c.fillStyle="#8fce7c";c.fillRect(0,z.y,W,H);c.fillStyle="#5d6470";c.fillRect(0,z.y2-1.9*z.s,W,H);c.fillStyle="#ffe08a";for(let x=((-t*0)%60);x<W;x+=60)c.fillRect(x,z.y2-.18*z.s,32,Math.max(3,.12*z.s));
      shadow(c,z.x0+z.w/2,z.y,z.w*.42);// the drawing is chunkier than the real animal: pressed to its true height here, where size is the point
      c.save();c.translate(z.x0+z.w/2,z.y);c.scale(1,z.k);drawD(c,id,{x:0,y:0,h:z.h,t,pose:S.act?S.act.pose:"idle",dir:1,paint:paintOf(id)});c.restore();
      // the kids: one more every so often until they reach the top
      if(S.kids<z.n){S.kidT-=dt;if(S.kidT<=0){S.kids++;S.kidT=Math.max(.16,.42-S.kids*.02);S.pop=1;snd("pop","pop");if(S.kids===z.n){later(()=>snd("sparkle","chime"),150);S.kidEnd=1;}}}
      S.pop=Math.max(0,(S.pop||0)-dt*5);const kx=Math.min(W-34,z.x0+z.w+.8*z.s);
      for(let i=0;i<S.kids;i++)kid(c,kx+Math.sin(t*2+i*.5)*i*.25,z.y-i*z.kid*.98+(i===S.kids-1?-S.pop*14:0),z.kid,i===S.kids-1?t:0,i);
      if(S.kids)text(c,S.kids+(S.kids===1?" kid":" kids"),K.clamp(kx,58,W-62),Math.max(26,z.y-S.kids*z.kid-24),30+S.pop*10,"#fff",INK);
      const B=S.bus;if(B.go){B.x+=dt*(B.x<0?Math.max(2,-B.x*2.4):B.go>1?9+B.x*.6:0);if(B.go===1&&B.x>=-.05){B.x=0;B.go=0;}if(B.go>1&&B.x*z.s>W){B.x=-13;B.go=1;}}
      bus(c,z.x0+B.x*z.s,z.y2,z.s,B.x*1.8);
      // its length, on a tape
      const ty=z.y+.42*z.s+8;c.strokeStyle=INK;c.lineWidth=4;c.beginPath();c.moveTo(z.x0,ty);c.lineTo(z.x0+z.w,ty);c.moveTo(z.x0,ty-9);c.lineTo(z.x0,ty+9);c.moveTo(z.x0+z.w,ty-9);c.lineTo(z.x0+z.w,ty+9);c.stroke();
      text(c,Math.round(len(id)*3.28)+" feet",z.x0+Math.max(z.w/2,44),ty,23,"#ffe08a",INK);
    }
    // when: the machine slides along the real scale of years, and the land outside scrolls past
    const old=id=>mya(id)>400?540:400,ERA=[{k:"camb",n:"Cambrian",a:540,b:485,s:["#6fb7cf","#d6eef0","#a08a72"]},{k:"ordo",n:"Ordovician",a:485,b:444,s:["#7cc4c8","#dcf0e2","#a3957a"]},{k:"silu",n:"Silurian",a:444,b:419,s:["#86c9c6","#e0f1dc","#8a9a74"]},{k:"devo",n:"Devonian",a:419,b:359,s:["#8ccfd6","#e2f2dc","#6f9a72"]},{k:"carb",n:"Carboniferous",a:359,b:299,s:["#a4cf9c","#eaf2c8","#4f8a4c"]},{k:"perm",n:"Permian",a:299,b:252,s:["#e9b48c","#f8e6c0","#b4644a"]},{k:"tria",n:"Triassic",a:252,b:201,s:["#f6b98a","#ffe2b8","#c98a55"]},{k:"jura",n:"Jurassic",a:201,b:145,s:["#8fd8e8","#e4f8d8","#5f9e56"]},{k:"cret",n:"Cretaceous",a:145,b:66.6,s:["#7fc4ef","#ffeecb","#79ad52"]},
      {k:"rock",n:"Space rock!",a:66.6,b:63,s:["#5b2434","#ff8a4a","#6a4636"]},{k:"fur",n:"After",a:63,b:3.4,s:["#a8d4ea","#f4f6e8","#9cb96a"]},{k:"ice",n:"Ice Age",a:3.4,b:1,s:["#b9d6e8","#f2f8fb","#b7ad6c"]},{k:"now",n:"Now",a:1,b:-1,s:["#7fc8f4","#e9f7ff","#74bf62"]}];
    const eraAt=T=>ERA.find(e=>T<=e.a&&T>e.b)||ERA[0],PX=42;
    const tx=(T,W)=>W*.08+(old(S.id)-T)/old(S.id)*W*.84;
    const mix=(a,b,k)=>{const p=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16)),x=p(a),y=p(b);return`rgb(${x.map((v,i)=>Math.round(K.lerp(v,y[i],k))).join(",")})`;};
    const mod=(a,b)=>((a%b)+b)%b;
    function time(c,dt,t,W,H,id){
      const OLD=old(id);
      const was=S.T;S.T=K.lerp(S.T,S.goal,1-Math.pow(.0008,dt));if(Math.abs(S.T-S.goal)<.02)S.T=S.goal;const spd=Math.abs(S.T-was)/Math.max(dt,.001),e=eraAt(S.T),gy=H*.68;
      S.sky=S.sky||e.s.slice();const kk=Math.min(1,dt*6);S.skyK=S.skyE===e?Math.min(1,(S.skyK||0)+kk):(S.skyP=S.skyE||e,S.skyE=e,0);const s=e.s.map((x,i)=>mix((S.skyP||e).s[i],x,S.skyK));
      const g=c.createLinearGradient(0,0,0,gy);g.addColorStop(0,s[0]);g.addColorStop(1,s[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
      const X=T=>W/2+(S.T-T)*PX;// where a time stands outside
      c.fillStyle="rgba(255,255,255,.35)";for(let i=0;i<5;i++){const x=mod(i*W/3.5-(OLD-S.T)*PX*.12,W+240)-120;c.beginPath();c.ellipse(x,H*(.12+.05*(i%3)),58,16,0,0,6.3);c.fill();}
      c.fillStyle="rgba(60,70,60,.22)";c.beginPath();c.moveTo(0,gy);for(let x=0;x<=W;x+=24){const u=(x+(OLD-S.T)*PX*.3)*.012;c.lineTo(x,gy-H*(.12+.07*Math.sin(u)+.035*Math.sin(u*2.7)));}c.lineTo(W,gy);c.fill();
      c.fillStyle=s[2];c.fillRect(0,gy,W,H-gy);
      // plants of each time, on the scrolling land: flowers only come in the Cretaceous
      const P={camb:["rock"],ordo:["rock"],silu:["rock","moss","rock"],devo:["treefern","horsetail","rock","treefern"],carb:["treefern","horsetail","fern","treefern","horsetail"],perm:["fern","horsetail","conifer","rock","horsetail"],tria:["fern","horsetail","rock","volcano"],jura:["conifer","cycad","fern","ginkgo"],cret:["conifer","flower","fern","ginkgo","flower"],rock:["rock"],fur:["bush","flower","rock"],ice:["conifer","bush","rock"],now:["flower","bush"]};
      for(let i=Math.floor((OLD-S.T-W/2/PX)/4)-1;i<(OLD-S.T+W/2/PX)/4+1;i++){const T=OLD-2-i*4;if(T<1||T>OLD||(T<72&&T>62))continue;const ee=eraAt(T),l=P[ee.k],n=l[mod(i,l.length)],big=n==="conifer"||n==="ginkgo"||n==="treefern"?.4:n==="volcano"?.34:n==="flower"?.09:.15;prop(c,n,X(T),gy+4+mod(i*7,3)*6,H*big,t);}
      // the dinosaurs at their own times: his own dinosaur in the middle of its time, one of each other site near it
      const near=[];WCV.dinos.sites.forEach(z=>{if(z.dinos.indexOf(id)<0){const o=z.dinos.find(i=>rec(i).built)||z.dinos[0];near.push(o);}});
      near.concat([id]).forEach(o=>{const x=X(mya(o)),a=asp(o),h=Math.min(H*(o===id?.36:.24),W*(o===id?.42:.26)/a);if(x<-h*a||x>W+h*a)return;const u={x,y:gy+(o===id?16:4),h,t,dir:x<W/2?1:-1};
        if(rec(o).built)drawD(c,o,Object.assign(u,{pose:o===id&&S.won?"happy":"idle",paint:paintOf(o)}));else shade(c,o,Object.assign(u,{color:"rgba(35,45,40,.6)"}));
        if(K.dino(o).swim){// a swimmer is in its bit of sea
          const w=h*a*.62,y=u.y-h*.22;c.fillStyle="rgba(47,143,192,.62)";c.beginPath();c.moveTo(x-w,y);for(let i=0;i<=16;i++)c.lineTo(x-w+w*i/8,y+Math.sin(i*1.3+t*2.4)*3);c.quadraticCurveTo(x+w*1.02,u.y+h*.2,x,u.y+h*.22);c.quadraticCurveTo(x-w*1.02,u.y+h*.2,x-w,y);c.fill();c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=3;c.beginPath();for(let i=0;i<=16;i++)c.lineTo(x-w+w*i/8,y+Math.sin(i*1.3+t*2.4)*3);c.stroke();}});
      // people and a bus, right at the end of the road
      if(X(0)<W*1.6){const x=X(0)+W*.16;c.fillStyle="#f7f0e2";box(c,x+60,gy-H*.16,H*.17,H*.16,4,"#ffd9a0",4);c.fillStyle="#d2452f";c.beginPath();c.moveTo(x+50,gy-H*.155);c.lineTo(x+60+H*.085,gy-H*.25);c.lineTo(x+70+H*.17,gy-H*.155);c.closePath();c.fill();c.stroke();kid(c,x-20,gy+12,H*.13,t,0);kid(c,x+26,gy+16,H*.12,0,1);bus(c,x+90,gy+H*.09,H*.028,0);}
      // the space rock
      const r=1-Math.min(1,Math.abs(S.T-64.8)/3.5);if(r>0){const q1=K.clamp((67.4-S.T)/2,0,1),ax=K.lerp(W*.95,W*.6,q1),ay=K.lerp(-40,gy-10,q1);if(q1<1){c.strokeStyle="#ffcf5a";c.lineCap="round";for(let i=5;i>0;i--){c.globalAlpha=.16*i;c.lineWidth=46-i*5;c.beginPath();c.moveTo(ax,ay);c.lineTo(ax+i*26,ay-i*30);c.stroke();}c.globalAlpha=1;c.fillStyle="#5a4236";c.beginPath();c.arc(ax,ay,24,0,6.3);c.fill();c.strokeStyle=INK;c.lineWidth=4;c.stroke();}
        else{for(let i=0;i<3;i++){c.strokeStyle=`rgba(255,226,130,${r*.6})`;c.lineWidth=10;c.beginPath();c.arc(W*.6,gy,(30+i*60+((t*60)%60)),3.14,6.28);c.stroke();}if(Math.random()<.5)fx.add({x:W*.6+K.rnd(-30,30),y:gy,vx:K.rnd(-160,160),vy:K.rnd(-330,-120),g:360,life:1,size:K.rnd(5,12),color:K.pick(["#ff8a4a","#ffcf5a","#5a4236"]),shape:"chip"});}}
      if(S.eraN!==e.k){S.eraN=e.k;if(e.k==="rock"){snd("bigstep","rumble");}}
      // the track
      const ty=H*.86,th=26,z=K.clamp(W*.026,12,22);rr(c,tx(OLD,W)-5,ty-th/2-5,W*.84+10,th+10,18);c.fillStyle=INK;c.fill();
      ERA.forEach(q1=>{if(q1.b>=OLD||q1.k==="rock"||q1.k==="ice"||q1.k==="now")return;const a=tx(Math.min(q1.a,OLD),W),b=tx(Math.max(q1.b,q1.k==="fur"?0:66),W);c.fillStyle={camb:"#c9a27c",ordo:"#8fb8d8",silu:"#b7a6dc",devo:"#58b9b0",carb:"#a7c45c",perm:"#d98a76",tria:"#f2a05e",jura:"#7cc98a",cret:"#6fb6ea",fur:"#d9c7a4"}[q1.k];c.fillRect(a,ty-th/2,b-a,th);const fz=Math.min(z*.86,(b-a)/q1.n.length*1.62);if(q1.k!=="fur"&&fz>=9)text(c,q1.n,(a+b)/2,ty+1,fz,INK);});
      const mx=tx(mya(id),W),gl=.5+.5*Math.sin(t*5);c.strokeStyle=`rgba(255,240,150,${.5+gl*.5})`;c.lineWidth=5+gl*5;rr(c,mx-15,ty-th/2-7,30,th+14,10);c.stroke();
      const mh=Math.min(34,54/asp(id));shadeBadge(c,id,mx,ty+th/2+30,mh);
      c.fillStyle="#5a4236";c.beginPath();c.arc(tx(66,W),ty,12,0,6.3);c.fill();c.strokeStyle="#ffcf5a";c.lineWidth=3;c.stroke();kid(c,tx(0,W)+2,ty+15,30,0,1);
      pod(c,tx(S.T,W),ty-6,K.clamp(W*.07,46,62),t,spd);
      text(c,e.n,W/2,H*.09,K.clamp(W*.07,30,52),"#fff",INK);if(S.T>=1)text(c,e.k==="ice"?"20,000 years ago":Math.round(S.T)+" million years ago",W/2,H*.09+K.clamp(W*.055,28,42),K.clamp(W*.032,17,24),"#ffe08a",INK);
      // it stops: say this time (once each time he comes to it); its own time is the goal
      if(!S.drag&&spd<2){const hit=Math.abs(S.T-mya(id))<1.5;if(hit&&!S.won){S.won=true;S.era=e.k;sparkle();voice(id);K.say(V.found);}else if(S.era!==e.k&&(L.t-S.t0>.6)&&S.moved){S.era=e.k;K.say(V[e.k]);}}
      if(!S.moved){const u=(t%2)/2,x=K.lerp(tx(OLD,W)+20,mx,K.ease.inout(u));hand(c,x,ty+6,1-Math.abs(u-.5)*1.2);}
    }
    const shadeBadge=(c,id,x,y,h)=>{c.fillStyle="#ffc53d";c.strokeStyle=INK;c.lineWidth=3;rr(c,x-34,y-20,68,38,14);c.fill();c.stroke();shade(c,id,{x,y:y+13,h:Math.min(h*.8,28),dir:1,color:INK});};
    function pod(c,x,y,r,t,spd){c.save();c.translate(x,y-r*.42);c.rotate(K.clamp(spd*.002,0,.12)*Math.sin(t*40));c.fillStyle="#7b5be0";c.strokeStyle=INK;c.lineWidth=4;
      rr(c,-r*.62,-r*.1,r*1.24,r*.56,r*.24);c.fill();c.stroke();c.beginPath();c.arc(0,-r*.1,r*.52,3.14,6.29);c.closePath();c.fillStyle="rgba(200,240,255,.9)";c.fill();c.stroke();
      kid(c,0,r*.02,r*.66,0,0);c.fillStyle="#7b5be0";c.fillRect(-r*.5,-r*.08,r,r*.2);for(let i=-1;i<2;i++){c.fillStyle=(Math.floor(t*4)+i)%3?"#ffe08a":"#ff7a5a";c.beginPath();c.arc(i*r*.32,r*.2,r*.09,0,6.3);c.fill();}
      c.strokeStyle=INK;c.beginPath();c.moveTo(0,-r*.62);c.lineTo(0,-r*.82);c.stroke();c.fillStyle="#ff7a5a";c.beginPath();c.arc(0,-r*.86,r*.1,0,6.3);c.fill();c.restore();}
    // where: the world in blocks, an X on the real dig; a tap flies down to the place as it looks today
    function mapBox(W,H){const s=Math.min((W-16)/90,(H-20)/35);return{s,x:(W-90*s)/2,y:(H-35*s)/2-H*.02};}
    const AWAY={megan:{at:[3,46],place:"Commentry, France"},pulmo:{at:[-4,56],place:"East Kirkton, Scotland"},kelen:{at:[-70,-41],place:"Comallo, Argentina",site:"patag"},parac:{at:[69,29],place:"Dera Bugti, Pakistan",site:"hell"}};
    function place(c,dt,t,W,H,id,site){
      const far=AWAY[id];      S.zoom=K.clamp(S.zoom+dt*1.3*(S.zoomTo?1:-1),0,1);const z=K.ease.inout(S.zoom),m=mapBox(W,H),p=far?far.at:SPOT[site],sx=m.x+(p[0]+180)/4*m.s,sy=m.y+(84-p[1])/4*m.s;
      if(z<1){const k=1+z*13;c.save();c.fillStyle="#3b9cc9";c.fillRect(0,0,W,H);c.translate(K.lerp(sx,W/2,z),K.lerp(sy,H/2,z));c.scale(k,k);c.translate(-sx,-sy);
        c.fillStyle="#49abd6";for(let i=0;i<9;i++)c.fillRect(m.x-W,m.y+i*m.s*4,W*3,m.s*2);
        land().forEach(q1=>{c.fillStyle="#2c6e4a";c.fillRect(m.x+q1[0]*m.s,m.y+q1[1]*m.s+m.s*.45,m.s+.4,m.s);});
        land().forEach(q1=>{c.fillStyle=q1[1]<3||q1[1]>34?"#eef7fa":["#79c96f","#6fbe66","#83d178","#74c46b","#7dcb72"][q1[2]];c.fillRect(m.x+q1[0]*m.s,m.y+q1[1]*m.s,m.s+.8,m.s+.8);});c.restore();
        if(z<.3){const u=(t*.8)%1;c.strokeStyle=`rgba(226,87,43,${1-u})`;c.lineWidth=6;c.beginPath();c.arc(sx,sy,14+u*44,0,6.3);c.stroke();const b=9+Math.sin(t*5)*2.5;c.lineCap="round";for(const w of[[14,"#fff"],[7,"#d2452f"]]){c.strokeStyle=w[1];c.lineWidth=w[0];c.beginPath();c.moveTo(sx-b,sy-b);c.lineTo(sx+b,sy+b);c.moveTo(sx+b,sy-b);c.lineTo(sx-b,sy+b);c.stroke();}
          const a=asp(id),h=Math.min(H*.2,W*.2/a),dy=sy+H*.12+h;drawD(c,id,{x:K.clamp(sx,h*a*.6,W-h*a*.6),y:dy,h,t,pose:"idle",dir:1,paint:paintOf(id)});}}
      if(z>.55){c.save();c.globalAlpha=K.clamp((z-.55)/.4,0,1);try{DinoScene.site(c,far?far.site||"quarry":site,W,H,{t,cam:0,ground:H*.72});}catch(e){c.fillStyle="#e2b479";c.fillRect(0,0,W,H);}
        const s=far||siteOf(id),h=Math.min(H*.3,W*.5/asp(id)),gx=W*.5,gy=H*.93;c.save();c.globalAlpha*=.95;try{DinoArt.skeleton(c,id,{x:gx,y:gy,h,t:.4,pose:"idle",dir:1,have:K.dino(id).bones,ghost:false});}catch(e){}c.restore();
        prop(c,"tent",W*.14,H*.75,H*.2,t);prop(c,"jeep",W*.86,H*.76,H*.17,t);kid(c,gx-h*asp(id)*.5-24,gy,K.clamp(h*1.2/TALL[id],16,H*.27),t,0);const f=K.clamp(W*.045,20,34);c.font=`900 ${f}px ${F}`;const w=c.measureText(s.place).width+44;box(c,W/2-w/2,H*.05,w,f*1.9,16,"#fffaf0",4);text(c,s.place,W/2,H*.05+f*.98,f,INK);c.restore();}
    }
    function hand(c,x,y,a){c.save();c.globalAlpha=K.clamp(a,0,1);c.translate(x,y);c.fillStyle="#fff";c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.moveTo(-5,2);c.lineTo(-5,-4);c.quadraticCurveTo(0,-10,5,-4);c.lineTo(5,14);c.lineTo(17,17);c.quadraticCurveTo(22,20,20,28);c.lineTo(16,40);c.lineTo(-4,40);c.lineTo(-14,24);c.quadraticCurveTo(-13,17,-5,21);c.closePath();c.fill();c.stroke();c.restore();}
    // ---------- fingers ----------
    function press(x,y){
      const W=L.W,H=L.H;if(S.mode==="xray"){S.auto=false;S.drag="scan";const b=scanBox(W,H);S.off=x>b.x-20&&x<b.x+b.w+20?S.scan-x:0;S.scan=K.clamp(x+S.off,0,W);snd("ping","soft");}
      else if(S.mode==="time"&&y>H*.62){S.drag="pod";S.moved=true;S.goal=toT(x);}
    }
    const toT=x=>{const O=old(S.id);return K.clamp(O-(x-L.W*.08)/(L.W*.84)*O,0,O);};
    function dragTo(x,y,dx){if(S.drag==="scan")S.scan=K.clamp(x+S.off,0,L.W);else if(S.drag==="pod")S.goal=toT(x);else if(S.mode==="time"){S.moved=true;S.goal=K.clamp(S.goal+dx/PX*1.6,0,old(S.id));}}
    function poke(x,y){
      const W=L.W,H=L.H,id=S.id;
      if(S.mode==="live"){const n=S.taps=(S.taps||0)+1,p=POSES[(n-1)%POSES.length];DinoS().tut.book_roar=1;act(p,p==="roar"?1.5:1.2);if(p==="roar")voice(id);else voice(id,p==="eat"?"eat":"happy");const g=geo(W,H);if(p!=="eat")fx.burst(g.x+g.w*.3,g.y-g.h*.8,10,{colors:["#fff","#ffe08a"],shape:p==="happy"?"heart":"star",size:9});fx.burst(g.x,g.y,8,{color:"rgba(255,245,220,.8)",size:9,speed:120,g:-20});}
      else if(S.mode==="xray"){const g=geo(W,H),o={x:g.x,y:g.y-H*.05,h:g.h,dir:1};let best=null,bd=1e9;K.dino(id).bones.forEach((w,i)=>{const p=bone(id,w,o,i),d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;best={w,p};}});
        if(best&&bd<Math.max(56,(best.p.size||60)*.5))pickBone(best.w);}
      else if(S.mode==="size"){const z=(tiny(id)?scaleT:scale)(W,H,id);if(y>z.y2-3.4*(z.bs||z.s)&&S.bus.go===0){S.bus.go=2;S.bus.x=.1;try{Sound.sfx.veh("honk");}catch(e){}}else if(y<z.y+20){S.kids=0;S.kidT=.3;act("happy",1);voice(id,"happy");}}
      else if(S.mode==="time"){if(y<H*.62&&Math.abs(S.T-mya(id))<6)voice(id);}
      else if(S.mode==="place"){S.zoomTo=S.zoomTo?0:1;snd("whoosh","pop");if(S.zoomTo){const s=siteOf(id).id;later(()=>{if(S.mode==="place"&&S.zoomTo)K.say(V[id+"_at"]||V[s]);},900);}}
    }
    function pickBone(w){
      S.hit={w,t:0};const nw=S.found.indexOf(w)<0;if(nw)S.found.push(w);bonesRow(w);snd("bonefound","pop");const p=Promise.resolve(K.sayWord(w)),id=S.id;
      clearTimeout(S.wt);S.wt=later(()=>{if(S.mode==="xray"&&S.id===id)bonesRow();},2200);
      if(nw&&S.found.length===K.dino(id).bones.length)p.then(()=>{if(!dead&&S.id===id&&S.mode==="xray"){K.say(K.soft(K.dino(id),V.bones));snd("levelup","win");sparkle();}});
    }
    const key=e=>{if(Modes.top()!=="dino"||S.view!=="page")return;const k=e.key;if(k==="ArrowRight"||k==="ArrowLeft"||k==="d"||k==="a"){const d=k==="ArrowRight"||k==="d"?1:-1;e.preventDefault();
        if(S.mode==="xray"){S.auto=false;S.scan=K.clamp((S.scan||0)+d*30,0,L.W);}else if(S.mode==="time"){S.moved=true;S.goal=K.clamp(S.goal-d*6,0,old(S.id));}else flip(d);}
      else if(k===" "&&!(e.target&&e.target.closest&&e.target.closest("button"))){e.preventDefault();poke(L.W/2,L.H*.4);}};
    window.addEventListener("keydown",key);music("map");
    const iv=setInterval(()=>{if(L)L.kick();},600);// a page made while something else was on top starts when that closes
    // for the tests: where a bone is, in stage pixels
    S.boneAt=w=>{const g=geo(L.W,L.H);return bone(S.id,w,{x:g.x,y:g.y-L.H*.05,h:g.h,dir:1},0);};S.trackX=T=>tx(T,L.W);S.flip=flip;S.size=()=>[L.W,L.H];
    if(args&&args.id&&K.dino(args.id)&&rec(args.id).built)page(args.id);else grid();
    return()=>{dead=true;T.forEach(clearTimeout);clearInterval(iv);if(L)L.stop();window.removeEventListener("keydown",key);hush();try{VoicePack.stop();}catch(e){}G=null;};
  }
  /* ================= FACT OR FIB ================= */
  // six he hasn't had yet, his own dinosaurs first, with both kinds in it
  function deal(){
    const seen=DinoS().fibs,b=Dino.built(),all=(WCV.dinos.fibs||[]).map(f=>({f,k:(seen[f.id]?10:0)+(f.dino?b.indexOf(f.dino)>=0?0:4:2)+Math.random()*1.9})).sort((x,y)=>x.k-y.k).map(x=>x.f);
    const out=all.slice(0,6);for(const ok of[true,false]){while(out.filter(f=>f.ok===ok).length<2){const add=all.find(f=>f.ok===ok&&out.indexOf(f)<0);if(!add)break;for(let i=out.length-1;i>=0;i--)if(out[i].ok!==ok){out.splice(i,1,add);break;}}}
    for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)),x=out[i];out[i]=out[j];out[j]=x;}return out;
  }
  // what the card's picture adds to the dinosaur, from the words it says
  const PIC=[[/\begg|nest|babies/i,"nest"],[/meat|ate other|hunt|teeth/i,"meat"],[/plant|leaves|leaf|fern/i,"fern"],[/under the sea|sea fossil/i,"clam"],[/turtle|shell/i,"weed"],[/fish|swim|water|sea/i,"puddle"],[/tree|tall|reach/i,"conifer"],[/rock|stone|asteroid|space/i,"boulder"],[/bone|fossil/i,"bone"],[/flower/i,"flower"],[/volcano/i,"volcano"]];
  function mountFib(body){
    style();const T=new Set(),fx=K.parts(170);let dead=false;const later=(f,ms)=>{const h=setTimeout(()=>{T.delete(h);if(!dead)f();},ms);T.add(h);return h;};
    const S=G={screen:"fib",round:0,right:0,streak:0,fresh:0,phase:"in",log:[],cards:deal(),pt:0};
    body.innerHTML=`<div class="dnfb"><canvas></canvas><button class="dnfbbtn fib" data-a="fib">fib</button><button class="dnfbmid" aria-label="Hear it again">${I.ear}</button><button class="dnfbbtn fact" data-a="fact">fact</button></div>`;
    const box0=body.querySelector(".dnfb"),cv=box0.querySelector("canvas"),mid=box0.querySelector(".dnfbmid"),btns=box0.querySelectorAll(".dnfbbtn");
    const card={x:0,y:0,r:0,s:1,vx:0,hold:false,flip:0};let art=null,host={pose:"idle",left:0},glow={fib:0,fact:0},say=0;
    const P=(W,H)=>{const port=W<H;return{W,H,port,ch:Math.min(H*.44,W*.5),cx:W/2,cy:H*(port?.52:.55),vol:{x:W*(port?.17:.15),y:H*(port?.86:.8),h:H*(port?.26:.44),w:W*(port?.34:.27)},mus:{x:W*(port?.83:.85),y:H*(port?.86:.8),h:H*(port?.24:.42),w:W*(port?.32:.27)},host:{x:W/2,y:H*.3,h:Math.min(H*.23,W*.26)}};};
    const mouth=(p,w)=>w==="fib"?{x:p.vol.x,y:p.vol.y-p.vol.h*.9}:{x:p.mus.x,y:p.mus.y-p.mus.h*.22};
    const cur=()=>S.cards[S.round];
    function paint(){// the card's picture, once a round
      const f=cur(),w=300,h=340;if(art)K.zero(art);art=K.cv(w*2,h*2);const c=art.getContext("2d");c.scale(2,2);
      box(c,6,6,w-12,h-12,30,"#fffaf0",7);c.save();rr(c,22,22,w-44,h-44,20);c.clip();const st=f.dino?siteOf(f.dino).id:"hell",g=c.createLinearGradient(0,20,0,h);const s={hell:["#ffe3ac","#79b36a"],morrison:["#bfe8ff","#86c46a"],gobi:["#ffd2a8","#e08a4a"],alberta:["#cdeef0","#69b27c"],kansas:["#a9e4f0","#4aa9c8"],tar:["#dcebf2","#c9b566"],pond:["#f6dcb8","#c4714e"],ohio:["#a9e6de","#3f8f9c"],china:["#d6e9ee","#8fae76"],patag:["#ffe2b8","#c9854f"],sahara:["#ffe9bf","#dba95e"],burgess:["#a6dcea","#4d8ea6"],joggins:["#dceccb","#7d9a62"],ghost:["#fbe3c2","#c9794f"],cerre:["#d8f0d0","#5d8f58"],eggmt:["#dcebf0","#a9a468"],lyme:["#cfe9ee","#4f9fb4"],yukon:["#d3e4f2","#f1f6fa"],polar:["#3c4f86","#7fb9a4"],whale:["#a9e4f0","#e3c98f"]}[st];g.addColorStop(0,s[0]);g.addColorStop(.72,"#fff6dc");g.addColorStop(.72,s[1]);g.addColorStop(1,s[1]);c.fillStyle=g;c.fillRect(0,0,w,h);
      const m=PIC.filter(p=>p[0].test(f.say)).slice(0,2),id=f.dino||["trex","steg","tri","raptor"][S.round%4],a=asp(id),hh=Math.min(h*.5,(w-60)/a);
      if(m[1])prop(c,m[1][1],w*.8,h*.73,h*.36,0);drawD(c,id,{x:w/2,y:h*.76,h:hh,t:.6,pose:"idle",dir:1,paint:rec(id).built?paintOf(id):{c:S.round%10,p:S.round%4}});if(m[0])prop(c,m[0][1],w*.23,h*.88,h*.2,0);
      c.restore();c.fillStyle="#ffc53d";c.strokeStyle=INK;c.lineWidth=5;c.beginPath();c.arc(w-46,50,27,0,6.3);c.fill();c.stroke();text(c,"?",w-46,52,38,INK);
    }
    function go(ph){S.phase=ph;S.pt=0;}
    function round(){
      if(!S.cards.length){finish();return;}paint();Object.assign(card,{x:0,y:-1.3,r:-.2,s:1,vx:0,vy:0,hold:false,stamp:0});go("in");snd("whoosh","pop");btns.forEach(b=>b.disabled=false);mid.innerHTML=I.ear;mid.classList.remove("nx");
      host={pose:"idle",left:0};later(hear,350);
    }
    function hear(){const f=cur();if(!f||(S.phase!=="in"&&S.phase!=="wait"))return;const n=++say;S.talk=true;Promise.resolve(K.say(f.say)).then(()=>{if(n===say)S.talk=false;});}
    // a throw: over it goes, into the volcano or in at the museum's door
    function pick(a,v){
      if(S.phase!=="wait"&&S.phase!=="in")return;const f=cur(),ok=(a==="fact")===f.ok;S.talk=false;say++;try{VoicePack.stop();}catch(e){}
      btns.forEach(b=>b.disabled=true);S.log.push({id:f.id,ok});S.to=a;S.ok=ok;S.first=!DinoS().fibs[f.id];if(S.first)S.fresh++;DinoS().fibs[f.id]=(+DinoS().fibs[f.id]||0)+1;save();
      DinoS().tut.fib=1;S.from={x:card.x,y:card.y,r:card.r,s:card.s};S.spin=(a==="fib"?-1:1)*(2.2+Math.min(3,Math.abs(v||0)/500));go("fly");snd("whoosh","pop");
    }
    function landed(){
      const p=P(L.W,L.H),m=mouth(p,S.to);
      if(S.ok){S.right++;S.streak++;celebrate(S.to,1);host={pose:S.streak>1?"jump":"happy",left:2};snd("levelup","win");if(S.streak>=2)voice("trex","happy");go("show");}
      else{S.streak=0;glow[S.to]=.6;fx.burst(m.x,m.y,12,{color:"#d9d2ff",size:12,speed:130,g:-60});try{Sound.sfx.boing();}catch(e){}host={pose:"duck",left:1};S.from={x:(m.x-p.cx)/p.W,y:(m.y-p.cy)/p.H,r:0,s:.2};go("back");}
    }
    function celebrate(w,k){const p=P(L.W,L.H),m=mouth(p,w);glow[w]=1.6;
      if(w==="fib")for(let i=0;i<42*k;i++)fx.add({x:m.x+K.rnd(-16,16),y:m.y,vx:K.rnd(-170,170),vy:K.rnd(-560,-220),g:620,life:K.rnd(.8,1.5),size:K.rnd(6,14),color:K.pick(["#ff5a2b","#ffc53d","#ff8a4a","#fff1b0"])});
      else for(let i=0;i<38*k;i++)fx.add({x:m.x+K.rnd(-p.mus.w*.4,p.mus.w*.4),y:p.mus.y-p.mus.h,vx:K.rnd(-120,120),vy:K.rnd(-380,-120),g:380,life:K.rnd(.9,1.6),size:K.rnd(6,12),shape:"star",color:K.pick(["#ffc53d","#8fd0f0","#fff","#ff9a7a"])});}
    function why(){
      const f=cur(),r=S.round,n=++say;Object.assign(card,{x:0,y:0,r:0,s:1,stamp:0});go("why");snd("snap","thud");mid.innerHTML=I.next;mid.classList.add("nx");
      const line=S.ok?(S.streak>2?V.yes3:S.streak>1?V.yes2:V.yes1):V.tricky,t0=Date.now();S.talk=true;
      Promise.resolve(K.say(line)).then(()=>{if(dead||n!==say)return;return K.say(f.why);}).then(()=>{if(dead||n!==say)return;S.talk=false;later(()=>{if(S.round===r&&S.phase==="why")next();},Math.max(1300,3200-(Date.now()-t0)));});
    }
    function next(){if(S.phase!=="why")return;say++;S.talk=false;S.round++;if(S.round>=S.cards.length)finish();else round();}
    function finish(){
      go("end");btns.forEach(b=>b.style.display="none");mid.style.display="none";const n=S.right,md=n>=5?["#ffc53d","#ffe9a8","#e09a10"]:n>=3?["#c9d3de","#f1f6fb","#8d9bab"]:["#e09a5a","#ffd0a0","#a8642c"];
      const won=K.clamp(n-2,1,3);if(S.cards.length)K.pay(won);/* guessing gets one or two right by luck: that is one gem */host={pose:"happy",left:99};snd("levelup","fanfare");K.say(V.end);
      const e=document.createElement("div");e.className="dnfbend";e.innerHTML=`<div class="in"><svg viewBox="0 0 190 200" aria-hidden="true"><path d="M52 4h32l24 78H76zM138 4h-32L82 82h32z" fill="#e2572b" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><circle cx="95" cy="128" r="62" fill="${md[0]}" stroke="${INK}" stroke-width="6"/><circle cx="95" cy="128" r="46" fill="${md[1]}" stroke="${md[2]}" stroke-width="5"/><g transform="translate(63 95) scale(1.35)" stroke="${INK}" stroke-width="3" stroke-linejoin="round">${foot(md[2])}</g></svg>
        <p><span class="big">${S.fresh}</span> new fact${S.fresh===1?"":"s"}! &nbsp; +${won} \u{1F48E}</p><div class="dnbkrow"><button class="dnbtn go" data-again>Play again</button><button class="dnbtn" data-book>\u{1F4D6} Guide</button></div></div>`;
      box0.appendChild(e);e.querySelector("[data-again]").onclick=()=>Dino.go("fib",{});e.querySelector("[data-book]").onclick=()=>Dino.go("book",{});
      later(()=>{for(let i=0;i<60;i++)fx.add({x:K.rnd(0,L.W),y:-10,vx:K.rnd(-40,40),vy:K.rnd(60,260),g:100,life:2.4,size:K.rnd(7,13),shape:"star",color:K.pick(["#ffc53d","#ff9a7a","#8fd694","#8fd0f0"])});},200);
    }
    // ---------- the studio ----------
    let back=null;
    function studio(W,H){if(back)K.zero(back);back=K.cv(W,H);const c=back.getContext("2d"),p=P(W,H),g=c.createRadialGradient(W/2,H*.35,20,W/2,H*.4,Math.max(W,H)*.75);g.addColorStop(0,"#6a4bc4");g.addColorStop(.55,"#35247a");g.addColorStop(1,"#170f3a");c.fillStyle=g;c.fillRect(0,0,W,H);
      for(let i=0;i<70;i++){c.fillStyle=`rgba(255,240,190,${.12+Math.random()*.35})`;c.beginPath();c.arc(Math.random()*W,Math.random()*H*.6,1+Math.random()*2,0,6.3);c.fill();}
      const f=c.createLinearGradient(0,H*.76,0,H);f.addColorStop(0,"#4b37a0");f.addColorStop(1,"#221650");c.fillStyle=f;c.beginPath();c.ellipse(W/2,H*1.06,W*.85,H*.32,0,0,6.3);c.fill();
      // the host's stand
      box(c,p.host.x-p.host.h*1.2,p.host.y-4,p.host.h*2.4,20,10,"#ffc53d",4);}
    function volcano(c,v,t,hot){c.save();c.translate(v.x,v.y);const w=v.w/2,h=v.h,k=hot>0?Math.sin(t*50)*2.5*(K.calm()?0:1):0;c.translate(k,0);
      const g=c.createRadialGradient(0,-h*.9,4,0,-h*.9,h*.5);g.addColorStop(0,`rgba(255,140,50,${.55+.2*Math.sin(t*3)+hot*.2})`);g.addColorStop(1,"rgba(255,120,40,0)");c.fillStyle=g;c.fillRect(-w*1.4,-h*1.5,w*2.8,h*1.3);
      c.beginPath();c.moveTo(-w,0);c.quadraticCurveTo(-w*.42,-h*.25,-w*.3,-h*.9);c.lineTo(w*.3,-h*.9);c.quadraticCurveTo(w*.42,-h*.25,w,0);c.closePath();c.fillStyle="#6b4a4a";c.fill();c.strokeStyle=INK;c.lineWidth=6;c.lineJoin="round";c.stroke();
      c.fillStyle="#ff6a2b";c.beginPath();c.moveTo(-w*.27,-h*.9);c.quadraticCurveTo(-w*.3,-h*.5,-w*.36,-h*.38);c.quadraticCurveTo(-w*.22,-h*.3,-w*.16,-h*.55);c.quadraticCurveTo(-w*.06,-h*.1,w*.07,-h*.2);c.quadraticCurveTo(w*.12,-h*.5,w*.15,-h*.62);c.quadraticCurveTo(w*.26,-h*.42,w*.3,-h*.55);c.lineTo(w*.27,-h*.9);c.fill();
      c.fillStyle="#ffc53d";c.beginPath();c.ellipse(0,-h*.9,w*.3,h*.05,0,0,6.3);c.fill();c.strokeStyle=INK;c.lineWidth=5;c.stroke();
      for(let i=0;i<3;i++){const z=(t*.5+i/3)%1;c.fillStyle=`rgba(255,220,120,${1-z})`;c.beginPath();c.arc(Math.sin(i*2.4)*w*.18,-h*(.92+z*.2),5*(1-z)+2,0,6.3);c.fill();}
      // a friendly face
      c.fillStyle="#fff";for(const s of[-1,1]){c.beginPath();c.arc(s*w*.2,-h*.27,w*.1,0,6.3);c.fill();c.stroke();c.fillStyle=INK;c.beginPath();c.arc(s*w*.2+(card.x*w*.12),-h*.28,w*.045,0,6.3);c.fill();c.fillStyle="#fff";}
      c.fillStyle=INK;c.beginPath();if(hot>0||S.near==="fib")c.ellipse(0,-h*.11,w*.13,h*.06,0,0,6.3);else c.arc(0,-h*.14,w*.1,0,3.14);c.fill();c.restore();}
    function museum(c,m,t,lit){c.save();c.translate(m.x,m.y);const w=m.w,h=m.h,on=lit>0||S.near==="fact";
      c.lineJoin="round";box(c,-w*.5,-h*.08,w,h*.08,4,"#cfc4e6",5);box(c,-w*.43,-h*.62,w*.86,h*.55,4,"#f4ecff",5);
      box(c,-w*.14,-h*.46,w*.28,h*.39,8,on?"#ffe08a":"#3b2a78",5);for(const x of[-.36,-.22,.22,.36])box(c,x*w-w*.04,-h*.6,w*.08,h*.52,5,"#fff",4);
      c.beginPath();c.moveTo(-w*.52,-h*.62);c.lineTo(0,-h*.96);c.lineTo(w*.52,-h*.62);c.closePath();c.fillStyle="#8fd0f0";c.fill();c.strokeStyle=INK;c.lineWidth=6;c.stroke();
      c.save();c.translate(-w*.075,-h*.86);const u=w*.15/48;c.scale(u,u);c.fillStyle="#fff";c.strokeStyle=INK;c.lineWidth=4;const q1=new Path2D("M24 44L17 35 5 15 19 25 24 4 29 25 43 15 31 35z");c.fill(q1);c.stroke(q1);c.restore();
      if(on)for(let i=0;i<7;i++){c.fillStyle=(Math.floor(t*6)+i)%2?"#ffc53d":"#ff9a7a";c.beginPath();c.arc(K.lerp(-w*.44,w*.44,i/6),-h*.66-(.3*h*(1-Math.abs(i-3)/3)),5,0,6.3);c.fill();}c.restore();}
    function flame(c,x,y,h,t){for(const q1 of[["#ff5a2b",1],["#ffc53d",.62],["#fff1b0",.32]]){const z=h*q1[1],w=z*.36,k=Math.sin(t*11+x)*w*.25;c.fillStyle=q1[0];c.beginPath();c.moveTo(x-w,y-z*.25);c.quadraticCurveTo(x-w*.9,y-z*.6,x+k,y-z);c.quadraticCurveTo(x+w*.9,y-z*.6,x+w,y-z*.25);c.quadraticCurveTo(x+w,y,x,y);c.quadraticCurveTo(x-w,y,x-w,y-z*.25);c.fill();}}
    const L=K.loop(cv,(c,dt,t,W,H)=>{
      const p=P(W,H);S.pt+=dt;c.drawImage(back,0,0,W,H);
      for(const s of[-1,1]){const a=Math.sin(t*.6+s)*.16+s*.28;c.save();c.translate(W/2+s*W*.32,-20);c.rotate(-a);const g=c.createLinearGradient(0,0,0,H*.8);g.addColorStop(0,"rgba(255,250,210,.28)");g.addColorStop(1,"rgba(255,250,210,0)");c.fillStyle=g;c.beginPath();c.moveTo(-14,0);c.lineTo(14,0);c.lineTo(H*.17,H*.8);c.lineTo(-H*.17,H*.8);c.fill();c.restore();}
      glow.fib=Math.max(0,glow.fib-dt);glow.fact=Math.max(0,glow.fact-dt);S.near=card.hold?(card.x<-.1?"fib":card.x>.1?"fact":null):null;
      if(S.streak>=2)for(let i=0;i<5;i++)flame(c,p.host.x+(i-2)*p.host.h*.5,p.host.y+2,p.host.h*(.3+.09*Math.min(5,S.streak))*(i%2?.8:1),t+i);
      if((host.left-=dt)<=0&&S.phase!=="end")host.pose="idle";drawD(c,"trex",{x:p.host.x,y:p.host.y,h:p.host.h,t,pose:host.pose,dir:card.x<-.05?-1:1,paint:paintOf("trex")});
      if(S.talk){const d=card.x<-.05?-1:1;for(let i=0;i<3;i++){const z=(t*1.7+i/3)%1;c.strokeStyle=`rgba(255,255,255,${.9*(1-z)})`;c.lineWidth=5;c.lineCap="round";c.beginPath();c.arc(p.host.x+d*p.host.h*.98,p.host.y-p.host.h*.78,p.host.h*(.12+z*.34),d>0?-.6:2.54,d>0?.6:3.74);c.stroke();}}
      volcano(c,p.vol,t,glow.fib);museum(c,p.mus,t,glow.fact);
      // six lamps: gold for right, blue for one he learned
      const lr=W<520?9:12;for(let i=0;i<S.cards.length;i++){const x=W/2+(i-(S.cards.length-1)/2)*lr*3.1,q1=i<S.round||S.phase==="show"||S.phase==="why"||S.phase==="end"?S.log[i]:null;c.fillStyle=q1?q1.ok?"#ffc53d":"#6fd6ff":i===S.round?"#fff":"rgba(255,255,255,.25)";c.strokeStyle=INK;c.lineWidth=3;c.beginPath();c.arc(x,lr+8,lr*(i===S.round&&!q1?1+.12*Math.sin(t*5):1),0,6.3);c.fill();c.stroke();}
      // the card
      const f=S.phase;
      if(f==="in"){const k=Math.min(1,S.pt/.55);if(!card.hold){card.y=K.lerp(-1.1,0,K.ease.back(k));card.r=K.lerp(-.5,0,k);}if(k>=1)go("wait");}
      else if(f==="wait"){if(!card.hold){const z=Math.pow(.0006,dt);card.x*=z;card.y*=z;card.r=card.r*z+Math.sin(t*1.7)*.0022;
          if(!DinoS().tut.fib&&S.pt>1.2){const u=((S.pt-1.2)%4)/4;card.x=Math.sin(u*6.283)*.13;card.r=card.x*.9;}}
        else card.r=K.lerp(card.r,card.x*.9+K.clamp(card.vx*.00035,-.35,.35),Math.min(1,dt*14));}
      else if(f==="fly"||f==="back"){const d=f==="fly"?.55:.95,k=Math.min(1,S.pt/d),to=mouth(p,f==="fly"?S.to:S.to==="fib"?"fact":"fib"),a=S.from,x1=(to.x-p.cx)/W,y1=(to.y-p.cy)/H;
        card.x=K.lerp(a.x,x1,k);card.y=K.lerp(a.y,y1,k)-Math.sin(k*3.1416)*(f==="fly"?.16:.34);card.s=f==="fly"?K.lerp(a.s,.16,k*k):.18+Math.sin(k*3.1416)*.34;card.r=a.r+S.spin*k*(f==="fly"?1:-1.6);
        if(k>=1){if(f==="fly")landed();else{celebrate(S.to==="fib"?"fact":"fib",.7);snd("pop","chime");go("show");}}}
      else if(f==="show"){card.s=0;if(S.pt>.75)why();}
      if(f!=="show"&&f!=="end"&&art&&card.s>0){let s=p.ch/340*card.s;if(f==="why")s*=K.ease.back(Math.min(1,S.pt/.35));
        c.save();c.translate(p.cx+card.x*W,p.cy+card.y*H);c.rotate(card.r);c.scale(s,s);if(card.s>.9){c.fillStyle="rgba(10,5,30,.35)";rr(c,-142,-152,300,338,30);c.fill();}c.drawImage(art,-150,-170,300,340);
        const lean=f==="wait"&&Math.abs(card.x)>.06&&card.hold?card.x<0?"fib":"fact":null;
        if(lean)stamp(c,lean,0,96,.9,lean==="fib"?-.12:.12);
        if(f==="why"){const k=K.clamp((S.pt-.3)/.22,0,1);if(k>0)stamp(c,cur().ok?"fact":"fib",0,150,K.lerp(2.4,1.2,k),-.13);}
        c.restore();}
      fx.draw(c,dt);
    },{onSize:studio});
    function stamp(c,w,x,y,s,r){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);box(c,-76,-36,152,72,18,w==="fib"?"#e2572b":"#2f8fd0",6);text(c,w,0,0,50,"#fff");c.restore();}
    let track=[];
    K.ptr(cv,{down(x,y){const p=P(L.W,L.H);S.grab=Math.abs(x-p.cx)<p.ch*.6&&Math.abs(y-p.cy)<p.ch*.65;S.mv=0;track=[[x,performance.now()]];if(S.grab&&(S.phase==="wait"||S.phase==="in")){go("wait");card.hold=true;card.vx=0;}},
      move(x,y,dx,dy){S.mv+=Math.abs(dx)+Math.abs(dy);if(!card.hold)return;card.x+=dx/L.W;card.y+=dy/L.H*.8;const n=performance.now();track.push([x,n]);while(track.length>2&&n-track[0][1]>90)track.shift();card.vx=(x-track[0][0])/Math.max(8,n-track[0][1])*1000;},
      up(x,y){if(S.phase==="why"){if(S.mv<14&&S.pt>.6)next();return;}if(!card.hold)return;card.hold=false;const v=performance.now()-track[track.length-1][1]>120?0:card.vx;
        if(S.mv<14){hear();return;}if(Math.abs(v)>520&&v*card.x>0)pick(v<0?"fib":"fact",v);else if(Math.abs(card.x)>.17)pick(card.x<0?"fib":"fact",v);else Sound.sfx.soft();}});
    btns.forEach(b=>b.onclick=()=>pick(b.dataset.a,0));mid.onclick=()=>{if(S.phase==="why")next();else hear();};
    const key=e=>{if(Modes.top()!=="dino"||e.repeat)return;if(e.key==="ArrowLeft"||e.key==="a"){e.preventDefault();pick("fib",0);}else if(e.key==="ArrowRight"||e.key==="d"){e.preventDefault();pick("fact",0);}else if(e.key===" "&&!(e.target&&e.target.closest&&e.target.closest("button"))){e.preventDefault();mid.onclick();}};
    window.addEventListener("keydown",key);music("run");const iv=setInterval(()=>L.kick(),600);S.card=card;S.host=()=>host;S.pos=()=>P(L.W,L.H);S.next=next;
    if(!DinoS().tut.fibhi){DinoS().tut.fibhi=1;save();const c0=S.cards;S.phase="hi";btns.forEach(b=>b.disabled=true);Promise.race([Promise.resolve(K.say(V.fib)),new Promise(r=>setTimeout(r,6500))]).then(()=>{if(!dead&&S.phase==="hi"&&c0===S.cards)round();});}else round();
    return()=>{dead=true;say++;T.forEach(clearTimeout);clearInterval(iv);L.stop();window.removeEventListener("keydown",key);hush();try{VoicePack.stop();}catch(e){}G=null;};
  }
  Dino.screens.book={title:"Field guide",mount};Dino.screens.fib={title:"Fact or Fib?",mount:mountFib};
  // every fixed line: the screen's own, and each part of each name
  const voiceLines=Object.keys(V).map(k=>V[k]);WCV.dinos.list.forEach(d=>d.syl.forEach(s=>{s=s.toLowerCase();if(voiceLines.indexOf(s)<0)voiceLines.push(s);}));
  return{css,voiceLines,_S:()=>G};
})();
