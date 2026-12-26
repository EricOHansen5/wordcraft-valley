// Dino Island from end to end, as he plays it, with a finger: Home's tile, the map, five bones, the lab, awake, the island,
// the field guide, back to Home, and the save after a reload. Each screen has a suite of its own; this one is the way
// from one to the next. Touch taps on purpose: a finger's tap ends in a click that a mouse in Playwright does not repeat.
"use strict";
const {launch,check,waitFor,reload}=require("./lib");
(async()=>{const t=check("dino loop");
  const {page:p,errs,close,E}=await launch({seed:{gems:50,wordsRead:200,settings:{goal:0,tierOverride:3}},home:true,viewport:{width:1024,height:768},settle:300});
  const cur=(s,ms)=>waitFor(p,s=>Dino.cur()===s,{arg:s,timeout:ms||5000}),tap=(q,o)=>p.locator(q).tap(Object.assign({timeout:8000},o));
  const site=async i=>{const b=await p.locator("#ovDino canvas.dnfill").boundingBox(),a=[[.17,.65],[.335,.29],[.5,.65],[.665,.29]][i];await p.touchscreen.tap(b.x+a[0]*b.width,b.y+a[1]*b.height);await p.waitForTimeout(450);};
  // digs what is left: the pit is opened through the dig's own test hook, the tag is read and tapped
  const dig=async id=>{for(let i=0;i<5;i++){
      await waitFor(p,()=>DinoDig._S()&&DinoDig._S().phase==="dig");await E(()=>{const S=DinoDig._S();DinoDig._reveal(S.bones.find(b=>!b.found).w);});
      if(!await waitFor(p,"#ovDinoAsk .wbank .lt",{timeout:8000}))return false;
      await E(()=>{const h=document.querySelector("#ovDinoAsk .dnq"),a=h.dataset.ans;JSON.parse(h.dataset.tiles).forEach(ph=>[...h.querySelectorAll(".wbank .lt:not(.used)")].find(b=>b.dataset.ph===ph).click());return a;});
      await waitFor(p,()=>!document.querySelector("#ovDinoAsk")&&/^(dig|done)$/.test(DinoDig._S().phase),{timeout:9000});}
    return E(id=>DinoS().dinos[id].bones.length===5,id);};
  const lab=async()=>{for(let k=0;k<5;k++){
      await waitFor(p,k=>{const s=DinoLab._S();return s&&s.have.length===k&&s.open.length>0&&!s.bones.some(b=>b.fly)&&s.t>.3;},{arg:k,timeout:9000});
      const q=await E(()=>{const S=DinoLab._S(),b=S.bones.find(b=>b.w===S.open[0]),r=document.querySelector(".dnl-cv").getBoundingClientRect();return{w:b.w,x:r.left+b.x,y:r.top+b.y};});
      await p.touchscreen.tap(q.x,q.y);await waitFor(p,()=>!!DinoLab._S().sel);await tap(`.dnl-tag[data-word="${q.w}"]`,{force:true});}
    if(!await waitFor(p,".dnl-go",{timeout:12000}))return false;await tap('[data-c="4"]',{force:true});await p.waitForTimeout(700);await tap(".dnl-go",{force:true});
    await waitFor(p,".dnl-chip",{timeout:9000});await p.waitForTimeout(900);const n=await p.locator(".dnl-chip").count();for(let i=0;i<n;i++)await tap(`.dnl-chip[data-i="${i}"]`,{force:true});
    return waitFor(p,".dnl-card",{timeout:25000});};

  await tap('.htile[data-game="dino"]');t.ok(await cur("map"),"Home's tile opens the map");await p.waitForTimeout(400);
  await site(0);t.ok(await waitFor(p,".dncards")&&await E(()=>Dino.cur()==="map"),"a finger's tap on the site opens its digs, and they stay open");
  await tap('.dncard[data-d="trex"]');t.ok(await cur("dig"),"T. rex: to the dig");
  t.ok(await dig("trex"),"five bones, five tags read");
  await waitFor(p,".dnd-go");await tap(".dnd-go",{force:true});t.ok(await cur("lab"),"Build it! goes to the lab");
  t.ok(await lab()&&await E(()=>DinoS().dinos.trex.built),"built, painted, named: it wakes, and its card comes");
  t.ok(await E(()=>state.gems)===64,"gems: 5 tags, 4 bones (the last one left needs no reading), 5 for waking it ("+await E(()=>state.gems)+")");
  t.ok(await E(()=>document.querySelector("#dnGems").textContent.indexOf(String(state.gems))>=0),"the bar shows the same number");
  await p.waitForTimeout(900);await tap(".dnl-run",{force:true});t.ok(await cur("run")&&await waitFor(p,()=>DinoRun._S()&&DinoRun._S().x>60),"Run! runs");
  await tap("#dnBack");t.ok(await cur("map")&&!!await p.$('[data-go="park"]'),"back on the map there is an Island now");
  await tap('[data-go="park"]');t.ok(await cur("park")&&await waitFor(p,()=>DinoPark._S()&&DinoPark._S().as.some(a=>a.id==="trex")),"it lives on the island");
  await tap("#dnBack");await cur("map");await tap('[data-go="book"]');t.ok(await waitFor(p,'.dnbkcard[data-d="trex"]'),"the field guide has it");
  await tap("#dnBack");await cur("map");await tap('[data-go="fib"]');t.ok(await cur("fib"),"Fact or Fib opens");await tap("#dnBack");await cur("map");
  // the second one opens the next site
  await E(()=>{const x=DinoS().dinos.tri;x.bones=DinoKit.dino("tri").bones.slice();Dino.go("map");});await p.waitForTimeout(400);
  t.ok(await E(()=>!Dino.siteOpen(1)&&DinoMap.next()==="tri"),"one built: the second site waits, Triceratops is next");
  await site(0);await tap('.dncard[data-d="tri"]');t.ok(await cur("lab"),"all its bones found: its card goes to the lab");
  t.ok(await lab(),"the second dinosaur is alive");await tap("#dnBack");await cur("map");await p.waitForTimeout(400);
  await site(1);t.ok(await E(()=>Dino.siteOpen(1)&&!!document.querySelector('.dncard[data-d="steg"]')),"two built: Rock Ridge is open");t.ok(await E(()=>DinoMap.next()==="steg"),"and the arrow goes there");await tap(".dncards [data-x]");
  await tap("#dnBack");t.ok(await waitFor(p,()=>Modes.top()==="home"),"back to Home");
  const keep=()=>E(()=>JSON.stringify([state.gems,state.wordsRead,DinoS().dinos.trex,DinoS().dinos.tri])),a=await keep();await p.waitForTimeout(1200);
  await reload(p,{home:true,settle:300});t.ok(await keep()===a,"a reload keeps it all");
  // all eighty
  await E(()=>WCV.dinos.list.forEach(d=>{const x=DinoS().dinos[d.id];x.built=true;x.bones=d.bones.slice();}));await tap('.htile[data-game="dino"]');await cur("map");await p.waitForTimeout(500);
  t.ok(await E(()=>DinoMap.next()===null&&Dino.built().length===80&&DinoS().tut.all===80),"all eighty built: the map says so, once");
  for(const g of["park","run","track","nest","beach","trek","night","swim","book","fib"]){await tap(`[data-go="${g}"]`);t.ok(await cur(g),"with all eighty: "+g);await p.waitForTimeout(300);await tap("#dnBack");await cur("map");}
  // someone who had all twelve before the fourth site came: River Bend is open, and the big cheer comes again when all are built
  await E(()=>{const S=DinoS();["para","styra","gorgo","strut","tylo","elasmo","arche","ptera","mam","saber","wolf","sloth","dime","eryo","boom","coty","dunk","titan","clado","cten","micro","sino","yuty","psit","argen","giga","carno","amarga","spino","sarco","niger","ouran","anoma","trilo","opab","hallu","arthro","megan","pulmo","hylo","coelo","posto","desma","drepa","boa","carbo","kelen","parac","maia","oro","trood","eini","ichthy","plesi","dimor","sceli","woolly","rhino","clion","steppe","leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});delete S.tracks;S.tut.all=1;Dino.go("map");});await p.waitForTimeout(400);
  t.ok(await E(()=>Dino.siteOpen(3)&&DinoMap.next()==="para"&&DinoS().dinos.para.bones.length===0),"an older save with all twelve: River Bend is open, Parasaurolophus is next");
  await site(3);t.ok(await waitFor(p,'.dncard.next[data-d="para"]'),"and its digs open");await tap('.dncard[data-d="para"]');t.ok(await cur("dig"),"to the new dig");
  // and someone who had all sixteen before the sea came
  await E(()=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["tylo","elasmo","arche","ptera","mam","saber","wolf","sloth","dime","eryo","boom","coty","dunk","titan","clado","cten","micro","sino","yuty","psit","argen","giga","carno","amarga","spino","sarco","niger","ouran","anoma","trilo","opab","hallu","arthro","megan","pulmo","hylo","coelo","posto","desma","drepa","boa","carbo","kelen","parac","maia","oro","trood","eini","ichthy","plesi","dimor","sceli","woolly","rhino","clion","steppe","leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});S.tut.all=16;Dino.go("map");});await p.waitForTimeout(400);
  t.ok(await E(()=>Dino.siteOpen(4)&&DinoMap.next()==="tylo"),"an older save with all sixteen: Shell Bay is open, Tylosaurus is next");
  // and someone who had all twenty before the Ice Age came
  await E(()=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["mam","saber","wolf","sloth","dime","eryo","boom","coty","dunk","titan","clado","cten","micro","sino","yuty","psit","argen","giga","carno","amarga","spino","sarco","niger","ouran","anoma","trilo","opab","hallu","arthro","megan","pulmo","hylo","coelo","posto","desma","drepa","boa","carbo","kelen","parac","maia","oro","trood","eini","ichthy","plesi","dimor","sceli","woolly","rhino","clion","steppe","leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});S.tut.all=20;Dino.go("map");});await p.waitForTimeout(400);
  t.ok(await E(()=>Dino.siteOpen(5)&&DinoMap.next()==="mam"),"an older save with all twenty: the Tar Pits are open, the mammoth is next");
  // and someone who had all twenty four before Mud Pond came
  await E(()=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["dime","eryo","boom","coty","dunk","titan","clado","cten","micro","sino","yuty","psit","argen","giga","carno","amarga","spino","sarco","niger","ouran","anoma","trilo","opab","hallu","arthro","megan","pulmo","hylo","coelo","posto","desma","drepa","boa","carbo","kelen","parac","maia","oro","trood","eini","ichthy","plesi","dimor","sceli","woolly","rhino","clion","steppe","leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});S.tut.all=24;Dino.go("map");});await p.waitForTimeout(400);
  t.ok(await E(()=>Dino.siteOpen(6)&&DinoMap.next()==="dime"),"an older save with all twenty four: Mud Pond is open, Dimetrodon is next");
  // and someone who had all twenty eight before Shark Cove came
  await E(()=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["dunk","titan","clado","cten","micro","sino","yuty","psit","argen","giga","carno","amarga","spino","sarco","niger","ouran","anoma","trilo","opab","hallu","arthro","megan","pulmo","hylo","coelo","posto","desma","drepa","boa","carbo","kelen","parac","maia","oro","trood","eini","ichthy","plesi","dimor","sceli","woolly","rhino","clion","steppe","leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});S.tut.all=28;Dino.go("map");});await p.waitForTimeout(400);
  t.ok(await E(()=>Dino.siteOpen(7)&&DinoMap.next()==="dunk"&&DinoMap._S().page()===1),"an older save with all twenty eight: Shark Cove is open, Dunkleosteus is next");
  // and someone who had all thirty two before Feather Lake came
  await E(()=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["micro","sino","yuty","psit"].forEach(id=>{delete S.dinos[id];});S.tut.all=32;Dino.go("map");});await p.waitForTimeout(400);
  t.ok(await E(()=>Dino.siteOpen(8)&&DinoMap.next()==="micro"&&DinoMap._S().page()===1),"an older save with all thirty two: Feather Lake is open, Microraptor is next");
  // and someone who had all thirty six before Giant Land came
  await E(()=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["argen","giga","carno","amarga","spino","sarco","niger","ouran","anoma","trilo","opab","hallu","arthro","megan","pulmo","hylo","coelo","posto","desma","drepa","boa","carbo","kelen","parac","maia","oro","trood","eini","ichthy","plesi","dimor","sceli","woolly","rhino","clion","steppe","leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});S.tut.all=36;Dino.go("map");});await p.waitForTimeout(400);
  t.ok(await E(()=>Dino.siteOpen(9)&&DinoMap.next()==="argen"&&DinoMap._S().page()===1),"an older save with all thirty six: Giant Land is open, Argentinosaurus is next");
  // and someone who had all forty before Big River came
  await E(()=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["spino","sarco","niger","ouran","anoma","trilo","opab","hallu","arthro","megan","pulmo","hylo","coelo","posto","desma","drepa","boa","carbo","kelen","parac","maia","oro","trood","eini","ichthy","plesi","dimor","sceli","woolly","rhino","clion","steppe","leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});S.tut.all=40;Dino.go("map");});await p.waitForTimeout(400);
  t.ok(await E(()=>Dino.siteOpen(10)&&DinoMap.next()==="spino"&&DinoMap._S().page()===2),"an older save with all forty: Big River is open, Spinosaurus is next");
  // and someone who had all forty four before Strange Sea came
  await E(()=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["anoma","trilo","opab","hallu","arthro","megan","pulmo","hylo","coelo","posto","desma","drepa","boa","carbo","kelen","parac","maia","oro","trood","eini","ichthy","plesi","dimor","sceli","woolly","rhino","clion","steppe","leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});S.tut.all=44;Dino.go("map");});await p.waitForTimeout(400);
  t.ok(await E(()=>Dino.siteOpen(11)&&DinoMap.next()==="anoma"&&DinoMap._S().page()===2),"an older save with all forty four: Strange Sea is open, Anomalocaris is next");
  // and someone who had all forty eight before Bug Forest came
  await E(()=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["arthro","megan","pulmo","hylo","coelo","posto","desma","drepa","boa","carbo","kelen","parac","maia","oro","trood","eini","ichthy","plesi","dimor","sceli","woolly","rhino","clion","steppe","leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});S.tut.all=48;Dino.go("map");});await p.waitForTimeout(400);
  t.ok(await E(()=>Dino.siteOpen(12)&&DinoMap.next()==="arthro"&&DinoMap._S().page()===2),"an older save with all forty eight: Bug Forest is open, Arthropleura is next");
  // and someone who had all fifty two before Ghost Ranch came
  await E(()=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["coelo","posto","desma","drepa","boa","carbo","kelen","parac","maia","oro","trood","eini","ichthy","plesi","dimor","sceli","woolly","rhino","clion","steppe","leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});S.tut.all=52;Dino.go("map");});await p.waitForTimeout(400);
  t.ok(await E(()=>Dino.siteOpen(13)&&DinoMap.next()==="coelo"&&DinoMap._S().page()===2),"an older save with all fifty two: Ghost Ranch is open, Coelophysis is next");
  // and someone who had all fifty six before Snake Swamp came
  await E(()=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["boa","carbo","kelen","parac","maia","oro","trood","eini","ichthy","plesi","dimor","sceli","woolly","rhino","clion","steppe","leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});S.tut.all=56;Dino.go("map");});await p.waitForTimeout(400);
  t.ok(await E(()=>Dino.siteOpen(14)&&DinoMap.next()==="boa"&&DinoMap._S().page()===2),"an older save with all fifty six: Snake Swamp is open, Titanoboa is next");
  // and someone who had all sixty before Egg Mountain came: it opens with eight stars at Snake Swamp, and says how many are missing until then
  const sixty=n=>E(n=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();x.book=false;x.runs=0;});["maia","oro","trood","eini","ichthy","plesi","dimor","sceli","woolly","rhino","clion","steppe","leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});WCV.dinos.sites[14].dinos.forEach((id,i)=>{const x=S.dinos[id];x.runs=1;x.book=i<n;});S.tut.all=60;Dino.go("map");},n);
  await sixty(0);await p.waitForTimeout(400);const s0=await E(()=>[Dino.siteOpen(15),WCV.dinos.sites[15].stars]);
  await E(()=>{const S=DinoS();WCV.dinos.sites[14].dinos.forEach(id=>{S.dinos[id].runs=0;});});const s1=await E(()=>Dino.siteOpen(15));await sixty(0);await p.waitForTimeout(400);
  t.ok(s0.join()==="true,8"&&s1===false&&await E(()=>Dino.siteOpen(15)&&DinoMap.next()==="maia"&&DinoMap._S().page()===3),"an older save with all sixty: Egg Mountain opens with eight stars, and Maiasaura is next");
  // and someone who had all sixty four before the Jurassic Coast came: eight stars at Egg Mountain open it
  const more=n=>E(n=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["ichthy","plesi","dimor","sceli","woolly","rhino","clion","steppe","leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});WCV.dinos.sites[15].dinos.forEach(id=>{const x=S.dinos[id];x.runs=n;x.book=false;});S.tut.all=64;Dino.go("map");},n);
  await more(0);const m0=await E(()=>Dino.siteOpen(16));await more(1);await p.waitForTimeout(400);
  t.ok(m0===false&&await E(()=>Dino.siteOpen(16)&&DinoMap.next()==="ichthy"&&DinoMap._S().page()===3&&!DinoBeach.open()),"an older save with all sixty four: the Jurassic Coast opens with eight stars, and Ichthyosaurus is next");
  const most=n=>E(n=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["woolly","rhino","clion","steppe","leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});WCV.dinos.sites[16].dinos.forEach(id=>{const x=S.dinos[id];x.runs=n;x.book=false;});S.tut.all=68;Dino.go("map");},n);
  await most(0);const y0=await E(()=>Dino.siteOpen(17));await most(1);await p.waitForTimeout(400);
  t.ok(y0===false&&await E(()=>Dino.siteOpen(17)&&DinoMap.next()==="woolly"&&DinoMap._S().page()===3&&!DinoTrek.open()),"an older save with all sixty eight: the Frozen North opens with eight stars, and the woolly mammoth is next");
  const most2=n=>E(n=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["leael","austro","mutta","koola","paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});WCV.dinos.sites[17].dinos.forEach(id=>{const x=S.dinos[id];x.runs=n;x.book=false;});S.tut.all=72;Dino.go("map");},n);
  await most2(0);const z0=await E(()=>Dino.siteOpen(18));await most2(1);await p.waitForTimeout(400);
  t.ok(z0===false&&await E(()=>Dino.siteOpen(18)&&DinoMap.next()==="leael"&&DinoMap._S().page()===3&&!DinoNight.open()),"an older save with all seventy two: the Polar Night opens with eight stars, and Leaellynasaura is next");
  const most3=n=>E(n=>{const S=DinoS();WCV.dinos.list.forEach(d=>{const x=S.dinos[d.id];x.built=true;x.bones=d.bones.slice();});["paki","ambulo","doru","basilo"].forEach(id=>{delete S.dinos[id];});WCV.dinos.sites[18].dinos.forEach(id=>{const x=S.dinos[id];x.runs=n;x.book=false;});S.tut.all=76;Dino.go("map");},n);
  await most3(0);const w0=await E(()=>Dino.siteOpen(19));await most3(1);await p.waitForTimeout(400);
  t.ok(w0===false&&await E(()=>Dino.siteOpen(19)&&DinoMap.next()==="paki"&&DinoMap._S().page()===3&&!DinoSwim.open()),"an older save with all seventy six: Whale Valley opens with eight stars, and Pakicetus is next");
  t.ok(!errs.length,"no page errors: "+errs.slice(0,3).join(" | "));await close();t.done();
})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
