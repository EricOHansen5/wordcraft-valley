// DINO PARK: the living island, with a real pointer: panning, petting, the coconut, rain, feeding by reading the bags
// (a wrong bag costs nothing), what feeding earns (tricks, an egg, a baby), the gem cap, How big?, and an empty island.
// DINO_SHOTS=<folder> saves pictures.
"use strict";
const {launch,check,waitFor}=require("./lib");
const SHOTS=process.env.DINO_SHOTS;
(async()=>{
  const t=check("dino park");
  const {page:p,errs,close,E}=await launch({viewport:{width:1024,height:768},seed:{gems:50,settings:{goal:0}}});
  const shot=n=>SHOTS?p.screenshot({path:SHOTS+"/e2e-"+n+".png"}):null;
  // where a dinosaur stands on the page (its middle), and the mouth's neighbourhood
  const at=id=>E(id=>{const S=DinoPark._S(),a=S.as.find(x=>x.id===id&&!x.baby),o=S.cv.getBoundingClientRect();return{x:o.left+a.x-S.cam,y:o.top+S.G+(S.bot-S.G)*a.d-40};},id);
  const still=id=>E(id=>{const S=DinoPark._S(),a=S.as.find(x=>x.id===id&&!x.baby);S.as.forEach(b=>{if(b!==a){b.x=b.x<S.WW/2?60:S.WW-60;b.st={k:"do",pose:"idle",t:60};}});a.x=S.WW/2;a.d=.6;S.cam=a.x-S.W/2;S.vc=0;S.look=null;a.st={k:"do",pose:"idle",t:60};S.clouds.forEach(c=>c.v=0);},id);
  const open=(ids,fed)=>E(([ids,fed])=>{if(!document.querySelector("#ovDino.on"))Dino.open();const s=DinoS();s.tut.park=1;WCV.dinos.list.forEach(d=>{const on=ids.indexOf(d.id)>=0;s.dinos[d.id].built=on;s.dinos[d.id].fed=fed||0;});return Dino.go("park",{});},[ids,fed]);

  // ---- empty ----
  await open([]);t.ok(await waitFor(p,".dnp-empty button"),"an empty island shows its egg and a button");await p.waitForTimeout(400);await shot("empty");
  await p.click(".dnp-empty button");t.ok(await E(()=>Dino.cur())==="map","the button goes to the map");

  // ---- alive ----
  await open(["trex","tri","raptor","brachi"]);
  t.ok(await waitFor(p,()=>DinoPark._S()&&DinoPark._S().as.length===4&&DinoPark._S().as.every(a=>a.st)),"every dinosaur he built lives here, with something to do");
  const x0=await E(()=>DinoPark._S().as.map(a=>a.x));t.ok(await waitFor(p,x=>DinoPark._S().as.some((a,i)=>Math.abs(a.x-x[i])>25),{arg:x0,timeout:15000}),"they walk about by themselves");
  t.ok(await E(()=>{const S=DinoPark._S();for(let i=0;i<9000;i++)DinoPark._live(.04);return S.as.every(a=>a.x>=0&&a.x<=S.WW&&a.d>=0&&a.d<=1.01);}),"six minutes of island life: all still on the island");
  await E(()=>{const S=DinoPark._S();S.clock=.25;S.jobs.length=0;S.duelT=999;});
  // pan
  const cam=await E(()=>{const S=DinoPark._S();S.as.forEach(a=>{a.x=60;a.st={k:"do",pose:"idle",t:60};});S.items.forEach(i=>i.x=40);S.cam=S.WW-S.W-50;S.vc=0;return S.cam;});
  await p.mouse.move(300,640);await p.mouse.down();for(let i=1;i<9;i++)await p.mouse.move(300+i*45,640);await p.mouse.up();
  const c1=await E(()=>DinoPark._S().cam);await p.waitForTimeout(500);const c2=await E(()=>DinoPark._S().cam);
  t.ok(c1<cam-200&&c2<c1,"a drag pans the island and a flick glides on ("+[cam,c1,c2].map(Math.round)+")");
  // tap
  await still("tri");let q=await at("tri");await p.mouse.click(q.x,q.y);
  t.ok(await waitFor(p,()=>DinoPark._S().sel&&DinoPark._S().sel.id==="tri"&&document.querySelector(".dnp-card.on")),"a tap: it looks up, its card shows");
  t.ok(await E(()=>document.querySelectorAll(".dnp-trick.no").length)===3,"three tricks to earn");await shot("tap");
  // stroke
  await still("tri");q=await at("tri");await p.mouse.move(q.x-60,q.y);await p.mouse.down();for(let i=0;i<14;i++){await p.mouse.move(q.x+(i%2?50:-50),q.y-10,{steps:3});}
  t.ok(await E(()=>DinoPark._S().as.find(a=>a.id==="tri").hold)==="pet","stroking it: it holds still and purrs");await shot("pet");await p.mouse.up();
  t.ok(await E(()=>DinoS().dinos.tri.pets)===1,"the petting is kept");
  // the coconut
  await still("raptor");const b=await E(()=>{const S=DinoPark._S(),i=S.items.find(i=>i.k==="ball"),o=S.cv.getBoundingClientRect();i.x=S.cam+160;i.d=.9;i.z=0;i.vx=i.vz=i.vd=0;return{x:o.left+160,y:o.top+S.G+(S.bot-S.G)*.9-i.r};});
  await p.mouse.move(b.x,b.y);await p.mouse.down();for(let i=1;i<7;i++)await p.mouse.move(b.x+i*30,b.y-i*18);await p.mouse.up();
  t.ok(await E(()=>{const S=DinoPark._S(),i=S.items.find(i=>i.k==="ball");return i.vx>50&&S.as.some(a=>a.chasing);}),"a flung coconut flies and someone runs after it");await p.waitForTimeout(700);await shot("ball");
  // cloud, volcano, tree, sky
  await still("tri");const sky=await E(()=>{const S=DinoPark._S(),o=S.cv.getBoundingClientRect(),c=S.clouds[1];S.clouds.forEach((k,i)=>{k.x=i===1?S.W*.2+S.cam*.35:-900;k.y=90;});return{x:o.left+S.W*.2,y:o.top+90};});await p.waitForTimeout(250);
  await p.mouse.click(sky.x,sky.y);t.ok(await waitFor(p,()=>DinoPark._S().rain>0),"a tapped cloud rains");await p.waitForTimeout(900);await shot("rain");
  const n0=await E(()=>{const S=DinoPark._S(),k=S.plants.find(q=>q.n==="ginkgo");S.cam=k.x*S.WW-S.W/2;S.clouds.forEach(c=>c.x=-900);return S.items.length;});await p.waitForTimeout(200);
  const tr=await E(()=>{const S=DinoPark._S(),o=S.cv.getBoundingClientRect(),k=S.plants.find(q=>q.n==="ginkgo");return{x:o.left+k.x*S.WW-S.cam,y:o.top+S.G-S.U*.2};});await p.mouse.click(tr.x,tr.y);
  t.ok(await E(()=>DinoPark._S().items.length)===n0+1,"a tapped tree drops something to eat");

  // ---- feeding: he reads the bags ----
  const feed=async id=>{await E(id=>{const S=DinoPark._S();if(S.mode==="feed")document.querySelector(".dnp-x").click();DinoPark._feed(id);},id);
    return waitFor(p,()=>DinoPark._S().feed&&DinoPark._S().feed.show&&document.querySelector(".dnp-tray.on .dnp-bag"),{timeout:12000});};
  const drag=async w=>{const r=await p.locator(`.dnp-bag[data-w="${w}"]`).boundingBox();const m=await at(await E(()=>DinoPark._S().feed.a.id));await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.mouse.move(m.x,m.y,{steps:10});await p.mouse.up();};
  await still("tri");await E(()=>{DinoPark._S().sel=null;});
  t.ok(await feed("tri"),"Feed: the hungry one comes and the bags are up");await p.waitForTimeout(700);
  const f=await E(()=>{const T=document.querySelector(".dnp-tray"),w=[...T.querySelectorAll(".dnp-bag")];return{ans:T.dataset.ans,bags:w.map(b=>b.dataset.w),pics:T.querySelectorAll("canvas,img").length,kind:DinoPark._S().feed.want.kind};});
  t.ok(f.bags.length===3&&new Set(f.bags).size===3&&f.bags.indexOf(f.ans)>=0&&!f.pics,"three bags with only words on them, one is right: "+f.bags+" / "+f.ans);
  t.ok(f.kind==="plants","Triceratops wants a plant");await shot("feed");
  const before=await E(()=>({g:state.gems,w:state.wordsRead}));
  await drag(f.bags.find(w=>w!==f.ans));
  t.ok(await waitFor(p,()=>document.querySelector(".dnp-bag.open canvas")),"a wrong bag opens and shows its picture");
  t.ok(await E(g=>state.gems===g&&DinoS().dinos.tri.fed===0&&!!DinoPark._S().feed,before.g),"nothing lost: he tries again");await p.waitForTimeout(500);await shot("wrong");
  await drag(f.ans);t.ok(await waitFor(p,()=>DinoS().dinos.tri.fed===1),"the right bag: munch, one more heart");
  t.ok(await E(b=>state.wordsRead===b.w+1&&state.gems===b.g,before),"it counts as a word read; no gem after a miss");await p.waitForTimeout(700);await shot("munch");
  // right first time: a gem, till the day's ten are gone
  const g0=await E(()=>state.gems);await feed("trex");let a=await E(()=>document.querySelector(".dnp-tray").dataset.ans);t.ok(await E(()=>DinoPark._S().feed.want.kind)==="meat","T. rex wants meat");await p.waitForTimeout(600);await drag(a);
  t.ok(await waitFor(p,g=>state.gems===g+1&&DinoS().park.gems===1,{arg:g0}),"right first time: a gem");
  await E(()=>{DinoS().park.gems=10;});await feed("trex");await p.waitForTimeout(600);const g1=await E(()=>state.gems);await drag(await E(()=>document.querySelector(".dnp-tray").dataset.ans));
  t.ok(await waitFor(p,()=>DinoS().dinos.trex.fed===2)&&await E(g=>state.gems===g,g1),"ten gems a day from feeding, then only hearts");
  // a tapped bag is held, a tap on the dinosaur gives it
  await feed("trex");await p.waitForTimeout(600);a=await E(()=>document.querySelector(".dnp-tray").dataset.ans);await p.click(`.dnp-bag[data-w="${a}"]`);t.ok(await waitFor(p,".dnp-bag.held"),"a tap holds a bag up");
  q=await at("trex");await p.mouse.click(q.x,q.y);t.ok(await waitFor(p,()=>DinoS().dinos.trex.fed===3),"then a tap on the dinosaur gives it");
  t.ok(await waitFor(p,()=>DinoPark._S().as.find(x=>x.id==="trex").last==="spin",{timeout:6000}),"three feeds: it learns to spin");await shot("trick");
  await E(()=>{DinoS().dinos.trex.fed=5;});await feed("trex");await p.waitForTimeout(500);await drag(await E(()=>document.querySelector(".dnp-tray").dataset.ans));
  t.ok(await waitFor(p,()=>DinoPark._S().eggs.length===1,{timeout:15000}),"six feeds: an egg");await p.waitForTimeout(1200);await shot("egg");
  await E(()=>{DinoS().dinos.trex.fed=7;});await feed("trex");await p.waitForTimeout(500);await drag(await E(()=>document.querySelector(".dnp-tray").dataset.ans));
  t.ok(await waitFor(p,()=>DinoPark._S().as.some(x=>x.baby)&&!DinoPark._S().eggs.length,{timeout:15000}),"eight feeds: it hatches, a baby");await p.waitForTimeout(1500);await shot("baby");
  await p.click(".dnp-x");t.ok(await E(()=>DinoPark._S().mode)==="live"&&!(await E(()=>!!document.querySelector(".dnp-tray.on"))),"Done goes back to the island");

  // ---- the stand-off, night ----
  await E(()=>{const S=DinoPark._S();S.jobs.length=0;S.as.forEach(a=>{a.st={k:"do",pose:"idle",t:30};a.hold=null;});const x=id=>S.as.find(a=>a.id===id&&!a.baby);S.clock=.25;x("trex").x=S.WW/2-330;x("tri").x=S.WW/2+330;x("trex").d=x("tri").d=.6;S.cam=S.WW/2-S.W/2;});
  t.ok(await E(()=>DinoPark._standoff()),"T. rex and Triceratops square up");
  t.ok(await waitFor(p,()=>DinoPark._S().as.some(a=>a.id==="trex"&&!a.baby&&a.st&&a.st.pose==="roar"),{timeout:15000}),"a roar");await p.waitForTimeout(500);await shot("standoff");
  t.ok(await waitFor(p,()=>["trex","tri"].every(id=>{const a=DinoPark._S().as.find(a=>a.id===id&&!a.baby);return a.st&&a.st.pose==="happy";}),{timeout:12000}),"and it ends as friends");
  await E(()=>{DinoPark._S().clock=.7;});t.ok(await waitFor(p,()=>DinoPark._S().as.filter(a=>a.st&&a.st.pose==="sleep").length>=2,{timeout:20000}),"at night they sleep");await E(()=>{DinoPark._S().clock=.2;});

  // ---- how big ----
  await p.click('[data-b="size"]');await p.waitForTimeout(5400);
  const z=await E(()=>{const r=DinoPark._S().z.row,w=id=>r.find(x=>x.id===id).w;return{n:r.length,o:w("brachi")>w("trex")&&w("trex")>w("tri")&&w("tri")>w("raptor"),bus:r.some(x=>x.bus)};});
  t.ok(z.n===5&&z.o&&z.bus,"How big?: all in a line at true size, with a school bus");await shot("size");
  await p.click('[data-b="zoom"]');await p.waitForTimeout(1500);await shot("sizeall");
  const r=await E(()=>{const S=DinoPark._S(),z=S.z,o=S.cv.getBoundingClientRect(),x=z.row.find(x=>x.id==="trex");return{x:o.left+(x.x-z.cx)*z.k+S.W/2,y:o.top+z.y-12};});await p.mouse.click(r.x,r.y);
  t.ok(await waitFor(p,()=>DinoPark._S().z.pick&&DinoPark._S().z.pick.id==="trex"),"a tap picks T. rex");await p.waitForTimeout(3500);await shot("sizetrex");
  await p.click('[data-b="done"]');t.ok(await E(()=>DinoPark._S().mode)==="live","back to the island");

  // ---- leaving, old and broken saves, small screens ----
  await E(()=>Dino.go("map"));t.ok(await E(()=>DinoPark._S())===null,"leaving puts it all away");
  await E(()=>{DinoS().park=[1];});await open(["steg"]);t.ok(await E(()=>DinoS().park.gems===0&&typeof DinoS().park.day==="string"),"a broken park save is mended");
  await p.setViewportSize({width:390,height:844});await p.waitForTimeout(500);t.ok(await feed("steg"),"it feeds on a small screen too");await p.waitForTimeout(700);
  t.ok(await E(()=>[...document.querySelectorAll(".dnp-bag")].every(b=>{const r=b.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&b.querySelector("b").scrollWidth<=b.querySelector("b").clientWidth+1;})),"the bags and their words fit");await shot("small");
  t.ok(!errs.length,"no page errors: "+errs.join(" | "));
  await close();t.done();
})().catch(e=>{console.log("FAIL crashed: "+(e&&e.stack||e));process.exit(1);});
