/* ================================================================
   DINO TREK: the woolly mammoths walk from campfire to campfire
   It opens when all four animals of the Frozen North are alive. A sentence says where the herd should go, first by its name
   ("Go to the big pond."), then only by what the herd needs ("They must drink."), then with a second thing that is not the
   answer ("They had a drink. They must rest."). Between two stops the snow blows in, and he pushes the drifts away with the
   tusks. Three right places reach a campfire in a cave, with a picture on its wall: twelve of them, all like pictures that
   people of the Ice Age really made. A wrong place costs nothing but the walk.
   The save is DinoS().trek: {n: campfires reached, c: stops towards the next one}.
   ================================================================ */
const DinoTrek=(()=>{
  const K=DinoKit,INK="#2e2620",NEED=3;
  const LINES={hello:"These are woolly mammoths! They have a long, long way to go in the snow.",read:"Read the words. Where should the herd go?",again:"Not here! Read the words again.",drift:"The snow is in the way! Tap it, and push it away with the tusks.",
    wall:"This is the cave wall! Tap a picture to hear about it.",all:"The wall is full! You led the herd the whole way!"};
  // the wall, in the order he finds the pictures; big = painted from the animal itself
  const PAINT=[
    {id:"hand",name:"A hand",say:"A hand! Someone held a hand on the wall and blew red paint around it. You can still see its shape!"},
    {id:"dots",name:"Red dots",say:"Red dots! Someone put red paint on a hand, and pressed it on the wall again and again."},
    {id:"horse",name:"A horse",say:"A horse! One cave in France has more than three hundred horses on its walls."},
    {id:"woolly",big:1,name:"A woolly mammoth",say:"A woolly mammoth! One cave has so many of them that people call it the cave of a hundred mammoths."},
    {id:"owl",name:"An owl",say:"An owl! Someone drew it in the soft wall of a cave with a finger."},
    {id:"stag",name:"A stag",say:"A stag, with big antlers! One cave has ninety pictures of stags."},
    {id:"bear",name:"A cave bear",say:"A cave bear! In one painted cave, real bears left scratches on the walls and footprints on the ground."},
    {id:"rhino",big:1,name:"A woolly rhino",say:"A woolly rhino! People painted rhinos in a cave in France more than thirty thousand years ago."},
    {id:"ibex",name:"An ibex",say:"An ibex! It is a wild goat with long, curved horns. Ibex still climb the mountains today."},
    {id:"bull",name:"A giant bull",say:"A giant bull! There is one in a cave in France that is longer than a car."},
    {id:"steppe",big:1,name:"A bison",say:"A bison! There is a cave in Spain with bison painted all over the ceiling."},
    {id:"clion",big:1,name:"A cave lion",say:"A cave lion! The people who painted lions saw them alive. That is how we know they had no manes."}];
  const site=()=>WCV.dinos.sites.findIndex(s=>s.id==="yukon"),open=()=>WCV.dinos.sites[site()].dinos.every(id=>DinoS().dinos[id].built);
  function sv(){const s=DinoS();if(!s.trek||typeof s.trek!=="object"||Array.isArray(s.trek))s.trek={};const x=s.trek;x.n=x.n>=0&&x.n<1e6?Math.floor(x.n):0;x.c=x.c>=0&&x.c<NEED?Math.floor(x.c):0;return x;}
  const tier=()=>{try{return currentTier();}catch(e){return 6;}};

  // ---------- where to go ----------
  /* name: "big" or "small", and one of two things (4 places, so both words count). need: what the herd must do, never the
     name of the place. had: the same, with something they have done already, whose place is there too; it comes first or last,
     so neither end of the text gives it away. left: they did three of the four things. */
  const THING=["pond","cave","tree","rock","hill"];
  const DO={
    pond:{did:"a drink",go:"drink",sfx:"splash",ask:[["They must drink.","drink"],["Get them a drink.","drink"],["They must have a long drink.","drink"]],
      hard:[["It was a long, hot walk. Now they need a drink of water.","drink"],["Their mouths feel like sand! Take them to get some water.","water"],["They had no water at sunset. Help them find some!","water"]]},
    grass:{did:"a snack",go:"munch",sfx:"munch",ask:[["They must munch.","munch"],["Get them a snack.","snack"],["They must have lunch.","lunch"]],
      hard:[["Lunch time! Take the herd to a place with food.","food"],["They did not eat at sunrise, so now they need to munch.","munch"],["The little one needs to eat. Help her find some green food.","food"]]},
    cave:{did:"a nap",go:"rest",sfx:"whoosh",ask:[["They must rest.","rest"],["They must have a nap.","nap"],["Get them out of the wind.","wind"]],
      hard:[["Their feet hurt from the long walk. They need to lie down and rest.","rest"],["The wind is too cold! Help them hide from it.","hide"],["The sun is down. Find them a place to sleep out of the snow.","sleep"]]},
    tree:{did:"a rub",go:"rub",sfx:"brush",ask:[["They itch! They must rub.","rub"],["They must have a rub.","rub"],["They itch a lot!","itch"]],
      hard:[["Their backs itch! They need to rub on a hard thing.","rub"],["There is a bug in all that hair! Help them rub it off.","rub"],["The biggest one has an itch she cannot reach. Take her to rub it.","itch"]]}};
  const HAD=[(a,b)=>`They had ${a.did}. They must ${b.go}.`,(a,b)=>`They must ${b.go}. They just had ${a.did}.`,(a,b)=>`Do not stop to ${a.go}. They must ${b.go}.`,(a,b)=>`They must ${b.go}, not ${a.go}.`];
  // from level 8: longer sentences, and first, next, before and so to keep apart what is done and what is not
  const HARD=[(a,b)=>`They had ${a.did} at sunset, so now they need to ${b.go}.`,(a,b)=>`They still need to ${b.go}, but they do not need ${a.did}.`,(a,b)=>`Do not stop for ${a.did}! The herd needs to ${b.go} first.`,(a,b)=>`Before they came here, they had ${a.did}. Next, they need to ${b.go}.`];
  const formOf=n=>n>=PAINT.length?K.pick(["name","need","had","left"]):n<3?"name":n<7?"need":n<10?"had":"left";
  let was=[],said="";
  function make(form){
    const T=[],N=Object.keys(DO);let text="",lit="",ans=null;
    if(form==="name"){
      const two=Read.shuffle(THING.slice()).sort((a,b)=>was.indexOf(a)-was.indexOf(b)).slice(0,2);was=was.concat(two).slice(-3);
      ["big","small"].forEach(z=>two.forEach(n=>T.push({key:z+"|"+n,n,z})));ans=K.pick(T);text=K.hard()?`Take the herd to the ${ans.z} ${ans.n}, not the ${ans.z==="big"?"small":"big"} one.`:`Go to the ${ans.z} ${ans.n}.`;
    }else{
      N.forEach(n=>T.push({key:n,n,z:""}));
      for(let i=0;i<9;i++){ans=K.pick(T);const a=DO[ans.n],o=Read.shuffle(N.filter(n=>n!==ans.n));
        if(form==="need"){const s=K.pick(K.hard()?a.hard:a.ask);text=s[0];lit=s[1];}
        else if(form==="had"){text=K.pick(K.hard()?HARD:HAD)(DO[o[0]],a);lit=a.go;}
        else{text=`They had ${DO[o[0]].did}, ${DO[o[1]].did} and ${DO[o[2]].did}. ${K.hard()?"There is just one thing left to do. They need to":"They must"} ${a.go}.`;lit=a.go;}
        if(text!==said)break;}
      said=text;
    }
    Read.shuffle(T).forEach((x,i)=>{x.i=i;x.j=[K.rnd(-1,1),K.rnd(-1,1)];});
    return{form,T,ans,text,lit};
  }
  const bare=w=>w.toLowerCase().replace(/[^a-z]/g,""),html=t=>t.replace(/([.!]) /g,"$1|").split("|").map(s=>`<s>${s.split(" ").map(w=>`<b data-s="${bare(w)}">${w}</b>`).join(" ")}</s>`).join(" ");

  // ---------- pictures: things stand on y=0, 100 wide ----------
  const INKS=(c,w)=>{c.strokeStyle=INK;c.lineWidth=w||4;c.lineJoin=c.lineCap="round";},shape=(c,p,f)=>{c.beginPath();p.forEach((q,i)=>c[i?q.length>4?"bezierCurveTo":q.length>2?"quadraticCurveTo":"lineTo":"moveTo"](...q));c.closePath();c.fillStyle=f;c.fill();c.stroke();},oval=(c,x,y,a,b,f,r)=>{c.beginPath();c.ellipse(x,y,a,b,r||0,0,6.2832);if(f){c.fillStyle=f;c.fill();}c.stroke();};
  const DRAW={
    pond(c){oval(c,0,-16,54,21,"#ffffff");oval(c,2,-17,43,14,"#58b4d8");c.strokeStyle="#e8f8ff";c.lineWidth=3;c.beginPath();c.moveTo(-22,-20);c.lineTo(-4,-20);c.moveTo(8,-13);c.lineTo(24,-13);c.stroke();},
    cave(c){shape(c,[[-54,0],[-58,-40,-36,-62,-10,-68],[20,-76,54,-46,54,0]],"#8b95a0");c.fillStyle="#fff";c.beginPath();c.moveTo(-40,-50);c.bezierCurveTo(-28,-70,14,-82,42,-44);c.bezierCurveTo(26,-54,18,-44,8,-54);c.bezierCurveTo(-6,-46,-20,-56,-40,-50);c.fill();c.stroke();shape(c,[[-26,0],[-30,-24,-18,-42,0,-42],[20,-42,30,-24,26,0]],"#33291f");},
    tree(c){shape(c,[[-8,0],[-6,-24],[6,-24],[8,0]],"#8a5f3c");[[44,-14,-48],[36,-40,-72],[26,-64,-98]].forEach(q=>{shape(c,[[-q[0],q[1]],[0,q[2]],[q[0],q[1]],[0,q[1]+9,-q[0],q[1]]],"#3f8a62");c.fillStyle="#fff";c.beginPath();c.moveTo(0,q[2]+2);c.lineTo(q[0]*.44,q[2]+17);c.quadraticCurveTo(0,q[2]+10,-q[0]*.44,q[2]+17);c.fill();});},
    rock(c){shape(c,[[-46,0],[-54,-30,-34,-52,-12,-56],[16,-62,46,-40,48,0]],"#7d868f");c.fillStyle="#fff";c.beginPath();c.moveTo(-34,-42);c.bezierCurveTo(-20,-62,14,-64,36,-34);c.quadraticCurveTo(16,-44,4,-38);c.quadraticCurveTo(-12,-46,-34,-42);c.fill();c.lineWidth=3;c.beginPath();c.moveTo(12,-26);c.lineTo(20,-14);c.stroke();},
    hill(c){shape(c,[[-62,0],[-34,-10,-24,-60,0,-62],[26,-60,34,-10,62,0]],"#dfeaf2");c.strokeStyle="#a9c0d0";c.lineWidth=4;c.beginPath();c.moveTo(-24,-14);c.quadraticCurveTo(-12,-28,-10,-40);c.moveTo(12,-10);c.quadraticCurveTo(20,-20,18,-32);c.stroke();},
    grass(c){oval(c,0,-6,52,12,"#ffffff");for(let k=0;k<2;k++)for(let i=-5;i<6;i++){c.strokeStyle=k?i%2?"#d9b64a":"#b9a13c":INK;c.lineWidth=k?5:10;c.beginPath();c.moveTo(i*8,-6);c.quadraticCurveTo(i*8.4,-28,i*10.5,-44+Math.abs(i)*3+(i&1)*7);c.stroke();}}};
  // the wall: an animal on four legs, all in one colour. b body, n where the head is, and what is on it
  function beast(c,o){const F=o.col;c.fillStyle=c.strokeStyle=F;c.lineCap=c.lineJoin="round";const h=o.h||0;
    c.beginPath();c.moveTo(-44,-14+h);c.bezierCurveTo(-34,-30+h,-8,-20+h,10,-26-(o.hump||0));c.bezierCurveTo(22,-30-(o.hump||0),o.x-14,o.y-14,o.x-4,o.y-10);c.lineTo(o.x+o.m,o.y+4);c.lineTo(o.x+o.m-3,o.y+11);c.lineTo(o.x+2,o.y+10);c.bezierCurveTo(o.x-8,o.y+24,32,4,26,10);c.bezierCurveTo(6,18+(o.belly||0),-26,16,-42,8);c.closePath();c.fill();
    [[-38,4,-42,40],[-28,6,-24,42],[16,6,12,42],[24,4,32,40]].forEach(l=>{c.lineWidth=o.leg||7;c.beginPath();c.moveTo(l[0],l[1]);c.lineTo((l[0]+l[2])/2+(l[2]<l[0]?-1:2),24);c.lineTo(l[2],l[3]);c.stroke();});
    (o.lines||[]).forEach(l=>{c.lineWidth=l[0];c.beginPath();c.moveTo(l[1],l[2]);for(let i=3;i<l.length;i+=4)c.quadraticCurveTo(l[i],l[i+1],l[i+2],l[i+3]);c.stroke();});}
  const RED="#a63a1e",BLACK="#3a2a22";
  const WALL={
    hand(c){const g=c.createRadialGradient(0,0,18,0,0,62);g.addColorStop(0,"rgba(166,58,30,.95)");g.addColorStop(.7,"rgba(166,58,30,.8)");g.addColorStop(1,"rgba(166,58,30,0)");c.fillStyle=g;c.beginPath();c.arc(0,0,64,0,6.3);c.fill();c.strokeStyle=c.fillStyle="#dcbf94";c.lineCap="round";c.beginPath();c.ellipse(0,20,18,20,0,0,6.3);c.fill();[[-13,10,-21,-26,8],[-4,4,-7,-38,8.5],[5,4,7,-37,8.5],[13,10,20,-25,7.5],[-14,24,-37,6,9]].forEach(f=>{c.lineWidth=f[4];c.beginPath();c.moveTo(f[0],f[1]);c.lineTo(f[2],f[3]);c.stroke();});},
    dots(c){c.fillStyle=RED;for(let i=0;i<17;i++){const y=(i%4-1.5)*24+Math.sin(i*2.3)*4,x=(Math.floor(i/4)-2)*26+Math.cos(i*1.7)*5;c.beginPath();c.ellipse(x,y,9+i%3,8+i%2,i,0,6.3);c.fill();}},
    horse(c){beast(c,{col:BLACK,x:44,y:-40,m:16,leg:6,lines:[[7,-43,-12,-56,0,-52,22],[6,40,-54,24,-46,16,-26],[4,38,-48,38,-58,41,-58]]});},
    owl(c){c.strokeStyle="#fff3da";c.lineWidth=6;c.lineCap=c.lineJoin="round";c.beginPath();c.moveTo(-26,-28);c.bezierCurveTo(-34,0,-32,40,0,50);c.bezierCurveTo(32,40,34,0,26,-28);c.moveTo(-26,-28);c.lineTo(-24,-50);c.lineTo(-10,-38);c.lineTo(10,-38);c.lineTo(24,-50);c.lineTo(26,-28);c.quadraticCurveTo(0,-6,-26,-28);c.moveTo(0,-26);c.lineTo(0,-16);[-14,0,14].forEach(x=>{c.moveTo(x,2);c.lineTo(x*.8,36);});c.stroke();c.fillStyle="#fff3da";[-11,11].forEach(x=>{c.beginPath();c.arc(x,-28,4,0,6.3);c.fill();});},
    stag(c){beast(c,{col:RED,x:42,y:-34,m:15,leg:5,lines:[[4.5,38,-42,30,-54,14,-60,4,-64,2,-74],[4,20,-58,20,-70,14,-76],[4,30,-52,34,-64,30,-74],[4.5,42,-42,52,-56,50,-74],[4,47,-56,58,-62,62,-70],[4,50,-64,44,-70,42,-78],[4,-44,-10,-50,-10,-50,-4]]});},
    bear(c){beast(c,{col:RED,x:42,y:-12,m:18,leg:13,hump:6,belly:6,lines:[[7,34,-20,32,-30,36,-27]]});},
    ibex(c){beast(c,{col:BLACK,x:40,y:-32,m:14,leg:6,lines:[[6,38,-41,30,-78,-4,-62],[5,41,-41,40,-84,8,-74],[4,42,-22,42,-14,40,-10]]});},
    bull(c){beast(c,{col:BLACK,x:44,y:-22,m:18,leg:8,hump:10,belly:4,lines:[[6,42,-30,40,-46,58,-44,64,-46,62,-54],[6,38,-30,30,-46,44,-52,50,-56,46,-62],[4,-44,-10,-56,4,-52,28]]});}};
  // a piece of the cave wall with a picture on it, lit by the fire
  const PIC={};
  function wall(i){
    const f=PAINT[i];if(PIC[i])return PIC[i];const W=360,H=260,o=document.createElement("canvas");o.width=W;o.height=H;const c=o.getContext("2d");
    const edge=()=>{c.beginPath();[[14,26],[80,10],[190,16],[300,8],[348,40],[352,150],[340,234],[230,250],[110,244],[22,248],[8,140]].forEach((p,j)=>c[j?"lineTo":"moveTo"](p[0],p[1]));c.closePath();};
    edge();c.save();c.clip();const g=c.createRadialGradient(W/2,H*.6,30,W/2,H*.55,230);g.addColorStop(0,"#ecd0a2");g.addColorStop(.6,"#d3b082");g.addColorStop(1,"#9c7650");c.fillStyle=g;c.fillRect(0,0,W,H);c.strokeStyle="rgba(110,74,44,.28)";c.lineWidth=4;for(let j=0;j<7;j++){c.beginPath();c.moveTo(-10,j*44);c.bezierCurveTo(100,j*44-30,220,j*44+34,380,j*44-10);c.stroke();}
    if(f.big){let a=2;try{a=DinoArt.aspect(f.id);}catch(e){}const h=Math.min(186,300/a),q=document.createElement("canvas");q.width=W;q.height=H;const x=q.getContext("2d"),P={x:W/2,y:H/2+h/2+4,h,t:0,dir:1,pose:"idle"};
      // the skin, then its own shape a little smaller and lighter inside: a thick painted line
      try{DinoArt.silhouette(x,f.id,Object.assign({color:f.id==="woolly"||f.id==="clion"?BLACK:RED},P));}catch(e){}
      c.drawImage(q,0,0);x.globalCompositeOperation="source-in";x.fillStyle="#d9b586";x.fillRect(0,0,W,H);c.globalAlpha=.42;c.drawImage(q,0,0,W,H,W*.045,H*.05,W*.91,H*.9);c.globalAlpha=1;K.zero(q);
    }else{c.translate(W/2,H/2+(["hand","dots","owl"].indexOf(f.id)>=0?0:22));c.scale(1.85,1.85);WALL[f.id](c);}
    c.restore();c.fillStyle="rgba(236,208,162,.35)";for(let j=0;j<70;j++){c.fillRect((j*97)%330+14,(j*61)%224+18,3+j%4,2+j%3);}
    INKS(c,7);edge();c.stroke();const im=new Image();im.src=o.toDataURL();K.zero(o);return PIC[i]=im;
  }
  function fire(c,x,y,s,t){c.save();c.translate(x,y);c.scale(s/100,s/100);INKS(c);[[-34,0,30,-14],[34,0,-30,-14]].forEach(l=>{[[17,INK],[10,"#8a5a34"]].forEach(q=>{c.lineWidth=q[0];c.strokeStyle=q[1];c.beginPath();c.moveTo(l[0],l[1]);c.lineTo(l[2],l[3]);c.stroke();});});
    [[1,"#f2622e"],[.66,"#ffb52e"],[.34,"#fff3b0"]].forEach((q,i)=>{const k=q[0],w=Math.sin(t*9+i)*6;c.fillStyle=q[1];c.beginPath();c.moveTo(-30*k,-12);c.bezierCurveTo(-40*k,-50*k,-8*k+w,-54*k,w,-96*k);c.bezierCurveTo(10*k+w,-58*k,42*k,-50*k,30*k,-12);c.closePath();c.fill();if(!i){INKS(c);c.stroke();}});c.restore();}

  const css=`
.dnt{position:absolute;inset:0;display:flex;flex-direction:column;background:#eaf2f8}
.dnt-top{position:relative;flex:1;min-height:0;overflow:hidden}.dnt-top canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.dnt-wall{position:absolute;right:12px;top:10px;z-index:2}
.dnt-q{flex:none;background:#33475a;border-top:4px solid ${INK};padding:12px 12px max(14px,env(safe-area-inset-bottom));text-align:center}
.dnt-n{display:inline-block;max-width:96%;box-sizing:border-box;background:#fff;border:4px solid ${INK};border-radius:20px;padding:6px 24px 10px;color:${INK};font:900 clamp(32px,5vw,50px)/1.28 ui-rounded,system-ui,sans-serif;min-height:1.28em;text-wrap:balance}
.dnt-n.hard{font-size:clamp(23px,3.3vw,36px);line-height:1.3}.dnt-n s{text-decoration:none;display:inline-block;margin:0 .22em}.dnt-n b{display:inline-block;border-radius:12px;padding:0 .06em}.dnt-n b.lit{background:#ffd23f;box-shadow:0 0 0 5px #ffd23f}
.dnt-o{position:absolute;inset:0;z-index:5;background:rgba(24,32,44,.72);display:flex;align-items:center;justify-content:center;padding:12px}
.dnt-c{background:#fffaf0;border:5px solid ${INK};border-radius:28px;padding:16px 22px 20px;text-align:center;max-width:min(620px,96%);max-height:96%;overflow:auto;color:${INK};box-sizing:border-box}
.dnt-c>img{width:min(360px,64vw);height:auto;max-height:44vh;object-fit:contain}.dnt-c h2{margin:4px 0;font:900 clamp(28px,4.6vw,42px)/1.15 ui-rounded,system-ui,sans-serif}.dnt-c p{margin:4px 0 14px;font:700 clamp(19px,2.8vw,25px)/1.35 ui-rounded,system-ui,sans-serif}
.dnt-g{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:8px 0 14px}.dnt-g button{border:4px solid ${INK};border-radius:16px;background:#8a6a4a;padding:6px;min-width:0;min-height:76px;font:900 36px/1 ui-rounded,system-ui,sans-serif;color:#d8bd94;touch-action:manipulation}.dnt-g img{width:100%;height:auto;display:block;pointer-events:none}.dnt-g .on{background:#f3ead6}.dnt-g .cur{box-shadow:0 0 0 5px #ffc53d}
.dnt-w{min-height:2.7em}
@media(orientation:portrait){.dnt-g{grid-template-columns:repeat(3,1fr)}}`;

  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}},voice=m=>{try{DinoSfx.voice("woolly",m);}catch(e){}};
  let st=null;
  function mount(b){
    if(!open()){Dino.go("map");return null;}
    b.innerHTML=`<div class="dnt"><div class="dnt-top"><canvas></canvas><button class="dnbtn dnt-wall" aria-label="The cave wall"></button></div><div class="dnt-q"><div class="dnt-n${K.hard()?" hard":""}"></div></div></div>`;
    const root=b.querySelector(".dnt"),cv=b.querySelector("canvas"),host=b.querySelector(".dnt-q"),note=b.querySelector(".dnt-n"),wallB=b.querySelector(".dnt-wall"),fx=K.parts(120),timers=[];let dead=false,busy=true,card=null,shut=null;
    const later=(ms,f)=>timers.push(setTimeout(()=>{if(!dead)f();},ms));
    const S=st={q:null,miss:0,sel:-1,phase:"",storm:0,D:[],act:null,m:{x:0,y:0,dir:1,to:null}};
    const L=K.loop(cv,frame,{onSize(W,H){if(!S.m.to)home(W,H);}});
    const at=()=>({W:L.W||cv.clientWidth||800,H:L.H||cv.clientHeight||600});
    function home(W,H){S.m.x=W*.5;S.m.y=H*.72;S.m.to=null;}
    // ---------- where things are ----------
    const size=()=>{const {W,H}=at();return Math.min(W*.2,H*.26);};
    function spot(k){const x=typeof k==="string"?S.q.T.find(y=>y.key===k):k,{W,H}=at(),z=size()*(x.z==="big"?1.2:x.z==="small"?.56:1);return{x:W*(x.i%2?.83:.17)+x.j[0]*W*.02,y:H*(x.i<2?.5:.92)+x.j[1]*H*.012,z};}
    const drift=i=>{const {W,H}=at();return{x:W*[.66,.78,.89][i],y:H*[.8,.66,.86][i],r:Math.min(W*.09,H*.13)};};
    function scene(c,t,W,H){
      let g=c.createLinearGradient(0,0,0,H*.34);g.addColorStop(0,"#8fc3ea");g.addColorStop(1,"#e2f0fa");c.fillStyle=g;c.fillRect(0,0,W,H);
      [["#b3c6da",.12,.15,1.3],["#cfdeea",.19,.08,2.2]].forEach((q,j)=>{c.fillStyle=q[0];c.beginPath();c.moveTo(0,H*.36);for(let i=0;i<=14;i++)c.lineTo(W*i/14,H*(q[1]+q[2]*Math.abs(Math.sin(i*q[3]+j))));c.lineTo(W,H*.36);c.closePath();c.fill();});
      g=c.createLinearGradient(0,H*.28,0,H);g.addColorStop(0,"#dbe8f1");g.addColorStop(.35,"#f7fbfd");g.addColorStop(1,"#dfeaf2");c.fillStyle=g;c.beginPath();c.moveTo(0,H*.3);c.bezierCurveTo(W*.3,H*.25,W*.6,H*.35,W,H*.29);c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill();
      c.strokeStyle="rgba(150,178,200,.4)";c.lineWidth=4;c.lineCap="round";for(let i=0;i<16;i++){const x=(i*W*.137+20)%W,y=H*.4+(i*H*.0831)%(H*.56);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+26,y-9,x+56,y);c.stroke();}
    }
    function herd(c,m,h,t){const go=!!m.to,A=S.act,pose=go?"walk":A?A.k==="cave"?"sleep":A.k==="pond"||A.k==="grass"?"eat":S.D.length&&A.t<.6?"power":"idle":"idle";
      [[-.62,-.16,.92,1],[-1.15,.05,.46,2],[0,0,1,0]].forEach(q=>{const rub=A&&A.k==="tree"?Math.sin(t*14+q[3])*h*.03:0;c.fillStyle="rgba(90,120,146,.25)";c.beginPath();c.ellipse(m.x+q[0]*h*m.dir,m.y+q[1]*h,h*q[2]*.6,h*q[2]*.09,0,0,6.3);c.fill();
        try{DinoArt.draw(c,"woolly",{x:m.x+q[0]*h*m.dir+rub,y:m.y+q[1]*h,h:h*q[2],t:t+q[3]*.7,pose,dir:m.dir,speed:1.2});}catch(e){}});}
    function snow(c,t,W,H){const k=S.storm>0?1:.16;c.fillStyle="#fff";for(let i=0;i<110*k;i++){const v=60+i%7*24,x=((i*197.3-t*v*(1+k*3))%(W+40)+W+40)%(W+40)-20,y=(i*83.7+t*(40+i%5*14))%(H+20)-10;c.beginPath();c.arc(x,y,2+i%4,0,6.3);c.fill();}}
    function frame(c,dt,t,W,H){
      scene(c,t,W,H);const q=S.q,m=S.m,h=Math.min(H*.27,W*.2);
      if(m.to){const dx=m.to.x-m.x,dy=m.to.y-m.y,d=Math.hypot(dx,dy),v=Math.max(W,H)*.5*dt;if(Math.abs(dx)>4)m.dir=dx>0?1:-1;if(d<=v){m.x=m.to.x;m.y=m.to.y;const f=m.to.then;m.to=null;if(f)f();}else{m.x+=dx/d*v;m.y+=dy/d*v;if((S.st=(S.st||0)+dt)>.3){S.st=0;sfx("step");}}}
      if(S.act){S.act.t+=dt;}
      let drawn=false;const me=()=>{if(!drawn){drawn=true;herd(c,m,h,t);}};
      if(q&&S.phase!=="drift")q.T.map(x=>[x,spot(x)]).sort((a,b)=>a[1].y-b[1].y).forEach((v,i)=>{if(m.y<v[1].y-2)me();const p=v[1];
        if(S.miss>=2&&v[0]===q.ans){c.globalAlpha=.55+.35*Math.sin(t*6);c.fillStyle="#ffd23f";c.beginPath();c.ellipse(p.x,p.y-p.z*.3,p.z*.8,p.z*.66,0,0,6.3);c.fill();c.globalAlpha=1;}
        c.save();c.fillStyle="rgba(90,120,146,.25)";c.beginPath();c.ellipse(p.x,p.y,p.z*.6,p.z*.1,0,0,6.3);c.fill();c.translate(p.x,p.y);c.scale(p.z/100,p.z/100);INKS(c);DRAW[v[0].n](c);c.restore();
        if(S.key&&S.sel===q.T.indexOf(v[0])){c.strokeStyle="#e2572b";c.lineWidth=6;c.beginPath();c.ellipse(p.x,p.y-p.z*.36,p.z*.72,p.z*.62,0,0,6.3);c.stroke();}});
      if(S.phase==="fire"){const z=Math.min(W*.5,H*.6);c.save();c.translate(W*.5,H*.62);c.scale(z/100,z/100);INKS(c,3);DRAW.cave(c);c.restore();}if(S.phase==="fire")fire(c,W*.5,H*.66,Math.min(W*.15,H*.2),t);
      me();
      if(S.phase==="drift")S.D.forEach((o,i)=>{const p=drift(i);if(o.gone)return;c.save();c.translate(p.x+(o.w>0?Math.sin(t*50)*4:0),p.y);if(o.w>0)o.w-=dt;const s=p.r/50*(o.hp>1?1:.72);c.scale(s,s);INKS(c);shape(c,[[-58,0],[-60,-28,-34,-34,-24,-48],[-8,-70,20,-62,26,-42],[52,-38,62,-20,58,0]],"#ffffff");c.strokeStyle="#b7cddb";c.lineWidth=5;c.beginPath();c.moveTo(-34,-14);c.quadraticCurveTo(-10,-26,8,-14);c.moveTo(8,-34);c.quadraticCurveTo(22,-38,32,-26);c.stroke();c.restore();});
      snow(c,t,W,H);if(S.storm>0){const u=Math.sin(Math.min(1,S.storm)*Math.PI),a=S.storm;S.storm+=dt/1.6;c.fillStyle=`rgba(244,249,252,${(.94*u).toFixed(3)})`;c.fillRect(0,0,W,H);if(a<.5&&S.storm>=.5&&S.then){const f=S.then;S.then=null;f();}if(S.storm>=1){S.storm=0;busy=false;}}
      fx.draw(c,dt);
    }
    // ---------- what happens ----------
    const next=()=>sv().n%PAINT.length;
    function top(){wallB.innerHTML=`\u{1F525} <span>${sv().c} / ${NEED}</span>`;}
    function put(q){S.q=q;S.miss=0;S.sel=-1;S.act=null;S.t0=performance.now();host.dataset.ans=q.ans.key;note.innerHTML=html(q.text);L.size();}
    function ask(){put(make(formOf(sv().n)));S.phase="ask";top();const {W,H}=at();home(W,H);}
    function choose(k){
      if(busy||!S.q||S.phase!=="ask")return;const x=S.q.T.find(y=>y.key===k),p=spot(x),{W}=at(),right=p.x>W/2,h=Math.min(at().H*.27,W*.2);busy=true;Sound.sfx.pop();
      S.m.to={x:p.x-(right?1:-1)*Math.max(p.z*.62,h*.55),y:p.y+4,then(){S.m.dir=right?1:-1;there(x,p);}};
    }
    function there(x,p){
      const q=S.q,ok=x===q.ans,by=q.form==="name";
      if(!ok){S.miss++;Sound.sfx.nope();const w=by?(x.z!==q.ans.z?q.ans.z:q.ans.n):q.lit;K.rec(w,false,S.miss);
        // back to the middle; the second time the word he missed lights up and is said, and its place glows
        const {W,H}=at();later(500,()=>{S.m.to={x:W*.5,y:H*.72,then(){busy=false;}};});
        if(S.miss<2)return K.say(LINES.again);note.querySelectorAll("b").forEach(e=>e.classList.toggle("lit",e.dataset.s===w));K.sayWord(w);return;}
      const s=sv(),i=next();delete host.dataset.ans;K.rec(by?q.ans.n:q.lit,true,S.miss,{ms:performance.now()-S.t0});K.readOne(!S.miss,1);
      s.c++;const whole=s.c>=NEED;if(whole){s.c=0;s.n++;}save();S.phase="there";S.act={k:x.n,t:0};sfx("sparkle");sfx((DO[x.n]||{sfx:"land"}).sfx);voice("happy");
      fx.burst(p.x,p.y-p.z*.4,20,{size:9,speed:190,shape:"star",colors:["#ffd23f","#fff3b0","#ffffff"]});
      later(1500,()=>whole?camp(i):blow());
    }
    // the snow blows in, and drifts lie in the way
    function blow(){note.innerHTML="\u2744\uFE0F";S.storm=.001;busy=true;sfx("whoosh");top();S.then=()=>{const {W,H}=at();S.phase="drift";S.act=null;S.D=[0,1,2].map(()=>({hp:2,w:0}));S.sel=-1;S.m.x=W*.38;S.m.y=H*.86;S.m.to=null;S.m.dir=1;const T=DinoS().tut;if(!T.drift){T.drift=1;save();K.say(LINES.drift);}};}
    function push(i){const o=S.D[i];if(!o||o.gone||busy)return;const p=drift(i);o.hp--;o.w=.2;S.act={k:"push",t:0};sfx("brush");fx.burst(p.x,p.y-p.r*.5,o.hp?10:24,{size:o.hp?9:14,speed:o.hp?150:240,g:500,colors:["#ffffff","#d8e8f2"]});
      if(o.hp>0)return;o.gone=1;sfx("land");if(S.D.every(d=>d.gone)){busy=true;voice("happy");const {W,H}=at();later(350,()=>{S.m.to={x:W*1.5,y:H*.8,then(){S.D=[];const q=at();ask();S.m.x=-q.W*.1;S.m.to={x:q.W*.5,y:q.H*.72,then(){busy=false;}};}};});}}
    const over=h=>{if(card)card.remove();card=document.createElement("div");card.className="dnt-o";card.innerHTML=`<div class="dnt-c">${h}</div>`;root.appendChild(card);},close=()=>{if(card){card.remove();card=null;}const f=shut;shut=null;if(f)f();};
    // a campfire: the herd rests, and there is a new picture on the wall
    function camp(i){S.storm=.001;busy=true;sfx("whoosh");note.innerHTML="\u{1F525}";top();S.then=()=>{const {W,H}=at();S.phase="fire";S.q=null;S.act={k:"cave",t:0};S.m.x=W*.42;S.m.y=H*.9;S.m.dir=1;later(1100,()=>show(i));};}
    function show(i){
      const f=PAINT[i],n=sv().n;K.pay(f.big?5:2);sfx("levelup");if(f.big)try{confetti();}catch(e){}
      over(`<img alt="" src="${wall(i).src}"><h2>${f.name}</h2><p>${f.say}</p><button class="dnbtn go" data-ok>\u{1F525} Look at the wall</button>`);
      K.say(f.say);card.querySelector("[data-ok]").onclick=()=>{Sound.sfx.pop();gallery(i);if(n===PAINT.length){K.say(LINES.all);try{confetti();}catch(e){}}};
    }
    function gallery(i){
      const n=sv().n;over(`<h2>\u{1F525} The cave wall</h2><div class="dnt-g">${PAINT.map((f,j)=>`<button data-f="${j}" class="${j<n?"on":""}${j===i?" cur":""}" aria-label="${j<n?f.name:"not found yet"}">${j<n?`<img alt="" src="${wall(j).src}">`:"?"}</button>`).join("")}</div><p class="dnt-w">${i==null?"":PAINT[i].name}</p><button class="dnbtn go" data-ok>\u{1F43E} On we go</button>`);
      const w=card.querySelector(".dnt-w");card.querySelectorAll("[data-f]").forEach(e=>e.onclick=()=>{const j=+e.dataset.f;if(j>=n){Sound.sfx.soft();return;}Sound.sfx.pop();card.querySelectorAll(".cur").forEach(v=>v.classList.remove("cur"));e.classList.add("cur");w.textContent=PAINT[j].say;K.say(PAINT[j].say);});
      card.querySelector("[data-ok]").onclick=()=>{Sound.sfx.pop();close();};if(S.phase==="fire")shut=()=>{S.storm=.001;busy=true;sfx("whoosh");S.then=ask;};
    }
    wallB.onclick=()=>{if(card||busy)return;Sound.sfx.pop();gallery();const T=DinoS().tut;if(!T.wall){T.wall=1;save();K.say(LINES.wall);}};
    note.onclick=e=>{const w=e.target.closest("[data-s]");if(w&&S.q&&S.miss)K.sayWord(w.dataset.s);};
    const near=(X,Y,A)=>A.map(a=>[Math.hypot(X-a[0],Y-a[1]),a[2]]).sort((a,b)=>a[0]-b[0])[0];
    K.ptr(cv,{down(X,Y){if(busy||card)return;
      if(S.phase==="drift"){const v=near(X,Y,S.D.map((o,i)=>{const p=drift(i);return[p.x,p.y-p.r*.5,i];}).filter(a=>!S.D[a[2]].gone));if(v&&v[0]<Math.max(80,drift(0).r*1.5))push(v[1]);return;}
      if(S.phase!=="ask"||!S.q)return;const v=near(X,Y,S.q.T.map(x=>{const p=spot(x);return[p.x,p.y-p.z*.36,x.key];}));if(v[0]<Math.max(70,size()*.85))choose(v[1]);}});
    const kd=e=>{if(Modes.top()!=="dino")return;const k=e.key,go=/^(ArrowRight|ArrowDown|d|s)$/i.test(k)?1:/^(ArrowLeft|ArrowUp|a|w)$/i.test(k)?-1:0,hit=k===" "||k==="Enter";if(!go&&!hit)return;e.preventDefault();if(e.repeat&&hit)return;
      if(card){if(hit)card.querySelector("[data-ok]").click();return;}if(busy)return;if(S.phase==="drift"){push(S.D.findIndex(d=>!d.gone));return;}if(!S.q||S.phase!=="ask")return;S.key=1;if(go)S.sel=S.sel<0?(go>0?0:3):(S.sel+go+4)%4;else if(S.sel>=0)choose(S.q.T[S.sel].key);};
    addEventListener("keydown",kd);S._spot=k=>{const p=spot(k);return{x:p.x,y:p.y-p.z*.36,z:p.z};};S._drift=i=>{const p=drift(i);return{x:p.x,y:p.y-p.r*.5};};S._ask=f=>put(make(f));S._busy=()=>busy;
    {const q=at();home(q.W,q.H);}ask();busy=false;L.size();const T=DinoS().tut;if(!T.trek){T.trek=1;save();Promise.resolve(K.say(LINES.hello)).then(()=>{if(!dead&&S.phase==="ask"&&!S.miss)K.say(LINES.read);});}else K.say(LINES.read);
    try{DinoSfx.music("map");}catch(e){}
    return()=>{dead=true;timers.forEach(clearTimeout);removeEventListener("keydown",kd);L.stop();st=null;try{DinoSfx.stop();}catch(e){}};
  }
  Dino.screens.trek={title:"The mammoth herd",mount};
  const voiceLines=()=>Object.keys(LINES).map(k=>LINES[k]).concat(PAINT.map(f=>f.say),THING,["big","small","drink","munch","snack","lunch","rest","nap","wind","rub","itch","water","food","hide","sleep"]);
  return{css,voiceLines,open,sv,THING,PAINT,DO,HAD,NEED,_make:make,_form:formOf,_wall:wall,_S:()=>st};
})();
