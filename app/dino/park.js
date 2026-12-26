/* ================================================================
   DINO PARK: the living island (Dino.screens.park, args {focus:id})
   Every dinosaur he has built roams a wide scene by itself: grazing, drinking, chasing, napping at night. All of it is a toy
   (tap, stroke, fling the coconut, make rain, shake a tree). Feeding is the reading: the hungry one THINKS of a picture and
   the bags only have words. "How big?" lines them up at their real sizes beside a six-year-old and a school bus.
   Positions: x in px along the world (0..S.WW), d = depth 0 (back) to 1 (front). Everything timed runs in the loop, so it
   parks with it; nothing here uses setTimeout. The swimmers live in a lagoon past the right end of the land (S.WW .. S.TW), half under water. State for the tests: DinoPark._S().
   ================================================================ */
const DinoPark=(()=>{
  const K=DinoKit,GEMS=10,DAY=170; // gems a day from feeding; seconds in an island day
  let S=null;
  // ---------- what each one is like: h = how tall it stands here (a share of the scene; true sizes are in How big?) ----------
  const ME={trex:{h:.36,v:.12,likes:["stalk","roar","play","drink","roar"]},tri:{h:.24,v:.1,likes:["graze","herd","graze","drink","play"]},
    anky:{h:.17,v:.07,likes:["graze","graze","herd","drink","nap"]},pachy:{h:.23,v:.14,likes:["graze","play","play","drink"]},
    steg:{h:.28,v:.08,likes:["graze","graze","drink","herd"]},brachi:{h:.52,v:.08,likes:["reach","reach","drink","herd"]},
    allo:{h:.3,v:.13,likes:["stalk","play","roar","drink"]},diplo:{h:.32,v:.08,likes:["reach","herd","graze","drink"]},
    raptor:{h:.16,v:.2,likes:["dash","dash","play","drink"]},proto:{h:.14,v:.12,likes:["herd","graze","play","dash"]},
    theri:{h:.37,v:.08,likes:["reach","graze","reach","drink"]},ovi:{h:.18,v:.19,likes:["dash","play","nest","drink"]},
    para:{h:.33,v:.11,likes:["graze","roar","herd","drink"]},styra:{h:.2,v:.1,likes:["graze","herd","graze","drink"]},gorgo:{h:.32,v:.14,likes:["stalk","play","roar","drink"]},strut:{h:.26,v:.21,likes:["dash","play","dash","drink"]},
    tylo:{h:.2,v:.13,likes:["cruise","cruise","breach","play"]},elasmo:{h:.27,v:.1,likes:["cruise","cruise","cruise","breach"]},arche:{h:.2,v:.08,likes:["cruise","cruise","breach"]},ptera:{h:.23,v:.15,likes:["soar","soar","drink","soar","dash"]},
    mam:{h:.38,v:.09,likes:["graze","roar","herd","drink"]},saber:{h:.17,v:.18,likes:["stalk","dash","play","nap"]},wolf:{h:.16,v:.19,likes:["herd","dash","roar","play"]},sloth:{h:.25,v:.06,likes:["graze","reach","nap","drink"]},
    dime:{h:.24,v:.12,likes:["stalk","nap","play","drink"]},eryo:{h:.115,v:.08,likes:["drink","nap","stalk","drink"]},boom:{h:.11,v:.09,likes:["drink","play","drink","nap"]},coty:{h:.24,v:.06,likes:["graze","graze","nap","drink"]},
    dunk:{h:.24,v:.12,likes:["cruise","cruise","breach","play"]},titan:{h:.21,v:.09,likes:["cruise","cruise","cruise","breach"]},clado:{h:.14,v:.19,likes:["cruise","breach","play","cruise"]},cten:{h:.15,v:.15,likes:["cruise","breach","cruise","play"]},
    micro:{h:.12,v:.19,likes:["dash","play","dash","drink"]},sino:{h:.12,v:.21,likes:["dash","dash","play","drink"]},yuty:{h:.31,v:.13,likes:["stalk","roar","play","drink"]},psit:{h:.16,v:.12,likes:["graze","herd","graze","play"]},
    argen:{h:.54,v:.07,likes:["graze","herd","drink","graze"]},giga:{h:.35,v:.12,likes:["stalk","roar","drink","play"]},carno:{h:.29,v:.18,likes:["dash","stalk","dash","play"]},amarga:{h:.3,v:.08,likes:["graze","herd","graze","drink"]},
    spino:{h:.33,v:.11,likes:["drink","stalk","drink","play"]},sarco:{h:.15,v:.1,likes:["drink","stalk","drink","play"]},niger:{h:.24,v:.08,likes:["graze","graze","herd","drink"]},ouran:{h:.29,v:.11,likes:["graze","herd","play","drink"]},
    anoma:{h:.16,v:.15,likes:["cruise","breach","cruise","play"]},trilo:{h:.085,v:.09,likes:["cruise","cruise","play","cruise"]},opab:{h:.13,v:.12,likes:["cruise","play","cruise","breach"]},hallu:{h:.14,v:.06,likes:["cruise","play","cruise","cruise"]},
    arthro:{h:.075,v:.09,likes:["graze","graze","play","nap"]},megan:{h:.16,v:.2,likes:["soar","soar","dash","soar","drink"]},pulmo:{h:.15,v:.13,likes:["stalk","dash","play","nap"]},hylo:{h:.085,v:.2,likes:["dash","stalk","dash","play"]},
    coelo:{h:.15,v:.19,likes:["dash","stalk","dash","herd"]},posto:{h:.24,v:.11,likes:["stalk","roar","nap","drink"]},desma:{h:.15,v:.07,likes:["graze","drink","graze","nap"]},drepa:{h:.11,v:.1,likes:["stalk","play","nap","dash"]},
    boa:{h:.15,v:.1,likes:["drink","stalk","nap","play"]},carbo:{h:.14,v:.05,likes:["drink","nap","drink","play"]},kelen:{h:.3,v:.2,likes:["dash","stalk","dash","drink"]},parac:{h:.46,v:.08,likes:["reach","reach","graze","drink"]},
    maia:{h:.33,v:.1,likes:["nest","graze","herd","drink"]},oro:{h:.15,v:.21,likes:["dash","graze","dash","play"]},trood:{h:.16,v:.19,likes:["nest","stalk","play","dash"]},eini:{h:.2,v:.1,likes:["graze","herd","graze","drink"]},
    ichthy:{h:.17,v:.19,likes:["cruise","breach","cruise","breach"]},plesi:{h:.22,v:.11,likes:["cruise","cruise","play","breach"]},dimor:{h:.17,v:.15,likes:["soar","dash","soar","drink"]},sceli:{h:.19,v:.07,likes:["graze","graze","drink","nap"]},
    woolly:{h:.34,v:.09,likes:["graze","herd","roar","drink"]},rhino:{h:.24,v:.1,likes:["graze","graze","dash","drink"]},clion:{h:.18,v:.18,likes:["stalk","dash","roar","nap"]},steppe:{h:.25,v:.12,likes:["graze","herd","dash","drink"]},
    leael:{h:.13,v:.22,likes:["dash","graze","dash","play"]},austro:{h:.27,v:.19,likes:["stalk","dash","roar","drink"]},mutta:{h:.33,v:.1,likes:["graze","herd","roar","drink"]},koola:{h:.1,v:.07,likes:["drink","nap","stalk","drink"]},
    paki:{h:.14,v:.2,likes:["dash","drink","stalk","play"]},ambulo:{h:.12,v:.08,likes:["drink","stalk","nap","drink"]},doru:{h:.17,v:.17,likes:["cruise","breach","play","cruise"]},basilo:{h:.16,v:.12,likes:["cruise","cruise","breach","cruise"]}};
  // true sizes if the facts are not there: length and height in metres
  const SIZE={trex:[12,4],tri:[9,2.2],anky:[8,2.2],pachy:[4.5,1.4],steg:[9,2.5],brachi:[22,12],allo:[9.7,2.3],diplo:[26,3.3],raptor:[1.8,.5],proto:[1.8,.7],theri:[10,5],ovi:[2,.8],para:[9,2.7],styra:[5.5,1.7],gorgo:[8.6,2.7],strut:[4,1.4],tylo:[13,2.9],elasmo:[10.3,4.2],arche:[4.6,2.7],ptera:[2.6,1.8],mam:[5.6,4],saber:[2.1,1],wolf:[1.5,.97],sloth:[3,1.7],dime:[3.2,1.6],eryo:[2.2,.6],boom:[1,.35],coty:[3.6,1.4],dunk:[4,1.2],titan:[5,1],clado:[1.8,.35],cten:[1.7,.4],micro:[.8,.3],sino:[1,.3],yuty:[8,2.7],psit:[1.8,.7],argen:[33,14],giga:[13,4],carno:[8,3],amarga:[10,3.5],spino:[14,4],sarco:[9.5,1.3],niger:[9,2.6],ouran:[7,3],anoma:[.38,.1],trilo:[.09,.02],opab:[.07,.02],hallu:[.05,.02],arthro:[2.3,.3],megan:[.45,.3],pulmo:[.7,.25],hylo:[.22,.05],coelo:[3,1],posto:[5,1.8],desma:[4.8,1.2],drepa:[.5,.2],boa:[12.8,.5],carbo:[2.4,.7],kelen:[2.2,1.4],parac:[7.4,4.8],maia:[9,2.4],oro:[2.5,.7],trood:[2,.8],eini:[4.5,1.5],ichthy:[3,.8],plesi:[3.5,1.3],dimor:[1,.4],sceli:[4,1.3],woolly:[4.5,3],rhino:[3.6,1.6],clion:[2.1,1.2],steppe:[3,1.8],leael:[1,.5],austro:[6,2.2],mutta:[7,3],koola:[3,.5],paki:[1.75,.6],ambulo:[4,.8],doru:[4.5,1],basilo:[18,2]};
  const FOODS=[{w:"fern",art:"fern",kind:"plants",t:6,look:[]},{w:"leaf",art:"leaf",kind:"plants",t:7,look:[]},{w:"fish",art:"fish",kind:"meat",t:3,look:[]},{w:"meat",art:"meat",kind:"meat",t:7,look:[]}];
  const TRICKS=[{at:3,id:"spin",icon:"\u{1F300}",name:"Spin"},{at:6,id:"dance",icon:"\u{1F3B5}",name:"Stomp"},{at:9,id:"roar",icon:"\u{1F4E3}",name:"Roar"}];
  const EGG=6,HATCH=8;
  const LINES={
    empty:"This is your island! Build a dinosaur, and it will live here.",hello:"Welcome to your island! Pet your dinosaurs.",
    feed:"Look at the picture in the bubble. Which bag has it?",drag:"Read the bags. Drag the right one to its mouth!",
    yum:"Yum! Just right!",yum2:"Munch, munch! Thank you!",yum3:"You read it! So yummy!",
    nope:"Sniff, sniff. Not that one. Try a different bag!",plants:"I eat plants! My mouth is made for leaves, not meat.",meat:"I eat meat! My sharp teeth are not made for leaves.",
    shiny:"Look! A shiny gold baby! You won it with all your stars!",trick:"Look! It learned a new trick!",egg:"Look! An egg! Feed your dinosaur two more times.",crack:"The egg is wiggling! One more time!",hatch:"Crack! A baby dinosaur!",hatch2:"Crack! A baby!",born:"Look! A baby! It was born right in the water!",born2:"Look! A baby! Mammals do not lay eggs. Their babies drink milk!",born7:"Look! A baby! Most big boas today have live babies and not eggs. Maybe this one did too.",born3:"Look! A baby! We think these animals laid soft eggs in the water, like frogs do.",born4:"Look! A baby fish! Nobody has found out yet how these fish had their babies.",born5:"Look! A tiny baby! Animals like this came out of very small eggs in the sea.",born6:"Look! A tiny baby bug! It is just like the big one.",
    size:"This is about how big they really were! Tap one to hear about it.",bus:"A big school bus is about forty feet long.",kid:"This is about how big you are!",rain:"Rain! The ferns love rain.",
    night:"Shh! Night time. The dinosaurs are sleepy.",friends:"They just wanted to play!"};
  const NAMES={trex:"T. rex!",tri:"Triceratops!",anky:"Ankylosaurus!",pachy:"Pachycephalosaurus!",steg:"Stegosaurus!",brachi:"Brachiosaurus!",allo:"Allosaurus!",diplo:"Diplodocus!",raptor:"Velociraptor!",proto:"Protoceratops!",theri:"Therizinosaurus!",ovi:"Oviraptor!",para:"Parasaurolophus!",styra:"Styracosaurus!",gorgo:"Gorgosaurus!",strut:"Struthiomimus!",tylo:"Tylosaurus!",elasmo:"Elasmosaurus!",arche:"Archelon!",ptera:"Pteranodon!",mam:"Columbian mammoth!",saber:"Smilodon!",wolf:"Dire wolf!",sloth:"Harlan's ground sloth!",dime:"Dimetrodon!",eryo:"Eryops!",boom:"Diplocaulus!",coty:"Cotylorhynchus!",dunk:"Dunkleosteus!",titan:"Titanichthys!",clado:"Cladoselache!",cten:"Ctenacanthus!",micro:"Microraptor!",sino:"Sinosauropteryx!",yuty:"Yutyrannus!",psit:"Psittacosaurus!",argen:"Argentinosaurus!",giga:"Giganotosaurus!",carno:"Carnotaurus!",amarga:"Amargasaurus!",spino:"Spinosaurus!",sarco:"Sarcosuchus!",niger:"Nigersaurus!",ouran:"Ouranosaurus!",anoma:"Anomalocaris!",trilo:"Trilobite!",opab:"Opabinia!",hallu:"Hallucigenia!",arthro:"Arthropleura!",megan:"Meganeura!",pulmo:"Pulmonoscorpius!",hylo:"Hylonomus!",coelo:"Coelophysis!",posto:"Postosuchus!",desma:"Desmatosuchus!",drepa:"Drepanosaurus!",boa:"Titanoboa!",carbo:"Carbonemys!",kelen:"Kelenken!",parac:"Paraceratherium!",maia:"Maiasaura!",oro:"Orodromeus!",trood:"Troodon!",eini:"Einiosaurus!",ichthy:"Ichthyosaurus!",plesi:"Plesiosaurus!",dimor:"Dimorphodon!",sceli:"Scelidosaurus!",woolly:"Woolly mammoth!",rhino:"Woolly rhino!",clion:"Cave lion!",steppe:"Steppe bison!",leael:"Leaellynasaura!",austro:"Australovenator!",mutta:"Muttaburrasaurus!",koola:"Koolasuchus!",paki:"Pakicetus!",ambulo:"Ambulocetus!",doru:"Dorudon!",basilo:"Basilosaurus!"};
  const BIG={trex:"T. rex was about as long as a school bus. Its head was longer than you are tall!",tri:"Triceratops could weigh more than an elephant! It had three horns on its face.",
    anky:"Ankylosaurus was low and wide, with bony armor all over its back.",pachy:"The bone on top of its head was thicker than your hand is long!",
    steg:"Stegosaurus was huge, but its brain was only about as big as a plum!",brachi:"Brachiosaurus could look right over the roof of a house!",
    allo:"Allosaurus was about as long as two cars!",diplo:"Diplodocus was about as long as two school buses!",raptor:"Velociraptor was only about as big as a turkey. It had feathers, too!",
    proto:"Protoceratops weighed about as much as a big sheep.",theri:"Therizinosaurus may have had the longest claws of any land animal ever!",ovi:"Oviraptor was about as long as a grown-up is tall.",
    para:"Parasaurolophus was about as long as two cars, and it had a crest on its head!",styra:"Styracosaurus was heavier than a big car!",gorgo:"Gorgosaurus was about as long as two cars. T. rex was even bigger!",strut:"Struthiomimus was about as long as one car, but a lot of that was tail.",
    tylo:"Tylosaurus was about as long as three cars! It swam in the sea.",elasmo:"Elasmosaurus was about as long as two cars, and most of that was neck!",arche:"Archelon was as long as a car. No turtle has ever been bigger!",ptera:"With its wings open, Pteranodon was wider than a car is long!",
    mam:"A Columbian mammoth was taller than two grown-ups, one on top of the other!",saber:"Smilodon weighed as much as two or three grown-ups put together!",wolf:"The dire wolf was about as big as the biggest wolves alive today.",sloth:"This ground sloth was as heavy as a small car!",
    dime:"The sail of Dimetrodon stood up taller than you!",eryo:"Eryops was longer than a grown-up is tall!",boom:"Diplocaulus was about as long as a baseball bat.",coty:"Cotylorhynchus was as long as a small car!",
    dunk:"Dunkleosteus was about as long as a car, and it weighed even more than a horse!",titan:"Titanichthys was longer than a car. It was one of the biggest animals of its time!",clado:"Cladoselache was about as long as a grown-up is tall.",cten:"Ctenacanthus was about as long as a grown-up is tall.",
    micro:"Microraptor was only about as big as a crow, with a long tail!",sino:"Sinosauropteryx was only a little bigger than a chicken, but its tail was very long!",yuty:"Yutyrannus was almost as long as a bus, and fuzzy all over!",psit:"Psittacosaurus was about as big as a medium dog.",
    argen:"Argentinosaurus was as long as three school buses in a row!",giga:"Giganotosaurus was even longer than a school bus!",carno:"Carnotaurus was about as long as two cars, and very fast!",amarga:"Amargasaurus was about as long as a school bus, and much of that was tail.",
    spino:"Spinosaurus was longer than a school bus, and longer than T. rex!",sarco:"Sarcosuchus was twice as long as a big crocodile today!",niger:"Nigersaurus weighed about as much as an elephant.",ouran:"Ouranosaurus was a little longer than a big van.",
    anoma:"Anomalocaris was about as long as your arm.",trilo:"This trilobite was about as long as a crayon.",opab:"Opabinia was smaller than your hand!",hallu:"Hallucigenia was only about as long as your finger!",
    arthro:"Arthropleura was longer than a bed!",megan:"With its wings open, Meganeura was as wide as a big bike wheel.",pulmo:"Pulmonoscorpius was about as long as a baseball bat.",hylo:"Hylonomus was about as long as your shoe.",
    coelo:"Coelophysis was longer than a bed, but it weighed less than you!",posto:"Postosuchus was longer than a car!",desma:"Desmatosuchus was about as long as a car.",drepa:"Drepanosaurus was about as long as your arm.",
    boa:"Titanoboa was as long as a bus!",carbo:"Carbonemys was longer than a bed!",kelen:"Kelenken was taller than a door!",parac:"Paraceratherium was as tall as a giraffe!",
    maia:"Maiasaura was longer than two cars!",oro:"Orodromeus was longer than a bed, but most of that was tail!",trood:"Troodon was about as long as a bed!",eini:"Einiosaurus was as long as a car!",
    ichthy:"Ichthyosaurus was as long as a dolphin!",plesi:"Plesiosaurus was almost as long as a car!",dimor:"Dimorphodon was no bigger than a crow, with a big head and a long tail!",sceli:"Scelidosaurus was almost as long as a car!",
    woolly:"A woolly mammoth was about as tall as an elephant!",rhino:"A woolly rhino was as heavy as a big car!",clion:"A cave lion was about as big as a lion today!",steppe:"A steppe bison was as big as a bison today, with much longer horns!",
    leael:"Leaellynasaura was about as long as you are tall, and most of that was tail!",austro:"Australovenator was longer than a car!",mutta:"Muttaburrasaurus was longer than a big van, and as heavy as a rhino!",koola:"Koolasuchus was almost as long as a small car!",
    paki:"Pakicetus was the size of a wolf!",ambulo:"Ambulocetus was as long as a small car!",doru:"Dorudon was as long as a car!",basilo:"Basilosaurus was longer than a bus!"};
  const voiceLines=()=>[LINES,NAMES,BIG].reduce((a,o)=>a.concat(Object.keys(o).map(k=>o[k])),[]);

  // ---------- small helpers ----------
  const rnd=K.rnd,clamp=K.clamp,lerp=K.lerp,pick=K.pick;
  const sfx=n=>{try{DinoSfx.play(n);}catch(e){}},voice=(id,m)=>{try{DinoSfx.voice(id,m);}catch(e){}};
  const asp=id=>{try{const a=DinoArt.aspect(id);if(a>0)return a;}catch(e){}return 1.8;};
  const mine=id=>DinoS().dinos[id],swims=a=>!!K.dino(a.id).swim;
  function save_(){const s=DinoS();let p=s.park;if(!p||typeof p!=="object"||Array.isArray(p))p=s.park={};
    if(typeof p.day!=="string")p.day="";if(!(p.gems>=0&&p.gems<=GEMS))p.gems=0;
    const d=new Date(),day=d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate();if(p.day!==day){p.day=day;p.gems=0;}return p;}
  // counts from an odd save: whole, never below nothing (the tricks and the egg wait for exact numbers)
  function mend(){WCV.dinos.list.forEach(d=>{const x=mine(d.id);["fed","pets"].forEach(k=>{x[k]=isFinite(x[k])?Math.max(0,Math.floor(x[k])):0;});});}
  const facts=id=>(WCV.dinos.facts||{})[id]||{},metres=id=>{const f=facts(id),z=SIZE[id];return[+f.lengthM||z[0],+f.heightM||z[1]];};
  const after=(s,f)=>S.jobs.push({t:s,f}),later=(s,f)=>S.jobs.push({t:s,f,feed:1}); // later: part of a feeding, dropped if he taps Done
  // a prop drawn once into a small canvas: plants stand by the dozen, so none is drawn as shapes every frame
  // soft: there is no hurry, so at most one is made a frame and until its turn comes the answer is null
  function sprite(name,h,soft){
    h=Math.max(12,Math.round(h/12)*12);const k=name+h;if(S.spr[k])return S.spr[k];if(soft){if(S.made)return null;S.made=1;}
    const q=S.L.k||1.5,w=h*2.2,H=h*1.25,c=K.cv(w*q,H*q),x=c.getContext("2d");x.scale(q,q);
    try{DinoScene.prop(x,name,{x:w/2,y:h*1.12,h,t:0});}catch(e){x.fillStyle="#4f8a4a";x.beginPath();x.arc(w/2,h*.7,h*.35,0,6.3);x.fill();}
    return S.spr[k]=trim(c,q,w/2,h*1.12);
  }
  // cut away the empty edges: an old iPad pays for every pixel stamped, clear ones too
  function trim(c,q,ox,foot){
    const W=c.width,H=c.height;let x0=W,x1=0,y0=H,y1=0;try{const d=c.getContext("2d").getImageData(0,0,W,H).data;for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2)if(d[(y*W+x)*4+3]>4){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}}catch(e){}
    if(x1<=x0){x0=y0=0;x1=W;y1=H;}x0=Math.max(0,x0-2);y0=Math.max(0,y0-2);const w=Math.min(W-x0,x1-x0+5),h=Math.min(H-y0,y1-y0+5),t=K.cv(w,h);t.getContext("2d").drawImage(c,-x0,-y0);K.zero(c);
    return{c:t,at:S.t,w:w/q,h:h/q,ox:ox-x0/q,foot:foot-y0/q};}
  // a sprite with its foot on (x,y); lean bends it from the foot
  function put(c,name,x,y,h,lean,grow,soft){const s=sprite(name,h,soft);if(!s)return;const g=grow||1,al=soft?clamp((S.t-s.at)*5,0,1):1;c.save();if(al<1)c.globalAlpha*=al;c.translate(x,y);if(lean)c.transform(1,0,lean,1,0,0);c.scale(g,g);c.drawImage(s.c,-s.ox,-s.foot,s.w,s.h);c.restore();}

  // ---------- the lie of the land ----------
  const yAt=d=>lerp(S.G,S.bot,d),zAt=d=>.66+.42*d;
  function layout(W,H){
    const old=S.WW;S.trayH=innerWidth<=560?150:186;wipe();S.W=W;S.H=H;S.U=Math.min(H,W*1.05);S.WW=Math.round(Math.max(W*2.5,S.U*2.5));S.TW=S.WW+(S.sea?Math.round(Math.max(S.U*1.7,W*.9)):0);S.G=Math.round(H*(W>H?.47:.5));S.bot=H-(H<560?74:104);
    if(old&&old!==S.WW){const k=S.WW/old;S.cam*=k;S.as.forEach(a=>{a.x*=k;if(a.st&&a.st.k==="go")a.st.x*=k;});S.items.forEach(i=>i.x*=k);S.clouds.forEach(q=>q.x*=k);}
    S.cam=clamp(S.cam,0,S.TW-W);
    S.as.forEach(a=>{const q=dry(a,a.x,a.d);a.x=q[0];a.d=q[1];});
    if(S.feed){const a=S.feed.a,q=feedSpot(a);if(a.st&&a.st.k==="go"){a.st.x=q[0];a.st.d=q[1];}else{a.x=q[0];a.d=q[1];}} // the iPad turned: it still stands above the bags
    if(S.mode==="size")sizeLay();
  }
  function wipe(){Object.keys(S.spr).forEach(k=>K.zero(S.spr[k].c));S.spr={};S.vol=null;S.whole=0;}
  /* Nobody stands on the pond. pool(a) is its rim for an animal this wide: [x,d,half width in px,half depth]; wet() is under 1
     inside it; dry() is the nearest place on the rim. */
  const pool=a=>{const p=S.pond;return[p.x*S.WW,p.d,p.w*S.U*1.6+hOf(a)*asp(a.id)*.2*zAt(p.d),p.h*.72+.03];};
  const wet=(a,x,d)=>{if(swims(a))return 9;const q=pool(a);return Math.hypot((x-q[0])/q[2],(d-q[1])/q[3]);};
  function dry(a,x,d){if(swims(a)){const w=hOf(a)*asp(a.id)*.55,lo=S.WW+w+S.U*.08;return[clamp(x,lo,Math.max(lo,S.TW-w)),d];}const k=wet(a,x,d);if(k>=1)return[x,d];const q=pool(a);return k<.05?[q[0],q[1]+q[3]]:[q[0]+(x-q[0])/k,q[1]+(d-q[1])/k];}
  function plant(){
    const T=(n,x,d,h)=>({n,x,d,h,tree:h>.3,wob:0,grow:1,left:3});
    S.plants=[T("conifer",.035,.02,.62),T("cycad",.1,.14,.32),T("conifer",.2,.0,.7),T("ginkgo",.31,.05,.52),T("conifer",.4,.0,.56),T("cycad",.63,.08,.34),T("ginkgo",.72,.02,.56),T("conifer",.8,.0,.68),T("cycad",.9,.12,.33),T("conifer",.97,.03,.6),
      T("fern",.06,.55,.11),T("fern",.15,.32,.1),T("bush",.255,.2,.11),T("fern",.3,.86,.13),T("horsetail",.415,.36,.15),T("fern",.44,.72,.11),T("horsetail",.6,.4,.15),T("fern",.66,.8,.13),T("fern",.73,.42,.1),T("flower",.77,.68,.08),T("bush",.84,.3,.11),T("fern",.93,.78,.13),T("log",.18,.7,.09),T("rock",.565,.95,.07),T("nest",.88,.55,.09),T("nest",.115,.8,.09)];
    S.pond={x:.51,d:.46,w:.115,h:.2};
  }
  // time of day: 0 sunrise, .25 noon, .5 sunset, .75 midnight. dark() is how much night there is
  const dark=()=>{const p=S.clock%1;return clamp(Math.min((p-.5)/.1,(1-p)/.1),0,1);},night=()=>dark()>.6;

  // ---------- the dinosaurs' own minds: a state is {k:"go"|"do"}, and when it ends think() picks the next ----------
  function actor(id,i,n,baby){const m=ME[id]||{h:.25,v:.1,likes:["graze"]};
    const a={id,baby:!!baby,x:(i+.5)/n*S.WW,d:baby?.6:.2+.62*((i*.618)%1),dir:i%2?1:-1,face:1,t0:i*1.7,st:null,sel:0,shake:0,spin:0,hop:0,m};a.face=a.dir;return a;}
  const hOf=a=>{const h=Math.min(a.m.h*S.U,S.U*.66/asp(a.id));return Math.max(a.baby?h*(a.raised?.72:.4):h,S.U*.07);},alt=a=>(a.alt||0)*S.U,sizeOf=a=>hOf(a)*zAt(a.d)*(a.pop==null?1:a.pop)*(a.big||1);
  function doing(a,pose,t,o){a.st=Object.assign({k:"do",pose,t},o||{});}
  function go(a,x,d,o){const w=hOf(a)*asp(a.id)*.4;const q=dry(a,swims(a)?x:clamp(x,w,S.WW-w),clamp(d,.06,S.mode==="feed"&&a!==S.feed.a?.32:1));a.st=Object.assign({k:"go",x:q[0],d:q[1],t:16},o||{});}
  const seen=a=>{const w=sizeOf(a)*asp(a.id)*.5;return a.x+w>S.cam&&a.x-w<S.cam+S.W;};
  // the wild ones call now and then, never all at once
  function call(a,mood){if(S.quiet>0||!seen(a)||S.mode!=="live")return;S.quiet=7;voice(a.id,mood);}
  const free=a=>!a.hold&&!a.baby&&!(S.feed&&S.feed.a===a)&&!(a.st&&a.st.busy);
  function think(a){
    if(a.baby){const p=a.of,far=Math.abs(p.x-a.x);if(night()&&!S.wake)return doing(a,"sleep",rnd(5,9));
      if(far>hOf(p)*1.1||Math.random()<.5)return go(a,p.x-p.dir*hOf(p)*rnd(.7,1.2),p.d+rnd(.05,.14),{run:far>S.U*.4});return doing(a,pick(["happy","idle","jump"]),rnd(.8,2));}
    if(night())return a.bed?doing(a,"sleep",rnd(6,12)):(a.bed=1,go(a,a.x+rnd(-.2,.2)*S.U,rnd(.15,.8)));
    a.bed=0;
    if(Math.random()<.22)return doing(a,"idle",rnd(1.2,3));
    let w=pick(a.m.likes);if(S.rain>0&&Math.random()<.6)w="splash";
    (ACTS[w]||wander)(a);
  }
  const near=(a,ok)=>{const v=S.plants.filter(ok).sort((p,q)=>Math.abs(p.x*S.WW-a.x)-Math.abs(q.x*S.WW-a.x));return v[Math.floor(Math.random()*Math.min(3,v.length))];};
  const wander=(a,o)=>go(a,a.x+(Math.random()<.5?-1:1)*rnd(.25,.9)*S.U,rnd(.12,.95),o);
  const near_=(a,b)=>swims(a)===swims(b);
  const ACTS={
    // the lagoon: back and forth, and now and then a leap
    cruise(a){go(a,S.WW+Math.random()*(S.TW-S.WW),rnd(.1,.9));},
    breach(a){a.dir=Math.random()<.5?1:-1;hop(a);after(.45,()=>{if(seen(a)&&S.mode==="live")sfx("splash");splash(a,9);});doing(a,"jump",1.1);},
    // up over the island on open wings, and down again
    soar(a){let n=2;const f=()=>{if(--n<0){return doing(a,"idle",rnd(1.5,3));}go(a,rnd(0,S.WW),rnd(.12,.9),{run:1,fly:1,then:f});};f();},
    graze(a){const p=near(a,p=>!p.tree&&/fern|bush|horsetail/.test(p.n)),s=p.x*S.WW>a.x?1:-1,r=hOf(a)*asp(a.id)*.45*zAt(p.d);
      go(a,p.x*S.WW-s*r,p.d+.02,{then:()=>{a.dir=s;doing(a,"eat",rnd(3,5.5),{tick:()=>{p.wob=.5;}});}});},
    drink(a){const p=S.pond,s=a.x<p.x*S.WW?1:-1,r=hOf(a)*asp(a.id)*.42*zAt(p.d);
      go(a,p.x*S.WW-s*(p.w*S.U*1.25+r),p.d+rnd(-.06,.08),{then:()=>{a.dir=s;doing(a,"eat",rnd(3,5),{tick:()=>ripple(a.x+s*(r+S.U*.05),p.d)});}});},
    reach(a){const p=near(a,p=>p.tree&&p.n!=="cycad")||S.plants[0],s=p.x*S.WW>a.x?1:-1,r=hOf(a)*asp(a.id)*.42;
      go(a,p.x*S.WW-s*r,p.d+.12,{then:()=>{a.dir=s;doing(a,a.id==="diplo"?"idle":"power",rnd(3,4.5),{tick:()=>{p.wob=1;leaves(p,1);}});}});},
    stalk:a=>wander(a,{slow:1}),nap(a){doing(a,"sleep",rnd(6,10));},
    roar(a){doing(a,"roar",1.7);call(a,"roar");},
    dash(a){let n=3;const f=()=>{if(--n<0)return doing(a,"idle",rnd(1,2));wander(a,{run:1,then:f});};f();},
    nest(a){const p=near(a,p=>p.n==="nest");go(a,p.x*S.WW,p.d+.05,{then:()=>doing(a,"idle",rnd(3,5))});},
    herd(a){const f=S.as.filter(b=>b!==a&&!b.baby&&WCV.dinos&&/plants/.test(K.dino(b.id).diet))[0];if(!f)return wander(a);
      go(a,f.x-f.dir*S.U*rnd(.25,.45),f.d+rnd(-.12,.12),{then:()=>{a.dir=f.dir;ACTS.graze(a);}});},
    splash(a){go(a,a.x+rnd(-.2,.2)*S.U,a.d+rnd(-.1,.1),{t:3,run:1,then:()=>doing(a,"jump",rnd(1,1.8),{tick:()=>{puff(a.x,a.d,"#bfe6ff",4);}})});},
    // tag: one runs, the other chases, then they swap
    play(a){const b=S.as.filter(b=>b!==a&&free(b)&&near_(a,b)&&Math.abs(b.x-a.x)<S.U*1.3&&b.st&&b.st.pose!=="sleep")[0];if(!b)return wander(a);
      const turn=(it,ru,n)=>{ru.st=null;wander(ru,{run:1,t:3.4,then:()=>wander(ru,{run:1,t:2})});
        it.st={k:"go",run:1,t:4,x:ru.x,d:ru.d,track:()=>[ru.x-ru.dir*S.U*.12,ru.d+.03],then:()=>{if(!free(ru)||n<1){doing(it,"happy",1.4);if(free(ru))doing(ru,"happy",1.4);return;}ru.dir=it.x>ru.x?1:-1;hop(ru);turn(ru,it,n-1);}};};turn(a,b,1);}
  };
  // T. rex and Triceratops: nose to nose, a roar, a stamp... and then they just play
  function standoff(){
    const a=S.as.find(x=>x.id==="trex"&&!x.baby),b=S.as.find(x=>x.id==="tri"&&!x.baby);if(!a||!b||!free(a)||!free(b)||night())return false;
    const mid=clamp((a.x+b.x)/2,S.U*.6,S.WW-S.U*.6),s=a.x<b.x?1:-1,ra=hOf(a)*asp("trex")*.5,rb=hOf(b)*asp("tri")*.5;let n=0;S.duel={a,b};
    const quit=()=>callOff(),ready=()=>{if(++n<2)return;a.dir=s;b.dir=-s;
      doing(a,"roar",1.8,{busy:1,end:()=>{doing(a,"idle",2.2,{busy:1});doing(b,"power",1.7,{busy:1,tick:()=>puff(b.x,b.d,"#d9c39a",3),end:()=>{
        doing(b,"happy",2.6,{end:quit});doing(a,"happy",2.6);hop(a);hop(b);hearts(a,4);hearts(b,4);call(b,"happy");if(seen(a)&&!S.saidDuel){S.saidDuel=1;K.say(LINES.friends);}}});}});call(a,"roar");doing(b,"idle",2,{busy:1});};
    go(a,mid-s*(ra+S.U*.03),.74,{busy:1,then:()=>{a.dir=s;doing(a,"idle",9,{busy:1,end:quit});ready();}});go(b,mid+s*(rb+S.U*.03),.74,{busy:1,then:()=>{b.dir=-s;doing(b,"idle",9,{busy:1});ready();}});return true;
  }
  // over, or one of the two (x) is wanted for something else: the other stops waiting for it
  function callOff(x){const q=S.duel;if(!q||(x&&x!==q.a&&x!==q.b))return;S.duel=0;S.duelT=rnd(50,80);[q.a,q.b].forEach(o=>{if(o!==x&&o.st&&o.st.busy)doing(o,"happy",1.2);});}
  function step(a,dt){
    a.shake=Math.max(0,a.shake-dt);a.spin=Math.max(0,a.spin-dt);a.hop=Math.max(0,a.hop-dt);if(a.pop!=null&&a.pop<1)a.pop=Math.min(1,a.pop+dt*1.4);
    const near_=S.feed&&S.feed.a===a?Math.max(1,Math.min(.36*S.U,.62*S.W/asp(a.id))/(hOf(a)*zAt(a.d))):1;a.big=lerp(a.big||1,near_,Math.min(1,dt*3));if(Math.abs(a.big-1)<.01&&near_===1)a.big=1;
    {const up=a.st&&a.st.fly&&!a.hold?.3:0;a.alt=(a.alt||0)+clamp(up-(a.alt||0),-dt*.22,dt*.2);}
    a.face+=clamp(a.dir-a.face,-dt*9,dt*9);a.v=0;if(a.hold)return;
    const s=a.st;if(!s)return think(a);s.t-=dt;
    if(s.k==="do"){if(s.tick&&(s.n=(s.n||0)+dt)>.6){s.n=0;s.tick();}if(s.t<=0){a.st=null;if(s.end)s.end();if(!a.st)think(a);}return;}
    if(s.track){const p=s.track(),q=dry(a,p[0],p[1]);s.x=q[0];s.d=q[1];}
    const D=S.bot-S.G,dx=s.x-a.x,dy=(s.d-a.d)*D,r=Math.hypot(dx,dy*1.6),v=a.m.v*S.U*zAt(a.d)*(s.run?2.5:s.slow?.75:1)*(a.baby?1.25:1),m=v*dt;
    if(Math.abs(dx)>6)a.dir=dx>0?1:-1;
    if(r<=Math.max(m,3)||s.t<=0){a.st=null;if(s.then)s.then();if(!a.st)think(a);return;}
    a.v=v;const nx=a.x+dx/r*m,nd=a.d+dy/r*m/D;if(wet(a,nx,nd)<.999)round(a,s,m,D);else{a.x=nx;a.d=nd;}
    if(swims(a)){if((a.dust=(a.dust||0)+dt)>.5){a.dust=0;ripple(a.x-a.dir*hOf(a)*.5,a.d);}}
    else if(s.run&&!s.fly&&(a.dust=(a.dust||0)+dt)>.22){a.dust=0;puff(a.x-a.dir*hOf(a)*.4,a.d,S.rain>0?"#bfe6ff":"rgba(217,195,154,.8)",1);}
  }

  // the pond is in the way: along its rim, the short way to where it is going (or straight out, if it is in it)
  function round(a,s,m,D){
    const q=pool(a);if(wet(a,a.x,a.d)<.97){const o=dry(a,a.x,a.d),x=o[0]-a.x,y=(o[1]-a.d)*D,l=Math.hypot(x,y)||1,k=Math.min(1,m/l);a.x+=x*k;a.d+=y*k/D;return;}
    const th=Math.atan2((a.d-q[1])/q[3],(a.x-q[0])/q[2]),to=Math.atan2((s.d-q[1])/q[3],(s.x-q[0])/q[2]);let df=to-th;if(df>Math.PI)df-=Math.PI*2;if(df<-Math.PI)df+=Math.PI*2;
    const w=clamp(df,-1,1)<0?-1:1,n=th+w*Math.min(Math.abs(df),m/Math.max(8,Math.hypot(q[2]*Math.sin(th),q[3]*D*Math.cos(th)))),x=q[0]+q[2]*Math.cos(n);
    if(Math.abs(x-a.x)>.3)a.dir=x>a.x?1:-1;a.x=x;a.d=q[1]+q[3]*Math.sin(n);
  }

  // ---------- little effects (world x, depth) ----------
  const hop=a=>{a.hop=.5;};
  function puff(x,d,col,n){const X=x-S.cam;if(X<-60||X>S.W+60)return;for(let i=0;i<n;i++)S.fx.add({x:X+rnd(-14,14),y:yAt(d),vx:rnd(-40,40),vy:rnd(-70,-10),g:120,life:rnd(.4,.8),size:rnd(4,9),color:col});}
  function ripple(x,d){const X=x-S.cam;if(X>0&&X<S.W)S.fx.add({x:X,y:yAt(d),shape:"ring",size:12,color:"rgba(255,255,255,.8)",life:.8});}
  function leaves(p,n){const X=p.x*S.WW-S.cam;if(X<-80||X>S.W+80)return;for(let i=0;i<n;i++)S.fx.add({x:X+rnd(-.1,.1)*S.U,y:yAt(p.d)-p.h*S.U*rnd(.5,.9),vx:rnd(-30,30),vy:20,g:60,life:1.4,size:9,shape:"chip",color:pick(["#7fbf5a","#a5cf5e","#5c9c48"])});}
  function hearts(a,n){const p=headOf(a);for(let i=0;i<n;i++)S.fx.add({x:p.x+rnd(-22,22),y:p.y+rnd(-10,10),vx:rnd(-30,30),vy:rnd(-90,-45),g:-10,vr:0,life:rnd(.9,1.4),size:rnd(9,16),shape:"heart",color:pick(["#ff5d7a","#ff8fa3","#ffd1da"])});}
  function splash(a,n){const X=a.x-S.cam;if(X<-60||X>S.W+60)return;for(let i=0;i<n;i++)S.fx.add({x:X+rnd(-30,30),y:yAt(a.d)-hOf(a)*.3,vx:rnd(-110,110),vy:rnd(-230,-70),g:560,life:.8,size:rnd(4,9),color:i%2?"#d8f4ff":"#8fd4ee"});}
  const box=a=>({x:a.x-S.cam,y:yAt(a.d)-alt(a),h:sizeOf(a)});
  function headOf(a,pose){const b=box(a);try{const m=DinoArt.mouth(a.id,{x:b.x,y:b.y,h:b.h,t:S.t+a.t0,pose:pose||poseOf(a),dir:a.dir,paint:paintOf(a)});if(m&&isFinite(m.x)&&isFinite(m.y))return m;}catch(e){}
    return{x:b.x+a.dir*b.h*asp(a.id)*.42,y:b.y-b.h*.72};}
  const paintId=(id,k)=>{const q=mine(id).paint||{};return{c:(((q.c|0)+(k||0))%10+10)%10,p:((q.p|0)%4+4)%4};},paintOf=a=>a.shiny?{c:11,p:0}:paintId(a.id,a.baby?3:0);
  const poseOf=a=>a.hold==="pet"?"happy":a.spin>0?"happy":(a.alt||0)>.02?"power":a.st&&a.st.k==="go"?(a.v?(a.st.run?"run":"walk"):"idle"):a.st?a.st.pose:"idle";

  // ---------- drawing ----------
  /* A dinosaur costs 3 to 6 ms to draw, so each has a small canvas of its own: it is painted again a few times a second, a
     couple of dinosaurs a frame (the one longest waiting first; more when the iPad keeps up), and stamped every frame. */
  function skin(o,id,h,pose,paint,mood,run){
    const A=asp(id),hb=Math.min(h,900/A),k=Math.min(1.5,S.L.k||1.5),pw=hb*(A*.5+.4),up=hb*1.75,w=pw*2,H=up+hb*.22,W=Math.ceil(w*k),Q=Math.ceil(H*k);let b=o.buf;
    if(!b||Math.abs(b.hb/hb-1)>.12||b.w<W*.99){b=o.buf={cv:b?b.cv:K.cv(1,1),hb,w:W};b.cv.width=W;b.cv.height=Q;}
    const c=b.cv.getContext("2d");c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,b.cv.width,b.cv.height);c.setTransform(k,0,0,k,0,0);
    b.pw=pw;b.up=up;b.W=b.cv.width/k;b.H=b.cv.height/k;b.at=S.t;b.pose=pose;
    try{DinoArt.draw(c,id,{x:pw,y:up,h:b.hb,t:S.t+(o.t0||0),pose,dir:1,paint,mood,speed:run});}
    catch(e){if(!S.warn){S.warn=1;console.warn("park art:",id,e&&e.message);}c.fillStyle="#6aa76a";c.beginPath();c.ellipse(pw,up-hb*.5,hb*A*.4,hb*.35,0,0,6.3);c.fill();}
  }
  const TALL={power:1,roar:1,jump:1,happy:1};
  const stamp=(c,b,h)=>{const q=h/b.hb,cut=TALL[b.pose]?0:b.hb*.4,k=b.cv.height/b.H;c.drawImage(b.cv,0,cut*k,b.cv.width,b.cv.height-cut*k,-b.pw*q,(cut-b.up)*q,b.W*q,(b.H-cut)*q);};
  // who gets repainted this frame: v = [[owner,id,h,pose,paint,mood,run],...]
  function repaint(v){
    S.avg=lerp(S.avg||.016,S.dt,.05);let n=S.avg<.0185?3:S.avg<.027?2:1;
    v.forEach(x=>{const b=x[0].buf;x.old=!b?99:S.t-b.at+(b.pose!==x[3]?2:0)+(Math.abs(b.hb/Math.min(x[2],900/asp(x[1]))-1)>.3?1:0);});v.sort((a,b)=>b.old-a.old);
    for(const x of v){if(n<=0||x.old<.045)break;const first=!x[0].buf;skin.apply(null,x);n-=first?3:1;}
  }
  function drawActor(c,a){
    if(!a.buf)return;const b=box(a),w=b.h*asp(a.id);if(b.x+w*.75<0||b.x-w*.75>S.W)return;
    const wet_=swims(a)&&a.x>S.WW;if(!wet_){c.fillStyle="rgba(20,30,20,.2)";c.beginPath();c.ellipse(b.x,yAt(a.d),w*.4,b.h*.07+3,0,0,6.3);c.fill();}
    const up=a.hop>0?Math.sin((.5-a.hop)/.5*Math.PI)*b.h*.22:0,sh=a.shake>0?Math.sin(a.shake*34)*b.h*.05:0,f=a.spin>0?Math.cos(a.spin*9.42):a.face,k=Math.max(.12,Math.abs(f)),dir=f<0?-1:1;
    const body=()=>{c.save();c.translate(b.x+sh,b.y-up);c.scale(k*dir,1);stamp(c,a.buf,b.h);c.restore();};
    if(!wet_)body();else{// the water line: what is above it is clear, what is under it shows through
      const y=b.y-b.h*(a.id==="arche"?.42:.46),X=b.x-w*1.1,Z=w*2.2;c.save();c.globalAlpha=.34;c.beginPath();c.rect(X,y,Z,b.h);c.clip();body();c.restore();c.save();c.beginPath();c.rect(X,y-b.h*2.5,Z,b.h*2.5);c.clip();body();c.restore();
      if(up<b.h*.3){c.strokeStyle="rgba(255,255,255,.7)";c.lineWidth=2.5;c.beginPath();c.ellipse(b.x,y+2,w*(.36+.02*Math.sin(S.t*2+a.t0)),b.h*.05+3,0,.1,3.04);c.stroke();}}
    if(a.shiny&&(a.gl=(a.gl||0)+S.dt)>.35){a.gl=0;S.fx.add({x:b.x+rnd(-.5,.5)*w,y:b.y-rnd(.1,1.1)*b.h,vy:-12,life:.9,size:rnd(6,11),shape:"star",color:pick(["#fff3b0","#ffd23f","#fff"])});}
    if(a.buf.pose==="sleep"&&(a.z=(a.z||0)+S.dt)>1.6){a.z=0;const p=headOf(a);S.fx.add({x:p.x,y:p.y-12,vx:14,vy:-26,life:2,size:20,shape:"text",text:"z",color:"#dfe9ff"});}
  }
  function drawPond(c){
    const p=S.pond,x=p.x*S.WW-S.cam,y=yAt(p.d),w=p.w*S.U*1.45,h=p.h*(S.bot-S.G)*.62;if(x+w*1.2<0||x-w*1.2>S.W)return;
    c.fillStyle="rgba(94,74,48,.75)";c.beginPath();c.ellipse(x,y,w*1.1,h*1.16,0,0,6.3);c.fill();
    const n=dark();c.fillStyle=n>.5?"#2f5f8a":"#4fb3d9";c.beginPath();c.ellipse(x,y+2,w,h,0,0,6.3);c.fill();
    c.fillStyle=n>.5?"#3f77a5":"#86d3ec";c.beginPath();c.ellipse(x-w*.12,y-h*.16,w*.72,h*.55,0,0,6.3);c.fill();
    c.strokeStyle="rgba(255,255,255,.55)";c.lineWidth=3;for(let i=0;i<3;i++){const q=(S.t*.12+i/3)%1;c.beginPath();c.moveTo(x-w*.6+q*w*.9,y-h*.4+i*h*.35);c.lineTo(x-w*.6+q*w*.9+w*.16,y-h*.4+i*h*.35);c.stroke();}
  }
  function drawLagoon(c,W,H){
    const x=S.WW-S.cam,g=S.G+4;if(!S.sea||x>W+S.U*.1)return;const n=dark()>.5,edge=(o,b)=>{c.beginPath();c.moveTo(W+20,g-b);c.lineTo(x+S.U*.16-o,g-b);c.bezierCurveTo(x-S.U*.05-o,lerp(g,H,.25),x+S.U*.14-o,lerp(g,H,.6),x-S.U*.06-o,H+10);c.lineTo(W+20,H+10);c.closePath();c.fill();};
    c.fillStyle="rgba(240,222,170,.95)";edge(S.U*.07,2);c.fillStyle="rgba(255,255,255,.75)";edge(S.U*.012+Math.sin(S.t*1.2)*4,0);
    const q=c.createLinearGradient(0,g,0,H);(n?["#3f77a5","#2f5f8a","#234a70"]:["#8fdcec","#4fb3d9","#2f8fc0"]).forEach((k,i)=>q.addColorStop(i/2,k));c.fillStyle=q;edge(0,0);
    c.strokeStyle="rgba(255,255,255,.45)";c.lineWidth=3;c.beginPath();const L=S.TW-S.WW;for(let i=0;i<22;i++){const d=(i*.618)%1,X=x+S.U*.2+((i*.377*L+S.t*(8+i%5*3))%(L-S.U*.2)),Y=lerp(g+10,H-10,d),z=(12+i%4*8)*(.7+d);if(X<W&&X>-60){c.moveTo(X,Y);c.quadraticCurveTo(X+z/2,Y-5,X+z,Y);}}c.stroke();}
  function drawCloud(c,q){const x=q.x-S.cam*.35,s=q.s*S.U*(1+.12*Math.sin(q.pop*12)*q.pop);q.sx=x;if(x<-s*2||x>S.W+s*2)return;
    c.fillStyle=q.rain>0?"#8b98ab":dark()>.5?"rgba(120,135,175,.75)":"rgba(255,255,255,.93)";c.beginPath();c.arc(x-s*.55,q.y,s*.36,0,6.3);c.arc(x,q.y-s*.2,s*.5,0,6.3);c.arc(x+s*.55,q.y,s*.38,0,6.3);c.rect(x-s*.55,q.y,s*1.1,s*.36);c.fill();
    if(q.rain>0){c.strokeStyle="rgba(205,235,255,.95)";c.lineWidth=3;c.beginPath();const n=saverOn()?34:56;for(let i=0;i<n;i++){const u=((i*.618)%1),v=(S.t*1.5+i*.37)%1,X=x+(u-.5)*s*4.4,Y=lerp(q.y+s*.4,S.bot,v);c.moveTo(X,Y);c.lineTo(X-5,Y+26);}c.stroke();}}
  function drawVolcano(c){const x=volX(),y=S.G+6,h=S.U*.27;put(c,"volcano",x,y,h,0,1,1);if(!S.vol){S.vol=S.spr[Object.keys(S.spr).find(k=>/^volcano/.test(k))];if(!S.vol)return;}
    if((S.vt-=S.dt)<0){S.vt=S.vhot>0?.09:rnd(.7,1.3);S.fx.add({x:x+rnd(-8,8),y:y-h*.98,vx:rnd(6,26),vy:rnd(-55,-25)*(S.vhot>0?2.2:1),life:S.vhot>0?1.8:2.6,size:S.vhot>0?rnd(14,26):rnd(8,14),color:S.vhot>0&&Math.random()<.35?"#ff9a3d":"rgba(236,232,226,.75)"});}
    S.vhot=Math.max(0,S.vhot-S.dt);}
  const volX=()=>S.WW*.36-S.cam*.45;
  function drawItem(c,i){
    const x=i.x-S.cam,y=yAt(i.d)-i.z,s=i.r*zAt(i.d);c.fillStyle="rgba(20,30,20,.22)";c.beginPath();c.ellipse(x,yAt(i.d),s*.9,s*.28,0,0,6.3);c.fill();
    if(i.k==="food")return put(c,i.art,x,y+(i.drag?s:0),s*2,0);
    c.save();c.translate(x,y-s);c.rotate(i.rot);c.fillStyle="#5b3a22";c.beginPath();c.arc(0,0,s,0,6.3);c.fill();c.fillStyle="#7d5433";c.beginPath();c.arc(-s*.18,-s*.2,s*.72,0,6.3);c.fill();
    c.strokeStyle="#4a2d18";c.lineWidth=2;c.beginPath();c.arc(-s*.2,s*.2,s*.8,-1.4,.4);c.moveTo(-s*.5,-s*.6);c.lineTo(-s*.1,-s*.2);c.stroke();c.fillStyle="#2b190c";[[.2,-.3],[.45,0],[.1,.08]].forEach(p=>{c.beginPath();c.arc(p[0]*s,p[1]*s,s*.13,0,6.3);c.fill();});c.restore();
  }
  // the scene's hours go dawn .. night and not round, so evening is played backwards for the morning
  const HOURS=[[0,.76],[.07,.66],[.15,.35],[.42,.45],[.54,.68],[.62,.86],[.9,.92],[1,.76]];
  function sunAt(p){let i=0;while(i<HOURS.length-2&&p>HOURS[i+1][0])i++;const a=HOURS[i],b=HOURS[i+1];return lerp(a[1],b[1],clamp((p-a[0])/(b[0]-a[0]),0,1));}
  function bg(c,W,H,time){
    try{if(typeof DinoScene!=="undefined"&&DinoScene.world){DinoScene.world(c,"hell",W,H,{t:S.t,cam:S.mode==="size"?0:S.cam,ground:S.G,time:sunAt(time),hold:!S.whole&&S.odd&&S.mode!=="empty"})!==false&&(S.whole=1);return;}}catch(e){}
    const n=dark(),g=c.createLinearGradient(0,0,0,S.G);g.addColorStop(0,n>.5?"#1c2550":"#7fd0ee");g.addColorStop(1,n>.5?"#4a4f86":"#fdf0c8");c.fillStyle=g;c.fillRect(0,0,W,S.G);c.fillStyle="#86b35a";c.fillRect(0,S.G,W,H-S.G);
  }
  function draw(c,dt,t,W,H){
    S.t=t;S.dt=dt;S.made=S.whole||(S.odd=!S.odd)?0:1;      // while the land is still coming, a frame paints a piece of it or one plant, not both
    for(let i=S.jobs.length-1;i>=0;i--){const j=S.jobs[i];if((j.t-=dt)<=0){S.jobs.splice(i,1);j.f();if(!S)return;}}
    if(S.mode==="size"){drawSize(c,dt,W,H);S.fx.draw(c,dt);return;}
    live(dt);
    bg(c,W,H,S.clock%1);drawVolcano(c);S.clouds.forEach(q=>drawCloud(c,q));
    if(S.bow>0&&!night()){S.bow-=dt;c.save();c.globalAlpha=Math.min(.55,S.bow*.3);c.lineWidth=S.U*.016;["#ff6b6b","#ffb347","#ffe66d","#7bd389","#5bb8f0","#a78bfa"].forEach((k,i)=>{c.strokeStyle=k;c.beginPath();c.arc(W*.55,S.G+20,S.U*(.44-i*.016),Math.PI,0);c.stroke();});c.restore();}
    drawPond(c);drawLagoon(c,W,H);
    // back to front; a plant and a dinosaur at the same depth keep their order
    repaint(S.as.filter(a=>{const x=a.x-S.cam,w=sizeOf(a)*asp(a.id)*.8;return x+w>0&&x-w<W;}).map(a=>[a,a.id,sizeOf(a),poseOf(a),paintOf(a),a.hold==="pet"||night()?"sleepy":"happy",a.st&&a.st.run?1.5:1]));
    const q=S.q;q.length=0;S.plants.forEach(p=>q.push(p));S.as.forEach(a=>q.push(a));S.items.forEach(i=>q.push(i));S.eggs.forEach(e=>q.push(e));q.sort((a,b)=>a.d-b.d);
    for(const o of q){
      if(o.n){if(S.feed&&!o.tree&&o.d>S.feed.a.d-.12)continue;const x=o.x*S.WW-S.cam;if(x<-S.U*.5||x>W+S.U*.5)continue;put(c,o.n,x,yAt(o.d),o.h*S.U*zAt(o.d)*(o.tree?1.1:1),/log|rock|nest/.test(o.n)?0:Math.sin(t*1.3+o.x*40)*.02+Math.sin(t*22)*.07*o.wob,o.tree?1:o.grow,1);}
      else if(o.egg)drawEgg(c,o);else if(o.k)drawItem(c,o);else drawActor(c,o);}
    const n=dark();if(n>0){c.fillStyle=`rgba(18,24,84,${(.3*n).toFixed(3)})`;c.fillRect(0,0,W,H);}
    const p=S.clock%1,su=clamp(1-Math.abs(p-.5)/.1,0,1);if(su>0){c.fillStyle=`rgba(255,122,48,${(.1*su).toFixed(3)})`;c.fillRect(0,0,W,H);}
    if(S.feed)drawBubble(c);
    S.fx.draw(c,dt);if(S.sel)drawTag(c);if(S.ghost)drawGhost(c,dt);
  }
  function drawEgg(c,e){const a=e.of,x=e.x*S.WW-S.cam,h=S.U*.1,k=mine(a.id).fed>=HATCH-1?1:.35;
    put(c,"nest",x,yAt(e.d),h*.9,0);c.save();c.translate(x,yAt(e.d)-h*.22);c.rotate(Math.sin(S.t*(k>.5?13:5))*.09*k*(Math.sin(S.t*1.4)>0?1:0)+(e.wob>0?Math.sin(S.t*30)*.2:0));put(c,mine(a.id).fed>=HATCH-1?"eggcrack":"egg",0,0,h,0);c.restore();e.wob=Math.max(0,(e.wob||0)-S.dt);}
  // the picture it is thinking of
  function drawBubble(c){
    const f=S.feed;if(!f.show)return;f.pop=Math.min(1,(f.pop||0)+S.dt*3);const m=headOf(f.a,"idle"),k=K.ease.back(f.pop),r=clamp(S.U*.105,58,96)*k,s=f.a.dir,x=clamp(m.x+s*r*1.5,r*1.42+6,S.W-r*1.42-6),y=clamp(m.y-r*1.25,r+10,S.H);f.at=[x,y,r];
    c.fillStyle="#fffaf0";c.strokeStyle="#2e2620";c.lineWidth=4;[[.24,.13],[.52,.2]].forEach(q=>{c.beginPath();c.arc(lerp(m.x+s*16,x,q[0]),lerp(m.y-14,y,q[0]),r*q[1],0,6.3);c.fill();c.stroke();});
    c.beginPath();for(let i=0;i<9;i++){const a=i/9*6.283+.3+Math.sin(S.t)*.03,q=r*(.42+.09*(i%3)),X=x+Math.cos(a)*r*.86,Y=y+Math.sin(a)*r*.62;c.moveTo(X+q,Y);c.arc(X,Y,q,0,6.3);}c.stroke();c.fill();c.beginPath();c.arc(x,y,r*.85,0,6.3);c.fill();
    const h=r*1.05*(1+Math.sin(S.t*3)*.03);put(c,f.want.art,x,y+h*.48,h,0);
  }
  // the chosen one's name and hearts, over its head
  function drawTag(c){const a=S.sel,b=box(a);if((a.sel-=S.dt)<=0||S.feed){S.sel=null;card();return;}
    const y=Math.max(40,b.y-b.h*1.06-14),t=(a.shiny?"Gold baby ":a.raised?"Young ":a.baby?"Baby ":"")+K.dino(a.id).short;c.font="900 24px ui-rounded,system-ui,sans-serif";c.textAlign="center";c.textBaseline="middle";const w=c.measureText(t).width+34,x=clamp(b.x,w/2+6,S.W-w/2-6);
    c.fillStyle="#2e2620";rr(c,x-w/2-3,y-23,w+6,47,18);c.fill();c.fillStyle="#fffaf0";rr(c,x-w/2,y-20,w,40,15);c.fill();c.fillStyle="#2e2620";c.fillText(t,x,y+1);c.textBaseline="alphabetic";}
  const rr=(c,x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();};
  // the showing hand: from one place to another, over and over, till he does it himself
  function drawGhost(c,dt){const g=S.ghost;g.t+=dt;const p=g.at();if(!p)return;const k=(g.t%2.2)/2.2,q=K.ease.inout(clamp(k*1.35-.1,0,1)),x=lerp(p[0],p[2],q),y=lerp(p[1],p[3],q);
    c.save();c.globalAlpha=k<.1?k*10:k>.88?(1-k)*8:1;c.font=Math.round(S.U*.085)+"px system-ui";c.textAlign="center";c.fillText("\u{1F446}",x,y+S.U*.07);c.restore();}

  // ---------- a moment of island life ----------
  function live(dt){
    S.clock+=dt/DAY*(S.skip>0?9:1);if(S.skip>0)S.skip-=dt*9/DAY;S.quiet-=dt;
    const n=night();if(n&&!S.wasNight){if(S.mode==="live"&&!S.saidNight){S.saidNight=1;K.say(LINES.night);}S.as.forEach(a=>{if(free(a)||a.baby)think(a);});}
    if(!n&&S.wasNight)S.as.forEach(a=>{if(free(a)||a.baby){doing(a,"happy",rnd(.8,2.4));}});S.wasNight=n;
    S.as.forEach(a=>step(a,dt));
    if(S.mode==="live"&&!S.duel&&(S.duelT-=dt)<0){S.duelT=12;standoff();}
    S.plants.forEach(p=>{p.wob=Math.max(0,p.wob-dt*1.6);if(p.grow>1&&S.rain<=0)p.grow=Math.max(1,p.grow-dt*.012);});
    S.rain=0;S.clouds.forEach(q=>{q.x+=dt*q.v;if(q.x>S.TW+200)q.x=-200;q.pop=Math.max(0,q.pop-dt);if(q.rain>0){q.rain-=dt;S.rain=Math.max(S.rain,q.rain);const x=q.sx+S.cam;S.plants.forEach(p=>{if(!p.tree&&Math.abs(p.x*S.WW-x)<q.s*S.U*1.6)p.grow=Math.min(1.45,p.grow+dt*.09);});if(q.rain<=0)S.bow=6;}});
    S.items.forEach(i=>ball(i,dt));S.items=S.items.filter(i=>!i.gone);
    // the camera: a flick glides on; a place to look at pulls it
    if(S.look){const x=clamp(S.look(),0,S.TW-S.W);S.cam+=(x-S.cam)*Math.min(1,dt*4);S.vc=0;if(S.lookT!=null&&(S.lookT-=dt)<0)S.look=null;}
    else if(!S.pan){const k=S.keys;if(k)S.vc=lerp(S.vc,k*S.U*1.1,Math.min(1,dt*8));S.cam+=S.vc*dt;S.vc*=Math.pow(.05,dt);}
    S.cam=clamp(S.cam,0,S.TW-S.W);
    if(S.hold&&S.hold.k==="pet"){const h=S.hold;h.t+=dt;}
  }
  // the coconut and dropped food: thrown, bounced, chased
  function ball(i,dt){
    if(i.drag)return;const g=S.U*2.1;i.vz-=g*dt;i.z+=i.vz*dt;i.x+=i.vx*dt;i.d+=i.vd*dt;i.rot+=i.vx*dt/(i.r||20);
    if(i.z<=0){i.z=0;if(i.vz<-S.U*.12){if(i.k==="ball"&&i.vz<-S.U*.3)sfx("land");i.vz*=-.52;}else i.vz=0;const f=Math.pow(.18,dt);i.vx*=f;i.vd*=f;}
    if(i.x<i.r){i.x=i.r;i.vx=Math.abs(i.vx)*.7;}if(i.x>S.WW-i.r){i.x=S.WW-i.r;i.vx=-Math.abs(i.vx)*.7;}if(i.d<.05){i.d=.05;i.vd=Math.abs(i.vd);}if(i.d>1){i.d=1;i.vd=-Math.abs(i.vd);}
    if(i.k==="food"){i.life-=dt;if(i.life<0)i.gone=1;if(i.z===0&&!i.by&&S.mode==="live"&&!night()){const a=S.as.filter(a=>free(a)&&!swims(a)&&eats(a,i.meat?"meat":"plants")&&Math.abs(a.x-i.x)<S.U).sort((p,q)=>Math.abs(p.x-i.x)-Math.abs(q.x-i.x))[0];if(a){i.by=a;const r=hOf(a)*asp(a.id)*.42*zAt(i.d);go(a,i.x-(a.x<i.x?r:-r),i.d+.01,{then:()=>{if(i.gone||i.drag)return;a.dir=a.x<i.x?1:-1;snack(a,i);}});}}return;}
    if(i.chase>0){i.chase-=dt;S.as.forEach(a=>{if(!a.chasing)return;const b=hOf(a)*.45*zAt(a.d);if(Math.abs(a.x-i.x)<b+i.r&&Math.abs(a.d-i.d)<.12&&i.z<hOf(a)*.9&&!(i.cool>0)){
        i.cool=.9;const s=Math.random()<.75?(i.x>a.x?1:-1):(i.x>a.x?-1:1);i.vx=s*S.U*rnd(.4,.8);i.vz=S.U*rnd(.7,1);i.vd=rnd(-.35,.35);sfx("bonk");hop(a);hearts(a,1);}});
      if(i.chase<=0)S.as.forEach(a=>{if(a.chasing){a.chasing=0;doing(a,"happy",1.5);}});}
    i.cool=Math.max(0,(i.cool||0)-dt);
  }
  function chase(i){i.chase=9;S.as.filter(a=>(free(a)||a.baby)&&!swims(a)&&Math.abs(a.x-i.x)<S.U*1.6).sort((p,q)=>Math.abs(p.x-i.x)-Math.abs(q.x-i.x)).slice(0,4).forEach((a,n)=>{a.chasing=1;a.bed=0;a.st={k:"go",run:1,t:9,x:i.x,d:i.d,track:()=>[i.x+(n-1)*10,clamp(i.d+(n-1)*.03,.05,1)],then:()=>{doing(a,"idle",.25,{end:()=>{if(a.chasing&&i.chase>0)chase1(a,i,n);}});}};});}
  function chase1(a,i,n){a.st={k:"go",run:1,t:i.chase,x:i.x,d:i.d,track:()=>[i.x+(n-1)*10,clamp(i.d+(n-1)*.03,.05,1)],then:()=>doing(a,"idle",.25,{end:()=>{if(a.chasing&&i.chase>0)chase1(a,i,n);}})};}
  const eats=(a,kind)=>{const d=K.dino(a.id).diet;return d==="both"||d===kind||(kind!=="plants"&&d==="meat"&&kind!=="both");};
  function snack(a,i){i.gone=1;a.bed=0;doing(a,"eat",1.6,{end:()=>doing(a,"happy",1)});sfx("munch");voice(a.id,"eat");hearts(a,3);crumbs(a);}
  function crumbs(a){const p=headOf(a,"eat");for(let i=0;i<9;i++)S.fx.add({x:p.x,y:p.y,vx:rnd(-90,90),vy:rnd(-130,-20),g:420,life:.7,size:7,shape:"chip",color:pick(["#7fbf5a","#e0b25c","#c96f4a"])});}
  function drop(p,kind){const meat=kind==="fish",art=meat?"fish":p.n==="ginkgo"?"leaf":"cone";if(S.items.filter(i=>i.k==="food").length>=5)return;
    S.items.push({k:"food",art,meat,x:p.x*S.WW+rnd(-.08,.08)*S.U,d:clamp(p.d+rnd(.12,.3),0,1),z:meat?10:p.h*S.U*.7,vx:rnd(-.1,.1)*S.U*(meat?6:1),vd:0,vz:meat?S.U*.8:0,r:S.U*.036,rot:0,life:40});}

  // ---------- his hands ----------
  function hit(x,y){
    const L=(o,r)=>Math.hypot(x-(o.x-S.cam),y-(yAt(o.d)-o.z-o.r))<Math.max(r||0,38);
    for(const i of S.items)if(L(i))return{k:"item",o:i};
    let best=null;S.as.forEach(a=>{const b=box(a),w=Math.max(64,b.h*asp(a.id)*.92),h=Math.max(64,b.h);if(Math.abs(x-b.x)<w/2&&y<b.y+12&&y>b.y-h-6&&(!best||a.d>best.o.d||(a.baby&&!best.o.baby)))best={k:"dino",o:a};});if(best)return best;
    for(const e of S.eggs)if(Math.hypot(x-(e.x*S.WW-S.cam),y-yAt(e.d)+S.U*.05)<50)return{k:"egg",o:e};
    for(const q of S.clouds)if(q.sx!=null&&Math.abs(x-q.sx)<q.s*S.U&&Math.abs(y-q.y)<q.s*S.U*.65)return{k:"cloud",o:q};
    const p=S.pond,px=p.x*S.WW-S.cam;if(Math.hypot((x-px)/(p.w*S.U*1.45),(y-yAt(p.d))/(p.h*(S.bot-S.G)*.62))<1)return{k:"pond",o:p};
    if(S.sea&&x+S.cam>S.WW+S.U*.1&&y>S.G)return{k:"sea"};
    let tr=null;S.plants.forEach(q=>{const X=q.x*S.WW-S.cam,Y=yAt(q.d),h=Math.max(56,q.h*S.U*zAt(q.d)*(q.tree?1.1:q.grow));if(Math.abs(x-X)<Math.max(34,h*(q.tree?.26:.5))&&y<Y+8&&y>Y-h&&(!tr||q.d>tr.o.d))tr={k:"plant",o:q};});if(tr)return tr;
    const vh=S.U*.27;if(Math.abs(x-volX())<vh*.6&&y<S.G+10&&y>S.G-vh*1.05)return{k:"volcano"};
    return y<S.G*.8?{k:"sky"}:{k:"ground"};
  }
  // a sheet of bags or How big? opens under a finger that is still down: what it held is let go
  function dropHold(){const h=S.hold;S.hold=null;S.pan=0;if(!h||!h.o)return;if(h.k==="item")h.o.drag=0;if(h.o.hold){h.o.hold=null;h.pet=0;}}
  function down(x,y){
    S.pan=0;const h=S.hold=Object.assign(hit(x,y),{x0:x,y0:y,x,y,t0:S.t,far:0,vx:0,vy:0,t:0});S.look=S.feed?S.look:null;S.vc=0;
    if(S.mode==="size")return;
    if(h.k==="item"){const i=h.o;i.drag=1;i.by=null;i.z0=0;sfx("pop");i.vx=i.vz=i.vd=0;}
    if(h.k==="dino"&&S.feed&&S.feed.a===h.o){h.k="hungry";}
  }
  function move(x,y,dx,dy,e){
    const h=S.hold;if(!h)return;h.far+=Math.hypot(dx,dy);const now=e.timeStamp||0,dt=Math.max(4,now-(h.ts||now-16));h.ts=now;h.vx=lerp(h.vx,dx/dt*1000,.5);h.vy=lerp(h.vy,dy/dt*1000,.5);h.x=x;h.y=y;
    if(S.mode==="size"){if(h.far>8){S.z.cx-=dx/S.z.k;S.z.free=1;}return;}
    if(h.k==="item"){const i=h.o;i.x=x+S.cam;const gy=clamp(y+i.r,S.G+8,S.bot);i.d=clamp((gy-S.G)/(S.bot-S.G),.05,1);i.z=Math.max(0,gy-y-i.r);if(i.k==="food"){S.as.forEach(a=>{if(free(a)||a.baby){const m=headOf(a);if(Math.hypot(m.x-x,m.y-y)<S.U*.35&&a.st&&a.st.pose!=="sleep"&&a.st.k==="do")a.dir=m.x<x===(a.dir>0)?a.dir:-a.dir;}});}return;}
    if(h.k==="dino"){const a=h.o,b=box(a),w=Math.max(80,b.h*asp(a.id));
      if(h.far>26&&!a.hold&&!S.feed){callOff(a);a.hold="pet";h.pet=1;h.beat=0;if(S.pets.indexOf(a.id)<0){S.pets.push(a.id);}a.st=null;}
      if(h.pet){h.beat+=Math.hypot(dx,dy);if(h.beat>70){h.beat=0;h.n=(h.n||0)+1;hearts(a,1);if(h.n%4===1)voice(a.id,"sleepy");}
        if(Math.abs(x-b.x)>w*.62||y<b.y-b.h*1.25||y>b.y+40){letGo(h);h.k="ground";S.pan=1;}return;}
      if(!S.feed)return;}
    if(h.far>8&&!S.feed){S.pan=1;S.cam=clamp(S.cam-dx,0,S.TW-S.W);}
  }
  function letGo(h){const a=h.o;if(!h.pet)return;h.pet=0;a.hold=null;a.bed=0;doing(a,"happy",1.6);hop(a);hearts(a,4);voice(a.id,"happy");if(!a.baby&&(h.n||0)>=2){mine(a.id).pets++;save();}S.petted++;choose(a);tutDone("pet");}
  function up(x,y){
    const h=S.hold;S.hold=null;if(!h)return;const tap=h.far<14;
    if(S.mode==="size"){if(tap)sizeTap(x,y);return;}
    if(h.k==="item"){const i=h.o;i.drag=0;
      if(i.k==="food"){const a=S.as.filter(a=>!a.hold&&!(S.feed&&S.feed.a===a)).find(a=>{const m=headOf(a),b=box(a);return Math.hypot(m.x-x,m.y-y)<Math.max(70,b.h*.4);});
        if(a){if(eats(a,i.meat?"meat":"plants"))return snack(a,i);a.shake=.9;voice(a.id,"sleepy");K.say(LINES[i.meat?"plants":"meat"]);i.vx=-a.dir*S.U*.2;}
        return;}
      const v=S.U*1.5;i.vx=clamp(h.vx,-v,v)*1.05;i.vz=clamp(-h.vy,0,v)*.8+(tap?S.U*.5:0);i.vd=clamp(h.vy>0?h.vy/S.U*.6:-.12,-.4,.8);if(tap)i.vx=rnd(-.3,.3)*S.U;sfx("whoosh");if(!night()||Math.abs(i.vx)>S.U*.2)chase(i);return;}
    if(h.pet)return letGo(h);
    if(S.pan){S.pan=0;S.vc=clamp(-h.vx,-S.U*3,S.U*3);if(S.t-h.t0>1.2&&Math.abs(h.vx)<60)S.vc=0;return;}
    if(!tap)return;
    ({dino:()=>poke(h.o),hungry:()=>{if(S.feed.held)give(S.feed.held);else{S.feed.pop=0;h.o&&hop(S.feed.a);}},egg:()=>{h.o.wob=.7;sfx("pop");},cloud:()=>rain(h.o),volcano:erupt,sky:sky,
      pond:()=>{sfx("splash");for(let i=0;i<14;i++)S.fx.add({x,y,vx:rnd(-130,130),vy:rnd(-300,-90),g:620,life:.8,size:rnd(4,9),color:"#bfeaff"});ripple(x+S.cam,S.pond.d);if(Math.random()<.6)drop(S.pond,"fish");},
      plant:()=>{const p=h.o;p.wob=1;sfx(p.tree?"whoosh":"pop");if(p.tree){leaves(p,8);if(p.left>0){p.left--;drop(p);after(25,()=>{p.left++;});}}else{p.grow=Math.min(1.45,p.grow+.06);leaves(p,2);}},
      sea:()=>{sfx("splash");for(let i=0;i<14;i++)S.fx.add({x,y,vx:rnd(-130,130),vy:rnd(-300,-90),g:620,life:.8,size:rnd(4,9),color:"#d8f4ff"});ripple(x+S.cam,clamp((y-S.G)/(S.bot-S.G),0,1));
        const a=S.sel&&swims(S.sel)&&!S.sel.baby&&free(S.sel)?S.sel:S.as.filter(a=>swims(a)&&!a.baby&&free(a)).sort((p,q)=>Math.abs(p.x-S.cam-x)-Math.abs(q.x-S.cam-x))[0];if(a)go(a,x+S.cam,(y-S.G)/(S.bot-S.G),{run:1,then:()=>ACTS.breach(a)});},
      ground:()=>{puff(x+S.cam,clamp((y-S.G)/(S.bot-S.G),0,1),"rgba(217,195,154,.8)",5);sfx("step");const a=S.sel;if(a&&!a.baby&&free(a))go(a,x+S.cam,(y-S.G)/(S.bot-S.G),{run:1,then:()=>doing(a,"happy",1)});}}[h.k]||(()=>{}))();
  }
  function choose(a){if(S.feed)return;S.sel=a;a.sel=9;card();}
  function poke(a){
    if(S.feed)return hop(a);callOff(a);const slept=a.st&&a.st.pose==="sleep";a.bed=0;a.chasing=0;hop(a);hearts(a,5);voice(a.id,slept?"sleepy":"happy");
    doing(a,slept?"idle":"happy",1.8);if(S.sel!==a&&!a.baby){const w=NAMES[a.id];after(.5,()=>{if(S.sel===a)K.say(w);});}choose(a);
  }
  function rain(q){q.pop=1;if(q.rain>0)return;q.rain=9;sfx("splash");if(!S.saidRain){S.saidRain=1;K.say(LINES.rain);}S.as.forEach(a=>{if(free(a)&&!night()&&Math.abs(a.x-S.cam-q.sx)<S.U*.7)after(rnd(.4,2),()=>{if(free(a))ACTS.splash(a);});});}
  function erupt(){S.vhot=1.6;sfx("bigstep");const x=volX(),y=S.G-S.U*.26;S.fx.burst(x,y,14,{speed:210,size:8,life:1.1,colors:["#ffb347","#ff7a3d","#ffe08a"]});S.fx.add({x,y,shape:"ring",size:40,color:"#fff3d6",life:.9});
    S.as.forEach(a=>{if((free(a)||a.baby)&&seen(a)&&!(a.st&&a.st.pose==="sleep")){a.dir=a.x-S.cam<x?1:-1;hop(a);doing(a,"idle",1.8);}});}
  // a tap on the sky moves the sun on: to evening, or to morning
  function sky(){if(S.skip>0)return;const p=S.clock%1;S.skip=p<.62?.68-p:1.06-p;if(S.skip<.1)S.skip=.1;sfx("sparkle");}

  // ---------- tricks ----------
  function card(){
    const el=S.ui.card,a=S.sel;if(!a||a.baby||S.mode!=="live"){el.innerHTML="";el.classList.remove("on");return;}
    const n=mine(a.id).fed,lv=Math.min(3,Math.floor(n/3));let h="";for(let i=0;i<3;i++)h+=`<i class="${n>=9||i<n%3?"on":""}">\u2665</i>`;
    el.innerHTML=`<span class="dnp-hearts" aria-label="${n} feeds">${h}</span>`+TRICKS.map((t,i)=>`<button class="dnp-trick${n>=t.at?"":" no"}" data-trick="${t.id}" aria-label="${t.name}">${n>=t.at?t.icon+"<b>"+t.name+"</b>":"\u{1F512}"}</button>`).join("");el.dataset.lv=lv;el.classList.add("on");
    el.querySelectorAll("[data-trick]").forEach(b=>b.onclick=()=>{a.sel=9;if(b.classList.contains("no")){a.shake=.5;sfx("bonk");feedMode(a);return;}if(S.t<(a.trT||0))return;trick(a,b.dataset.trick);});
  }
  function trick(a,k){
    callOff(a);a.trT=S.t+(k==="dance"?2.6:1.5);a.bed=0;a.last=k;if(k==="spin"){doing(a,"happy",1.4,{busy:1});a.spin=1.33;sfx("whoosh");after(1.3,()=>{hearts(a,3);sfx("sparkle");});}
    if(k==="dance"){doing(a,"happy",2.6,{busy:1});for(let i=0;i<6;i++)after(i*.4,()=>{if(S.feed&&S.feed.a===a&&!S.feed.done)return;hop(a);a.dir*=-1;after(.36,()=>{sfx("bigstep");puff(a.x,a.d,"#d9c39a",5);});});}
    if(k==="roar"){doing(a,"roar",1.8,{busy:1});voice(a.id,"roar");after(.3,()=>{const p=headOf(a);for(let i=0;i<3;i++)after(i*.22,()=>S.fx.add({x:p.x,y:p.y,shape:"ring",size:40+i*22,color:"#fff",life:.7}));S.as.forEach(b=>{if(b!==a&&(free(b)||b.baby)&&seen(b)){b.dir=b.x<a.x?1:-1;hop(b);}});});}
  }

  // ---------- feeding: the reading ----------
  // the picture must be the thing itself (a cone, not its whole tree)
  const PIC={cone:1,moss:1,nut:1,stem:1,frond:1,bud:1};
  function foods(){const f=(WCV.dinos.foods||[]).filter(x=>x&&x.w&&x.art).map(x=>PIC[x.w]?Object.assign({},x,{art:x.w}):x);return f.length>=4?f:FOODS;}
  // what each could eat, less what we have no good reason to think it did: no flowering plants (nut, bud) in the Jurassic, tall ones
  // ate no moss, few signs of fish for the two hunters of dry land, and no eggs for anyone (his hatch, and Oviraptor was no thief)
  const NOT={steg:"nut bud",diplo:"nut bud",brachi:"nut bud moss",theri:"moss",trex:"egg",allo:"egg fish",raptor:"egg fish",ovi:"egg bone",gorgo:"egg fish",strut:"egg bone meat"};
  // the food of the old sea is for those who lived by it (bugs and worms: for those from before the fish)
  Object.assign(NOT,{paki:"egg clam squid",ambulo:"egg clam squid bone",doru:"egg bone meat clam",basilo:"egg bone clam",leael:"nut bud",austro:"egg fish clam squid",mutta:"nut bud",koola:"egg clam squid bone",woolly:"fern frond nut",rhino:"fern frond nut",clion:"egg fish clam squid",steppe:"fern frond nut",ichthy:"egg bone meat clam",plesi:"egg bone meat",dimor:"egg bone meat clam",sceli:"nut bud",maia:"moss",oro:"cone nut",trood:"egg bone clam squid",eini:"nut bud",boa:"egg bone clam squid",carbo:"egg bone meat squid",kelen:"egg clam squid",parac:"fern frond nut",coelo:"egg bone clam squid",posto:"egg clam squid",desma:"nut bud",tylo:"egg bone clam",elasmo:"egg bone meat",arche:"egg bone meat",ptera:"egg bone meat clam",mam:"fern frond nut",saber:"egg fish clam squid",wolf:"egg fish clam squid",sloth:"fern frond nut",dime:"egg clam squid",eryo:"egg clam squid bone",boom:"egg clam squid bone",coty:"nut bud",dunk:"egg bone clam",titan:"egg bone meat clam",clado:"egg bone meat clam",cten:"egg bone meat clam",micro:"egg bone",sino:"egg fish",yuty:"egg fish",psit:"bud cone",argen:"nut bud moss",giga:"egg fish",carno:"egg fish",amarga:"nut bud",spino:"egg bone",sarco:"egg bone",niger:"nut bud moss",ouran:"nut bud"});["micro","sino","yuty","trex","allo","raptor","gorgo","ovi","strut","pachy"].forEach(i=>NOT[i]=(NOT[i]||"")+" clam squid");
  WCV.dinos.list.forEach(d=>{if(d.kind==="bug"&&d.swim)NOT[d.id]="fish meat egg bone clam squid";else if(d.kind==="bug"||d.id==="hylo"||d.id==="drepa")NOT[d.id]=d.diet==="plants"?"nut bud cone":"fish meat egg bone clam squid shrimp";else NOT[d.id]=(NOT[d.id]||"")+(d.kind==="fish"?"":" shrimp")+" bug worm";});
  const can=(id,f)=>{const d=K.dino(id).diet;return f.kind==="both"||d==="both"||(d==="plants")===(f.kind==="plants");},
    fits=(id,f)=>can(id,f)&&(NOT[id]||"").split(" ").indexOf(f.w)<0;
  // pictures two words would fit (a frond is a leaf, a cut of meat has its bone): never in the same three bags
  const TWIN=["fern frond","leaf frond","leaf fern","leaf bud","stem bud","leaf stem","meat bone"],twin=(a,b)=>TWIN.indexOf(a+" "+b)>=0||TWIN.indexOf(b+" "+a)>=0;
  // three bags: what it wants, a word that looks like it, and another (now and then food it could never eat)
  function deal(id){
    const all=foods();let tier=3;try{tier=currentTier();}catch(e){}
    // words up to one level above his; with fewer than two, the easiest two. Not the same again while there is another
    const ok=all.filter(f=>fits(id,f)).sort((a,b)=>(a.t||3)-(b.t||3)),easy=ok.filter((f,i)=>i<2||(f.t||3)<=tier+1);let fresh=easy.filter(f=>S.ate.indexOf(f.w)<0);
    if(!fresh.length){const last=S.ate[S.ate.length-1];S.ate=[];fresh=easy.filter(f=>f.w!==last);}const want=pick(fresh.length?fresh:easy);S.ate.push(want.w);if(S.ate.length>5)S.ate.shift();
    const like=f=>{let n=0;if(f.w[0]===want.w[0])n+=3;if(f.w[f.w.length-1]===want.w[want.w.length-1])n+=1;if((want.look||[]).indexOf(f.w)>=0)n+=3;for(const ch of f.w)if(want.w.indexOf(ch)>=0)n+=.4;if(f.w.length===want.w.length)n+=.5;return n+Math.random()*1.6;};
    const rest=all.filter(f=>f.w!==want.w&&f.art!==want.art&&!twin(f.w,want.w)).sort((a,b)=>like(b)-like(a)),a=rest[0],odd=rest.filter(f=>f!==a&&!can(id,f)),b=Math.random()<.4&&odd.length?odd[0]:rest.filter(f=>f!==a&&f.art!==a.art)[0]||rest[1];
    return{want,bags:[want,a,b].filter(Boolean).sort(()=>Math.random()-.5)};
  }
  function hungriest(){const v=S.as.filter(a=>!a.baby),x=S.cam+S.W/2;return v.sort((a,b)=>(a.full||0)-(b.full||0)||Math.abs(a.x-x)-Math.abs(b.x-x))[0];}
  function feedMode(a){
    if(S.mode!=="live")return;a=a&&!a.baby?a:S.sel&&!S.sel.baby?S.sel:hungriest();if(!a)return;dropHold();callOff(a);tutDone();S.sel=null;S.mode="feed";S.as.forEach(b=>{b.chasing=0;});ui();
    serve(a,true);
  }
  // it comes to the front, above the tray, beside the pond and not in it
  function feedSpot(a){if(swims(a)){const q=dry(a,a.x,0);return[q[0],clamp((S.H-S.trayH-26-S.G)/(S.bot-S.G),.25,1)];}const dd=clamp((S.H-S.trayH-26-S.G)/(S.bot-S.G),.25,1),w=hOf(a)*asp(a.id)*.4,px=S.pond.x*S.WW,x0=clamp(a.x,S.cam+S.W*.2,S.cam+S.W*.8);
    return[clamp(Math.abs(x0-px)<S.U*.42?px+(x0<px?-1:1)*S.U*.42:x0,w+20,S.WW-w-20),dd];}
  function serve(a,first){
    a.bed=0;a.hold=null;const d=deal(a.id);S.feed={a,want:d.want,bags:d.bags,miss:0,t0:0,show:0,pop:0,held:null,done:0};
    a.full=(a.full||0)+1;
    const spot=feedSpot(a),x=spot[0],dd=spot[1];
    S.look=()=>a.x-S.W*(a.dir>0?.42:.58);S.lookT=null;
    S.as.forEach(b=>{if(b!==a&&b.d>dd-.12&&Math.abs(b.x-x)<S.U){go(b,b.x+(b.x<x?-1:1)*rnd(.3,.6)*S.U,rnd(.08,.28));}});
    go(a,x,dd,{run:1,t:5,busy:1,then:()=>{const f=S.feed;if(!f||f.a!==a)return;doing(a,"idle",1e9,{busy:1});a.dir=a.x>S.TW-S.W*.5?-1:1;f.show=1;f.t0=S.t;voice(a.id,"happy");sfx("pop");bags();
      const tut=!DinoS().tut.parkFeed;if(tut){K.say(LINES.drag);S.ghost={t:0,at:()=>{const b=S.feed&&S.ui.tray.querySelector(".dnp-bag"),m=S.feed&&headOf(S.feed.a);if(!b||S.feed.drag)return null;const r=b.getBoundingClientRect(),o=S.cv.getBoundingClientRect();return[r.left-o.left+r.width/2,r.top-o.top+10,m.x,m.y];}};}else if(first)K.say(LINES.feed);}});
  }
  function bags(){
    const f=S.feed,el=S.ui.tray;el.innerHTML=f.bags.map(b=>`<button class="dnp-bag" data-w="${b.w}"><span class="pic"></span><b${b.w.length>5?" class=\"lg\"":""}>${b.w}</b></button>`).join("");el.dataset.ans=f.want.w;el.classList.add("on");
    el.querySelectorAll(".dnp-bag").forEach((b,i)=>{b.style.animationDelay=i*.09+"s";b.addEventListener("animationend",()=>{b.style.animation="none";});
      let id=null,x0=0,y0=0,far=0;const set=(x,y)=>{b.style.transform=x||y?`translate(${x}px,${y}px) rotate(${clamp(x*.03,-9,9)}deg) scale(1.06)`:"";};
      b.style.touchAction="none";
      b.addEventListener("pointerdown",e=>{if(id!=null||!S.feed||S.feed.done||b.classList.contains("open"))return;id=e.pointerId;try{b.setPointerCapture(id);}catch(x){}x0=e.clientX;y0=e.clientY;far=0;b.style.animation="none";b.classList.add("drag");S.feed.drag=1;sfx("pop");e.preventDefault();});
      b.addEventListener("pointermove",e=>{if(e.pointerId!==id||!S||!S.feed)return;far=Math.max(far,Math.hypot(e.clientX-x0,e.clientY-y0));set(e.clientX-x0,e.clientY-y0);const o=S.cv.getBoundingClientRect(),m=headOf(S.feed.a);S.feed.near=Math.hypot(e.clientX-o.left-m.x,e.clientY-o.top-m.y)<S.U*.2;});
      const end=e=>{if(e.pointerId!==id)return;id=null;b.classList.remove("drag");if(!S||!S.feed)return;S.feed.drag=0;const o=S.cv.getBoundingClientRect(),x=e.clientX-o.left,y=e.clientY-o.top,q=box(S.feed.a),m=headOf(S.feed.a);
        if(far<12){set(0,0);if(e.type==="pointerup"&&!S.feed.done)hold(b);return;}
        const on=Math.hypot(x-m.x,y-m.y)<Math.max(100,q.h*.4)||(Math.abs(x-q.x)<q.h*asp(S.feed.a.id)*.5&&y<q.y&&y>q.y-q.h);
        if(on&&e.type==="pointerup")give(b);else set(0,0);};
      b.addEventListener("pointerup",end);b.addEventListener("pointercancel",end);
      b.onclick=e=>{if(e.detail===0)give(b);};}); // the keyboard, and the tests
  }
  // a tapped bag is held up: the next tap on the dinosaur gives it
  function hold(b){const was=S.feed.held;S.ui.tray.querySelectorAll(".held").forEach(x=>x.classList.remove("held"));S.feed.held=was===b?null:b;if(S.feed.held)b.classList.add("held");}
  function open_(b,f){const p=b.querySelector(".pic"),h=64;const s=sprite(f.art,h*1.3),c=K.cv(s.c.width,s.c.height);c.getContext("2d").drawImage(s.c,0,0);p.innerHTML="";p.appendChild(c);b.classList.add("open");b.style.transform="";b.classList.remove("held");}
  function give(b){
    const f=S.feed;if(!f||f.done||b.classList.contains("open"))return;const w=b.dataset.w,food=f.bags.find(x=>x.w===w),a=f.a,ok=w===f.want.w,m=headOf(a);f.held=null;f.near=0;S.ghost=null;
    if(!ok){f.miss++;K.rec(f.want.w,false,f.miss,{confused:food.w});open_(b,food);sfx("spray");a.shake=1.1;voice(a.id,"sleepy");K.sayWord(food.w);
      const odd=!can(a.id,food);later(1.1,()=>{if(S.feed===f)K.say(odd?LINES[food.kind==="plants"?"meat":"plants"]:LINES.nope);});
      if(f.miss>=2){const g=S.ui.tray.querySelector(`[data-w="${f.want.w}"]`);if(g)g.classList.add("hint");}return;}
    f.done=1;const first=f.miss===0,s=mine(a.id),p=save_();K.rec(w,true,f.miss,{ms:(S.t-f.t0)*1000});
    const gem=first&&p.gems<GEMS?1:0;p.gems+=gem;s.fed++;DinoS().tut.parkFeed=1;K.readOne(first,gem);S.fedNow++;
    open_(b,food);b.classList.add("right");K.sayWord(w);sfx("pop");
    // the food flies out of the bag and into its mouth
    const r=b.getBoundingClientRect(),o=S.cv.getBoundingClientRect();S.fly={art:food.art,x:r.left-o.left+r.width/2,y:Math.min(r.top-o.top,S.H-S.trayH),t:0};
    doing(a,"eat",1e9,{busy:1});later(.45,()=>{sfx("munch");voice(a.id,"eat");crumbs(a);});later(.95,()=>{sfx("munch");crumbs(a);});later(1.5,()=>{crumbs(a);S.feed===f&&(f.show=0);S.ui.tray.classList.remove("on");doing(a,"happy",1e9,{busy:1});hop(a);hearts(a,9);voice(a.id,"happy");heartBar(a);grew(a,f);});
    if(m)f.gave=1;
  }
  function heartBar(a){const n=mine(a.id).fed,m=headOf(a);S.fx.add({x:m.x,y:m.y-50,vy:-40,vr:0,life:1.7,size:34,shape:"text",text:"\u2665 "+n,color:"#ff8fa3"});}
  // what a feed brings: a trick at 3, 6 and 9, an egg at 6, its baby at 8
  const live_=a=>!!K.dino(a.id).live||K.dino(a.id).kind==="mammal"||!!K.dino(a.id).wet||K.dino(a.id).kind==="fish"||K.dino(a.id).kind==="bug";
  function grew(a,f){
    const n=mine(a.id).fed,t=TRICKS.find(t=>t.at===n);let wait=1.7;
    if(t){wait=3.6;later(.8,()=>{sfx("levelup");trick(a,t.id);S.fx.burst(S.W/2,S.H*.3,22,{shape:"star",size:12,speed:260,colors:["#ffc53d","#fff2b0","#ff8fa3"]});toast_(t.icon+" "+t.name+"!");if(n!==EGG||live_(a))K.say(LINES.trick);});}
    else K.say(pick(f.miss?[LINES.yum,LINES.yum2]:[LINES.yum,LINES.yum2,LINES.yum3]));
    if(n===EGG&&!live_(a)){wait=6.4;later(3.8,()=>{family();const e=S.eggs.find(e=>e.of===a);if(e){S.look=()=>e.x*S.WW-S.W/2;e.wob=1.5;sfx("egg");K.say(LINES.egg);}});}
    if(n===HATCH-1&&!live_(a)){later(1.9,()=>{const e=S.eggs.find(e=>e.of===a);if(e){S.look=()=>e.x*S.WW-S.W/2;e.wob=1.6;sfx("egg");K.say(LINES.crack);}});wait=5;}
    if(n===HATCH){const e=S.eggs.find(e=>e.of===a);wait=7;later(1.9,()=>{if(e){S.look=()=>e.x*S.WW-S.W/2;e.wob=2;}sfx("egg");});later(3.8,()=>{family(e||{sea:1,a});sfx("levelup");K.say(K.dino(a.id).kind==="mammal"?LINES.born2:a.id==="boa"?LINES.born7:K.dino(a.id).wet?LINES.born3:K.dino(a.id).kind==="bug"?K.dino(a.id).swim?LINES.born5:LINES.born6:K.dino(a.id).kind==="fish"?LINES.born4:live_(a)?LINES.born:K.dino(a.id).kind?LINES.hatch2:LINES.hatch);});}
    later(wait,()=>{if(S.feed!==f||S.mode!=="feed")return;S.feed=null;doing(a,"happy",.8);const nx=hungriest();serve(nx,false);});
  }
  // the eggs and babies his feeding has earned
  function family(from){
    S.eggs=[];S.as.filter(a=>!a.baby).forEach((a,i)=>{const n=mine(a.id).fed;if(n>=EGG&&n<HATCH&&!live_(a))S.eggs.push({egg:1,of:a,x:swims(a)?.965:[.86,.13,.7,.28,.94,.05,.62,.36,.79,.2,.66,.46][i%12],d:.52+(i%3)*.08,wob:0});
      if(n>=HATCH&&!S.as.find(b=>b.baby&&!b.shiny&&!b.raised&&b.of===a)){const b=actor(a.id,i,12,true);b.of=a;b.x=a.x-a.dir*hOf(a);b.d=clamp(a.d+.08,0,1);if(from&&!from.sea){b.x=from.x*S.WW;b.d=from.d;}else if(from&&from.a!==a)from=0;if(!(from&&swims(b)&&!from.sea)){const q=dry(b,b.x,b.d);b.x=q[0];b.d=q[1];}if(from){b.pop=.05;doing(b,"happy",2.5);const X=b.x-S.cam;S.fx.burst(X,yAt(b.d)-20,24,{size:9,speed:220,colors:["#fff4d8","#ffe08a","#ff8fa3"]});after(1,()=>{hearts(b,6);voice(b.id,"happy");});}S.as.push(b);}});
  }
  // the ones he raised in the nests of Egg Mountain, nearly grown: one of each kind walks with its parent
  function raised(){const N=DinoS().nest;if(!N||typeof N!=="object")return;S.as.filter(a=>!a.baby).forEach((a,i)=>{if(!(N[a.id]&&N[a.id].n>0))return;
    const b=actor(a.id,i,9,true);b.of=a;b.raised=1;b.x=a.x+a.dir*hOf(a)*.8;b.d=clamp(a.d+.06,0,1);const q=dry(b,b.x,b.d);b.x=q[0];b.d=q[1];S.as.push(b);});}
  // a gold site's baby, all gold: it comes the first time he visits after winning the last star, and stays
  function shinies(){
    const G=DinoS().gold;let first=null;WCV.dinos.sites.forEach((s,i)=>{if(!G[s.id])return;const a=S.as.find(x=>!x.baby&&s.dinos.indexOf(x.id)>=0);if(!a)return;
      const b=actor(a.id,i,15,true);b.of=a;b.shiny=1;b.x=a.x+a.dir*hOf(a)*.9;b.d=clamp(a.d+.12,0,1);const q=dry(b,b.x,b.d);b.x=q[0];b.d=q[1];S.as.push(b);
      if(G[s.id]===1){G[s.id]=2;first=first||b;}});
    if(first)save();return first;
  }
  function toast_(t){const e=S.ui.cheer;e.textContent=t;e.classList.remove("on");void e.offsetWidth;e.classList.add("on");}
  function endFeed(){S.jobs=S.jobs.filter(j=>!j.feed);family();if(S.feed){doing(S.feed.a,"happy",1.2);S.feed=null;}S.ghost=null;S.look=null;S.fly=null;S.ui.tray.classList.remove("on");S.mode="live";ui();}

  // ---------- How big? everything in metres, on one line ----------
  function sizeMode(){
    dropHold();S.sel=null;S.mode="size";const ids=S.as.filter(a=>!a.baby).map(a=>a.id).sort((a,b)=>metres(a)[0]-metres(b)[0]);
    let x=1.6;const row=[];let bus=false;const addBus=()=>{row.push({bus:1,x:x+6.1,w:12.2,h:3.1});x+=13.6;bus=true;};
    ids.forEach(id=>{const m=metres(id);if(!bus&&m[0]>7)addBus();row.push({id,x:x+m[0]/2,w:m[0],h:m[1],dir:1});x+=m[0]+Math.max(.7,m[0]*.08);});if(!bus)addBus();
    S.z={all:row.filter(r=>!r.bus).length<3,row,len:x,k:0,cx:0,t:0,kid:{x:.5,to:.5,hop:0},free:0,pick:null};sizeLay();ui();K.say(LINES.size);sfx("whoosh");
  }
  function sizeLay(){const z=S.z,W=S.W,H=S.H;z.y=H*.74;const tall=Math.max.apply(null,z.row.map(r=>r.h*1.1));z.k0=H*.34/1.15;z.kAll=Math.min((W-30)/(z.len+1),z.y*.86/tall);z.k1=clamp(Math.max(z.kAll,W/(W>H?33:23)),6,Math.min(z.y*.86/tall,150));if(!z.k){z.k=z.k0;z.cx=.9;}}
  function sizeH(r){return Math.min(r.w*S.z.k/asp(r.id),r.h*S.z.k*1.15);}
  function drawSize(c,dt,W,H){
    const z=S.z;z.t+=dt;bg(c,W,H,.25);c.fillStyle="rgba(74,46,24,.42)";c.fillRect(0,z.y-4,W,H);c.fillStyle="rgba(255,236,196,.5)";c.fillRect(0,z.y-4,W,4);
    // starts at his own size, then pulls back; after that the zoom button and his finger lead
    const want=z.all?z.kAll:z.pick?clamp(Math.min(W*.84/(z.pick.w+2.6),z.y*.8/(z.pick.h*1.15)),z.kAll,150):z.k1,q=clamp((z.t-1.3)/3.6,0,1);
    if(z.t<5){z.k=Math.exp(lerp(Math.log(z.k0),Math.log(want),K.ease.inout(q)));if(!z.free)z.cx=lerp(.9,W/2/z.k-1,K.ease.inout(q));}else z.k+=(want-z.k)*Math.min(1,dt*4);
    const half=W/2/z.k;if(z.t>=5||z.free){if(z.go!=null){z.cx+=(z.go-z.cx)*Math.min(1,dt*4);if(Math.abs(z.go-z.cx)<.05||S.hold)z.go=null;}if(!S.hold&&!z.go){const kx=S.keys||0;z.cx+=kx*dt*half;}z.cx=half*2>z.len+2?z.len/2:clamp(z.cx,half-1.2,z.len-half+.8);}
    const X=m=>(m-z.cx)*z.k+W/2;
    // a mark every ten feet
    c.strokeStyle="rgba(255,240,210,.45)";c.lineWidth=3;c.beginPath();for(let m=0;m<z.len;m+=3.048){const x=X(m);if(x>-5&&x<W+5){c.moveTo(x,z.y+8);c.lineTo(x,z.y+18);}}c.stroke();
    repaint(z.row.filter(r=>!r.bus&&X(r.x)+r.w*z.k*.7>0&&X(r.x)-r.w*z.k*.7<W).map(r=>[r,r.id,sizeH(r),z.pick===r&&z.wave>0?"happy":"idle",paintId(r.id),"happy",1]));
    z.row.forEach(r=>{const x=X(r.x),w=r.w*z.k;if(x+w*.7<0||x-w*.7>W)return;if(r.bus)return busAt(c,x,z.y,w,r.h*z.k);
      const h=sizeH(r),on=z.pick===r;c.fillStyle="rgba(20,30,20,.18)";c.beginPath();c.ellipse(x,z.y,w*.42,Math.max(2,h*.05),0,0,6.3);c.fill();
      if(r.buf){c.save();c.translate(x,z.y);stamp(c,r.buf,h);c.restore();}
      if(on){c.strokeStyle="#fff";c.lineWidth=4;c.beginPath();c.moveTo(x-w/2,z.y+30);c.lineTo(x+w/2,z.y+30);c.moveTo(x-w/2,z.y+20);c.lineTo(x-w/2,z.y+40);c.moveTo(x+w/2,z.y+20);c.lineTo(x+w/2,z.y+40);c.stroke();}});
    z.wave=Math.max(0,(z.wave||0)-dt);
    const kd=z.kid;if(Math.abs(kd.to-kd.x)>.05){kd.x+=clamp(kd.to-kd.x,-dt*(3+Math.abs(kd.to-kd.x)*2),dt*(3+Math.abs(kd.to-kd.x)*2));kd.hop+=dt;}else kd.hop=0;
    kidAt(c,X(kd.x),z.y-Math.abs(Math.sin(kd.hop*9))*.35*z.k,1.15*z.k,S.t);
    if(1.15*z.k<60){const x=X(kd.x),y=z.y-1.15*z.k-14+Math.sin(S.t*5)*4;c.fillStyle="#e2572b";c.strokeStyle="#fff";c.lineWidth=3;c.beginPath();c.moveTo(x-11,y-14);c.lineTo(x+11,y-14);c.lineTo(x,y);c.closePath();c.stroke();c.fill();}
    if(z.pick){const r=z.pick,t=(r.bus?"School bus":K.dino(r.id).short)+": "+Math.round(r.w*3.281)+" feet";c.font="900 26px ui-rounded,system-ui,sans-serif";c.textAlign="center";c.textBaseline="middle";const w=c.measureText(t).width+40,x=clamp(X(r.x),w/2+8,W-w/2-8),y=z.y+66;c.fillStyle="#2e2620";rr(c,x-w/2-3,y-25,w+6,51,20);c.fill();c.fillStyle="#fffaf0";rr(c,x-w/2,y-22,w,44,17);c.fill();c.fillStyle="#2e2620";c.fillText(t,x,y+1);c.textBaseline="alphabetic";}
  }
  function kidAt(c,x,y,h,t){c.save();c.translate(x,y);c.scale(h/100,h/100);c.fillStyle="#2b3150";c.strokeStyle="#2b3150";c.lineWidth=4;c.lineCap="round";c.lineJoin="round";
    c.beginPath();c.arc(0,-82,17,0,6.3);c.fill();c.beginPath();c.moveTo(-15,-90);c.quadraticCurveTo(-6,-106,4,-99);c.quadraticCurveTo(14,-103,16,-86);c.closePath();c.fill(); // head and a tuft of hair
    c.beginPath();c.moveTo(-11,-65);c.lineTo(11,-65);c.lineTo(14,-34);c.lineTo(15,-22);c.lineTo(2,-22);c.lineTo(0,-30);c.lineTo(-2,-22);c.lineTo(-15,-22);c.lineTo(-14,-34);c.closePath();c.fill();c.stroke(); // shirt and shorts
    c.lineWidth=9;c.beginPath();c.moveTo(-8,-24);c.lineTo(-8,-5);c.moveTo(8,-24);c.lineTo(8,-5);c.moveTo(-12,-60);c.lineTo(-23,-38);c.moveTo(12,-60);c.lineTo(26+Math.sin(t*6)*4,-80);c.stroke();c.lineWidth=8;c.beginPath();c.moveTo(-9,-4);c.lineTo(-4,-4);c.moveTo(8,-4);c.lineTo(14,-4);c.stroke();c.restore();}
  function busAt(c,x,y,w,h){c.save();c.translate(x-w/2,y);c.scale(w/122,h/31);c.fillStyle="#f6b21b";c.fillRect(0,-29,106,24);c.fillRect(104,-19,18,14);c.fillStyle="#2e2620";c.fillRect(0,-14,122,1.6);c.fillRect(0,-9,122,1.2);c.fillStyle="#bfe6f5";for(let i=0;i<8;i++)c.fillRect(4+i*11.4,-26,8.6,9);c.fillStyle="#d8f1fa";c.fillRect(96,-26,8,19);c.fillStyle="#2e2620";c.fillRect(119,-8,4,4);
    [22,100].forEach(q=>{c.fillStyle="#2b2b2b";c.beginPath();c.ellipse(q,-5,6.4,5.4,0,0,6.3);c.fill();c.fillStyle="#cfcfcf";c.beginPath();c.ellipse(q,-5,2.8,2.4,0,0,6.3);c.fill();});c.restore();}
  function sizeTap(x,y){const z=S.z,m=(x-S.W/2)/z.k+z.cx;if(z.t<5){z.t=5;}
    if(Math.abs(m-z.kid.x)*z.k<Math.max(34,.5*z.k)&&y>z.y-1.15*z.k-40&&y<z.y+30){z.kid.hop+=.01;sfx("jump");K.say(LINES.kid);return;}
    let r=null,bd=1e9;z.row.forEach(q=>{const over=Math.max(0,Math.abs(m-q.x)*z.k-Math.max(30,q.w*z.k/2));if(over<18&&over<bd){bd=over;r=q;}});if(!r||y<z.y-Math.max(90,r.h*z.k*1.3))return;bigPick(r);}
  function bigPick(r){const z=S.z;if(z.t<5)z.t=5;z.pick=r;z.wave=1.8;z.kid.to=r.x-r.w/2-.6;z.all=false;z.go=r.x-.6;z.free=1;ui();if(r.bus){sfx("land");K.say(LINES.bus);}else{voice(r.id,"happy");const id=r.id;after(.5,()=>{if(S.z&&S.z.pick===r)K.say(BIG[id]);});}}
  function endSize(){S.z.row.forEach(r=>{if(r.buf)K.zero(r.buf.cv);});S.mode="live";S.z=null;ui();}

  // ---------- the buttons ----------
  function ui(){
    const m=S.mode,f=S.ui.foot;card();
    f.innerHTML=m==="live"?`<button class="dnbtn go" data-b="feed">\u{1F9FA} Feed</button><button class="dnbtn" data-b="ball">\u{1F965} Ball</button><button class="dnbtn" data-b="size">\u{1F4CF} How big?</button>`
      :m==="size"?`<button class="dnbtn go" data-b="done">\u{1F334} Island</button><button class="dnbtn" data-b="zoom" aria-label="Zoom">${S.z.all?"\u{1F50D} Near":"\u{1F50E} See all"}</button>`:"";
    S.ui.x.style.display=m==="feed"?"":"none";
    f.querySelectorAll("[data-b]").forEach(b=>b.onclick=()=>{Sound.sfx.pop();({feed:()=>feedMode(),ball:throwIn,size:sizeMode,done:endSize,zoom:()=>{S.z.all=!S.z.all;S.z.t=Math.max(5,S.z.t);if(S.z.all)S.z.pick=null;ui();}})[b.dataset.b]();});
  }
  function throwIn(){const i=S.items.find(i=>i.k==="ball");i.x=S.cam+S.W*.5;i.d=.75;i.z=S.U*.55;i.vz=0;i.vx=rnd(-.15,.15)*S.U;i.vd=0;i.drag=0;sfx("whoosh");chase(i);tutDone("pet");}
  function tutDone(){if(S.ghost&&S.ghost.pet){S.ghost=null;DinoS().tut.park=1;save();}}

  const css=`
.dn-park canvas.dnfill{cursor:grab}
.dnp-foot{position:absolute;left:0;right:0;bottom:0;display:flex;gap:14px;justify-content:center;padding:8px 10px max(14px,env(safe-area-inset-bottom));z-index:2;pointer-events:none}.dnp-foot .dnbtn{pointer-events:auto;font-size:22px;white-space:nowrap}
.dnp-card{position:absolute;left:0;right:0;top:10px;display:none;gap:10px;align-items:center;justify-content:center;z-index:2;pointer-events:none}.dnp-card.on{display:flex}
.dnp-hearts{background:rgba(255,250,240,.95);border:3px solid #2e2620;border-radius:18px;padding:6px 14px;font-size:30px;line-height:1.2;letter-spacing:3px}.dnp-hearts i{font-style:normal;color:#d9cfc0}.dnp-hearts i.on{color:#f0476a}
.dnp-trick{pointer-events:auto;min-width:74px;min-height:62px;border:3px solid #2e2620;border-radius:18px;background:#ffc53d;font-size:26px;box-shadow:0 4px 0 rgba(0,0,0,.35);font-family:inherit;color:#2e2620;touch-action:manipulation;line-height:1.05}.dnp-trick b{display:block;font-size:15px}.dnp-trick.no{background:#cfc8ba;opacity:.85}.dnp-trick:active{transform:translateY(3px)}
.dnp-tray{position:absolute;left:0;right:0;bottom:0;height:186px;z-index:3;display:flex;gap:min(4vw,34px);justify-content:center;align-items:flex-end;padding:0 10px max(12px,env(safe-area-inset-bottom));visibility:hidden;pointer-events:none;background:linear-gradient(rgba(60,42,24,0),rgba(60,42,24,.0) 34%,#8a5f38 35%,#6d4827);transform:translateY(100%);transition:transform .3s,visibility 0s .3s}
.dnp-tray.on{visibility:visible;transform:none;transition:transform .3s}
.dnp-bag{pointer-events:auto;position:relative;width:min(29vw,210px);height:158px;border:4px solid #2e2620;border-radius:12px 12px 22px 22px;background:linear-gradient(100deg,#e2b77c,#cf9d5d);font:900 min(8.6vw,46px)/1 ui-rounded,system-ui,sans-serif;font-family:inherit;color:#2e2620;padding:34px 4px 8px;box-shadow:0 7px 0 rgba(0,0,0,.3);transition:transform .22s cubic-bezier(.2,1.5,.5,1);animation:dnpbag .45s cubic-bezier(.2,1.5,.5,1) backwards;cursor:grab;user-select:none;-webkit-user-select:none}
.dnp-bag b{position:relative;display:block;background:#fffaf0;border:3px solid #2e2620;border-radius:12px;padding:14px 2px 16px;pointer-events:none}
.dnp-bag b.lg{font-size:.74em;padding-left:0;padding-right:0}
.dnp-bag:before{content:"";position:absolute;left:-4px;right:-4px;top:-4px;height:30px;background:#b9854a;border:4px solid #2e2620;border-radius:12px 12px 0 0;box-sizing:border-box;clip-path:polygon(0 0,100% 0,100% 100%,92% 78%,84% 100%,76% 78%,68% 100%,60% 78%,52% 100%,44% 78%,36% 100%,28% 78%,20% 100%,12% 78%,0 100%)}
.dnp-bag.drag{transition:none;z-index:5}.dnp-bag.held{transform:translateY(-26px) scale(1.06);box-shadow:0 0 0 7px #ffc53d}.dnp-bag.hint{box-shadow:0 0 0 8px #8fe07a;animation:dnphint .8s infinite alternate!important}.dnp-bag.open:before{display:none}
.dnp-bag .pic{position:absolute;left:0;right:0;top:-74px;height:100px;display:flex;justify-content:center;align-items:flex-end;pointer-events:none}.dnp-bag .pic canvas{max-height:100px;max-width:170px;animation:dnppop .35s cubic-bezier(.2,1.6,.5,1)}
.dnp-bag.open{cursor:default;filter:saturate(.75)}.dnp-bag.right{filter:none;box-shadow:0 0 0 8px #8fe07a}.dnp-bag.right .pic canvas{visibility:hidden}
@keyframes dnpbag{from{transform:translateY(190px)}}@keyframes dnppop{from{transform:translateY(60px) scale(.3)}}@keyframes dnphint{to{transform:translateY(-12px)}}
.dnp-x{position:absolute;right:12px;top:10px;z-index:4}
.dnp-cheer{position:absolute;left:0;right:0;top:24%;text-align:center;font-size:64px;font-weight:900;color:#ffc53d;-webkit-text-stroke:3px #2e2620;text-shadow:0 5px 0 #2e2620;opacity:0;pointer-events:none;z-index:4}.dnp-cheer.on{animation:dnpcheer 2s}@keyframes dnpcheer{0%{opacity:0;transform:scale(.4)}15%{opacity:1;transform:scale(1.1)}25%,80%{opacity:1;transform:none}100%{opacity:0}}
.dnp-empty{position:absolute;left:0;right:0;bottom:7%;text-align:center;z-index:2}.dnp-empty .dnbtn{font-size:30px;min-height:84px;padding:12px 34px}
@media(max-width:560px){.dnp-foot{gap:7px}.dnp-foot .dnbtn{font-size:17px;padding:6px 10px}.dnp-hearts{font-size:20px;padding:5px 8px}.dnp-trick{min-width:58px;min-height:56px;font-size:22px}.dnp-tray{height:150px}.dnp-bag{height:124px;padding-top:28px;font-size:7.2vw}.dnp-bag b{padding:14px 0 16px}.dnp-cheer{font-size:44px}}`;

  // ---------- on and off ----------
  function mount(b,args){
    const ids=Dino.built();
    b.innerHTML=`<canvas class="dnfill"></canvas><div class="dnp-card"></div><div class="dnp-foot"></div><div class="dnp-tray"></div><button class="dnbtn dnp-x" style="display:none">\u2714 Done</button><div class="dnp-cheer" aria-hidden="true"></div>`;
    const cv=b.querySelector("canvas"),$=s=>b.querySelector(s);
    S={mode:ids.length?"live":"empty",cv,t:0,dt:0,W:0,H:0,U:1,cam:0,vc:0,WW:0,clock:.16,skip:0,as:[],plants:[],items:[],clouds:[],eggs:[],jobs:[],q:[],spr:{},fx:K.parts(saverOn()?90:150),L:{k:1.5},quiet:3,rain:0,bow:0,vt:0,vhot:0,duelT:26,duel:0,ate:[],pets:[],petted:0,fedNow:0,keys:0,feed:null,sel:null,trayH:innerWidth<=560?150:186,
      ui:{card:$(".dnp-card"),foot:$(".dnp-foot"),tray:$(".dnp-tray"),x:$(".dnp-x"),cheer:$(".dnp-cheer")}};
    S.sea=ids.some(id=>K.dino(id).swim);plant();save_();mend();
    const me=S,L=K.loop(cv,(c,dt,t,W,H)=>{if(S!==me)return;if(S.mode==="empty")drawEmpty(c,dt,t,W,H);else{draw(c,dt,t,W,H);fly(c,dt);}},{onSize:(W,H)=>{if(S===me)layout(W,H);}});S.L=L;
    for(let i=0;i<5;i++)S.clouds.push({x:(i+.4)*S.WW*.65/5+rnd(-40,40),y:S.G*rnd(.16,.4),s:rnd(.075,.11),v:rnd(3,8),rain:0,pop:0});
    if(!ids.length){S.ui.foot.outerHTML=`<div class="dnp-empty"><button class="dnbtn go">\u{1F9B4} Dig up a dinosaur!</button></div>`;$(".dnp-empty button").onclick=()=>{Sound.sfx.pop();Dino.go("map");};K.say(LINES.empty);
      K.ptr(cv,{down(){S.eggW=1;sfx("egg");}});}
    else{
      const land=ids.filter(id=>!K.dino(id).swim),sea=ids.filter(id=>K.dino(id).swim);
      land.concat(sea).forEach(id=>{const v=K.dino(id).swim?sea:land,i=v.indexOf(id),a=actor(id,i,v.length);if(v===sea){a.x=S.WW+(i+.7)/(sea.length+.4)*(S.TW-S.WW);a.x=dry(a,a.x,a.d)[0];}S.as.push(a);});
      // few dinosaurs live close together, so the first view always has one
      if(land.length<4)S.as.forEach((a,i)=>{if(swims(a))return;a.x=S.WW/2+(i-(land.length-1)/2)*S.U*.62;const q=dry(a,a.x,a.d);a.x=q[0];a.d=q[1];});
      family();raised();const gb=shinies();S.items.push({k:"ball",x:S.WW*.5+S.U*.1,d:.86,z:0,vx:0,vd:0,vz:0,r:S.U*.036,rot:0});
      const f=S.as.find(a=>a.id===args.focus)||S.as.slice().sort((a,b)=>Math.abs(a.x-S.WW/2)-Math.abs(b.x-S.WW/2))[0];S.cam=clamp(f.x-S.W/2,0,S.TW-S.W);
      if(args.focus===f.id){f.d=.7;doing(f,"happy",2.5);after(.4,()=>{hearts(f,6);voice(f.id,"happy");choose(f);});}
      if(gb){gb.d=.94;const q=dry(gb,clamp(gb.x,S.W*.4,S.TW-S.W*.4),gb.d);gb.x=q[0];gb.d=q[1];S.cam=clamp(gb.x-S.W/2,0,S.TW-S.W);gb.pop=.05;doing(gb,"happy",7);K.say(LINES.shiny);
        after(.3,()=>{const m=box(gb);S.fx.burst(m.x,m.y-20,26,{size:11,speed:240,shape:"star",colors:["#ffd23f","#fff3b0","#ffb400"]});sfx("levelup");hearts(gb,6);voice(gb.id,"happy");choose(gb);});}
      ui();K.ptr(cv,{down,move,up});S.ui.x.onclick=()=>{Sound.sfx.pop();endFeed();};
      if(!DinoS().tut.park&&!gb){K.say(LINES.hello);doing(f,"idle",7);S.ghost={t:0,pet:1,at:()=>{if(S.mode!=="live")return null;const q=box(f);return[q.x-q.h*.3,q.y-q.h*.55,q.x+q.h*.3,q.y-q.h*.55];}};}
    }
    const key=e=>{if(!S)return;const dn=e.type==="keydown",k=(e.key||"").toLowerCase(),lr=/^(arrowleft|a)$/.test(k)?-1:/^(arrowright|d)$/.test(k)?1:0;
      if(!dn&&lr===S.keys)S.keys=0; // let go counts even when something opened over the island
      if(Modes.top()!=="dino"||e.ctrlKey||e.metaKey||e.altKey)return;
      if(lr){if(dn)S.keys=lr;if(dn&&!S.feed)S.look=null;e.preventDefault();}
      else if(dn&&k===" "&&S.mode==="live"&&!(e.target&&e.target.tagName==="BUTTON")){e.preventDefault();const x=S.cam+S.W/2,a=S.as.slice().sort((p,q)=>Math.abs(p.x-x)-Math.abs(q.x-x))[0];if(a)poke(a);}
      else if(dn&&k===" "&&S.mode==="size"&&!(e.target&&e.target.tagName==="BUTTON")){e.preventDefault();if(!e.repeat){const w=S.z.row;bigPick(w[(w.indexOf(S.z.pick)+1)%w.length]);}} // space: the next one along
      else if(dn&&S.mode==="feed"&&/^[123]$/.test(k)){const q=S.ui.tray.querySelectorAll(".dnp-bag")[+k-1];if(q&&S.feed&&S.feed.show)give(q);}};
    const off=()=>{if(S)S.keys=0;};window.addEventListener("blur",off);
    document.addEventListener("keydown",key);document.addEventListener("keyup",key);
    try{DinoSfx.music("park");}catch(e){}
    return()=>{document.removeEventListener("keydown",key);document.removeEventListener("keyup",key);window.removeEventListener("blur",off);L.stop();try{DinoSfx.stop();}catch(e){}
      /* the pictures' memory goes back at once */if(S===me){wipe();S.as.concat(S.z?S.z.row:[]).forEach(a=>{if(a.buf)K.zero(a.buf.cv);});S=null;}};
  }
  function fly(c,dt){const f=S&&S.fly;if(!f||!S.feed)return;f.t+=dt/.45;const m=headOf(S.feed.a,"eat"),k=Math.min(1,f.t);put(c,f.art,lerp(f.x,m.x,k),lerp(f.y,m.y+20,k)-Math.sin(k*Math.PI)*S.U*.12,S.U*.1*(1-.35*k),0);if(k>=1)S.fly=null;}
  // nothing built yet: one egg in its nest, waiting
  function drawEmpty(c,dt,t,W,H){S.t=t;S.dt=dt;S.made=0;S.cam=S.WW*.35;S.clock=.12;bg(c,W,H,.12);S.plants.forEach(o=>{const x=o.x*S.WW-S.cam;if(o.tree&&x>-300&&x<W+300)put(c,o.n,x,yAt(o.d),o.h*S.U*zAt(o.d),Math.sin(t+o.x*30)*.015,1,1);});
    const h=S.U*.3,y=lerp(S.G,H,.52);S.eggW=Math.max(0,(S.eggW||0)-dt);put(c,"nest",W/2,y,h*.62,0);c.save();c.translate(W/2,y-h*.14);c.rotate(Math.sin(t*(S.eggW>0?26:7))*(S.eggW>0?.14:.05*Math.max(0,Math.sin(t*1.3))));put(c,"egg",0,0,h,0);c.restore();S.fx.draw(c,dt);}
  const title="Your Island";
  Dino.screens.park={title,mount};
  return{css,voiceLines,title,_S:()=>S,_feed:id=>feedMode(S.as.find(a=>a.id===id)),_live:live,_standoff:standoff,_ACTS:ACTS,_ME:ME,_deal:deal,_wet:a=>wet(a,a.x,a.d)};
})();
