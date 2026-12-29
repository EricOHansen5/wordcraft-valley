/* ================================================================
   DINO NIGHT: a lamp in the dark forest of the Polar Night
   It opens when all four animals of the Polar Night are alive. They hide in the dark, and only their eyes shine. He moves
   a lamp over the forest with a finger, and three clues say which one to find: first plain ones with the telling clue in
   front ("It is small."), then with the telling clue last, then with a "not" in them so that no clue tells alone, and at
   last two of them joined with "but". The first tap puts the light on an animal and the second one picks it. Three right
   ones end a night: something else glints in the dark, and it goes in the night book, twelve things that really lived or
   lay in that forest. A wrong pick costs nothing.
   The save is DinoS().night: {n: nights done, c: animals found towards the next one}.
   ================================================================ */
const DinoNight=(()=>{
  const K=DinoKit,INK="#2e2620",DARK="#060a18",NEED=3,IDS=["leael","austro","mutta","koola"],HGT={leael:.46,austro:1,mutta:1.08,koola:.3};
  const LINES={hello:"It is the long polar night! Move your light to find who is hiding in the dark.",read:"Read the clues. Who is it? Put your light on it, then tap it!",again:"Not this one! Read the clues again.",
    find:"Something else is out there! Find it with your light, and tap it.",book:"This is your night book! Tap a picture to hear about it.",all:"Your night book is full! You found everything in the dark forest!"};
  // the night book, in the order he finds things; prop = a picture DinoScene has, sky = it is found up in the sky
  const FIND=[
    {id:"fern",prop:1,name:"Ferns",say:"Ferns! They grew all over the forest floor. Small dinosaurs here may have eaten them."},
    {id:"ginkgo",prop:1,name:"A ginkgo tree",say:"A ginkgo tree! Its leaves look like little fans. Ginkgo trees still grow today."},
    {id:"burrow",name:"A burrow",say:"A burrow! Holes like this were found in the rock here. Small dinosaurs may have dug them to keep warm."},
    {id:"cone",prop:1,name:"A big cone",say:"A big cone! It fell from a tall tree, like a monkey puzzle tree."},
    {id:"furry",name:"A tiny furry animal",say:"A tiny furry animal! It was a cousin of the platypus, and it lived here with the dinosaurs."},
    {id:"horsetail",prop:1,name:"Horsetails",say:"Horsetails! They grew by the water. They still grow by streams today."},
    {id:"ice",prop:1,name:"Ice",say:"Ice! It got so cold here in winter that the ground froze."},
    {id:"lung",name:"A lungfish",say:"A lungfish! It can gulp air. Lungfish still live in Australia today."},
    {id:"moss",prop:1,name:"Moss",say:"Moss! Soft green moss grew under the trees."},
    {id:"prints",name:"Footprints",say:"Footprints with three toes! Tracks like these were found on a beach in Australia."},
    {id:"moon",sky:1,name:"The moon",say:"The moon! In the middle of winter here, the sun did not come up at all."},
    {id:"lights",sky:1,name:"The southern lights",say:"The southern lights! They glow in the sky near the South Pole."}];
  const site=()=>WCV.dinos.sites.findIndex(s=>s.id==="polar"),open=()=>WCV.dinos.sites[site()].dinos.every(id=>DinoS().dinos[id].built);
  function sv(){const s=DinoS();if(!s.night||typeof s.night!=="object"||Array.isArray(s.night))s.night={};const x=s.night;x.n=x.n>=0&&x.n<1e6?Math.floor(x.n):0;x.c=x.c>=0&&x.c<NEED?Math.floor(x.c):0;return x;}

  // ---------- the clues ----------
  /* What is true of each one: 1 yes, 0 no; one that is left out is not sure, or not easy to see, so that clue is never said of
     it and never tells it apart. w is the word that counts. Every word is at reading level 5 or below.
     hard: the same, no and yes, as longer sentences at level 8, for a reader at level 8 or above. */
  const CLUE={
    small:{w:"small",yes:"It is small.",no:"It is not small.",hard:["It is not small at all.","It is so small that it can hide under a log."],v:{leael:1,austro:0,mutta:0,koola:0}},
    big:{w:"big",yes:"It is big.",no:"It is not big.",hard:["It is not as big as a truck.","It is as big as a truck."],v:{leael:0,austro:1,mutta:1}},
    claws:{w:"claws",yes:"It has big claws on its hands.",no:"It has no big claws.",hard:["It has no long claws on its hands.","It has long, sharp claws on its hands."],v:{leael:0,austro:1,mutta:0,koola:0}},
    bump:{w:"bump",yes:"It has a bump on its nose.",no:"It has no bump on its nose.",hard:["It has no bump on top of its nose.","It has a big round bump on top of its nose."],v:{leael:0,austro:0,mutta:1,koola:0}},
    plants:{w:"plants",yes:"It chomps plants.",no:"It does not chomp plants.",hard:["It does not like to eat plants.","It likes to eat leaves and other plants."],v:{leael:1,austro:0,mutta:1,koola:0}},
    hunts:{w:"hunts",yes:"It hunts.",no:"It does not hunt.",hard:["It does not hunt for its dinner.","It hunts for its dinner."],v:{leael:0,austro:1,mutta:0,koola:1}},
    wet:{w:"wet",yes:"It has wet skin.",no:"It is not wet.",hard:["It does not have wet skin like a frog.","It has wet skin, like a frog."],v:{leael:0,austro:0,mutta:0,koola:1}},
    flat:{w:"flat",yes:"It has a flat skull.",no:"",hard:["","It has a wide, flat skull."],v:{leael:0,austro:0,mutta:0,koola:1}},
    fangs:{w:"fangs",yes:"It has fangs.",no:"It has no fangs.",hard:["It has no fangs in its mouth.","It has long fangs in its mouth."],v:{leael:0,mutta:0,koola:1}},
    legs:{w:"legs",yes:"It runs on two legs.",no:"It does not run on two legs.",hard:["It does not run on two legs.","It runs on its two back legs."],v:{leael:1,austro:1,koola:0}},
    fast:{w:"fast",yes:"It is fast.",no:"",hard:["","It is fast when it has to run."],v:{leael:1,austro:1,koola:0}}};
  const stm=id=>Object.keys(CLUE).map(k=>{const q=CLUE[k],v=q.v[id];return v===1?{k,neg:0,t:K.hard()?q.hard[1]:q.yes}:v===0&&q.no?{k,neg:1,t:K.hard()?q.hard[0]:q.no}:null;}).filter(Boolean);
  const fits=(s,id)=>{const v=CLUE[s.k].v[id];return v==null||v===(s.neg?0:1);},rest=(a,id)=>IDS.filter(x=>x!==id&&a.every(s=>fits(s,x)));
  const formOf=n=>n>=FIND.length?K.pick(["is","last","not","but"]):n<3&&!K.hard()?"is":n<6?"last":n<9?"not":"but";
  let last="";
  /* is: three plain clues, the one that tells first. last: the same, but it comes last. not: at least one "not" and one plain
     clue, and no clue tells alone. but: the same, with the first two joined. */
  function make(form,want){
    let ans="",cl=null;
    for(let n=0;n<60&&!cl;n++){
      ans=want||K.pick(IDS.filter(x=>x!==last||n>30));const S=stm(ans),pos=S.filter(s=>!s.neg),u=K.pick(pos.filter(s=>!rest([s],ans).length));
      if(form==="is"||form==="last"){const o=Read.shuffle(pos.filter(s=>s!==u)).sort((a,b)=>rest([b],ans).length-rest([a],ans).length).slice(0,2);if(u&&o.length===2)cl=form==="is"?[u].concat(Read.shuffle(o)):Read.shuffle(o).concat([u]);}
      else{const t=Read.shuffle(S.slice()).slice(0,3);if(t.length===3&&t.some(s=>s.neg)&&t.some(s=>!s.neg)&&!rest(t,ans).length&&(n>40||t.every(s=>rest([s],ans).length)))cl=t;}
    }
    last=ans;
    const parts=form==="but"?[cl[0].t.slice(0,-1)+",",(cl[0].neg!==cl[1].neg?"but":"and")+" it"+cl[1].t.slice(2),cl[2].t]:cl.map(s=>s.t);
    return{form,ans,cl,parts,text:parts.join(" ")};
  }
  const bare=w=>w.toLowerCase().replace(/[^a-z]/g,""),html=q=>q.parts.map((p,i)=>`<s data-k="${q.cl[i].k}">${p.split(" ").map(w=>`<b data-s="${bare(w)}">${w}</b>`).join(" ")}</s>`).join(" ");

  // ---------- pictures for the night book: about 100 across, around 0,0 ----------
  const INKS=(c,w)=>{c.strokeStyle=INK;c.lineWidth=w||4;c.lineJoin=c.lineCap="round";},shape=(c,p,f)=>{c.beginPath();p.forEach((q,i)=>c[i?q.length>4?"bezierCurveTo":q.length>2?"quadraticCurveTo":"lineTo":"moveTo"](...q));c.closePath();c.fillStyle=f;c.fill();c.stroke();},oval=(c,x,y,a,b,f,r)=>{c.beginPath();c.ellipse(x,y,a,b,r||0,0,6.2832);if(f){c.fillStyle=f;c.fill();}c.stroke();};
  const hex=(h,a)=>`rgba(${parseInt(h.substr(1,2),16)},${parseInt(h.substr(3,2),16)},${parseInt(h.substr(5,2),16)},${a})`;
  function ribbons(c,W,SK,t,n){const col=["#5CFFB0","#7CF0FF","#C58CFF","#5CFFB0","#FF8CC8","#7CF0FF"];
    for(let i=0;i<n;i++){const y0=SK*(.04+i*.11),h=SK*.46,w=x=>Math.sin(x/W*5+t*.35+i*1.7)*SK*.1+Math.sin(x/W*13-t*.2+i)*SK*.035,g=c.createLinearGradient(0,y0-SK*.1,0,y0+h+SK*.1);g.addColorStop(0,hex(col[i],0));g.addColorStop(.5,hex(col[i],.9));g.addColorStop(1,hex(col[i],0));
      c.globalAlpha=.3+.1*Math.sin(t*.6+i*2);c.fillStyle=g;c.beginPath();for(let x=0;x<=W+24;x+=24)c[x?"lineTo":"moveTo"](x,y0+w(x));for(let x=W+24;x>=0;x-=24)c.lineTo(x,y0+h+w(x+90));c.closePath();c.fill();}c.globalAlpha=1;}
  const FD={
    burrow(c){INKS(c);shape(c,[[-56,34],[-50,-4,-28,-30,0,-32],[30,-30,52,-4,56,34]],"#8a6a48");oval(c,2,14,24,19,"#241a14");c.strokeStyle="#4f8a4a";c.lineWidth=5;[[-44,34,-52,14],[-38,34,-36,10],[44,34,54,16],[38,34,38,12]].forEach(l=>{c.beginPath();c.moveTo(l[0],l[1]);c.lineTo(l[2],l[3]);c.stroke();});},
    furry(c){INKS(c);c.lineWidth=5;c.beginPath();c.moveTo(-28,12);c.bezierCurveTo(-52,16,-58,-6,-46,-18);c.stroke();oval(c,-6,6,30,20,"#8b6f55");shape(c,[[14,-10],[30,-20,46,-8,54,4],[40,12,24,14,14,10]],"#8b6f55");oval(c,20,-16,6,7,"#6f563f");c.fillStyle=INK;c.beginPath();c.arc(34,-4,3,0,6.3);c.fill();c.beginPath();c.arc(54,4,2.6,0,6.3);c.fill();[[-20,24],[-6,26],[10,24]].forEach(p=>oval(c,p[0],p[1],6,4,"#6f563f"));},
    lung(c){INKS(c);shape(c,[[-56,0],[-40,-14,-8,-20,26,-12],[44,-8,54,-2,58,4],[50,10,36,16,22,16],[-10,20,-40,10,-56,0]],"#6f9280");shape(c,[[-56,0],[-66,-12],[-70,2],[-64,12]],"#56786a");[[-18,14,-26,30],[16,14,12,30]].forEach(l=>{c.lineWidth=6;c.beginPath();c.moveTo(l[0],l[1]);c.lineTo(l[2],l[3]);c.stroke();});c.lineWidth=3;c.fillStyle="#fff";c.beginPath();c.arc(42,-1,4.4,0,6.3);c.fill();c.stroke();c.fillStyle=INK;c.beginPath();c.arc(43,-1,1.8,0,6.3);c.fill();},
    prints(c){INKS(c,3);oval(c,0,4,58,36,"#b89a6c");[[-30,14,-.25],[4,-6,.1],[34,12,-.15]].forEach(p=>{c.save();c.translate(p[0],p[1]);c.rotate(p[2]);c.fillStyle="#5b4636";[[-.5,-16],[0,-22],[.5,-16]].forEach(q=>{c.save();c.rotate(q[0]);c.beginPath();c.ellipse(0,q[1]*.5,3.4,-q[1]*.55,0,0,6.3);c.fill();c.restore();});c.beginPath();c.ellipse(0,3,5,5,0,0,6.3);c.fill();c.restore();});},
    moon(c){const g=c.createRadialGradient(0,0,20,0,0,62);g.addColorStop(0,"rgba(255,248,220,.6)");g.addColorStop(1,"rgba(255,248,220,0)");c.fillStyle=g;c.beginPath();c.arc(0,0,62,0,6.3);c.fill();INKS(c,3);oval(c,0,0,34,34,"#fff8dc");c.fillStyle="#e3d9b4";[[-10,-10,8],[12,4,6],[-4,16,5],[14,-16,4]].forEach(q=>{c.beginPath();c.arc(q[0],q[1],q[2],0,6.3);c.fill();});},
    lights(c){c.save();c.beginPath();c.rect(-60,-42,120,84);c.clip();c.fillStyle="#101b45";c.fillRect(-60,-42,120,84);c.translate(-60,-42);ribbons(c,120,84,1.4,4);c.fillStyle="#0a1226";for(let i=0;i<9;i++){const x=i*15+4,h=18+(i*7)%14;c.beginPath();c.moveTo(x-9,84);c.lineTo(x,84-h);c.lineTo(x+9,84);c.fill();}c.restore();INKS(c,3);c.strokeRect(-60,-42,120,84);}};
  const PIC={};
  function pic(i){
    const f=FIND[i];if(PIC[i])return PIC[i];const W=360,H=260,o=document.createElement("canvas");o.width=W;o.height=H;const c=o.getContext("2d");
    const edge=()=>{c.beginPath();c.moveTo(34,8);c.lineTo(W-34,8);c.quadraticCurveTo(W-8,8,W-8,34);c.lineTo(W-8,H-34);c.quadraticCurveTo(W-8,H-8,W-34,H-8);c.lineTo(34,H-8);c.quadraticCurveTo(8,H-8,8,H-34);c.lineTo(8,34);c.quadraticCurveTo(8,8,34,8);c.closePath();};
    edge();c.save();c.clip();c.fillStyle="#0b1226";c.fillRect(0,0,W,H);const g=c.createRadialGradient(W/2,H*.56,20,W/2,H*.56,190);g.addColorStop(0,"#fff6c8");g.addColorStop(.55,"#b9cf9c");g.addColorStop(1,"rgba(11,18,38,0)");c.fillStyle=g;c.fillRect(0,0,W,H);
    if(f.prop){try{DinoScene.prop(c,f.id,{x:W/2,y:H*.86,h:f.id==="ginkgo"?200:f.id==="cone"||f.id==="moss"?110:150});}catch(e){}}else{c.translate(W/2,H*.54);c.scale(2,2);FD[f.id](c);}
    c.restore();INKS(c,7);edge();c.stroke();const im=new Image();im.src=o.toDataURL();K.zero(o);return PIC[i]=im;
  }

  const css=`
.dnz{position:absolute;inset:0;display:flex;flex-direction:column;background:${DARK}}
.dnz-top{position:relative;flex:1;min-height:0;overflow:hidden}.dnz-top canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.dnz-book{position:absolute;right:12px;top:10px;z-index:2}
.dnz-q{flex:none;background:#1b2748;border-top:4px solid ${INK};padding:12px 12px max(14px,env(safe-area-inset-bottom));text-align:center}
.dnz-n{display:inline-block;max-width:98%;box-sizing:border-box;background:#fff;border:4px solid ${INK};border-radius:20px;padding:6px 20px 10px;color:${INK};font:900 clamp(27px,4.1vw,42px)/1.3 ui-rounded,system-ui,sans-serif;min-height:1.3em}
.dnz-n s{text-decoration:none;display:inline-block;margin:0 .2em;border-radius:12px;padding:0 .08em}.dnz-n s.lit{background:#ffd23f;box-shadow:0 0 0 4px #ffd23f}.dnz-n b{display:inline-block}
.dnz-o{position:absolute;inset:0;z-index:5;background:rgba(6,10,24,.8);display:flex;align-items:center;justify-content:center;padding:12px}
.dnz-c{background:#fffaf0;border:5px solid ${INK};border-radius:28px;padding:16px 22px 20px;text-align:center;max-width:min(620px,96%);max-height:96%;overflow:auto;color:${INK};box-sizing:border-box}
.dnz-c>img{width:min(360px,64vw);height:auto;max-height:44vh;object-fit:contain}.dnz-c h2{margin:4px 0;font:900 clamp(28px,4.6vw,42px)/1.15 ui-rounded,system-ui,sans-serif}.dnz-c p{margin:4px 0 14px;font:700 clamp(19px,2.8vw,25px)/1.35 ui-rounded,system-ui,sans-serif}
.dnz-g{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:8px 0 14px}.dnz-g button{border:4px solid ${INK};border-radius:16px;background:#26345e;padding:6px;min-width:0;min-height:76px;font:900 36px/1 ui-rounded,system-ui,sans-serif;color:#8fa2d6;touch-action:manipulation}.dnz-g img{width:100%;height:auto;display:block;pointer-events:none}.dnz-g .on{background:#f3ead6}.dnz-g .cur{box-shadow:0 0 0 5px #ffc53d}
.dnz-w{min-height:2.7em}
@media(orientation:portrait){.dnz-g{grid-template-columns:repeat(3,1fr)}}`;

  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}},voice=(id,m)=>{try{DinoSfx.voice(id,m);}catch(e){}},asp=id=>{try{return DinoArt.aspect(id)||2;}catch(e){return 2;}};
  const paint=id=>{const q=(DinoS().dinos[id]||{}).paint;return q&&typeof q==="object"?q:undefined;};
  let st=null;
  function mount(b){
    if(!open()){Dino.go("map");return null;}
    b.innerHTML=`<div class="dnz"><div class="dnz-top"><canvas></canvas><button class="dnbtn dnz-book" aria-label="The night book"></button></div><div class="dnz-q"><div class="dnz-n"></div></div></div>`;
    const root=b.querySelector(".dnz"),cv=b.querySelector("canvas"),host=b.querySelector(".dnz-q"),note=b.querySelector(".dnz-n"),bookB=b.querySelector(".dnz-book"),fx=K.parts(120),timers=[];let dead=false,busy=true,card=null,shut=null,back=null,front=null,dk=null;
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms));
    const S=st={q:null,A:[],miss:0,sel:-1,phase:"",hint:0,f:null,act:null,l:{x:0,y:0},lt:{x:0,y:0},lr:1,lrTo:1,tap:null};
    const L=K.loop(cv,frame,{onSize(){back=null;}});
    const at=()=>({W:L.W||cv.clientWidth||800,H:L.H||cv.clientHeight||600}),size=()=>{const {W,H}=at();return Math.min(H*.26,W*.19);},rad=()=>{const {W,H}=at();return Math.min(W,H)*.21;};
    // ---------- where things are ----------
    function geo(a){const {W,H}=at(),h=size()*HGT[a.id]*a.s,w=h*asp(a.id);return{x:K.clamp(a.fx*W,w*.5+6,W-w*.5-6),y:a.fy*H,h,w};}
    const mid=a=>{const p=geo(a);return{x:p.x,y:p.y-p.h*.5,w:p.w,h:p.h};};
    function place(){const land=Read.shuffle([[.2,.75,1],[.8,.75,1],[.5,.58,.82]]);let j=0;
      return Read.shuffle(IDS.map(id=>{const p=id==="koola"?[K.rnd(.34,.66),.955,1]:land[j++];return{id,fx:p[0],fy:p[1],s:p[2],dir:p[0]<.45?1:p[0]>.55?-1:Math.random()<.5?1:-1,seen:false,sh:0,ph:Math.random()*5};}));}
    const spotOf=f=>{const {W,H}=at();return{x:f.fx*W,y:f.fy*H};};
    // the forest with the light on: painted once for a size, the plants in front apart from the rest
    function build(W,H){
      const q=Math.min(2,window.devicePixelRatio||1),mk=o=>{const v=o||document.createElement("canvas");v.width=Math.round(W*q);v.height=Math.round(H*q);const c=v.getContext("2d");c.setTransform(q,0,0,q,0,0);c.clearRect(0,0,W,H);return v;};
      back=mk(back);front=mk(front);back.W=W;back.H=H;const c=back.getContext("2d"),z=size(),SK=H*.24,P=(x,n,p)=>{try{DinoScene.prop(x,n,p);}catch(e){}};
      let g=c.createLinearGradient(0,0,0,SK);g.addColorStop(0,"#22346a");g.addColorStop(1,"#3d5a7c");c.fillStyle=g;c.fillRect(0,0,W,SK+2);
      g=c.createLinearGradient(0,SK,0,H);g.addColorStop(0,"#4f7f66");g.addColorStop(.4,"#5f9468");g.addColorStop(1,"#4c7a54");c.fillStyle=g;c.fillRect(0,SK,W,H-SK);
      const n=Math.max(7,Math.round(W/110));for(let i=0;i<n;i++){const x=(i+.5)/n*W+Math.sin(i*5.3)*W*.02,h=H*(.15+.045*Math.abs(Math.sin(i*2.1)));P(c,["arau","conifer","ginkgo","conifer","treefern"][i%5],{x,y:SK+H*.2+Math.sin(i*3.7)*H*.02,h});}
      c.fillStyle="rgba(255,255,255,.5)";[[.12,.5],[.36,.46],[.66,.47],[.9,.52],[.28,.86],[.74,.84]].forEach((p,i)=>{c.beginPath();c.ellipse(p[0]*W,p[1]*H,z*(.34+i%2*.12),z*.07,0,0,6.3);c.fill();});
      c.fillStyle="#6fb0cf";c.beginPath();c.moveTo(0,H*.9);c.bezierCurveTo(W*.3,H*.86,W*.6,H*.93,W,H*.88);c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=3;c.lineCap="round";for(let i=0;i<9;i++){const x=(i*W*.123+30)%W,y=H*(.93+(i%3)*.022);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+20,y-5,x+42,y);c.stroke();}
      const f=front.getContext("2d");[[.05,.8,.5,"fern"],[.34,.8,.4,"fern"],[.66,.8,.42,"fern"],[.95,.8,.5,"fern"],[.4,.61,.28,"fern"],[.62,.61,.3,"fern"],[.14,.92,.44,"horsetail"],[.88,.91,.44,"horsetail"]].forEach(p=>P(f,p[3],{x:p[0]*W,y:p[1]*H,h:z*p[2]}));
      if(!dk)dk=document.createElement("canvas");dk.width=Math.max(2,Math.round(W/2));dk.height=Math.max(2,Math.round(H/2));
    }
    function sky(c,W,H,t){const SK=H*.24,g=c.createLinearGradient(0,0,0,SK);g.addColorStop(0,"#16224d");g.addColorStop(1,DARK);c.fillStyle=g;c.fillRect(0,0,W,SK);
      c.fillStyle="#fff";for(let i=0;i<40;i++){const z=1.5+i%3*.6;c.globalAlpha=.5+.5*Math.sin(t*1.6+i);c.fillRect((i*197.3)%W,(i*83.7)%(SK*.9),z,z);}c.globalAlpha=1;
      ribbons(c,W,SK,t,Math.min(6,1+Math.floor(sv().n/2)));}
    const twinkle=(c,x,y,r,t)=>{const k=.7+.3*Math.sin(t*7);c.save();c.translate(x,y);c.rotate(t*.8);c.fillStyle="#fff6a8";c.shadowColor="#fff6a8";c.shadowBlur=r;c.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,q=i%2?r*.28:r*k;c[i?"lineTo":"moveTo"](Math.cos(a)*q,Math.sin(a)*q);}c.closePath();c.fill();c.restore();};
    function frame(c,dt,t,W,H){
      if(!back||back.W!==W||back.H!==H)build(W,H);
      const R0=rad(),l=S.l,k=Math.min(1,dt*14);l.x+=(S.lt.x-l.x)*k;l.y+=(S.lt.y-l.y)*k;S.lr+=(S.lrTo-S.lr)*Math.min(1,dt*4.5);const R=R0*S.lr;
      c.drawImage(back,0,0,W,H);if(S.act)S.act.t+=dt;
      const lit=p=>Math.hypot(l.x-p.x,l.y-p.y)<R*.72+Math.min(p.w,p.h)*.3,seen=[];
      if(S.phase==="find"&&S.f){const p=spotOf(S.f),z=size()*.95,im=pic(S.f.i);S.f.seen=Math.hypot(l.x-p.x,l.y-p.y)<R*.8;if(im.complete&&im.width)c.drawImage(im,p.x-z*.69,p.y-z*.5,z*1.38,z);}
      S.A.slice().sort((a,b)=>a.fy-b.fy).forEach(a=>{const p=geo(a),m=mid(a),was=a.seen,won=S.act&&S.act.a===a;a.seen=S.lr>.3&&lit(m);if(a.seen&&!was&&S.phase==="ask"&&!a.met){a.met=1;sfx("pop");}if(a.sh>0)a.sh-=dt;
        const o={x:p.x+(a.sh>0?Math.sin(t*46)*5:0),y:p.y-(won?Math.abs(Math.sin(S.act.t*7))*p.h*.08:0),h:p.h,t:t+a.ph,pose:won&&S.act.t<1.1?"power":"idle",dir:a.dir,paint:paint(a.id)};a.o=o;
        c.fillStyle="rgba(20,40,30,.28)";c.beginPath();c.ellipse(p.x,p.y,p.w*.36,p.h*.07+3,0,0,6.3);c.fill();try{DinoArt.draw(c,a.id,o);}catch(e){}
        if(a.id==="koola"){c.fillStyle="rgba(111,176,207,.62)";c.beginPath();c.ellipse(p.x,p.y-p.h*.06,p.w*.56,p.h*.24,0,0,6.3);c.fill();}
        if(S.key&&S.A[S.sel]===a&&S.phase==="ask"){c.strokeStyle="#ffd23f";c.lineWidth=5;c.beginPath();c.ellipse(m.x,m.y,p.w*.56,p.h*.66,0,0,6.3);c.stroke();}
        if(!a.seen)seen.push(a);});
      c.drawImage(front,0,0,W,H);
      // the dark, with a hole where the lamp shines
      {const d=dk.getContext("2d"),w=dk.width,h=dk.height,sx=w/W,sy=h/H;d.globalCompositeOperation="source-over";d.clearRect(0,0,w,h);d.fillStyle="rgba(6,10,24,.955)";d.fillRect(0,0,w,h);
        if(R>2){d.globalCompositeOperation="destination-out";const g=d.createRadialGradient(l.x*sx,l.y*sy,0,l.x*sx,l.y*sy,R*sx);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(.62,"rgba(0,0,0,.96)");g.addColorStop(1,"rgba(0,0,0,0)");d.fillStyle=g;d.beginPath();d.ellipse(l.x*sx,l.y*sy,R*sx,R*sy,0,0,6.3);d.fill();}
        c.drawImage(dk,0,0,W,H);
        if(R>2&&S.lr<2.5){const g=c.createRadialGradient(l.x,l.y,0,l.x,l.y,R);g.addColorStop(0,"rgba(255,240,170,.2)");g.addColorStop(1,"rgba(255,240,170,0)");c.fillStyle=g;c.beginPath();c.arc(l.x,l.y,R,0,6.3);c.fill();}}
      if(S.lr<2.2)sky(c,W,H,t);
      // eyes shine where the lamp is not; after two wrong picks the right one glows gold
      if(S.phase==="ask")seen.forEach((a,i)=>{if((t+a.ph*1.7)%4.3<.16)return;let e=null;try{e=DinoArt.eye(a.id,a.o);}catch(x){}if(!e)return;const gold=S.hint&&S.q&&a.id===S.q.ans,r=Math.max(3.2,e.r*.55)*(gold?1.5+.4*Math.sin(t*7):1);c.save();c.fillStyle=gold?"#ffc53d":"#fff6a8";c.shadowColor=c.fillStyle;c.shadowBlur=r*(gold?5:3);[0,a.dir*r*2.7].forEach(dx=>{c.beginPath();c.arc(e.x+dx,e.y,r,0,6.3);c.fill();});c.restore();});
      if(S.phase==="find"&&S.f&&!S.f.seen){const p=spotOf(S.f);twinkle(c,p.x,p.y,size()*.2,t);}
      fx.draw(c,dt);
    }
    // ---------- what happens ----------
    const next=()=>sv().n%FIND.length;
    function top(){bookB.innerHTML=`\u{1F526} <span>${sv().c} / ${NEED}</span>`;}
    function put(q){S.q=q;S.A=place();S.miss=0;S.hint=0;S.sel=-1;S.act=null;S.f=null;S.t0=performance.now();host.dataset.ans=q.ans;note.innerHTML=html(q);L.size();}
    function ask(){put(make(formOf(sv().n)));S.phase="ask";top();}
    // the lamp goes out for a moment, and things are somewhere else when it is back
    function blink(f){busy=true;S.lrTo=0;later(520,()=>{f();const {W,H}=at();S.lt.x=W*.5;S.lt.y=H*.66;S.lrTo=1;later(260,()=>{busy=false;});});}
    function choose(a){
      if(busy||!S.q||S.phase!=="ask")return;const q=S.q;
      if(a.id!==q.ans){S.miss++;Sound.sfx.nope();a.sh=.4;const c=q.cl.find(s=>!fits(s,a.id))||q.cl[0],w=CLUE[c.k].w;K.rec(w,false,S.miss);
        // the second time the clue that rules it out lights up, its word is said, and the right one's eyes glow
        if(S.miss<2)return K.say(LINES.again);note.querySelectorAll("s").forEach(e=>e.classList.toggle("lit",e.dataset.k===c.k));S.hint=1;K.sayWord(w);return;}
      const s=sv(),i=next(),m=mid(a);busy=true;delete host.dataset.ans;K.rec(CLUE[(q.cl.find(s=>!rest([s],q.ans).length)||q.cl[0]).k].w,true,S.miss,{ms:performance.now()-S.t0});K.readOne(!S.miss,1);
      s.c++;const whole=s.c>=NEED;if(whole){s.c=0;s.n++;}save();S.phase="won";S.act={a,t:0};S.lrTo=4.5;S.lt.x=m.x;S.lt.y=m.y;sfx("sparkle");voice(a.id,"happy");top();
      fx.burst(m.x,m.y,22,{size:9,speed:200,shape:"star",colors:["#ffd23f","#fff3b0","#ffffff"]});
      later(2100,()=>blink(whole?()=>seek(i):ask));
    }
    // a night is over: one more thing glints in the dark
    function seek(i){const f=FIND[i];S.phase="find";S.q=null;S.A=[];S.act=null;S.f={i,fx:f.sky?K.rnd(.3,.7):K.pick([.3,.5,.7]),fy:f.sky?.13:K.pick([.62,.78]),seen:false};note.innerHTML="\u2728";top();const T=DinoS().tut;if(!T.nfind){T.nfind=1;save();K.say(LINES.find);}}
    function grab(){if(busy||S.phase!=="find"||!S.f)return;busy=true;const p=spotOf(S.f),i=S.f.i;S.lt.x=p.x;S.lt.y=p.y;S.lrTo=2;sfx("sparkle");fx.burst(p.x,p.y,18,{size:9,speed:170,shape:"star",colors:["#fff6a8","#ffffff"]});later(750,()=>show(i));}
    const over=h=>{if(card)card.remove();card=document.createElement("div");card.className="dnz-o";card.innerHTML=`<div class="dnz-c">${h}</div>`;root.appendChild(card);},close=()=>{if(card){card.remove();card=null;}const f=shut;shut=null;if(f)f();};
    function show(i){
      const f=FIND[i],n=sv().n;K.pay(2);sfx("levelup");
      over(`<img alt="" src="${pic(i).src}"><h2>${f.name}</h2><p>${f.say}</p><button class="dnbtn go" data-ok>\u{1F4D6} Look at the night book</button>`);
      K.say(f.say);card.querySelector("[data-ok]").onclick=()=>{Sound.sfx.pop();gallery(i);if(n===FIND.length){K.say(LINES.all);try{confetti();}catch(e){}}};
    }
    function gallery(i){
      const n=sv().n;over(`<h2>\u{1F4D6} The night book</h2><div class="dnz-g">${FIND.map((f,j)=>`<button data-f="${j}" class="${j<n?"on":""}${j===i?" cur":""}" aria-label="${j<n?f.name:"not found yet"}">${j<n?`<img alt="" src="${pic(j).src}">`:"?"}</button>`).join("")}</div><p class="dnz-w">${i==null?"":FIND[i].name}</p><button class="dnbtn go" data-ok>\u{1F526} Back to the dark</button>`);
      const w=card.querySelector(".dnz-w");card.querySelectorAll("[data-f]").forEach(e=>e.onclick=()=>{const j=+e.dataset.f;if(j>=n){Sound.sfx.soft();return;}Sound.sfx.pop();card.querySelectorAll(".cur").forEach(v=>v.classList.remove("cur"));e.classList.add("cur");w.textContent=FIND[j].say;K.say(FIND[j].say);});
      card.querySelector("[data-ok]").onclick=()=>{Sound.sfx.pop();close();};if(S.phase==="find")shut=()=>blink(ask);
    }
    bookB.onclick=()=>{if(card||busy)return;Sound.sfx.pop();gallery();const T=DinoS().tut;if(!T.nbook){T.nbook=1;save();K.say(LINES.book);}};
    note.onclick=e=>{const w=e.target.closest("[data-s]");if(w&&S.q&&S.miss)K.sayWord(w.dataset.s);};
    // a finger moves the lamp. A tap on an animal that was in the light before the tap picks it
    const under=(X,Y)=>S.A.map(a=>{const m=mid(a);return[a,Math.abs(X-m.x)<Math.max(m.w*.5,48)&&Math.abs(Y-m.y)<Math.max(m.h*.62,44)?Math.hypot(X-m.x,Y-m.y):1e9];}).sort((p,q)=>p[1]-q[1])[0];
    K.ptr(cv,{down(X,Y){if(card)return;S.key=0;const u=S.phase==="ask"?under(X,Y):null;S.tap={x:X,y:Y,t:performance.now(),a:u&&u[1]<1e9&&u[0].seen?u[0]:null,far:0};S.lt.x=X;S.lt.y=Y;},
      move(X,Y){if(card)return;S.lt.x=X;S.lt.y=Y;if(S.tap)S.tap.far=Math.max(S.tap.far,Math.hypot(X-S.tap.x,Y-S.tap.y));},
      up(X,Y){const q=S.tap;S.tap=null;if(card||busy||!q||q.far>16||performance.now()-q.t>700)return;
        if(S.phase==="find"&&S.f){const p=spotOf(S.f);if(Math.hypot(X-p.x,Y-p.y)<Math.max(70,size()*.6))grab();return;}
        if(q.a)choose(q.a);}});
    const kd=e=>{if(Modes.top()!=="dino")return;const k=e.key,go=/^(ArrowRight|ArrowDown|d|s)$/i.test(k)?1:/^(ArrowLeft|ArrowUp|a|w)$/i.test(k)?-1:0,hit=k===" "||k==="Enter";if(!go&&!hit)return;e.preventDefault();if(e.repeat&&hit)return;
      if(card){if(hit)card.querySelector("[data-ok]").click();return;}if(busy)return;if(S.phase==="find"){if(S.f){const p=spotOf(S.f);S.lt.x=p.x;S.lt.y=p.y;if(hit)grab();}return;}if(!S.q||S.phase!=="ask")return;S.key=1;
      if(go){S.sel=S.sel<0?(go>0?0:S.A.length-1):(S.sel+go+S.A.length)%S.A.length;const m=mid(S.A[S.sel]);S.lt.x=m.x;S.lt.y=m.y;}else if(S.sel>=0)choose(S.A[S.sel]);};
    addEventListener("keydown",kd);
    S._at=id=>{const a=S.A.find(x=>x.id===id);if(!a)return null;const m=mid(a);return{x:m.x,y:m.y,seen:a.seen};};S._find=()=>S.f?Object.assign({seen:S.f.seen},spotOf(S.f)):null;S._ask=(f,id)=>{put(make(f,id));S.phase="ask";};S._busy=()=>busy;
    {const q=at();S.l.x=S.lt.x=q.W*.5;S.l.y=S.lt.y=q.H*.66;}ask();busy=false;L.size();const T=DinoS().tut;if(!T.night){T.night=1;save();Promise.resolve(K.say(LINES.hello)).then(()=>{if(!dead&&S.phase==="ask"&&!S.miss)K.say(LINES.read);});}else K.say(LINES.read);
    try{DinoSfx.music("map");}catch(e){}
    return()=>{dead=true;timers.forEach(clearTimeout);removeEventListener("keydown",kd);L.stop();[back,front,dk].forEach(v=>{if(v)try{K.zero(v);}catch(e){}});st=null;try{DinoSfx.stop();}catch(e){}};
  }
  Dino.screens.night={title:"The polar night",mount};
  const voiceLines=()=>Object.keys(LINES).map(k=>LINES[k]).concat(FIND.map(f=>f.say),Object.keys(CLUE).map(k=>CLUE[k].w));
  return{css,voiceLines,open,sv,IDS,FIND,CLUE,NEED,fits,rest,_make:make,_form:formOf,_pic:pic,_S:()=>st};
})();
